const express = require('express');
const router = express.Router();
const { createSale, getSales, getSaleById } = require('../controllers/saleController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.route('/')
  .get(getSales)
  .post(authorize('SalesAgent'), createSale);

router.route('/:id')
  .get(getSaleById);

module.exports = router;
