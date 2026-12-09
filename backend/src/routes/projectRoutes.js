const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate, optionalAuth } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/rbacMiddleware');
const { PERMISSIONS } = require('../constants');

// Public (with optionalAuth so staff receives full unit verification details)
router.get('/', optionalAuth, projectController.getProjects);
router.get('/:slug', optionalAuth, projectController.getProjectBySlug);
router.get('/:id/properties', optionalAuth, projectController.getProjectProperties);

// Admin & Content Editors
router.post('/', authenticate, requirePermission(PERMISSIONS.PROJECTS_MANAGE, PERMISSIONS.CONTENT_MANAGE), projectController.createOrUpdateProject);
router.put('/:id', authenticate, requirePermission(PERMISSIONS.PROJECTS_MANAGE, PERMISSIONS.CONTENT_MANAGE), projectController.createOrUpdateProject);
router.patch('/:id', authenticate, requirePermission(PERMISSIONS.PROJECTS_MANAGE, PERMISSIONS.CONTENT_MANAGE), projectController.createOrUpdateProject);
router.delete('/:id', authenticate, requirePermission(PERMISSIONS.PROJECTS_DELETE, PERMISSIONS.PROJECTS_MANAGE), projectController.deleteProject);

module.exports = router;

