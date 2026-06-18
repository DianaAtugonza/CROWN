const mongoose = require('mongoose');
const { getNextSequenceValue } = require('./Counter');

const ProcurementSchema = new mongoose.Schema({
  procurementId: {
    type: String,
    unique: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  supplierName: {
    type: String,
    required: true,
    trim: true
  },
  quantityReceived: {
    type: Number,
    required: true,
    min: 1
  },
  costPrice: {
    type: Number,
    required: true,
    min: 0
  },
  branch: {
    type: String,
    default: 'Main Branch'
  },
  dateReceived: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

ProcurementSchema.pre('save', async function (next) {
  if (!this.procurementId) {
    try {
      const seq = await getNextSequenceValue('procurementId');
      this.procurementId = `PRC-${String(seq).padStart(4, '0')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('Procurement', ProcurementSchema);
