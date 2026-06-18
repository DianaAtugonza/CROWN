const mongoose = require('mongoose');
const { getNextSequenceValue } = require('./Counter');

const SaleItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
});

const SaleSchema = new mongoose.Schema({
  saleId: {
    type: String,
    unique: true
  },
  items: [SaleItemSchema],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  amountPaid: {
    type: Number,
    required: true,
    min: 0
  },
  changeDue: {
    type: Number,
    default: 0
  },
  salesAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  branch: {
    type: String,
    default: 'Main Branch'
  },
  date: {
    type: Date,
    default: Date.now
  },
  receiptNumber: {
    type: String,
    unique: true
  }
}, {
  timestamps: true
});

SaleSchema.pre('save', async function (next) {
  try {
    if (!this.saleId) {
      const seqSale = await getNextSequenceValue('saleId');
      this.saleId = `SAL-${String(seqSale).padStart(4, '0')}`;
    }
    if (!this.receiptNumber) {
      const seqReceipt = await getNextSequenceValue('receiptNumber');
      this.receiptNumber = `REC-${String(seqReceipt).padStart(4, '0')}`;
    }
    next();
  } catch (err) {
    return next(err);
  }
});

module.exports = mongoose.model('Sale', SaleSchema);
