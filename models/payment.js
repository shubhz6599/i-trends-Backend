const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    order_id: { type: String, required: true, index: true },
    payment_id: { type: String, required: true, unique: true },
    signature: String,
    amount: Number,
    status: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payment', paymentSchema);
