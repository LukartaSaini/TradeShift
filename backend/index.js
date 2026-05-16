require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const { HoldingsModel } = require('./model/HoldingsModel');
const { PositionsModel } = require('./model/PositionsModel');
const { OrdersModel } = require('./model/OrdersModel');
const { UserModel } = require('./model/UserModel');
const { TicketModel } = require('./model/TicketModel');

const PORT = process.env.PORT || 3002;
const url = process.env.MONGO_URL;
const JWT_SECRET = process.env.JWT_SECRET;

const app = express();
app.use(cors());
app.use(bodyParser.json());

const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Access denied. No token." });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(403).json({ message: "Invalid or expired token." });
    }
};

app.get('/allHoldings', verifyToken, async (req, res) => {
    try {
        let allHoldings = await HoldingsModel.find({ userId: req.user.id });
        res.json(allHoldings);
    } catch (err) {
        res.status(500).json({ message: "Error fetching holdings" });
    }
});

app.get('/allPositions', verifyToken, async (req, res) => {
    try {
        let allPositions = await PositionsModel.find({ userId: req.user.id });
        res.json(allPositions);
    } catch (err) {
        res.status(500).json({ message: "Error fetching positions" });
    }
});

app.get('/funds', verifyToken, async (req, res) => {
    try {
        const user = await UserModel.findById(req.user.id).select("balance name addedFunds");
        res.json({ balance: user.balance, addedFunds: user.addedFunds || 0 });
    } catch (err) {
        res.status(500).json({ message: "Error fetching funds" });
    }
});

app.get('/allOrders', verifyToken, async (req, res) => {
    try {
        let allOrders = await OrdersModel.find({ userId: req.user.id });
        res.json(allOrders);
    } catch (err) {
        res.status(500).json({ message: "Error fetching orders" });
    }
});

app.post('/newOrder', verifyToken, async (req, res) => {
    try {
        const { name, qty, price, mode } = req.body;
        const parsedQty = Number(qty);
        const parsedPrice = Number(price);
        const userId = req.user.id;

        if (!name || !mode) return res.status(400).json({ message: "Stock name and mode are required." });
        if (!parsedQty || parsedQty <= 0 || !Number.isInteger(parsedQty))
            return res.status(400).json({ message: "Quantity must be a positive whole number." });
        if (!parsedPrice || parsedPrice <= 0)
            return res.status(400).json({ message: "Price must be a positive number." });

        const orderValue = parsedQty * parsedPrice;

        if (mode === "BUY") {
            const user = await UserModel.findById(userId).select("balance");
            if (user.balance < orderValue)
                return res.status(400).json({ message: "Insufficient balance. Required Rs." + orderValue.toFixed(2) + ", available Rs." + user.balance.toFixed(2) });
        }

        if (mode === "SELL") {
            const holding = await HoldingsModel.findOne({ name, userId });
            if (!holding) return res.status(400).json({ message: "You don't own any " + name + " shares to sell." });
            if (holding.qty < parsedQty) return res.status(400).json({ message: "Insufficient shares. You own " + holding.qty + " but tried to sell " + parsedQty });
        }

        const newOrder = new OrdersModel({ name, qty: parsedQty, price: parsedPrice, mode, status: "OPEN", userId });
        await newOrder.save();

        const balanceChange = mode === "BUY" ? -orderValue : orderValue;
        await UserModel.findByIdAndUpdate(userId, {
            $inc: { balance: balanceChange },
            $push: { orders: { orderId: newOrder._id, name, qty: parsedQty, price: parsedPrice, mode, status: "OPEN", time: newOrder.createdAt } }
        });

        if (mode === "BUY") {
            const existing = await HoldingsModel.findOne({ name, userId });
            if (existing) {
                const newQty = existing.qty + parsedQty;
                const newAvg = ((existing.avg * existing.qty) + (parsedPrice * parsedQty)) / newQty;
                const net = (((parsedPrice - newAvg) / newAvg) * 100).toFixed(2);
                await HoldingsModel.findByIdAndUpdate(existing._id, {
                    qty: newQty, avg: parseFloat(newAvg.toFixed(2)), price: parsedPrice,
                    net: (net >= 0 ? "+" : "") + net + "%", isLoss: parsedPrice < newAvg,
                });
            } else {
                await HoldingsModel.create({ name, qty: parsedQty, avg: parsedPrice, price: parsedPrice, net: "0.00%", day: "0.00%", isLoss: false, userId });
            }
        }

        if (mode === "SELL") {
            const existing = await HoldingsModel.findOne({ name, userId });
            if (existing) {
                const buyAvg = existing.avg; // original buy price
                const newQty = existing.qty - parsedQty;
                if (newQty <= 0) await HoldingsModel.findByIdAndDelete(existing._id);
                else await HoldingsModel.findByIdAndUpdate(existing._id, { qty: newQty });

                const existingPos = await PositionsModel.findOne({ name, userId });
                if (existingPos) {
                    const newPosQty = existingPos.qty + parsedQty;
                    const newPosAvg = ((existingPos.avg * existingPos.qty) + (buyAvg * parsedQty)) / newPosQty;
                    await PositionsModel.findByIdAndUpdate(existingPos._id, {
                        qty: newPosQty,
                        avg: parseFloat(newPosAvg.toFixed(2)),
                        price: parsedPrice,
                        isLoss: parsedPrice < newPosAvg,
                    });
                } else {
                    await PositionsModel.create({
                        product: "CNC", name, qty: parsedQty,
                        avg: buyAvg,
                        price: parsedPrice,
                        net: "0.00%", day: "0.00%",
                        isLoss: parsedPrice < buyAvg,
                        userId,
                    });
                }
            }
        }

        res.json({ message: "Order placed successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error placing order" });
    }
});

