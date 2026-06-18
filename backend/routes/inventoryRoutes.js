const express = require('express');
const router = express.Router();
const { getInventory, adjustStock, getInventoryHistory, getLowStock } = require('../controllers/inventoryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getInventory);
router.post('/adjust', authorize('BranchManager'), adjustStock);
router.get('/history', authorize('BranchManager', 'Director'), getInventoryHistory);
router.get('/low-stock', authorize('BranchManager'), getLowStock);

module.exports = router;
