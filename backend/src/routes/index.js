const express = require('express');
const router = express.Router();
const {
  PROPERTY_DATA_FORMAT,
  COMPANY_DETAILS_FORMAT,
  DYNAMIC_FILTER_MATRIX,
} = require('../constants');
const { sendSuccess } = require('../utils/response');

const authRoutes = require('./authRoutes');
const propertyRoutes = require('./propertyRoutes');
const enquiryRoutes = require('./enquiryRoutes');
const siteVisitRoutes = require('./siteVisitRoutes');
const localityRoutes = require('./localityRoutes');
const projectRoutes = require('./projectRoutes');
const builderRoutes = require('./builderRoutes');
const agentRoutes = require('./agentRoutes');
const savedRoutes = require('./savedRoutes');
const adminRoutes = require('./adminRoutes');
const toolsRoutes = require('./toolsRoutes');
const contentRoutes = require('./contentRoutes');
const notificationRoutes = require('./notificationRoutes');
const uploadRoutes = require('./uploadRoutes');
const contactRoutes = require('./contactRoutes');

// API Health Check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    platform: 'Zameen Par Real Estate Platform API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Standardized Format Templates & Dynamic Filter Matrix (Public)
router.get('/templates/formats', (req, res) => {
  return sendSuccess(res, 'Standardized Zameen Par formats retrieved', {
    propertyDataFormat: PROPERTY_DATA_FORMAT,
    companyDetailsFormat: COMPANY_DETAILS_FORMAT,
    dynamicFilterMatrix: DYNAMIC_FILTER_MATRIX,
  });
});

// Modular v1 routes
router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/site-visits', siteVisitRoutes);
router.use('/localities', localityRoutes);
router.use('/projects', projectRoutes);
router.use('/builders', builderRoutes);
router.use('/agents', agentRoutes);
router.use('/me/saved', savedRoutes);
router.use('/admin', adminRoutes);
router.use('/tools', toolsRoutes);
router.use('/content', contentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/upload', uploadRoutes);
router.use('/contact', contactRoutes);

module.exports = router;

