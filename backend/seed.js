const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Procurement = require('./models/Procurement');
const Sale = require('./models/Sale');
const InventoryLog = require('./models/InventoryLog');
const CashierBalancing = require('./models/CashierBalancing');
const { Counter } = require('./models/Counter');

const seedDatabase = async () => {
  // Clear existing collections
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Procurement.deleteMany({}),
    Sale.deleteMany({}),
    InventoryLog.deleteMany({}),
    CashierBalancing.deleteMany({}),
    Counter.deleteMany({})
  ]);

  console.log('Cleared existing data.');

  // Create Users
  const director = await User.create({
    username: 'director',
    password: 'Director@123',
    name: 'Jane Doe',
    role: 'Director',
    branch: 'Headquarters'
  });

  const manager = await User.create({
    username: 'manager',
    password: 'Manager@123',
    name: 'John Smith',
    role: 'BranchManager',
    branch: 'Main Branch'
  });

  const agent = await User.create({
    username: 'agent',
    password: 'Agent@123',
    name: 'Alice Williams',
    role: 'SalesAgent',
    branch: 'Main Branch'
  });

  console.log('Created Users.');

  // Create Categories
  const beverages = await Category.create({ name: 'Beverages', description: 'Soft drinks, juices, water, energy drinks' });
  const snacks = await Category.create({ name: 'Snacks & Confectionery', description: 'Chips, biscuits, chocolates, sweets' });
  const dairy = await Category.create({ name: 'Dairy & Eggs', description: 'Milk, cheese, butter, yogurt, eggs' });
  const personalCare = await Category.create({ name: 'Personal Care', description: 'Soaps, shampoos, toothpaste, cosmetics' });

  console.log('Created Categories.');

  // Create Products
  const coke = await Product.create({
    category: beverages._id,
    name: 'Coca Cola 500ml',
    description: 'Refreshing carbonated soft drink',
    costPrice: 1.0,
    sellingPrice: 1.5,
    qtyAvailable: 50,
    reorderLevel: 15,
    barcodes: ['123456789012', 'coke-barcode']
  });

  const milk = await Product.create({
    category: dairy._id,
    name: 'Fresh Milk 1L',
    description: 'Full cream pasteurized milk',
    costPrice: 1.6,
    sellingPrice: 2.2,
    qtyAvailable: 8,
    reorderLevel: 10,
    barcodes: ['987654321098']
  });

  const chips = await Product.create({
    category: snacks._id,
    name: 'Potato Chips Salted 150g',
    description: 'Crispy salted potato chips',
    costPrice: 2.0,
    sellingPrice: 3.0,
    qtyAvailable: 0,
    reorderLevel: 5,
    barcodes: ['555555555555']
  });

  const shampoo = await Product.create({
    category: personalCare._id,
    name: 'Anti-Dandruff Shampoo 400ml',
    description: 'Daily hair care shampoo',
    costPrice: 4.0,
    sellingPrice: 5.5,
    qtyAvailable: 25,
    reorderLevel: 5,
    barcodes: ['444444444444']
  });

  console.log('Created Products.');

  // Create Procurements
  const proc1 = await Procurement.create({
    product: coke._id,
    supplierName: 'Coca-Cola Bottling Co.',
    quantityReceived: 50,
    costPrice: 1.0,
    branch: 'Main Branch'
  });

  const proc2 = await Procurement.create({
    product: shampoo._id,
    supplierName: 'Unilever Logistics',
    quantityReceived: 25,
    costPrice: 4.0,
    branch: 'Main Branch'
  });

  const proc3 = await Procurement.create({
    product: milk._id,
    supplierName: 'Local Dairy Farms',
    quantityReceived: 20,
    costPrice: 1.6,
    branch: 'Main Branch'
  });

  console.log('Created Procurements.');

  // Create Inventory Logs
  await InventoryLog.create([
    {
      product: coke._id,
      changeType: 'Procurement',
      quantityChanged: 50,
      previousQty: 0,
      newQty: 50,
      reason: `Initial stock procurement. Ref: ${proc1.procurementId}`,
      user: manager._id
    },
    {
      product: shampoo._id,
      changeType: 'Procurement',
      quantityChanged: 25,
      previousQty: 0,
      newQty: 25,
      reason: `Initial stock procurement. Ref: ${proc2.procurementId}`,
      user: manager._id
    },
    {
      product: milk._id,
      changeType: 'Procurement',
      quantityChanged: 20,
      previousQty: 0,
      newQty: 20,
      reason: `Initial stock procurement. Ref: ${proc3.procurementId}`,
      user: manager._id
    }
  ]);

  // Create Sales (yesterday and today)
  const sale1 = await Sale.create({
    items: [
      { product: coke._id, quantity: 4, unitPrice: coke.sellingPrice, subtotal: 6.0 },
      { product: shampoo._id, quantity: 1, unitPrice: shampoo.sellingPrice, subtotal: 5.5 }
    ],
    totalAmount: 11.5,
    amountPaid: 15.0,
    changeDue: 3.5,
    salesAgent: agent._id,
    branch: 'Main Branch',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000)
  });

  const sale2 = await Sale.create({
    items: [
      { product: coke._id, quantity: 2, unitPrice: coke.sellingPrice, subtotal: 3.0 },
      { product: milk._id, quantity: 12, unitPrice: milk.sellingPrice, subtotal: 26.4 }
    ],
    totalAmount: 29.4,
    amountPaid: 30.0,
    changeDue: 0.6,
    salesAgent: agent._id,
    branch: 'Main Branch',
    date: new Date()
  });

  await InventoryLog.create([
    {
      product: coke._id,
      changeType: 'Sale',
      quantityChanged: -4,
      previousQty: 50,
      newQty: 46,
      reason: `Sold in Transaction. Ref: ${sale1.saleId}`,
      user: agent._id,
      date: sale1.date
    },
    {
      product: shampoo._id,
      changeType: 'Sale',
      quantityChanged: -1,
      previousQty: 25,
      newQty: 24,
      reason: `Sold in Transaction. Ref: ${sale1.saleId}`,
      user: agent._id,
      date: sale1.date
    },
    {
      product: coke._id,
      changeType: 'Sale',
      quantityChanged: -2,
      previousQty: 46,
      newQty: 44,
      reason: `Sold in Transaction. Ref: ${sale2.saleId}`,
      user: agent._id,
      date: sale2.date
    },
    {
      product: milk._id,
      changeType: 'Sale',
      quantityChanged: -12,
      previousQty: 20,
      newQty: 8,
      reason: `Sold in Transaction. Ref: ${sale2.saleId}`,
      user: agent._id,
      date: sale2.date
    }
  ]);

  console.log('Created Sales.');

  // Create cashier balancing
  await CashierBalancing.create({
    cashier: agent._id,
    date: new Date(Date.now() - 24 * 60 * 60 * 1000),
    totalSalesAmount: 11.5,
    cashSubmitted: 11.5,
    variance: 0.0,
    status: 'Approved',
    approvedBy: manager._id,
    notes: 'Balanced and verified yesterday cashier records'
  });

  await CashierBalancing.create({
    cashier: agent._id,
    date: new Date(),
    totalSalesAmount: 29.4,
    cashSubmitted: 30.0,
    variance: 0.6,
    status: 'Pending',
    notes: 'Submitted cash. 0.60 surplus.'
  });

  console.log('Created Cashier Balancings.');
};

module.exports = seedDatabase;

if (require.main === module) {
  const dotenv = require('dotenv');
  dotenv.config();
  const dbUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/crown_retail';
  mongoose.connect(dbUri)
    .then(async () => {
      console.log('Seeding database manually...');
      await seedDatabase();
      console.log('Database seeding finished.');
      process.exit(0);
    })
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}
