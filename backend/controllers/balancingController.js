const Sale = require('../models/Sale');
const CashierBalancing = require('../models/CashierBalancing');
const User = require('../models/User');

exports.getCashierSalesSummary = async (req, res) => {
  const { date } = req.query; // format: YYYY-MM-DD
  try {
    const filterDate = date ? new Date(date) : new Date();
    const start = new Date(filterDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filterDate);
    end.setHours(23, 59, 59, 999);
    
    const cashiers = await User.find({ role: 'SalesAgent' }).select('name username branch status');
    const summary = [];
    
    for (const cashier of cashiers) {
      const sales = await Sale.find({
        salesAgent: cashier._id,
        date: { $gte: start, $lte: end }
      });
      
      const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
      const totalTransactions = sales.length;
      
      const balancing = await CashierBalancing.findOne({
        cashier: cashier._id,
        date: { $gte: start, $lte: end }
      }).populate('approvedBy', 'name');
      
      summary.push({
        cashier,
        totalSalesAmount,
        totalTransactions,
        balancing: balancing || null
      });
    }
    
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.submitBalancing = async (req, res) => {
  const { cashierId, date, cashSubmitted, notes } = req.body;
  try {
    if (!cashierId || !date || cashSubmitted === undefined) {
      return res.status(400).json({ message: 'Cashier ID, Date, and Cash Submitted are required' });
    }
    
    const filterDate = new Date(date);
    const start = new Date(filterDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filterDate);
    end.setHours(23, 59, 59, 999);
    
    const cashier = await User.findById(cashierId);
    if (!cashier || cashier.role !== 'SalesAgent') {
      return res.status(400).json({ message: 'Invalid cashier specified' });
    }
    
    const sales = await Sale.find({
      salesAgent: cashierId,
      date: { $gte: start, $lte: end }
    });
    const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    const variance = Number(cashSubmitted) - totalSalesAmount;
    
    let balancing = await CashierBalancing.findOne({
      cashier: cashierId,
      date: { $gte: start, $lte: end }
    });
    
    if (balancing) {
      balancing.cashSubmitted = Number(cashSubmitted);
      balancing.variance = variance;
      balancing.notes = notes || balancing.notes;
      balancing.status = 'Pending';
      balancing.approvedBy = undefined;
      await balancing.save();
    } else {
      balancing = await CashierBalancing.create({
        cashier: cashierId,
        date: start,
        totalSalesAmount,
        cashSubmitted: Number(cashSubmitted),
        variance,
        status: 'Pending',
        notes
      });
    }
    
    const populated = await CashierBalancing.findById(balancing._id).populate('cashier', 'name username');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.approveBalancing = async (req, res) => {
  const { id } = req.params;
  try {
    const balancing = await CashierBalancing.findById(id);
    if (!balancing) {
      return res.status(404).json({ message: 'Balancing record not found' });
    }
    
    balancing.status = 'Approved';
    balancing.approvedBy = req.user._id;
    await balancing.save();
    
    const populated = await CashierBalancing.findById(balancing._id)
      .populate('cashier', 'name username')
      .populate('approvedBy', 'name username');
      
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getBalancingHistory = async (req, res) => {
  try {
    const history = await CashierBalancing.find({})
      .populate('cashier', 'name username branch')
      .populate('approvedBy', 'name username')
      .sort({ date: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
