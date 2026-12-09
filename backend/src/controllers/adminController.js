const Property = require('../models/Property');
const User = require('../models/User');
const Enquiry = require('../models/Enquiry');
const SiteVisit = require('../models/SiteVisit');
const Verification = require('../models/Verification');
const AuditLog = require('../models/AuditLog');
const AppSettings = require('../models/AppSettings');
const LoanRequest = require('../models/LoanRequest');
const ContactInquiry = require('../models/ContactInquiry');
const Project = require('../models/Project');
const { sendNotification } = require('../services/notificationService');
const { logAudit } = require('../services/auditService');
const { sendSuccess, sendError } = require('../utils/response');
const {
  PROPERTY_STATUS,
  PROPERTY_SOURCES,
  MANDATORY_VERIFICATION_PERIOD_DAYS,
  ROLES,
  NOTIFICATION_TYPES,
} = require('../constants');

/**
 * Admin Dashboard Overview with Live Database Aggregations
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      propertyStats,
      categoryStats,
      purposeStats,
      totalUsers,
      totalAgents,
      totalBuilders,
      totalProjects,
      todayEnquiries,
      pendingVisits,
      pendingLoans,
      pendingContacts,
      leadStats,
      topLocalities,
      recentEnquiries,
      recentVisits,
      portfolioAggregate,
    ] = await Promise.all([
      // Property status count aggregation
      Property.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),

      // Property category count (Residential, Commercial, Plot, Agricultural)
      Property.aggregate([
        { $match: { status: PROPERTY_STATUS.LIVE } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
          },
        },
      ]),

      // Property purpose (BUY vs RENT)
      Property.aggregate([
        { $match: { status: PROPERTY_STATUS.LIVE } },
        {
          $group: {
            _id: '$purpose',
            count: { $sum: 1 },
          },
        },
      ]),

      // Total users
      User.countDocuments({ role: ROLES.USER }),

      // Total agents
      User.countDocuments({ role: ROLES.AGENT }),

      // Total builders
      User.countDocuments({ role: ROLES.BUILDER }),

      // Total projects
      Project.countDocuments(),

      // Today's enquiries
      Enquiry.countDocuments({ createdAt: { $gte: today } }),

      // Pending site visits
      SiteVisit.countDocuments({ status: 'REQUESTED' }),

      // Pending loan requests
      LoanRequest.countDocuments({ status: 'NEW' }),

      // Pending contact form submissions
      ContactInquiry.countDocuments({ status: 'NEW' }),

      // Lead conversion metrics
      Enquiry.aggregate([
        {
          $group: {
            _id: '$leadStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      // Localities in Nagpur (up to 20 with count and avg price)
      Property.aggregate([
        { $match: { status: PROPERTY_STATUS.LIVE } },
        {
          $group: {
            _id: '$localityName',
            propertyCount: { $sum: 1 },
            avgPrice: { $avg: '$price' },
          },
        },
        { $sort: { propertyCount: -1 } },
        { $limit: 20 },
      ]),

      // Recent 5 leads
      Enquiry.find()
        .select('customerName phoneNumber propertyTitle locality budget leadStatus createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Recent 5 site visits
      SiteVisit.find()
        .populate('property', 'title localityName price')
        .populate('assignedAgent', 'name phone')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Portfolio total market valuation
      Property.aggregate([
        { $match: { status: PROPERTY_STATUS.LIVE } },
        {
          $group: {
            _id: null,
            totalValue: { $sum: '$price' },
            avgPrice: { $avg: '$price' },
          },
        },
      ]),
    ]);

    // Format property status counts
    const propertyCounts = {
      TOTAL: 0,
      LIVE: 0,
      PENDING_REVIEW: 0,
      REJECTED: 0,
      EXPIRED: 0,
      SOLD: 0,
      RENTED: 0,
      DRAFT: 0,
    };

    propertyStats.forEach((stat) => {
      if (propertyCounts.hasOwnProperty(stat._id)) {
        propertyCounts[stat._id] = stat.count;
      }
      propertyCounts.TOTAL += stat.count;
    });

    // Format category distribution
    const categoryCounts = {
      RESIDENTIAL: 0,
      COMMERCIAL: 0,
      PLOT: 0,
      AGRICULTURAL: 0,
    };
    categoryStats.forEach((cat) => {
      if (cat._id && categoryCounts.hasOwnProperty(cat._id)) {
        categoryCounts[cat._id] = cat.count;
      }
    });

    // Format purpose
    const purposeCounts = {
      BUY: 0,
      RENT: 0,
    };
    purposeStats.forEach((p) => {
      if (p._id && purposeCounts.hasOwnProperty(p._id)) {
        purposeCounts[p._id] = p.count;
      }
    });

    // Lead conversion metrics & funnel
    const leadFunnel = {
      NEW: 0,
      CONTACTED: 0,
      VISIT_SCHEDULED: 0,
      CLOSED_WON: 0,
      CLOSED_LOST: 0,
    };

    let totalLeads = 0;
    let closedWonLeads = 0;
    leadStats.forEach((l) => {
      if (l._id && leadFunnel.hasOwnProperty(l._id)) {
        leadFunnel[l._id] = l.count;
      }
      totalLeads += l.count;
      if (l._id === 'CLOSED_WON') closedWonLeads += l.count;
    });
    const conversionRate = totalLeads > 0 ? ((closedWonLeads / totalLeads) * 100).toFixed(1) : 0;

    return sendSuccess(res, 'Dashboard statistics aggregated successfully', {
      properties: propertyCounts,
      categories: categoryCounts,
      purposes: purposeCounts,
      portfolio: {
        totalValue: portfolioAggregate[0]?.totalValue || 0,
        avgPrice: Math.round(portfolioAggregate[0]?.avgPrice || 0),
      },
      partners: {
        totalAgents,
        totalBuilders,
        totalProjects,
      },
      users: {
        total: totalUsers,
        agents: totalAgents,
        builders: totalBuilders,
      },
      crm: {
        todayEnquiries,
        pendingSiteVisits: pendingVisits,
        pendingLoanRequests: pendingLoans,
        pendingContactInquiries: pendingContacts,
        totalLeads,
        closedWonLeads,
        conversionRate: `${conversionRate}%`,
        funnel: leadFunnel,
      },
      topLocalities,
      recentActivity: {
        enquiries: recentEnquiries,
        siteVisits: recentVisits,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Property Moderation Queue
 */
