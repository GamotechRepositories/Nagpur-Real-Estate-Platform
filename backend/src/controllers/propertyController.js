const mongoose = require('mongoose');
const Property = require('../models/Property');
const PropertyMedia = require('../models/PropertyMedia');
const Locality = require('../models/Locality');
const Verification = require('../models/Verification');
const SavedProperty = require('../models/SavedProperty');
const AgentProfile = require('../models/AgentProfile');
const Builder = require('../models/Builder');
const AppSettings = require('../models/AppSettings');
const slugify = require('slugify');
const { sendSuccess, sendError } = require('../utils/response');
const {
  PROPERTY_STATUS,
  LAND_CLASSIFICATIONS,
  PROPERTY_SOURCES,
  MANDATORY_VERIFICATION_PERIOD_DAYS,
  ROLES,
} = require('../constants');
const { logAudit } = require('../services/auditService');

const LAND_CLASS_VALUES = Object.values(LAND_CLASSIFICATIONS);
const LAND_SUBTYPES_SET = new Set([
  'PLOT',
  'COMMERCIAL_PLOT',
  'RESIDENTIAL_PLOT',
  'AGRICULTURAL_LAND',
  'FARM_LAND',
]);

const getVerificationPeriodDays = async () => {
  try {
    const settings = await AppSettings.findOne({ key: 'GENERAL_CONFIG' }).lean();
    const configured = Number(settings?.listingConfig?.verificationPeriodDays);
    return Number.isFinite(configured) && configured >= 1 ? configured : MANDATORY_VERIFICATION_PERIOD_DAYS;
  } catch (_) {
    return MANDATORY_VERIFICATION_PERIOD_DAYS;
  }
};

const computeVerificationMeta = (prop) => {
  const periodDays = Number(prop?.verificationPeriodDays) || MANDATORY_VERIFICATION_PERIOD_DAYS;
  const submittedAt = prop?.verificationSubmittedAt || prop?.createdAt || new Date();
  const deadline = prop?.verificationDeadline
    ? new Date(prop.verificationDeadline)
    : new Date(new Date(submittedAt).getTime() + periodDays * 24 * 60 * 60 * 1000);
  const diffMs = deadline.getTime() - Date.now();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
  return { periodDays, submittedAt, deadline, daysRemaining };
};

const inferLandClassification = (rawLandCategory, subtype) => {
  if (rawLandCategory && LAND_CLASS_VALUES.includes(String(rawLandCategory).toUpperCase())) {
    return String(rawLandCategory).toUpperCase();
  }
  const st = String(subtype || '').toUpperCase();
  if (st === 'COMMERCIAL_PLOT') return LAND_CLASSIFICATIONS.COMMERCIAL;
  if (st === 'AGRICULTURAL_LAND' || st === 'FARM_LAND') return LAND_CLASSIFICATIONS.AGRICULTURE;
  if (st === 'RESIDENTIAL_PLOT' || st === 'PLOT') return LAND_CLASSIFICATIONS.RESIDENTIAL;
  return '';
};

const normalizeDocEntry = (incoming = {}, existing = {}, numberField = 'docNumber') => {
  const url = (incoming?.url !== undefined ? incoming.url : existing?.url || '').trim();
  const fileName = (incoming?.fileName !== undefined ? incoming.fileName : existing?.fileName || '').trim();
  const numVal = (
    incoming?.[numberField] ??
    incoming?.docNumber ??
    existing?.[numberField] ??
    ''
  ).toString().trim();
  const notes = (incoming?.notes !== undefined ? incoming.notes : existing?.notes || '').trim();
  const urlChanged = Boolean(url) && url !== existing?.url;

  let status = 'MISSING';
  if (url) {
    if (urlChanged) {
      status = 'PENDING';
    } else if (existing?.status && existing.status !== 'MISSING') {
      status = existing.status;
    } else {
      status = incoming?.status || 'PENDING';
    }
  }

  return {
    url,
    fileName: fileName || (url ? url.split('/').pop()?.split('?')[0] || 'document' : ''),
    [numberField]: numVal,
    status,
    uploadedAt: url ? (urlChanged || !existing?.uploadedAt ? new Date() : existing.uploadedAt) : undefined,
    verifiedAt: urlChanged ? undefined : existing?.verifiedAt,
    verifiedBy: urlChanged ? undefined : existing?.verifiedBy,
    notes,
  };
};

const normalizeMandatoryDocuments = (rawDocs = {}, existingDocs = {}) => ({
  propertyTaxReceipt: normalizeDocEntry(rawDocs?.propertyTaxReceipt, existingDocs?.propertyTaxReceipt, 'docNumber'),
  electricityBill: normalizeDocEntry(rawDocs?.electricityBill, existingDocs?.electricityBill, 'consumerNumber'),
  surveyPropertyCard: normalizeDocEntry(rawDocs?.surveyPropertyCard, existingDocs?.surveyPropertyCard, 'cardNumber'),
});

