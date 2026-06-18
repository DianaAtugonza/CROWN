const express = require('express');
const router = express.Router();
const { createProcurement, getProcurements } = require('../controllers/procurementController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.route('/')
  .get(authorize('BranchManager', 'Director'), getProcurements)
  .post(authorize('BranchManager'), createProcurement);

module.exports = router;
