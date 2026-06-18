const Procurement = require('../models/Procurement');
const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

exports.createProcurement = async (req, res) => {
  const { productId, supplierName, quantityReceived, costPrice, branch, dateReceived } = req.body;
  try {
    if (!productId || !supplierName || !quantityReceived || costPrice === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const previousQty = product.qtyAvailable;
    const newQty = previousQty + Number(quantityReceived);
    
    const procurement = await Procurement.create({
      product: productId,
      supplierName,
      quantityReceived: Number(quantityReceived),
      costPrice: Number(costPrice),
      branch: branch || 'Main Branch',
      dateReceived: dateReceived || Date.now()
    });
    
    // Update product stock and cost price
    product.qtyAvailable = newQty;
    product.costPrice = Number(costPrice);
    await product.save();
    
    // Log the inventory adjustment
    await InventoryLog.create({
      product: productId,
      changeType: 'Procurement',
      quantityChanged: Number(quantityReceived),
      previousQty,
      newQty,
      reason: `Procured from supplier: ${supplierName}. Ref: ${procurement.procurementId}`,
      user: req.user._id
    });
    
    const populated = await Procurement.findById(procurement._id).populate('product', 'name productId costPrice sellingPrice');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProcurements = async (req, res) => {
  try {
    const procurements = await Procurement.find({}).populate('product', 'name productId costPrice sellingPrice');
    res.json(procurements);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
