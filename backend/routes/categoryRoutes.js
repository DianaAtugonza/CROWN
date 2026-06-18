const express = require('express');
const router = express.Router();
const { createCategory, getCategories, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.route('/')
  .get(getCategories)
  .post(authorize('BranchManager'), createCategory);

router.route('/:id')
  .put(authorize('BranchManager'), updateCategory)
  .delete(authorize('BranchManager'), deleteCategory);

module.exports = router;
