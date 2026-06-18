const mongoose = require('mongoose');
const { getNextSequenceValue } = require('./Counter');

const CashierBalancingSchema = new mongoose.Schema({
  balancingId: {
    type: String,
    unique: true
  },
  cashier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  totalSalesAmount: {
    type: Number,
    required: true
  },
  cashSubmitted: {
    type: Number,
    required: true
  },
  variance: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved'],
    default: 'Pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

CashierBalancingSchema.pre('save', async function (next) {
  if (!this.balancingId) {
    try {
      const seq = await getNextSequenceValue('balancingId');
      this.balancingId = `BAL-${String(seq).padStart(4, '0')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('CashierBalancing', CashierBalancingSchema);
