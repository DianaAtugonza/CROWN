const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

exports.getInventory = async (req, res) => {
  try {
    const inventory = await Product.find({}).populate('category', 'name categoryId');
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.adjustStock = async (req, res) => {
  const { productId, adjustmentQuantity, reason } = req.body;
  try {
    if (!productId || adjustmentQuantity === undefined || !reason) {
      return res.status(400).json({ message: 'Product ID, Adjustment Quantity and Reason are required' });
    }
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const previousQty = product.qtyAvailable;
    const newQty = previousQty + Number(adjustmentQuantity);
    
    if (newQty < 0) {
      return res.status(400).json({ message: `Adjustment would result in negative stock (${newQty}). Current stock is ${previousQty}.` });
    }
    
    product.qtyAvailable = newQty;
    await product.save();
    
    // Log the manual adjustment
    const log = await InventoryLog.create({
      product: productId,
      changeType: 'Manual Adjustment',
      quantityChanged: Number(adjustmentQuantity),
      previousQty,
      newQty,
      reason,
      user: req.user._id
    });
    
    const populatedLog = await InventoryLog.findById(log._id)
      .populate('product', 'name productId')
      .populate('user', 'name role');
      
    res.json({ product, log: populatedLog });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getInventoryHistory = async (req, res) => {
  try {
    const logs = await InventoryLog.find({})
      .populate('product', 'name productId')
      .populate('user', 'name role')
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getLowStock = async (req, res) => {
  try {
    // Find active products where available stock is <= reorderLevel
    const products = await Product.find({
      status: 'Active',
      $expr: { $lte: ['$qtyAvailable', '$reorderLevel'] }
    }).populate('category', 'name categoryId');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