const getModerationQueue = async (req, res, next) => {
  try {
    const { status = 'PENDING', page = 1, limit = 15 } = req.query;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNumber - 1) * pageSize;

    const [verifications, totalCount] = await Promise.all([
      Verification.find({ status })
        .populate({
          path: 'property',
          populate: { path: 'owner', select: 'name phone email role' },
        })
        .populate('reviewer', 'name email')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Verification.countDocuments({ status }),
    ]);

    return sendSuccess(res, 'Moderation queue retrieved', verifications, {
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
 * Approve Property Listing & Allocate Agent / Staff
 */
const approveProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reviewNotes = 'Property details and documents verified', assignedAgent } = req.body;

    const property = await Property.findById(id).populate('owner');
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    // Set 90 days validity period
    const validityDays = 90;
    const expiresAt = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000);

    property.status = PROPERTY_STATUS.LIVE;
    property.isVerified = true;
    property.verificationStage = 'VERIFIED';
    property.verifiedAt = new Date();
    property.verifiedBy = req.user._id;
    property.expiresAt = expiresAt;
    property.reviewNotes = reviewNotes;
    property.rejectionReason = '';

    // Allocate Agent or Staff to handle buyer calls & inquiries
    if (req.body.assignedAgents && Array.isArray(req.body.assignedAgents) && req.body.assignedAgents.length > 0) {
      property.assignedAgents = req.body.assignedAgents;
      property.assignedAgent = req.body.assignedAgents[0];
    } else if (assignedAgent) {
      property.assignedAgent = assignedAgent;
      property.assignedAgents = [assignedAgent];
    }

    await property.save();

    // Populate assignedAgent and assignedAgents for response
    await property.populate('assignedAgent', 'name phone email avatar role');
    await property.populate('assignedAgents', 'name phone email avatar role');

    // Update Verification ticket
    await Verification.findOneAndUpdate(
      { property: property._id, status: 'PENDING' },
      {
        reviewer: req.user._id,
        status: 'APPROVED',
        reviewNotes,
        resolvedAt: new Date(),
      }
    );

    // Notify owner
    await sendNotification({
      recipientId: property.owner._id,
      type: NOTIFICATION_TYPES.PROPERTY_APPROVED,
      params: { title: property.title },
      data: { propertyId: property._id },
    });

    // Write audit log
    await logAudit({
      req,
      action: 'APPROVE_PROPERTY',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Listing approved by ${req.user.name}. Assigned contact: ${property.assignedAgent?.name || 'In-house Desk'} (${property.assignedAgent?.phone || 'N/A'}). Valid until ${expiresAt.toLocaleDateString()}`,
    });

    return sendSuccess(res, 'Property approved and live on marketplace with allocated agent', property);
  } catch (error) {
    next(error);
  }
};

/**
 * Reject Property Listing with Specific Reason
 */
const rejectProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejectionReason, reviewNotes } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
      return sendError(res, 'A clear rejection reason must be provided to the owner', 'REASON_REQUIRED', {}, 400);
    }

    const property = await Property.findById(id).populate('owner');
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    property.status = PROPERTY_STATUS.REJECTED;
    property.rejectionReason = rejectionReason;
    property.reviewNotes = reviewNotes || '';
    property.verificationStage = 'REJECTED';
    property.isVerified = false;
    await property.save();

    // Update Verification ticket
    await Verification.findOneAndUpdate(
      { property: property._id, status: 'PENDING' },
      {
        reviewer: req.user._id,
        status: 'REJECTED',
        rejectionReason,
        reviewNotes: reviewNotes || '',
        resolvedAt: new Date(),
      }
    );

    // Notify owner with the rejection reason
    await sendNotification({
      recipientId: property.owner._id,
      type: NOTIFICATION_TYPES.PROPERTY_REJECTED,
      params: {
        title: property.title,
        reason: rejectionReason,
      },
      data: { propertyId: property._id },
    });

    // Write audit log
    await logAudit({
      req,
      action: 'REJECT_PROPERTY',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Listing rejected by ${req.user.name}. Reason: ${rejectionReason}`,
    });

    return sendSuccess(res, 'Property rejected and notification sent to owner', property);
  } catch (error) {
    next(error);
  }
};

