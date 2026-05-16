const { Schema } = require("mongoose");

const TicketSchema = new Schema({
    name: String,
    email: String,
    topic: String,
    message: String,
    status: { type: String, default: "OPEN" },
    userId: { type: Schema.Types.ObjectId, ref: "user", default: null },
}, { timestamps: true });

module.exports = { TicketSchema };
