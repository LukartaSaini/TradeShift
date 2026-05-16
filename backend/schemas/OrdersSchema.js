const { Schema } = require("mongoose");

const OrdersSchema = new Schema({
    name: String,
    qty: Number,
    price: Number,
    mode: String,
    status: { type: String, default: "OPEN" }, // OPEN, COMPLETE, CANCELLED
    userId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

module.exports = { OrdersSchema };
