const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const { authenticate } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/rbacMiddleware');
const { PERMISSIONS } = require('../constants');

// Public CMS
router.get('/', contentController.getContentPages);
router.get('/:slug', contentController.getContentBySlug);

// Admin CMS
router.get(
  '/admin/all',
  authenticate,
  requirePermission(PERMISSIONS.CONTENT_VIEW, PERMISSIONS.CONTENT_MANAGE),
  contentController.getAdminContentPages
);

router.post(
  '/',
  authenticate,
  requirePermission(PERMISSIONS.CONTENT_MANAGE),
  contentController.upsertContent
);

router.delete(
  '/:id',
  authenticate,
  requirePermission(PERMISSIONS.CONTENT_MANAGE),
  contentController.deleteContent
);

module.exports = router;

