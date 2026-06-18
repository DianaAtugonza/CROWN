const mongoose = require('mongoose');
const { getNextSequenceValue } = require('./Counter');

const CategorySchema = new mongoose.Schema({
  categoryId: {
    type: String,
    unique: true
  },
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

CategorySchema.pre('save', async function (next) {
  if (!this.categoryId) {
    try {
      const seq = await getNextSequenceValue('categoryId');
      this.categoryId = `CAT-${String(seq).padStart(4, '0')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('Category', CategorySchema);
