const mongoose = require('mongoose');

const returnRequestSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItemId: { type: mongoose.Schema.Types.ObjectId, required: true }, // references Order.items._id
    requestedAction: { type: String, enum: ['Return', 'Exchange'], required: true },
    reason: { type: String, required: true },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Requested', 'Approved', 'Rejected', 'Received', 'Completed'],
      default: 'Requested',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReturnRequest', returnRequestSchema);
