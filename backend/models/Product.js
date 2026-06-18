const mongoose = require('mongoose');
const { getNextSequenceValue } = require('./Counter');

const ProductSchema = new mongoose.Schema({
  productId: {
    type: String,
    unique: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String
  },
  costPrice: {
    type: Number,
    required: true,
    min: 0
  },
  sellingPrice: {
    type: Number,
    required: true,
    min: 0
  },
  qtyAvailable: {
    type: Number,
    default: 0,
    min: 0
  },
  reorderLevel: {
    type: Number,
    default: 10,
    min: 0
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  barcodes: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

ProductSchema.pre('save', async function (next) {
  if (!this.productId) {
    try {
      const seq = await getNextSequenceValue('productId');
      this.productId = `PRD-${String(seq).padStart(4, '0')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('Product', ProductSchema);
