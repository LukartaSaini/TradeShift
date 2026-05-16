const { Schema } = require("mongoose");

const UserSchema = new Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    balance: { type: Number, default: 100000 },
    addedFunds: { type: Number, default: 0 }, // tracks only user-added funds (withdrawable)
    orders: [
        {
            orderId: { type: Schema.Types.ObjectId, ref: "Order" },
            name: String,
            qty: Number,
            price: Number,
            mode: String,
            status: String,
            time: { type: Date, default: Date.now },
        }
    ],
}, { timestamps: true });

module.exports = { UserSchema };
