const express = require('express');
const router = express.Router();
const { getCashierSalesSummary, submitBalancing, approveBalancing, getBalancingHistory } = require('../controllers/balancingController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/summary', getCashierSalesSummary);
router.post('/submit', submitBalancing);
router.put('/:id/approve', authorize('BranchManager'), approveBalancing);
router.get('/history', authorize('BranchManager', 'Director'), getBalancingHistory);

module.exports = router;