/**
 * Manage All Listings (Admin Table)
 */
const getAllListings = async (req, res, next) => {
  try {
    const {
      status,
      purpose,
      transactionType,
      category,
      subtype,
      landCategory,
      propertySource,
      customField,
      locality,
      search,
      page = 1,
      limit = 15,
    } = req.query;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNumber - 1) * pageSize;

    const filter = {};
    const andConditions = [];
    if (status) filter.status = status;
    const txFilter = (transactionType || purpose || '').toUpperCase();
    if (txFilter === 'LAND') {
      andConditions.push({ $or: [{ category: 'LAND' }, { transactionType: 'LAND' }] });
    } else if (txFilter === 'OTHER') {
      andConditions.push({ $or: [{ transactionType: 'OTHER' }, { purpose: 'OTHER' }] });
    } else if (txFilter === 'BUY' || txFilter === 'RENT') {
      filter.purpose = txFilter;
    }
    if (category) filter.category = category.toUpperCase();
    if (subtype) filter.subtype = subtype.toUpperCase();
    if (landCategory) filter.landCategory = landCategory.toUpperCase();
    if (propertySource) filter.propertySource = propertySource;
    if (locality) filter.localityName = { $regex: new RegExp(locality, 'i') };
    if (customField && customField.trim()) {
      const cf = customField.trim();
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
    if (search && search.trim()) {
      const q = search.trim();
      andConditions.push({
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { localityName: { $regex: q, $options: 'i' } },
          { customTransactionLabel: { $regex: q, $options: 'i' } },
          { customCategoryLabel: { $regex: q, $options: 'i' } },
          { customSubtypeLabel: { $regex: q, $options: 'i' } },
          { 'customFields.label': { $regex: q, $options: 'i' } },
        ],
      });
    }
    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const [listings, totalCount] = await Promise.all([
      Property.find(filter)
        .select(
          'title slug price priceUnit areaSqFt areaUnit carpetAreaSqFt builtUpAreaSqFt plotAreaSqFt roadWidthFt bedrooms bathrooms subtype purpose transactionType customTransactionLabel category customCategoryLabel customSubtypeLabel customFields landCategory propertySource externalSourceDetails documents surveyNumber approvedBy ownershipType status isVerified isFeatured coverImage images localityName reraNumber address pincode description verificationPeriodDays verificationStage verificationSubmittedAt verificationDeadline expiresAt createdAt owner assignedAgent assignedAgents project clientSellerDetails'
        )
        .populate('owner', 'name phone email role')
        .populate('assignedAgent', 'name phone role email')
        .populate('assignedAgents', 'name phone role email avatar')
        .populate('project', 'name slug reraNumber projectStatus')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Property.countDocuments(filter),
    ]);

    return sendSuccess(res, 'Listings fetched successfully', listings, {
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
 * Document Verification Queue (Company-Owned & External Source Properties, 7-Day SLA)
 */
const getDocumentVerifications = async (req, res, next) => {
  try {
    const {
      propertySource = 'ALL',
      docStatus = 'ALL',
      listingStatus = 'ALL',
      search = '',
      page = 1,
      limit = 20,
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNumber - 1) * pageSize;

    const filter = {};
    if (propertySource && propertySource !== 'ALL' && Object.values(PROPERTY_SOURCES).includes(propertySource)) {
      filter.propertySource = propertySource;
    }
    if (listingStatus && listingStatus !== 'ALL') {
      filter.status = listingStatus;
    }

    const andConditions = [];
    if (docStatus && docStatus !== 'ALL') {
      const ds = docStatus.toUpperCase();
      if (ds === 'MISSING') {
        andConditions.push({
          $or: [
            { 'documents.propertyTaxReceipt.url': { $in: ['', null] } },
            { 'documents.electricityBill.url': { $in: ['', null] } },
            { 'documents.surveyPropertyCard.url': { $in: ['', null] } },
            { documents: { $exists: false } },
          ],
        });
      } else if (ds === 'VERIFIED') {
        andConditions.push({
          'documents.propertyTaxReceipt.status': 'VERIFIED',
          'documents.electricityBill.status': 'VERIFIED',
          'documents.surveyPropertyCard.status': 'VERIFIED',
        });
      } else {
        andConditions.push({
          $or: [
            { 'documents.propertyTaxReceipt.status': ds },
            { 'documents.electricityBill.status': ds },
            { 'documents.surveyPropertyCard.status': ds },
          ],
        });
      }
    }

    if (search && search.trim()) {
      const rx = new RegExp(search.trim(), 'i');
      andConditions.push({
        $or: [
          { title: rx },
          { localityName: rx },
          { surveyNumber: rx },
          { 'externalSourceDetails.sourceName': rx },
        ],
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const [items, totalCount, companyOwnedCount, externalSourceCount, fullyVerifiedCount, pendingReviewCount] = await Promise.all([
      Property.find(filter)
        .select(
          'title slug category transactionType landCategory purpose status price areaSqFt localityName city propertySource externalSourceDetails documents surveyNumber verificationPeriodDays verificationStage verificationSubmittedAt verificationDeadline verifiedAt createdAt owner assignedAgent coverImage'
        )
        .populate('owner', 'name phone email role')
        .populate('assignedAgent', 'name phone email')
        .sort({ verificationSubmittedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Property.countDocuments(filter),
      Property.countDocuments({ propertySource: PROPERTY_SOURCES.COMPANY_OWNED }),
      Property.countDocuments({ $or: [{ propertySource: PROPERTY_SOURCES.EXTERNAL_SOURCE }, { propertySource: { $exists: false } }] }),
      Property.countDocuments({
        'documents.propertyTaxReceipt.status': 'VERIFIED',
        'documents.electricityBill.status': 'VERIFIED',
        'documents.surveyPropertyCard.status': 'VERIFIED',
      }),
      Property.countDocuments({ status: PROPERTY_STATUS.PENDING_REVIEW }),
    ]);

    return sendSuccess(res, 'Document verification records retrieved', items, {
      totalCount,
      page: pageNumber,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
      summary: {
        companyOwnedCount,
        externalSourceCount,
        fullyVerifiedCount,
        pendingReviewCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Review / Verify Individual Mandatory Document on a Property
 */
const reviewPropertyDocument = async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    const { docKey, status, notes, docNumber, propertySource, externalSourceDetails } = req.body;

    const validDocKeys = ['propertyTaxReceipt', 'electricityBill', 'surveyPropertyCard'];
    if (!validDocKeys.includes(docKey)) {
      return sendError(res, 'Invalid mandatory document key', 'VALIDATION_ERROR', {}, 400);
    }
    if (!['PENDING', 'VERIFIED', 'REJECTED', 'MISSING'].includes(status)) {
      return sendError(res, 'Invalid document status', 'VALIDATION_ERROR', {}, 400);
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    if (propertySource && Object.values(PROPERTY_SOURCES).includes(propertySource)) {
      property.propertySource = propertySource;
    }
    if (externalSourceDetails && typeof externalSourceDetails === 'object') {
      property.externalSourceDetails = {
        ...(property.externalSourceDetails?.toObject?.() || property.externalSourceDetails || {}),
        ...externalSourceDetails,
      };
    }

    if (!property.documents) property.documents = {};
    const existingDoc = property.documents[docKey]?.toObject?.() || property.documents[docKey] || {};
    const numberField =
      docKey === 'electricityBill'
        ? 'consumerNumber'
        : docKey === 'surveyPropertyCard'
        ? 'cardNumber'
        : 'docNumber';

    property.documents[docKey] = {
      ...existingDoc,
      status,
      notes: notes !== undefined ? notes : existingDoc.notes || '',
      [numberField]: docNumber !== undefined ? docNumber : existingDoc[numberField] || '',
      verifiedAt: status === 'VERIFIED' ? new Date() : existingDoc.verifiedAt,
      verifiedBy: status === 'VERIFIED' ? req.user._id : existingDoc.verifiedBy,
    };

    const allDocs = property.documents;
    const statuses = validDocKeys.map((k) => allDocs?.[k]?.status || (allDocs?.[k]?.url ? 'PENDING' : 'MISSING'));
    if (statuses.some((s) => s === 'REJECTED')) {
      property.verificationStage = 'REJECTED';
    } else if (statuses.every((s) => s === 'VERIFIED')) {
      property.verificationStage = 'VERIFIED';
    } else if (statuses.some((s) => s === 'PENDING' || s === 'VERIFIED')) {
      property.verificationStage = 'UNDER_REVIEW';
    } else {
      property.verificationStage = 'NOT_SUBMITTED';
    }

    if (!property.verificationPeriodDays) {
      property.verificationPeriodDays = MANDATORY_VERIFICATION_PERIOD_DAYS;
    }
    if (!property.verificationSubmittedAt) {
      property.verificationSubmittedAt = property.createdAt || new Date();
    }
    if (!property.verificationDeadline) {
      property.verificationDeadline = new Date(
        new Date(property.verificationSubmittedAt).getTime() +
          property.verificationPeriodDays * 24 * 60 * 60 * 1000
      );
    }

    property.markModified('documents');
    await property.save();

    const checklistField = `${docKey}Verified`;
    await Verification.findOneAndUpdate(
      { property: property._id },
      {
        $set: {
          propertySource: property.propertySource,
          verificationPeriodDays: property.verificationPeriodDays,
          slaDeadline: property.verificationDeadline,
          [`checklist.${checklistField}`]: status === 'VERIFIED',
          reviewer: req.user._id,
        },
      },
      { upsert: true }
    );

    await logAudit({
      req,
      action: 'REVIEW_PROPERTY_DOCUMENT',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Document "${docKey}" marked as ${status} (${property.propertySource}) by ${req.user.name}`,
    });

    return sendSuccess(res, 'Property document verification updated', property);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle Featured / Verified Status
 */
const togglePropertyBadges = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isFeatured, isVerified, isDealOfTheDay } = req.body;

    const property = await Property.findById(id);
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    if (typeof isFeatured === 'boolean') {
      property.isFeatured = isFeatured;
      if (isFeatured) {
        property.featuredUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      }
    }

    if (typeof isVerified === 'boolean') {
      property.isVerified = isVerified;
      if (isVerified) {
        property.verifiedAt = new Date();
        property.verifiedBy = req.user._id;
      }
    }

    if (typeof isDealOfTheDay === 'boolean') {
      property.isDealOfTheDay = isDealOfTheDay;
    }

    await property.save();

    await logAudit({
      req,
      action: 'TOGGLE_BADGES',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Updated badges: isFeatured=${isFeatured}, isVerified=${isVerified}`,
    });

    return sendSuccess(res, 'Property badges updated', property);
  } catch (error) {
    next(error);
  }
};

/**
 * Renew Listing (Admin / Owner)
 */
const renewListing = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      return sendError(res, 'Property not found', 'NOT_FOUND', {}, 404);
    }

    const validityDays = 90;
    property.status = PROPERTY_STATUS.LIVE;
    property.expiresAt = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000);
    property.expiryReminderSent7Days = false;
    property.expiryReminderSent1Day = false;
    await property.save();

    await logAudit({
      req,
      action: 'RENEW_PROPERTY',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Renewed property for 90 days until ${property.expiresAt.toLocaleDateString()}`,
    });

    return sendSuccess(res, 'Listing renewed for 90 days', property);
  } catch (error) {
    next(error);
  }
};

/**
 * Manage Users (List & Status)
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNumber - 1) * pageSize;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, totalCount] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
      User.countDocuments(filter),
    ]);

    return sendSuccess(res, 'Users retrieved', users, {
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
 * Update User Role or Status (Admin only)
 */
const updateUserRoleStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, status } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 'User not found', 'NOT_FOUND', {}, 404);
    }

    if (role && Object.values(ROLES).includes(role)) {
      user.role = role;
    }
    if (status && ['ACTIVE', 'SUSPENDED', 'PENDING'].includes(status)) {
      user.status = status;
    }

    await user.save();

    await logAudit({
      req,
      action: 'UPDATE_USER_PERMISSIONS',
      targetType: 'USER',
      targetId: user._id,
      notes: `Updated user role=${role}, status=${status}`,
    });

    return sendSuccess(res, 'User updated successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * Get Platform Settings
 */
const getSettings = async (req, res, next) => {
  try {
    let settings = await AppSettings.findOne({ key: 'GENERAL_CONFIG' });
    if (!settings) {
      settings = await AppSettings.create({ key: 'GENERAL_CONFIG' });
    }
    return sendSuccess(res, 'Settings retrieved', settings);
  } catch (error) {
    next(error);
  }
};

/**
 * Update Platform Settings
 */
const updateSettings = async (req, res, next) => {
  try {
    let settings = await AppSettings.findOne({ key: 'GENERAL_CONFIG' });
    if (!settings) {
      settings = new AppSettings({ key: 'GENERAL_CONFIG' });
    }

    if (req.body.leadRouting) {
      settings.leadRouting = { ...(settings.leadRouting?.toObject?.() || {}), ...req.body.leadRouting };
    }
    if (req.body.listingConfig) {
      const existingListingConfig = settings.listingConfig?.toObject?.() || {};
      const incomingListingConfig = req.body.listingConfig;
      const prevCustom = existingListingConfig.customFilterOptions || {};
      const nextCustom = incomingListingConfig.customFilterOptions;
      let mergedCustom = prevCustom;
      if (nextCustom) {
        const cleanStrArr = (arr) =>
          Array.from(new Set((arr || []).map((s) => (s || '').toString().trim()).filter(Boolean)));
        let scopedOptions = Array.isArray(prevCustom.scopedOptions) ? [...prevCustom.scopedOptions] : [];
        if (Array.isArray(nextCustom.scopedOptions)) {
          const seen = new Set();
          scopedOptions = [];
          for (const item of nextCustom.scopedOptions) {
            const label = (item?.label || '').toString().trim();
            const scope = ['TRANSACTION', 'CATEGORY', 'SUBTYPE'].includes((item?.scope || '').toUpperCase())
              ? item.scope.toUpperCase()
              : '';
            if (!label || !scope) continue;
            const tx = (item?.transactionType || '').toString().trim().toUpperCase();
            const cat = (item?.category || '').toString().trim().toUpperCase();
            const key = `${scope}|${tx}|${cat}|${label.toLowerCase()}`;
            if (!seen.has(key)) {
              seen.add(key);
              scopedOptions.push({ scope, transactionType: tx, category: cat, label });
            }
          }
        }
        mergedCustom = {
          ...prevCustom,
          ...nextCustom,
          otherTransactionFields: nextCustom.otherTransactionFields !== undefined
            ? cleanStrArr(nextCustom.otherTransactionFields)
            : cleanStrArr(prevCustom.otherTransactionFields),
          otherCategoryFields: nextCustom.otherCategoryFields !== undefined
            ? cleanStrArr(nextCustom.otherCategoryFields)
            : cleanStrArr(prevCustom.otherCategoryFields),
          otherSubtypeFields: nextCustom.otherSubtypeFields !== undefined
            ? cleanStrArr(nextCustom.otherSubtypeFields)
            : cleanStrArr(prevCustom.otherSubtypeFields),
          scopedOptions,
        };
      }
      settings.listingConfig = {
        ...existingListingConfig,
        ...incomingListingConfig,
        customFilterOptions: mergedCustom,
      };
    }
    if (req.body.contacts) {
      settings.contacts = { ...(settings.contacts?.toObject?.() || {}), ...req.body.contacts };
    }
    await settings.save();

    await logAudit({
      req,
      action: 'UPDATE_PLATFORM_SETTINGS',
      targetType: 'SETTINGS',
      targetId: settings._id,
      notes: 'Platform configuration updated',
    });

    return sendSuccess(res, 'Settings saved successfully', settings);
  } catch (error) {
    next(error);
  }
};

/**
 * Get Audit Logs
 */
const getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 25, targetType, action, performedBy } = req.query;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const skip = (pageNumber - 1) * pageSize;

    const filter = {};
    if (targetType) filter.targetType = targetType;
    if (action) filter.action = action;
    if (performedBy) filter.performedBy = performedBy;

    const [logs, totalCount] = await Promise.all([
      AuditLog.find(filter)
        .populate('performedBy', 'name email role designation')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    return sendSuccess(res, 'Audit logs retrieved', logs, {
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
 * Get Staff Members List with Activity Counts
 */
const getStaffMembers = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNumber - 1) * pageSize;

    const staffRoles = [
      ROLES.SUPER_ADMIN,
      ROLES.MODERATOR,
      ROLES.CRM_MANAGER,
      ROLES.CONTENT_EDITOR,
    ];

    const filter = {
      $or: [{ isStaff: true }, { role: { $in: staffRoles } }],
    };

    if (status) {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$and = [
        {
          $or: [{ name: regex }, { email: regex }, { phone: regex }, { designation: regex }],
        },
      ];
    }

    const [staffList, totalCount] = await Promise.all([
      User.find(filter)
        .select('name email phone role designation permissions status isStaff lastLoginAt createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      User.countDocuments(filter),
    ]);

    // Attach activity count for each staff member
    const staffIds = staffList.map((s) => s._id);
    const activityCounts = await AuditLog.aggregate([
      { $match: { performedBy: { $in: staffIds } } },
      { $group: { _id: '$performedBy', count: { $sum: 1 } } },
    ]);

    const activityMap = activityCounts.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.count;
      return acc;
    }, {});

    const enrichedStaff = staffList.map((staff) => ({
      ...staff,
      actionsCount: activityMap[staff._id.toString()] || 0,
    }));

    return sendSuccess(res, 'Staff members retrieved successfully', enrichedStaff, {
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
 * Create New Staff Member
 */
const createStaffMember = async (req, res, next) => {
  try {
    const { name, email, phone, password, role, designation, permissions } = req.body;

    if (!email || !phone || !password || !name) {
      return sendError(res, 'Name, email, phone number, and password are required', 'VALIDATION_ERROR', {}, 400);
    }

    // Check existing phone
    const existingPhone = await User.findOne({ phone: phone.trim() });
    if (existingPhone) {
      return sendError(res, 'A user account with this phone number already exists', 'PHONE_EXISTS', {}, 400);
    }

    // Check existing email
    const existingEmail = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingEmail) {
      return sendError(res, 'A user account with this email already exists', 'EMAIL_EXISTS', {}, 400);
    }

    const staffMember = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      role: role && Object.values(ROLES).includes(role) ? role : ROLES.MODERATOR,
      designation: designation ? designation.trim() : 'Staff Member',
      permissions: Array.isArray(permissions) ? permissions : [],
      isStaff: true,
      status: 'ACTIVE',
      isPhoneVerified: true,
      isEmailVerified: true,
    });

    await staffMember.save();

    await logAudit({
      req,
      action: 'CREATE_STAFF_MEMBER',
      targetType: 'USER',
      targetId: staffMember._id,
      notes: `Staff member created: ${staffMember.name} (${staffMember.email}) with designation: ${staffMember.designation}`,
    });

    const safeResponse = staffMember.toObject();
    delete safeResponse.password;

    return sendSuccess(res, 'Staff member created successfully', safeResponse, null, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update Staff Member Details & Permissions
 */
const updateStaffMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, role, designation, permissions, status, password } = req.body;

    const staffMember = await User.findById(id);
    if (!staffMember) {
      return sendError(res, 'Staff member not found', 'NOT_FOUND', {}, 404);
    }

    if (name) staffMember.name = name.trim();
    if (role && Object.values(ROLES).includes(role)) staffMember.role = role;
    if (designation !== undefined) staffMember.designation = designation.trim();
    if (Array.isArray(permissions)) staffMember.permissions = permissions;
    if (status && ['ACTIVE', 'SUSPENDED', 'PENDING'].includes(status)) staffMember.status = status;
    if (password && password.trim()) staffMember.password = password.trim();

    staffMember.isStaff = true;
    await staffMember.save();

    await logAudit({
      req,
      action: 'UPDATE_STAFF_MEMBER',
      targetType: 'USER',
      targetId: staffMember._id,
      notes: `Staff member updated: ${staffMember.name} (${staffMember.designation})`,
    });

    const safeResponse = staffMember.toObject();
    delete safeResponse.password;

    return sendSuccess(res, 'Staff member updated successfully', safeResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Deactivate / Suspend Staff Member
 */
const deleteStaffMember = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user._id.toString() === id) {
      return sendError(res, 'You cannot delete your own administrative account', 'SELF_DELETION_FORBIDDEN', {}, 400);
    }

    const staffMember = await User.findById(id);
    if (!staffMember) {
      return sendError(res, 'Staff member not found', 'NOT_FOUND', {}, 404);
    }

    staffMember.status = 'SUSPENDED';
    staffMember.isStaff = false;
    await staffMember.save();

    await logAudit({
      req,
      action: 'SUSPEND_STAFF_MEMBER',
      targetType: 'USER',
      targetId: staffMember._id,
      notes: `Staff member deactivated/suspended: ${staffMember.name} (${staffMember.email})`,
    });

    return sendSuccess(res, 'Staff member suspended successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update Allocated Representatives (Multi-Agent / Staff Allocation & Reallocation)
 */
const updateAllocatedRepresentatives = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { assignedAgents = [], assignedAgent } = req.body;

    const property = await Property.findById(id);
    if (!property) {
      return sendError(res, 'Property listing not found', 'NOT_FOUND', {}, 404);
    }

    let finalAgents = [];
    if (Array.isArray(assignedAgents)) {
      finalAgents = assignedAgents.filter(Boolean);
    } else if (assignedAgent) {
      finalAgents = [assignedAgent];
    }

    property.assignedAgents = finalAgents;
    property.assignedAgent = finalAgents.length > 0 ? finalAgents[0] : null;

    await property.save();

    await property.populate('assignedAgents', 'name phone role email avatar');
    await property.populate('assignedAgent', 'name phone role email avatar');
    await property.populate('owner', 'name phone email role');

    await logAudit({
      user: req.user._id,
      action: 'UPDATE_PROPERTY',
      targetType: 'PROPERTY',
      targetId: property._id,
      notes: `Updated allocated representatives by ${req.user.name}. ${finalAgents.length} representative(s) assigned.`,
    });

    return sendSuccess(res, 'Allocated representatives updated successfully', property);
  } catch (error) {
    next(error);
  }
};

/**
 * Get Available Certified Representatives (Verified Agents & Builders) for Property Allocation
 */
const getAvailableRepresentatives = async (req, res, next) => {
  try {
    const AgentProfile = require('../models/AgentProfile');
    const Builder = require('../models/Builder');

    // 1. Fetch Verified Agents
    const agentProfiles = await AgentProfile.find({
      verificationStatus: 'VERIFIED',
      isAvailable: true,
    })
      .populate('user', 'name phone email avatar status')
      .sort({ rating: -1, closedDealsCount: -1 });

    const agents = agentProfiles
      .filter((p) => p.user && p.user.status === 'ACTIVE')
      .map((p) => {
        const userId = p.user._id.toString();
        const name = p.user.name || p.agencyName || 'Certified Agent';
        const organization = p.agencyName || '';
        const phone = p.user.phone || '';
        return {
          _id: userId,
          userId,
          profileId: p._id.toString(),
          type: 'AGENT',
          name,
          organization,
          phone,
          email: p.user.email || '',
          avatar: p.user.avatar || '',
          label: `[Agent] ${name}${organization ? ` (${organization})` : ''} • ${phone}`,
        };
      });

    // 2. Fetch Builders
    const builderProfiles = await Builder.find()
      .populate('user', 'name phone email avatar status')
      .sort({ name: 1 });

    const builders = builderProfiles
      .filter((b) => !b.user || b.user.status === 'ACTIVE')
      .map((b) => {
        const userId = b.user?._id?.toString() || b._id.toString();
        const orgName = b.name || '';
        const contact = b.contactPerson || b.user?.name || '';
        const phone = b.contactPhone || b.user?.phone || '';
        const displayName = contact || orgName || 'Builder';
        return {
          _id: userId,
          userId,
          builderId: b._id.toString(),
          type: 'BUILDER',
          name: displayName,
          organization: orgName,
          phone,
          email: b.contactEmail || b.user?.email || '',
          avatar: b.logo || b.user?.avatar || '',
          label: `[Builder] ${orgName}${contact && contact !== orgName ? ` (${contact})` : ''} • ${phone}`,
        };
      });

    return sendSuccess(res, 'Representatives fetched successfully', {
      agents,
      builders,
      all: [...agents, ...builders],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Permanently delete a user (Super Admin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (req.user._id.toString() === id) {
      return sendError(res, 'You cannot delete your own administrative account', 'SELF_DELETION_FORBIDDEN', {}, 400);
    }
    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 'User not found', 'NOT_FOUND', {}, 404);
    }
    await User.findByIdAndDelete(id);

    await logAudit({
      req,
      action: 'DELETE_USER',
      targetType: 'USER',
      targetId: id,
      notes: `User permanently deleted: ${user.name} (${user.email || user.phone})`,
    });

    return sendSuccess(res, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getModerationQueue,
  approveProperty,
  rejectProperty,
  getDocumentVerifications,
  reviewPropertyDocument,
  getAllListings,
  togglePropertyBadges,
  renewListing,
  updateAllocatedRepresentatives,
  getAvailableRepresentatives,
  getUsers,
  updateUserRoleStatus,
  deleteUser,
  getSettings,
  updateSettings,
  getAuditLogs,
  getStaffMembers,
  createStaffMember,
  updateStaffMember,
  deleteStaffMember,
};

