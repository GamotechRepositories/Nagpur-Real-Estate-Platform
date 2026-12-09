const express = require('express');
const router = express.Router();
const {
  PROPERTY_DATA_FORMAT,
  COMPANY_DETAILS_FORMAT,
  DYNAMIC_FILTER_MATRIX,
} = require('../constants');
const { sendSuccess } = require('../utils/response');
const AppSettings = require('../models/AppSettings');
const Property = require('../models/Property');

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
router.get('/templates/formats', async (req, res, next) => {
  try {
    const [settings, customProps, cfLabels] = await Promise.all([
      AppSettings.findOne({ key: 'GENERAL_CONFIG' }).lean(),
      Property.find({
        status: 'LIVE',
        $or: [
          { customTransactionLabel: { $nin: ['', null] } },
          { customCategoryLabel: { $nin: ['', null] } },
          { customSubtypeLabel: { $nin: ['', null] } },
        ],
      })
        .select('purpose transactionType category landCategory customTransactionLabel customCategoryLabel customSubtypeLabel')
        .lean(),
      Property.distinct('customFields.label', {
        status: 'LIVE',
        'customFields.label': { $nin: ['', null] },
      }),
    ]);

    const configured = settings?.listingConfig?.customFilterOptions || {};
    const dedupe = (arr = []) =>
      Array.from(new Set(arr.map((s) => (s || '').toString().trim()).filter(Boolean)));

    const scopedMap = new Map();
    const addScoped = (scope, tx, cat, rawLabel) => {
      const label = (rawLabel || '').toString().trim();
      if (!label) return;
      const normScope = scope.toUpperCase();
      const normTx = (tx || '').toString().trim().toUpperCase();
      const normCat = (cat || '').toString().trim().toUpperCase();
      const key = `${normScope}|${normTx}|${normCat}|${label.toLowerCase()}`;
      if (!scopedMap.has(key)) {
        scopedMap.set(key, {
          scope: normScope,
          transactionType: normTx,
          category: normCat,
          label,
        });
      }
    };

    // 1. Admin configured scoped options (exact field + parent context)
    for (const item of configured.scopedOptions || []) {
      if (item?.scope && item?.label) {
        addScoped(item.scope, item.transactionType, item.category, item.label);
      }
    }

    // 2. Legacy flat settings arrays fallback (scoped generically if not yet explicitly scoped)
    const hasLabelInScope = (scope, label) =>
      Array.from(scopedMap.values()).some(
        (v) => v.scope === scope && v.label.toLowerCase() === label.toLowerCase()
      );
    for (const lbl of dedupe(configured.otherTransactionFields)) {
      if (!hasLabelInScope('TRANSACTION', lbl)) addScoped('TRANSACTION', 'OTHER', '', lbl);
    }
    for (const lbl of dedupe(configured.otherCategoryFields)) {
      if (!hasLabelInScope('CATEGORY', lbl)) addScoped('CATEGORY', '', '', lbl);
    }
    for (const lbl of dedupe(configured.otherSubtypeFields)) {
      if (!hasLabelInScope('SUBTYPE', lbl)) addScoped('SUBTYPE', '', '', lbl);
    }

    // 3. Live approved properties' custom labels mapped to their exact field & parent context
    const txLabels = [];
    const catLabels = [];
    const subLabels = [];
    for (const prop of customProps) {
      const txUpper = (prop.transactionType || prop.purpose || 'BUY').toUpperCase();
      const isLand = txUpper === 'LAND' || (prop.category || '').toUpperCase() === 'LAND';
      const parentTx = txUpper === 'OTHER' || (prop.purpose || '').toUpperCase() === 'OTHER'
        ? 'OTHER'
        : isLand
        ? 'LAND'
        : ((prop.purpose || txUpper) === 'RENT' ? 'RENT' : 'BUY');
      const parentCat = isLand
        ? (prop.landCategory || 'COMMERCIAL').toUpperCase()
        : (prop.category || '').toUpperCase();

      if (prop.customTransactionLabel) {
        txLabels.push(prop.customTransactionLabel);
        addScoped('TRANSACTION', 'OTHER', '', prop.customTransactionLabel);
      }
      if (prop.customCategoryLabel) {
        catLabels.push(prop.customCategoryLabel);
        addScoped('CATEGORY', parentTx, '', prop.customCategoryLabel);
      }
      if (prop.customSubtypeLabel) {
        subLabels.push(prop.customSubtypeLabel);
        addScoped('SUBTYPE', parentTx, parentCat === 'OTHER' ? '' : parentCat, prop.customSubtypeLabel);
      }
    }

    const customOtherFields = {
      transactionFields: dedupe([...(configured.otherTransactionFields || []), ...txLabels]),
      categoryFields: dedupe([...(configured.otherCategoryFields || []), ...catLabels]),
      subtypeFields: dedupe([...(configured.otherSubtypeFields || []), ...subLabels]),
      customFieldLabels: dedupe(cfLabels),
      scopedOptions: Array.from(scopedMap.values()),
    };

    return sendSuccess(res, 'Standardized Zameen Par formats retrieved', {
      propertyDataFormat: PROPERTY_DATA_FORMAT,
      companyDetailsFormat: COMPANY_DETAILS_FORMAT,
      dynamicFilterMatrix: DYNAMIC_FILTER_MATRIX,
      customOtherFields,
    });
  } catch (error) {
    next(error);
  }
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