const getMissingMandatoryDocuments = (docs = {}) => {
  const missing = [];
  if (!docs?.propertyTaxReceipt?.url) missing.push('Property Tax Receipt');
  if (!docs?.electricityBill?.url) missing.push('Electricity Bill');
  if (!docs?.surveyPropertyCard?.url) missing.push('Survey / Property Card');
  return missing;
};

const buildDocSummary = (docs = {}) => ({
  propertyTaxReceipt: docs?.propertyTaxReceipt?.status || (docs?.propertyTaxReceipt?.url ? 'PENDING' : 'MISSING'),
  electricityBill: docs?.electricityBill?.status || (docs?.electricityBill?.url ? 'PENDING' : 'MISSING'),
  surveyPropertyCard: docs?.surveyPropertyCard?.status || (docs?.surveyPropertyCard?.url ? 'PENDING' : 'MISSING'),
});

/**
 * Public Property Search with Compound Filters, GeoJSON Radius, and Sorting
 */
const getProperties = async (req, res, next) => {
  try {
    const {
      purpose,
      transactionType,
      customTransactionLabel,
      category,
      customCategoryLabel,
      landCategory,
      customSubtypeLabel,
      subtype,
      propertySource,
      customField,
      locality,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      bedrooms,
      bathrooms,
      furnishing,
      possessionStatus,
      isVerified,
      isFeatured,
      isDealOfTheDay,
      search,
      lat,
      lng,
      radiusKm,
      sort = 'latest',
      page = 1,
      limit = 12,
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNumber - 1) * pageSize;

    // Base query: Only LIVE properties appear on public search
    const filter = { status: PROPERTY_STATUS.LIVE };
    const andConditions = [];

    const txUpper = (transactionType || '').toUpperCase();
    const purposeUpper = (purpose || '').toUpperCase();
    const categoryUpper = (category || '').toUpperCase();
    const isOtherTxFilter = txUpper === 'OTHER' || purposeUpper === 'OTHER';
    const isLandFilter =
      !isOtherTxFilter &&
      (txUpper === 'LAND' ||
        purposeUpper === 'LAND' ||
        categoryUpper === 'LAND');

    if (isOtherTxFilter) {
      andConditions.push({
        $or: [
          { transactionType: 'OTHER' },
          { purpose: 'OTHER' },
        ],
      });
      if (categoryUpper && categoryUpper !== 'ALL') {
        filter.category = categoryUpper;
      }
    } else if (isLandFilter) {
      andConditions.push({
        $or: [
          { category: { $in: ['LAND', 'PLOT', 'AGRICULTURAL'] } },
          { transactionType: 'LAND' },
          { subtype: { $in: Array.from(LAND_SUBTYPES_SET) } },
        ],
      });
    } else {
      if (purposeUpper === 'BUY' || purposeUpper === 'RENT') {
        filter.purpose = purposeUpper;
      }
      if (categoryUpper && categoryUpper !== 'ALL') {
        filter.category = categoryUpper;
      }
    }

    if (landCategory && LAND_CLASS_VALUES.includes(landCategory.toUpperCase())) {
      const lc = landCategory.toUpperCase();
      const lcSubtypes =
        lc === 'COMMERCIAL'
          ? ['COMMERCIAL_PLOT']
          : lc === 'AGRICULTURE'
          ? ['AGRICULTURAL_LAND', 'FARM_LAND']
          : ['RESIDENTIAL_PLOT', 'PLOT'];
      andConditions.push({
        $or: [{ landCategory: lc }, { subtype: { $in: lcSubtypes } }],
      });
    }

    if (subtype) {
      const subtypeList = subtype.toString().split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
      filter.subtype = subtypeList.length > 1 ? { $in: subtypeList } : subtypeList[0];
    }

    if (propertySource && Object.values(PROPERTY_SOURCES).includes(propertySource.toUpperCase())) {
      filter.propertySource = propertySource.toUpperCase();
    }

    if (furnishing) filter.furnishing = furnishing.toUpperCase();
    if (possessionStatus) filter.possessionStatus = possessionStatus.toUpperCase();
    if (isVerified === 'true') filter.isVerified = true;
    if (isFeatured === 'true') filter.isFeatured = true;
    if (isDealOfTheDay === 'true') filter.isDealOfTheDay = true;

    // Project filter
    if (req.query.project) {
      filter.project = req.query.project;
    }

    // Locality filter
    if (locality) {
      filter.localityName = { $regex: new RegExp(locality.trim(), 'i') };
    }

    // Price range
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Area range (Sq.Ft)
    if (minArea || maxArea) {
      filter.areaSqFt = {};
      if (minArea) filter.areaSqFt.$gte = Number(minArea);
      if (maxArea) filter.areaSqFt.$lte = Number(maxArea);
    }

    // Bedrooms (BHK) - only apply when not in Land mode
    if (bedrooms && !isLandFilter) {
      const bhkList = bedrooms.toString().split(',').map((b) => parseInt(b.trim(), 10)).filter((n) => !isNaN(n));
      if (bhkList.length === 1) {
        filter.bedrooms = bhkList[0] >= 5 ? { $gte: 5 } : bhkList[0];
      } else if (bhkList.length > 1) {
        filter.bedrooms = { $in: bhkList };
      }
    }

    if (bathrooms) {
      filter.bathrooms = { $gte: parseInt(bathrooms, 10) };
    }

    // Text search on title/address/locality/custom labels
    if (search && search.trim()) {
      const q = search.trim();
      andConditions.push({
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { localityName: { $regex: q, $options: 'i' } },
          { address: { $regex: q, $options: 'i' } },
          { customTransactionLabel: { $regex: q, $options: 'i' } },
          { customCategoryLabel: { $regex: q, $options: 'i' } },
          { customSubtypeLabel: { $regex: q, $options: 'i' } },
          { 'customFields.label': { $regex: q, $options: 'i' } },
        ],
      });
    }

    // Exact per-field custom "Other" option filters
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (customTransactionLabel && customTransactionLabel.trim()) {
      andConditions.push({
        customTransactionLabel: { $regex: new RegExp(`^${escapeRegex(customTransactionLabel.trim())}$`, 'i') },
      });
    }
    if (customCategoryLabel && customCategoryLabel.trim()) {
      andConditions.push({
        customCategoryLabel: { $regex: new RegExp(`^${escapeRegex(customCategoryLabel.trim())}$`, 'i') },
      });
    }
    if (customSubtypeLabel && customSubtypeLabel.trim()) {
      andConditions.push({
        customSubtypeLabel: { $regex: new RegExp(`^${escapeRegex(customSubtypeLabel.trim())}$`, 'i') },
      });
    }

    // Custom Field / Other filter label match
    if (customField && customField.trim()) {
      const cf = escapeRegex(customField.trim());
      andConditions.push({
        $or: [
          { customTransactionLabel: { $regex: cf, $options: 'i' } },
          { customCategoryLabel: { $regex: cf, $options: 'i' } },
          { customSubtypeLabel: { $regex: cf, $options: 'i' } },
          { 'customFields.label': { $regex: cf, $options: 'i' } },
          { 'customFields.value': { $regex: cf, $options: 'i' } },
        ],
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    // Geospatial Radius Search if coordinates provided
    if (lat && lng) {
      const radiusInMeters = (parseFloat(radiusKm) || 5) * 1000;
      filter.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)], // [longitude, latitude]
          },
          $maxDistance: radiusInMeters,
        },
      };
    }

    // Sorting definition
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'area_asc') sortOption = { areaSqFt: 1 };
    else if (sort === 'area_desc') sortOption = { areaSqFt: -1 };
    else if (sort === 'featured') sortOption = { isFeatured: -1, createdAt: -1 };

    // Execute query with pagination
    const [properties, totalCount] = await Promise.all([
      Property.find(filter)
        .select('-clientSellerDetails -documents.propertyTaxReceipt.url -documents.electricityBill.url -documents.surveyPropertyCard.url -externalSourceDetails')
        .populate('owner', 'name phone avatar role')
        .populate('assignedAgent', 'name phone avatar')
        .populate('project', 'name slug reraNumber projectStatus images priceRange localityName')
        .sort(sortOption)
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Property.countDocuments(filter),
    ]);

    // Check saved status if user is logged in
    let savedPropertyIds = new Set();
    if (req.user) {
      const saved = await SavedProperty.find({ user: req.user._id }).select('property');
      savedPropertyIds = new Set(saved.map((s) => s.property.toString()));
    }

    const formattedProperties = properties.map((prop) => {
      const sanitized = {
        ...prop,
        documentVerificationSummary: buildDocSummary(prop.documents),
        isSaved: savedPropertyIds.has(prop._id.toString()),
      };
      delete sanitized.documents;
      return sanitized;
    });

    const totalPages = Math.ceil(totalCount / pageSize);

    return sendSuccess(res, 'Properties fetched successfully', formattedProperties, {
      totalCount,
      page: pageNumber,
      pageSize,
      totalPages,
      hasNextPage: pageNumber < totalPages,
      hasPrevPage: pageNumber > 1,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Property Details by Slug with View Increment
 */
const getPropertyBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const property = await Property.findOne({ slug })
      .populate('owner', 'name phone email avatar role')
      .populate('assignedAgent', 'name phone email avatar agentProfile')
      .populate('locality')
      .populate('project');

    if (!property) {
      return sendError(res, 'Property listing not found', 'NOT_FOUND', {}, 404);
    }

    // Only creator/staff can view non-live properties
    if (property.status !== PROPERTY_STATUS.LIVE) {
      const isOwner = req.user && req.user._id.toString() === property.owner._id.toString();
      const isStaff = req.user && [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.CRM_MANAGER].includes(req.user.role);

      if (!isOwner && !isStaff) {
        return sendError(res, 'This property listing is currently not available to the public', 'FORBIDDEN', {}, 403);
      }
    }

    // Increment view count asynchronously
    Property.findByIdAndUpdate(property._id, { $inc: { viewsCount: 1 } }).exec();

    // Check if saved by current user
    let isSaved = false;
    if (req.user) {
      const saved = await SavedProperty.findOne({ user: req.user._id, property: property._id });
      isSaved = Boolean(saved);
    }

    const propertyObj = property.toObject();
    if (property.assignedAgent) {
      const profile = await AgentProfile.findOne({ user: property.assignedAgent._id });
      if (profile) {
        propertyObj.assignedAgent.agentProfile = profile;
      }
    }

    // Never leak clientSellerDetails or private owner contact to the public
    const isPrivileged =
      req.user &&
      (['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'CRM_MANAGER', 'STAFF'].includes(req.user.role) ||
        (property.assignedAgent && property.assignedAgent._id?.toString() === req.user._id.toString()) ||
        (property.owner && property.owner._id?.toString() === req.user._id.toString()));

    if (!isPrivileged) {
      delete propertyObj.clientSellerDetails;
      delete propertyObj.externalSourceDetails;
      propertyObj.documentVerificationSummary = buildDocSummary(propertyObj.documents);
      delete propertyObj.documents;
    }

    return sendSuccess(res, 'Property details retrieved', {
      ...propertyObj,
      verificationMeta: computeVerificationMeta(propertyObj),
      isSaved,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Property by ID (for Admin & Partner Portal Edit/View)
 */
const getPropertyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid property ID', 'INVALID_ID', {}, 400);
    }

    const property = await Property.findById(id)
      .populate('project', 'name slug reraId localityName location')
      .populate('assignedAgent', 'name phone email avatar')
      .populate('assignedAgents', 'name phone email avatar')
      .populate('owner', 'name phone email role avatar');

    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const propertyObj = property.toObject();

    // Check if user has permission to view confidential details
    const isPrivileged =
      req.user &&
      (['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'CRM_MANAGER', 'CONTENT_EDITOR', 'STAFF'].includes(req.user.role) ||
        (property.assignedAgent && property.assignedAgent._id?.toString() === req.user._id.toString()) ||
        (Array.isArray(property.assignedAgents) && property.assignedAgents.some((a) => a._id?.toString() === req.user._id.toString())) ||
        (property.owner && property.owner._id?.toString() === req.user._id.toString()));

    if (!isPrivileged && req.user?.role !== 'AGENT' && req.user?.role !== 'BUILDER') {
      delete propertyObj.clientSellerDetails;
    }

    return sendSuccess(res, 'Property details fetched successfully', propertyObj);
  } catch (error) {
    next(error);
  }
};

/**
 * Get Similar Properties in Nagpur
 */
const getSimilarProperties = async (req, res, next) => {
  try {
    const { id } = req.params;
    const current = await Property.findById(id);

    if (!current) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const minPrice = current.price * 0.7;
    const maxPrice = current.price * 1.3;

    const similar = await Property.find({
      _id: { $ne: current._id },
      status: PROPERTY_STATUS.LIVE,
      purpose: current.purpose,
      $or: [
        { localityName: current.localityName },
        { subtype: current.subtype, price: { $gte: minPrice, $lte: maxPrice } },
      ],
    })
      .limit(4)
      .lean();

    return sendSuccess(res, 'Similar properties fetched', similar);
  } catch (error) {
    next(error);
  }
};

/**
 * Create New Property Listing (Multi-Step Wizard Submission)
 */
const createProperty = async (req, res, next) => {
  try {
    const body = { ...req.body };
    const isSaveAsDraft = req.query.draft === 'true' || body.status === PROPERTY_STATUS.DRAFT;
    const isStaffUser = req.user && [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.CRM_MANAGER, ROLES.CONTENT_EDITOR].includes(req.user.role);

    const rawTransactionType = (body.transactionType || body.purpose || 'BUY').toUpperCase();
    const isOtherTx = rawTransactionType === 'OTHER';
    const isLandTx =
      !isOtherTx &&
      (rawTransactionType === 'LAND' ||
        (body.category || '').toUpperCase() === 'LAND' ||
        LAND_SUBTYPES_SET.has((body.subtype || '').toUpperCase()));

    const transactionType = isOtherTx
      ? 'OTHER'
      : (isLandTx ? 'LAND' : (rawTransactionType === 'RENT' ? 'RENT' : 'BUY'));
    const purpose = isOtherTx
      ? 'OTHER'
      : (rawTransactionType === 'RENT' && !isLandTx ? 'RENT' : 'BUY');
    const category = isLandTx ? 'LAND' : (body.category || 'RESIDENTIAL').toUpperCase();

    const customTransactionLabel = (body.customTransactionLabel || '').toString().trim();
    const customCategoryLabel = (body.customCategoryLabel || '').toString().trim();
    const customSubtypeLabel = (body.customSubtypeLabel || '').toString().trim();

    let landCategory = '';
    if (isLandTx || (isOtherTx && category === 'LAND')) {
      landCategory = inferLandClassification(body.landCategory, body.subtype);
      if (isLandTx && (!landCategory || !LAND_CLASS_VALUES.includes(landCategory))) {
        return sendError(
          res,
          'Land listings must select one of: Commercial, Residential, or Agriculture',
          'INVALID_LAND_CATEGORY',
          {},
          400
        );
      }
      // Replace BHK selector with Square Feet area selector for Land listings
      body.bedrooms = 0;
    }

    const propertySource =
      body.propertySource && Object.values(PROPERTY_SOURCES).includes(body.propertySource.toUpperCase())
        ? body.propertySource.toUpperCase()
        : PROPERTY_SOURCES.EXTERNAL_SOURCE;

    const normalizedDocuments = normalizeMandatoryDocuments(body.documents || {});
    const missingDocuments = getMissingMandatoryDocuments(normalizedDocuments);

    if (!isSaveAsDraft && missingDocuments.length > 0) {
      return sendError(
        res,
        `Mandatory documents required before submission: ${missingDocuments.join(', ')}`,
        'MANDATORY_DOCUMENTS_REQUIRED',
        { missingDocuments },
        400
      );
    }

    // Unique slug generator
    const baseSlug = slugify(`${body.title} in ${body.localityName} nagpur`, { lower: true, strict: true });
    const uniqueSuffix = Math.floor(1000 + Math.random() * 9000);
    const slug = `${baseSlug}-${uniqueSuffix}`;

    // Resolve Locality reference if exists
    let localityDoc = await Locality.findOne({
      name: { $regex: new RegExp(`^${body.localityName.trim()}$`, 'i') },
    });

    // Every submitted property undergoes mandatory 7-day verification (drafts stay DRAFT)
    const status = isSaveAsDraft
      ? PROPERTY_STATUS.DRAFT
      : (isStaffUser && body.status === PROPERTY_STATUS.LIVE ? PROPERTY_STATUS.LIVE : PROPERTY_STATUS.PENDING_REVIEW);

    const verificationPeriodDays = await getVerificationPeriodDays();
    const submittedAt = new Date();
    const verificationDeadline = new Date(
      submittedAt.getTime() + verificationPeriodDays * 24 * 60 * 60 * 1000
    );

    const projectId = body.project && mongoose.Types.ObjectId.isValid(body.project) ? body.project : undefined;

    const isAgent = req.user && req.user.role === 'AGENT';

    const incomingImages = body.images || body.photos || [];
    const normalizedImages = (Array.isArray(incomingImages) ? incomingImages : [])
      .map((item, idx) => {
        if (typeof item === 'string') {
          return { url: item, caption: '', isCover: idx === 0 };
        }
        return {
          url: item.url || '',
          caption: item.caption || '',
          isCover: !!item.isCover,
        };
      })
      .filter((img) => Boolean(img.url));

    if (normalizedImages.length > 0 && !normalizedImages.some((p) => p.isCover)) {
      normalizedImages[0].isCover = true;
    }

    const cover = normalizedImages.find((p) => p.isCover) || normalizedImages[0];
    const coverImage = cover ? cover.url : body.coverImage || '';

    const clientSellerDetails = {
      name: body.clientSellerDetails?.name || body.sellerName || '',
      phone: body.clientSellerDetails?.phone || body.sellerPhone || '',
      email: body.clientSellerDetails?.email || body.sellerEmail || '',
      notes: body.clientSellerDetails?.notes || body.sellerNotes || '',
    };

    const externalSourceDetails = {
      sourceName: body.externalSourceDetails?.sourceName || '',
      sellerEntity: body.externalSourceDetails?.sellerEntity || '',
      referenceNumber: body.externalSourceDetails?.referenceNumber || '',
      purchaseDate: body.externalSourceDetails?.purchaseDate || '',
      notes: body.externalSourceDetails?.notes || '',
    };

    const assignedAgents = Array.isArray(body.assignedAgents) && body.assignedAgents.length > 0
      ? body.assignedAgents
      : (body.assignedAgent ? [body.assignedAgent] : (isAgent ? [req.user._id] : []));

    const verificationStage = isSaveAsDraft
      ? 'NOT_SUBMITTED'
      : (status === PROPERTY_STATUS.LIVE ? 'VERIFIED' : 'DOCUMENTS_SUBMITTED');

    const property = await Property.create({
      ...body,
      purpose,
      transactionType,
      customTransactionLabel,
      category,
      customCategoryLabel,
      landCategory,
      customSubtypeLabel,
      propertySource,
      externalSourceDetails,
      documents: normalizedDocuments,
      verificationPeriodDays,
      verificationStage,
      verificationSubmittedAt: isSaveAsDraft ? undefined : submittedAt,
      verificationDeadline: isSaveAsDraft ? undefined : verificationDeadline,
      isVerified: status === PROPERTY_STATUS.LIVE,
      verifiedAt: status === PROPERTY_STATUS.LIVE ? submittedAt : undefined,
      verifiedBy: status === PROPERTY_STATUS.LIVE ? req.user._id : undefined,
      images: normalizedImages,
      slug,
      locality: localityDoc ? localityDoc._id : undefined,
      project: projectId,
      owner: req.user._id,
      assignedAgent: assignedAgents[0] || (isAgent ? req.user._id : undefined),
      assignedAgents,
      status,
      location: {
        type: 'Point',
        coordinates: [Number(body.longitude) || 79.0882, Number(body.latitude) || 21.1458], // [longitude, latitude]
      },
      coverImage,
      clientSellerDetails,
    });

    // If submitted for review, create 7-day verification entry for moderators
    if (status === PROPERTY_STATUS.PENDING_REVIEW) {
      await Verification.create({
        property: property._id,
        propertySource,
        verificationPeriodDays,
        status: 'PENDING',
        slaDeadline: verificationDeadline,
      });
    }

    await logAudit({
      req,
      action: isSaveAsDraft ? 'CREATE_DRAFT_PROPERTY' : 'SUBMIT_PROPERTY_FOR_REVIEW',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Property titled "${property.title}" posted with status ${status} (${verificationPeriodDays}-day verification SLA)`,
    });

    return sendSuccess(
      res,
      isSaveAsDraft
        ? 'Property draft saved successfully'
        : `Property submitted for mandatory ${verificationPeriodDays}-day verification before going live`,
      property,
      null,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update Property Listing
 */
const updateProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const isOwner = property.owner && property.owner.toString() === req.user._id.toString();
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.CONTENT_EDITOR, ROLES.CRM_MANAGER].includes(req.user.role);
    const isAssigned =
      (property.assignedAgent && property.assignedAgent.toString() === req.user._id.toString()) ||
      (Array.isArray(property.assignedAgents) && property.assignedAgents.some((a) => a.toString() === req.user._id.toString()));

    if (!isOwner && !isStaff && !isAssigned) {
      return sendError(res, 'Unauthorized to edit this property listing', 'FORBIDDEN', {}, 403);
    }

    // If owner edits a rejected listing, set status back to PENDING_REVIEW for 7-day re-moderation
    if (isOwner && property.status === PROPERTY_STATUS.REJECTED) {
      const periodDays = await getVerificationPeriodDays();
      const deadline = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000);
      req.body.status = PROPERTY_STATUS.PENDING_REVIEW;
      req.body.rejectionReason = '';
      req.body.verificationPeriodDays = periodDays;
      req.body.verificationStage = 'DOCUMENTS_SUBMITTED';
      req.body.verificationSubmittedAt = new Date();
      req.body.verificationDeadline = deadline;

      await Verification.create({
        property: property._id,
        propertySource: req.body.propertySource || property.propertySource || 'EXTERNAL_SOURCE',
        verificationPeriodDays: periodDays,
        status: 'PENDING',
        slaDeadline: deadline,
      });
    }

    if (req.body.documents !== undefined) {
      req.body.documents = normalizeMandatoryDocuments(req.body.documents, property.documents || {});
    }

    if (
      req.body.transactionType === 'OTHER' ||
      req.body.purpose === 'OTHER'
    ) {
      req.body.transactionType = 'OTHER';
      req.body.purpose = 'OTHER';
    } else if (
      req.body.transactionType === 'LAND' ||
      req.body.category === 'LAND' ||
      req.body.purpose === 'LAND'
    ) {
      req.body.transactionType = 'LAND';
      req.body.category = 'LAND';
      if (req.body.purpose === 'LAND') req.body.purpose = 'BUY';
      req.body.landCategory = inferLandClassification(
        req.body.landCategory ?? property.landCategory,
        req.body.subtype ?? property.subtype
      );
      req.body.bedrooms = 0;
    }

    // Update location coordinates if provided
    if (req.body.longitude && req.body.latitude) {
      property.location = {
        type: 'Point',
        coordinates: [Number(req.body.longitude), Number(req.body.latitude)],
      };
    }

    if (req.body.project !== undefined) {
      property.project = req.body.project && mongoose.Types.ObjectId.isValid(req.body.project) ? req.body.project : null;
      delete req.body.project;
    }

    // Handle Client / Seller Details
    if (
      req.body.sellerName !== undefined ||
      req.body.sellerPhone !== undefined ||
      req.body.sellerEmail !== undefined ||
      req.body.sellerNotes !== undefined ||
      req.body.clientSellerDetails !== undefined
    ) {
      property.clientSellerDetails = {
        name: req.body.sellerName !== undefined ? req.body.sellerName : (req.body.clientSellerDetails?.name ?? property.clientSellerDetails?.name ?? ''),
        phone: req.body.sellerPhone !== undefined ? req.body.sellerPhone : (req.body.clientSellerDetails?.phone ?? property.clientSellerDetails?.phone ?? ''),
        email: req.body.sellerEmail !== undefined ? req.body.sellerEmail : (req.body.clientSellerDetails?.email ?? property.clientSellerDetails?.email ?? ''),
        notes: req.body.sellerNotes !== undefined ? req.body.sellerNotes : (req.body.clientSellerDetails?.notes ?? property.clientSellerDetails?.notes ?? ''),
      };
      delete req.body.sellerName;
      delete req.body.sellerPhone;
      delete req.body.sellerEmail;
      delete req.body.sellerNotes;
      delete req.body.clientSellerDetails;
    }

    // Handle Assigned Representatives (Multi-Agent Support)
    if (req.body.assignedAgents !== undefined) {
      const agents = Array.isArray(req.body.assignedAgents) ? req.body.assignedAgents.filter(Boolean) : [];
      property.assignedAgents = agents;
      property.assignedAgent = agents.length > 0 ? agents[0] : null;
      delete req.body.assignedAgents;
      delete req.body.assignedAgent;
    }

    // Handle Photos & Images
    if (req.body.photos !== undefined || req.body.images !== undefined) {
      const incoming = req.body.photos !== undefined ? req.body.photos : req.body.images;
      const normalizedImages = (Array.isArray(incoming) ? incoming : [])
        .map((item, idx) => {
          if (typeof item === 'string') {
            return { url: item, caption: '', isCover: idx === 0 };
          }
          return {
            url: item.url || '',
            caption: item.caption || '',
            isCover: !!item.isCover,
          };
        })
        .filter((img) => Boolean(img.url));

      if (normalizedImages.length > 0 && !normalizedImages.some((p) => p.isCover)) {
        normalizedImages[0].isCover = true;
      }

      property.images = normalizedImages;
      if (normalizedImages.length > 0) {
        const cover = normalizedImages.find((p) => p.isCover) || normalizedImages[0];
        property.coverImage = cover.url;
      } else {
        property.coverImage = '';
      }
      delete req.body.photos;
      delete req.body.images;
    }

    // Allow changing status by Admin / Staff or owner
    if (req.body.status && !isStaff && !['SOLD', 'RENTED', 'ARCHIVED'].includes(req.body.status)) {
      delete req.body.status;
    }

    Object.assign(property, req.body);
    await property.save();

    const populated = await Property.findById(property._id)
      .populate('project', 'name slug')
      .populate('assignedAgent', 'name phone email avatar')
      .populate('assignedAgents', 'name phone email avatar')
      .populate('owner', 'name phone email role avatar');

    await logAudit({
      req,
      action: 'UPDATE_PROPERTY',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Property ID ${property._id} updated by ${req.user.name}`,
    });

    return sendSuccess(res, 'Property listing updated successfully', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * Upload and Attach Media
 */
const uploadPropertyMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const isOwner = property.owner.toString() === req.user._id.toString();
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.MODERATOR].includes(req.user.role);

    if (!isOwner && !isStaff) {
      return sendError(res, 'Unauthorized to upload media for this property', 'FORBIDDEN', {}, 403);
    }

    if (!req.file && (!req.files || req.files.length === 0)) {
      return sendError(res, 'No files uploaded', 'FILE_MISSING', {}, 400);
    }

    const uploadedFiles = req.files || [req.file];
    const newMediaItems = [];

    for (const file of uploadedFiles) {
      const relativeUrl = `/uploads/${file.filename}`;
      const mediaItem = await PropertyMedia.create({
        property: property._id,
        url: relativeUrl,
        mediaType: file.mimetype.startsWith('image/') ? 'IMAGE' : 'DOCUMENT',
        title: file.originalname,
        isCover: property.images.length === 0,
      });

      property.images.push({
        url: relativeUrl,
        caption: file.originalname,
        isCover: property.images.length === 0,
      });

      if (!property.coverImage) {
        property.coverImage = relativeUrl;
      }

      newMediaItems.push(mediaItem);
    }

    await property.save();

    return sendSuccess(res, 'Media files uploaded and attached successfully', newMediaItems, null, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Mark Property Sold or Rented (Owner or Admin)
 */
const updatePropertyStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedTransitions = [PROPERTY_STATUS.SOLD, PROPERTY_STATUS.RENTED, PROPERTY_STATUS.ARCHIVED];
    if (!allowedTransitions.includes(status)) {
      return sendError(res, 'Invalid status transition', 'INVALID_STATUS', {}, 400);
    }

    const property = await Property.findById(id);
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const agentProfile = await AgentProfile.findOne({ user: req.user._id });
    const builderProfile = await Builder.findOne({ user: req.user._id });

    const possibleUserIds = [
      req.user._id ? req.user._id.toString() : null,
      agentProfile ? agentProfile._id.toString() : null,
      builderProfile ? builderProfile._id.toString() : null,
    ].filter(Boolean);

    const isOwner = property.owner && possibleUserIds.includes(property.owner.toString());
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.CRM_MANAGER].includes(req.user.role);
    const isAssigned =
      (property.assignedAgent && possibleUserIds.includes(property.assignedAgent.toString())) ||
      (Array.isArray(property.assignedAgents) && property.assignedAgents.some((a) => possibleUserIds.includes(a.toString())));

    if (!isOwner && !isStaff && !isAssigned) {
      return sendError(res, 'Unauthorized to change status of this property', 'FORBIDDEN', {}, 403);
    }

    property.status = status;
    await property.save();

    await logAudit({
      req,
      action: `SET_STATUS_${status}`,
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Status changed to ${status}`,
    });

    return sendSuccess(res, `Property marked as ${status}`, property);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a property (Admin or Owner)
 */
const deleteProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const isOwner = property.owner && property.owner.toString() === req.user._id.toString();
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.CRM_MANAGER].includes(req.user.role);

    if (!isOwner && !isStaff) {
      return sendError(res, 'Unauthorized to delete this property', 'FORBIDDEN', {}, 403);
    }

    await Property.findByIdAndDelete(id);

    await logAudit({
      req,
      action: 'DELETE_PROPERTY',
      targetType: 'PROPERTY',
      targetId: id,
      notes: `Property "${property.title}" deleted`,
    });

    return sendSuccess(res, 'Property deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get Authenticated User's Own Submitted Properties (with Verification & Documents Status)
 */
const getMyProperties = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, propertySource, page = 1, limit = 30 } = req.query;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));
    const skip = (pageNumber - 1) * pageSize;

    const filter = {
      $or: [{ owner: userId }, { assignedAgent: userId }, { assignedAgents: userId }],
    };
    if (status && status !== 'ALL') filter.status = status;
    if (propertySource && propertySource !== 'ALL') filter.propertySource = propertySource;

    const [props, totalCount] = await Promise.all([
      Property.find(filter)
        .populate('project', 'name slug')
        .populate('assignedAgent', 'name phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Property.countDocuments(filter),
    ]);

    const enriched = props.map((prop) => ({
      ...prop,
      verificationMeta: computeVerificationMeta(prop),
    }));

    return sendSuccess(res, 'User properties retrieved successfully', enriched, {
      totalCount,
      page: pageNumber,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner / Agent / Staff: Upload or Update Mandatory Verification Documents on a Property
 */
const updatePropertyDocuments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const isOwner = property.owner && property.owner.toString() === req.user._id.toString();
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.MODERATOR, ROLES.CRM_MANAGER].includes(req.user.role);
    const isAssigned =
      (property.assignedAgent && property.assignedAgent.toString() === req.user._id.toString()) ||
      (Array.isArray(property.assignedAgents) && property.assignedAgents.some((a) => a.toString() === req.user._id.toString()));

    if (!isOwner && !isStaff && !isAssigned) {
      return sendError(res, 'Unauthorized to update documents for this property', 'FORBIDDEN', {}, 403);
    }

    if (req.body.propertySource && Object.values(PROPERTY_SOURCES).includes(req.body.propertySource)) {
      property.propertySource = req.body.propertySource;
    }
    if (req.body.externalSourceDetails) {
      property.externalSourceDetails = {
        ...property.externalSourceDetails?.toObject?.(),
        ...property.externalSourceDetails,
        ...req.body.externalSourceDetails,
      };
    }

    property.documents = normalizeMandatoryDocuments(req.body.documents || req.body, property.documents || {});
    const missingDocuments = getMissingMandatoryDocuments(property.documents);

    const periodDays = await getVerificationPeriodDays();
    property.verificationPeriodDays = periodDays;
    if (missingDocuments.length === 0 && property.verificationStage !== 'VERIFIED') {
      property.verificationStage = 'DOCUMENTS_SUBMITTED';
      if (!property.verificationSubmittedAt) {
        property.verificationSubmittedAt = new Date();
      }
      if (!property.verificationDeadline) {
        property.verificationDeadline = new Date(
          new Date(property.verificationSubmittedAt).getTime() + periodDays * 24 * 60 * 60 * 1000
        );
      }
      if (property.status === PROPERTY_STATUS.DRAFT || property.status === PROPERTY_STATUS.REJECTED) {
        property.status = PROPERTY_STATUS.PENDING_REVIEW;
        property.rejectionReason = '';
      }
    }

    await property.save();

    if (property.status === PROPERTY_STATUS.PENDING_REVIEW) {
      await Verification.findOneAndUpdate(
        { property: property._id, status: 'PENDING' },
        {
          $set: {
            propertySource: property.propertySource,
            verificationPeriodDays: periodDays,
            slaDeadline: property.verificationDeadline,
          },
        },
        { upsert: true, new: true }
      );
    }

    return sendSuccess(res, 'Verification documents updated successfully', {
      ...property.toObject(),
      verificationMeta: computeVerificationMeta(property),
      missingDocuments,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getMyProperties,
  getPropertyBySlug,
  getPropertyById,
  getSimilarProperties,
  createProperty,
  updateProperty,
  updatePropertyDocuments,
  uploadPropertyMedia,
  updatePropertyStatus,
  deleteProperty,
};

