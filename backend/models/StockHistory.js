const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
    change: { type: Number, required: true }, // positive = added, negative = removed
    reason: {
      type: String,
      enum: ['order_placed', 'order_cancelled', 'admin_adjustment', 'restock'],
      required: true,
    },
    resultingStock: { type: Number, required: true },
    note: { type: String, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockHistory', stockHistorySchema);
