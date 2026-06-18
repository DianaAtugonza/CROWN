const Sale = require('../models/Sale');
const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

exports.createSale = async (req, res) => {
  const { items, amountPaid } = req.body;
  try {
    if (!items || items.length === 0 || amountPaid === undefined) {
      return res.status(400).json({ message: 'Items and Amount Paid are required' });
    }
    
    let totalAmount = 0;
    const saleItems = [];
    const stockUpdates = [];
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      if (product.status === 'Inactive') {
        return res.status(400).json({ message: `Product ${product.name} is currently inactive and cannot be sold` });
      }
      if (product.qtyAvailable < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for product ${product.name}. Available: ${product.qtyAvailable}, Requested: ${item.quantity}` 
        });
      }
      
      const subtotal = product.sellingPrice * item.quantity;
      totalAmount += subtotal;
      
      saleItems.push({
        product: product._id,
        quantity: item.quantity,
        unitPrice: product.sellingPrice,
        subtotal
      });
      
      stockUpdates.push({
        product,
        quantity: item.quantity,
        previousQty: product.qtyAvailable,
        newQty: product.qtyAvailable - item.quantity
      });
    }
    
    if (amountPaid < totalAmount) {
      return res.status(400).json({ 
        message: `Insufficient payment. Total is ${totalAmount}, Paid: ${amountPaid}` 
      });
    }
    
    const changeDue = amountPaid - totalAmount;
    
    // Create the Sale
    const sale = await Sale.create({
      items: saleItems,
      totalAmount,
      amountPaid,
      changeDue,
      salesAgent: req.user._id,
      branch: req.user.branch || 'Main Branch'
    });
    
    // Perform stock reductions and log inventory adjustments
    for (const update of stockUpdates) {
      const { product, quantity, previousQty, newQty } = update;
      product.qtyAvailable = newQty;
      await product.save();
      
      await InventoryLog.create({
        product: product._id,
        changeType: 'Sale',
        quantityChanged: -quantity,
        previousQty,
        newQty,
        reason: `Sold in Transaction. Sale Ref: ${sale.saleId}`,
        user: req.user._id
      });
    }
    
    const populatedSale = await Sale.findById(sale._id)
      .populate('items.product', 'name productId sellingPrice')
      .populate('salesAgent', 'name username branch');
      
    res.status(201).json(populatedSale);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getSales = async (req, res) => {
  try {
    let salesQuery = {};
    if (req.user.role === 'SalesAgent') {
      salesQuery = { salesAgent: req.user._id };
    }
    
    const sales = await Sale.find(salesQuery)
      .populate('items.product', 'name productId sellingPrice')
      .populate('salesAgent', 'name username branch')
      .sort({ createdAt: -1 });
      
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getSaleById = async (req, res) => {
  const { id } = req.params;
  try {
    const sale = await Sale.findById(id)
      .populate('items.product', 'name productId sellingPrice')
      .populate('salesAgent', 'name username branch');
      
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    
    if (req.user.role === 'SalesAgent' && sale.salesAgent._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: You cannot view this sale' });
    }
    
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
