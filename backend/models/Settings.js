const mongoose = require('mongoose');

// Single-document collection: the whole store configuration lives in one record so the
// admin can change business behavior (shipping fee, WhatsApp number, announcement bar,
// etc.) without ever touching source code, per the "owner should not need to edit
// source code" requirement.
const settingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: 'main', unique: true },

    storeName: { type: String, default: 'HEDONS' },
    storeEmail: { type: String, default: '' },
    storePhone: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' }, // digits only, e.g. "923001234567"

    announcementBar: { type: String, default: 'Free delivery on orders above PKR 4,999' },

    shippingFee: { type: Number, default: 250, min: 0 },
    freeShippingThreshold: { type: Number, default: 5000, min: 0 },
    deliveryEstimate: { type: String, default: '3-6 working days across Pakistan' },

    lowStockThreshold: { type: Number, default: 5, min: 0 },

    returnPolicy: {
      type: String,
      default: 'Exchange or return within 7 days of delivery. Item must be unused with tags attached.',
    },

    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      tiktok: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