app.delete('/cancelOrder/:id', verifyToken, async (req, res) => {
    try {
        const order = await OrdersModel.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        if (!order) return res.status(404).json({ message: "Order not found" });
        await UserModel.findByIdAndUpdate(req.user.id, { $pull: { orders: { orderId: order._id } } });
        res.json({ message: "Order cancelled" });
    } catch (err) {
        res.status(500).json({ message: "Error cancelling order" });
    }
});

app.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: "All fields are required" });
        const existing = await UserModel.findOne({ email });
        if (existing) return res.status(400).json({ message: "Email already registered" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new UserModel({ name, email, password: hashedPassword });
        await user.save();
        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
        res.json({ message: "Account created successfully", token, user: { name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: "Registration failed" });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        if (!user) return res.status(401).json({ message: "Invalid email or password" });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });
        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
        res.json({ message: "Login successful", token, user: { name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: "Login failed" });
    }
});

app.post('/createTicket', async (req, res) => {
    try {
        const { name, email, topic, message } = req.body;
        if (!name || !email || !topic || !message) return res.status(400).json({ message: "All fields are required" });
        const ticket = new TicketModel({ name, email, topic, message });
        await ticket.save();
        res.json({ message: "Ticket created successfully" });
    } catch (err) {
        res.status(500).json({ message: "Failed to create ticket" });
    }
});

app.post('/ticket', verifyToken, async (req, res) => {
    try {
        const { topic, message } = req.body;
        if (!topic || !message) return res.status(400).json({ message: "All fields are required" });
        const user = await UserModel.findById(req.user.id).select("name email");
        const ticket = new TicketModel({ name: user.name, email: user.email, topic, message, userId: req.user.id });
        await ticket.save();
        res.json({ message: "Ticket created successfully", ticket });
    } catch (err) {
        res.status(500).json({ message: "Failed to create ticket" });
    }
});

app.get('/myTickets', verifyToken, async (req, res) => {
    try {
        const tickets = await TicketModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch tickets" });
    }
});

app.patch('/ticket/:id/close', verifyToken, async (req, res) => {
    try {
        const ticket = await TicketModel.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { status: "CLOSED" },
            { new: true }
        );
        if (!ticket) return res.status(404).json({ message: "Ticket not found" });
        res.json({ message: "Ticket closed", ticket });
    } catch (err) {
        res.status(500).json({ message: "Failed to close ticket" });
    }
});

// --- Add Funds (simulated payment) ---
app.post('/addFunds', verifyToken, async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount < 100)
            return res.status(400).json({ message: "Minimum amount is ₹100" });
        await UserModel.findByIdAndUpdate(req.user.id, {
            $inc: { balance: Number(amount), addedFunds: Number(amount) }
        });
        res.json({ message: "₹" + Number(amount).toLocaleString("en-IN") + " added successfully!" });
    } catch (err) {
        res.status(500).json({ message: "Failed to add funds" });
    }
});

// --- Withdraw Funds ---
app.post('/withdrawFunds', verifyToken, async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount < 100)
            return res.status(400).json({ message: "Minimum withdrawal is ₹100" });

        const user = await UserModel.findById(req.user.id).select("balance addedFunds");
        const withdrawable = user.addedFunds || 0;

        if (amount > withdrawable)
            return res.status(400).json({ message: "Withdrawable amount is ₹" + withdrawable.toLocaleString("en-IN") + ". You can only withdraw funds you added." });
        if (amount > user.balance)
            return res.status(400).json({ message: "Insufficient balance." });

        await UserModel.findByIdAndUpdate(req.user.id, {
            $inc: { balance: -Number(amount), addedFunds: -Number(amount) }
        });
        res.json({ message: "₹" + Number(amount).toLocaleString("en-IN") + " withdrawn successfully!" });
    } catch (err) {
        res.status(500).json({ message: "Withdrawal failed" });
    }
});

app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
    mongoose.connect(url, { tlsAllowInvalidCertificates: true, tlsAllowInvalidHostnames: true })
        .then(() => console.log("DB connected"));
});
