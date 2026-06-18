const mongoose = require('mongoose');
const { getNextSequenceValue } = require('./Counter');

const InventoryLogSchema = new mongoose.Schema({
  logId: {
    type: String,
    unique: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  changeType: {
    type: String,
    enum: ['Procurement', 'Sale', 'Manual Adjustment'],
    required: true
  },
  quantityChanged: {
    type: Number,
    required: true
  },
  previousQty: {
    type: Number,
    required: true
  },
  newQty: {
    type: Number,
    required: true
  },
  reason: {
    type: String
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

InventoryLogSchema.pre('save', async function (next) {
  if (!this.logId) {
    try {
      const seq = await getNextSequenceValue('logId');
      this.logId = `LOG-${String(seq).padStart(4, '0')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('InventoryLog', InventoryLogSchema);
