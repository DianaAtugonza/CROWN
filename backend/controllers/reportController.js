const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Procurement = require('../models/Procurement');
const CashierBalancing = require('../models/CashierBalancing');
const Category = require('../models/Category');

exports.getDailySalesReport = async (req, res) => {
  const { date } = req.query;
  try {
    const filterDate = date ? new Date(date) : new Date();
    const start = new Date(filterDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filterDate);
    end.setHours(23, 59, 59, 999);
    
    const sales = await Sale.find({
      date: { $gte: start, $lte: end }
    }).populate('items.product', 'name productId');
    
    let totalRevenue = 0;
    const itemsMap = {};
    
    sales.forEach(sale => {
      totalRevenue += sale.totalAmount;
      sale.items.forEach(item => {
        if (!item.product) return;
        const prodId = item.product._id.toString();
        if (!itemsMap[prodId]) {
          itemsMap[prodId] = {
            productId: item.product.productId,
            name: item.product.name,
            quantitySold: 0,
            revenue: 0
          };
        }
        itemsMap[prodId].quantitySold += item.quantity;
        itemsMap[prodId].revenue += item.subtotal;
      });
    });
    
    res.json({
      date: start,
      totalRevenue,
      totalTransactions: sales.length,
      itemsSold: Object.values(itemsMap)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getInventoryReport = async (req, res) => {
  try {
    const products = await Product.find({}).populate('category', 'name categoryId');
    
    let totalStockItems = 0;
    let totalValue = 0;
    const lowStock = [];
    const outOfStock = [];
    const items = [];
    
    products.forEach(p => {
      totalStockItems += p.qtyAvailable;
      totalValue += (p.qtyAvailable * p.costPrice);
      
      const itemData = {
        _id: p._id,
        productId: p.productId,
        name: p.name,
        category: p.category ? p.category.name : 'Uncategorized',
        categoryDetails: p.category,
        costPrice: p.costPrice,
        sellingPrice: p.sellingPrice,
        qtyAvailable: p.qtyAvailable,
        reorderLevel: p.reorderLevel,
        status: p.status
      };
      
      items.push(itemData);
      
      if (p.qtyAvailable === 0) {
        outOfStock.push(itemData);
      } else if (p.qtyAvailable <= p.reorderLevel) {
        lowStock.push(itemData);
      }
    });
    
    res.json({
      totalStockItems,
      totalValue,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      lowStock,
      outOfStock,
      items
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProcurementReport = async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    let query = {};
    if (startDate && endDate) {
      query.dateReceived = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const procurements = await Procurement.find(query)
      .populate('product', 'name productId costPrice sellingPrice')
      .sort({ dateReceived: -1 });
      
    const totalProcuredValue = procurements.reduce((sum, p) => sum + (p.quantityReceived * p.costPrice), 0);
    const totalQuantity = procurements.reduce((sum, p) => sum + p.quantityReceived, 0);
    
    res.json({
      totalProcuredValue,
      totalQuantity,
      procurements
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCashierBalancingReport = async (req, res) => {
  const { date } = req.query;
  try {
    const filterDate = date ? new Date(date) : new Date();
    const start = new Date(filterDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filterDate);
    end.setHours(23, 59, 59, 999);
    
    const balancings = await CashierBalancing.find({
      date: { $gte: start, $lte: end }
    }).populate('cashier', 'name username branch').populate('approvedBy', 'name');
    
    const totalSales = balancings.reduce((sum, b) => sum + b.totalSalesAmount, 0);
    const totalCash = balancings.reduce((sum, b) => sum + b.cashSubmitted, 0);
    const totalVariance = balancings.reduce((sum, b) => sum + b.variance, 0);
    
    res.json({
      totalSales,
      totalCash,
      totalVariance,
      balancings
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCompanyPerformanceReport = async (req, res) => {
  try {
    const sales = await Sale.find({});
    const totalSales = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    
    const products = await Product.find({});
    const totalInventoryValue = products.reduce((sum, p) => sum + (p.qtyAvailable * p.costPrice), 0);
    
    const procurements = await Procurement.find({});
    const totalProcurementValue = procurements.reduce((sum, p) => sum + (p.quantityReceived * p.costPrice), 0);
    
    const categorySales = {};
    const productSales = {};
    
    for (const sale of sales) {
      for (const item of sale.items) {
        const product = products.find(p => p._id.toString() === item.product.toString());
        if (!product) continue;
        
        const prodId = product._id.toString();
        const catId = product.category.toString();
        
        if (!productSales[prodId]) {
          productSales[prodId] = {
            productId: product.productId,
            name: product.name,
            quantity: 0,
            revenue: 0
          };
        }
        productSales[prodId].quantity += item.quantity;
        productSales[prodId].revenue += item.subtotal;
        
        if (!categorySales[catId]) {
          categorySales[catId] = {
            categoryObjectId: catId,
            quantity: 0,
            revenue: 0
          };
        }
        categorySales[catId].quantity += item.quantity;
        categorySales[catId].revenue += item.subtotal;
      }
    }
    
    const categories = await Category.find({});
    const formattedCategories = Object.values(categorySales).map(catSale => {
      const category = categories.find(c => c._id.toString() === catSale.categoryObjectId);
      return {
        categoryId: category ? category.categoryId : 'N/A',
        name: category ? category.name : 'Unknown',
        quantity: catSale.quantity,
        revenue: catSale.revenue
      };
    }).sort((a, b) => b.revenue - a.revenue);
    
    const formattedProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
      
    res.json({
      totalSales,
      totalInventoryValue,
      totalProcurementValue,
      topCategories: formattedCategories,
      topProducts: formattedProducts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
