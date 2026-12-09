const mongoose = require('mongoose');

const agentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    agencyName: {
      type: String,
      trim: true,
      default: '',
    },
    reraNumber: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    areasServed: [
      {
        type: String, // Locality names e.g. "Dharampeth", "Manish Nagar"
        trim: true,
      },
    ],
    propertyTypes: [
      {
        type: String,
      },
    ],
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    activeListingsCount: {
      type: Number,
      default: 0,
    },
    closedDealsCount: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    contactPhone: {
      type: String,
      trim: true,
    },
    whatsappNumber: {
      type: String,
      trim: true,
    },
    // Standardized Company Details Format for Agent Section
    companyDetails: {
      companyName: { type: String, trim: true, default: '' },
      entityType: {
        type: String,
        enum: [
          'PRIVATE_LIMITED',
          'LLP',
          'PARTNERSHIP',
          'PROPRIETORSHIP',
          'PUBLIC_LIMITED',
          'INDIVIDUAL_BROKER',
          '',
        ],
        default: '',
      },
      gstNumber: { type: String, trim: true, default: '' },
      panNumber: { type: String, trim: true, default: '' },
      cinOrRegistrationNumber: { type: String, trim: true, default: '' },
      reraNumber: { type: String, trim: true, default: '' },
      establishedYear: { type: Number },
      teamSize: { type: Number },
      registeredAddress: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: 'Nagpur' },
      state: { type: String, trim: true, default: 'Maharashtra' },
      pincode: { type: String, trim: true, default: '' },
      officialEmail: { type: String, trim: true, default: '' },
      officialPhone: { type: String, trim: true, default: '' },
      websiteUrl: { type: String, trim: true, default: '' },
      authorizedSignatory: { type: String, trim: true, default: '' },
      designation: { type: String, trim: true, default: '' },
      serviceCategories: [{ type: String, trim: true }],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AgentProfile', agentProfileSchema);

