const Product = require('../models/Product');
const Category = require('../models/Category');

exports.createProduct = async (req, res) => {
  const { categoryId, name, description, costPrice, sellingPrice, qtyAvailable, reorderLevel, status, barcodes } = req.body;
  try {
    if (!categoryId || !name || costPrice === undefined || sellingPrice === undefined) {
      return res.status(400).json({ message: 'Category, Name, Cost Price and Selling Price are required' });
    }
    
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Category not found. A product must belong to an existing category.' });
    }
    
    const product = await Product.create({
      category: categoryId,
      name,
      description,
      costPrice,
      sellingPrice,
      qtyAvailable: qtyAvailable || 0,
      reorderLevel: reorderLevel !== undefined ? reorderLevel : 10,
      status: status || 'Active',
      barcodes: barcodes || []
    });
    
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find({}).populate('category', 'name categoryId');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findById(id).populate('category', 'name categoryId');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { categoryId, name, description, costPrice, sellingPrice, qtyAvailable, reorderLevel, status, barcodes } = req.body;
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    if (categoryId) {
      const category = await Category.findById(categoryId);
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      product.category = categoryId;
    }
    
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (costPrice !== undefined) product.costPrice = costPrice;
    if (sellingPrice !== undefined) product.sellingPrice = sellingPrice;
    if (qtyAvailable !== undefined) product.qtyAvailable = qtyAvailable;
    if (reorderLevel !== undefined) product.reorderLevel = reorderLevel;
    if (status !== undefined) product.status = status;
    if (barcodes !== undefined) product.barcodes = barcodes;
    
    await product.save();
    
    const updatedProduct = await Product.findById(id).populate('category', 'name categoryId');
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProductPrices = async (req, res) => {
  const { id } = req.params;
  const { costPrice, sellingPrice } = req.body;
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    if (costPrice !== undefined) product.costPrice = costPrice;
    if (sellingPrice !== undefined) product.sellingPrice = sellingPrice;
    
    await product.save();
    
    const updatedProduct = await Product.findById(id).populate('category', 'name categoryId');
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    await Product.findByIdAndDelete(id);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
