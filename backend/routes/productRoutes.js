const express = require('express');
const router = express.Router();
const { createProduct, getProducts, getProductById, updateProduct, updateProductPrices, deleteProduct } = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.route('/')
  .get(getProducts)
  .post(authorize('BranchManager'), createProduct);

router.route('/:id')
  .get(getProductById)
  .put(authorize('BranchManager'), updateProduct)
  .delete(authorize('BranchManager'), deleteProduct);

router.route('/:id/price')
  .put(authorize('BranchManager'), updateProductPrices);

module.exports = router;
