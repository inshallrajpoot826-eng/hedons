const mongoose = require('mongoose');
const slugify = require('slugify');

// One variant = a specific color + size combination with its own stock count.
const variantSchema = new mongoose.Schema(
  {
    color: { type: String, required: true },
    colorHex: { type: String, default: '#000000' },
    size: { type: String, required: true },
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, required: true },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    sku: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    shortDescription: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brand: { type: String, default: 'HEDONS' },

    price: { type: Number, required: true },
    salePrice: { type: Number, default: null },
    costPrice: { type: Number, default: null, select: false },

    images: [{ type: String }],
    variants: [variantSchema],

    lowStockThreshold: { type: Number, default: 5 },

    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    onSale: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    shippingInfo: {
      type: String,
      default: 'Delivered within 3-6 working days across Pakistan. Free shipping on orders above Rs. 5,000.',
    },
    returnInfo: {
      type: String,
      default: 'Exchange or return within 7 days of delivery. Item must be unused with tags attached.',
    },

    soldCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// BUGFIX: previously this ran unconditionally on every save() - including every stock
// decrement at checkout and every admin stock adjustment - which silently changed the
// product's public URL on nearly every write. It now only (re)generates the slug when
// the document is new or the name has actually changed.
productSchema.pre('validate', function (next) {
  if (this.name && (this.isNew || this.isModified('name'))) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Math.random().toString(36).slice(2, 7);
  }
  next();
});

productSchema.virtual('totalStock').get(function () {
  return this.variants.reduce((sum, v) => sum + v.stock, 0);
});

productSchema.virtual('colors').get(function () {
  return [...new Set(this.variants.map((v) => v.color))];
});

productSchema.virtual('sizes').get(function () {
  return [...new Set(this.variants.map((v) => v.size))];
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

productSchema.index({ name: 'text', description: 'text', sku: 'text' });

module.exports = mongoose.model('Product', productSchema);
