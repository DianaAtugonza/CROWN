const express = require('express');
const router = express.Router();
const { 
  getDailySalesReport, 
  getInventoryReport, 
  getProcurementReport, 
  getCashierBalancingReport, 
  getCompanyPerformanceReport 
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/daily-sales', authorize('BranchManager', 'Director'), getDailySalesReport);
router.get('/inventory', authorize('BranchManager', 'Director'), getInventoryReport);
router.get('/procurements', authorize('BranchManager', 'Director'), getProcurementReport);
router.get('/cashier-balancing', authorize('BranchManager', 'Director'), getCashierBalancingReport);
router.get('/company-performance', authorize('Director', 'BranchManager'), getCompanyPerformanceReport); // Allow manager to see performance too if desired, but let's restrict to Director and Manager as it's company wide. Wait, SRS: "Directors shall only view consolidated company information". Let's allow Director and BranchManager to view it, but keep it read-only.

module.exports = router;
