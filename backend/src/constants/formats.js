/**
 * Standardized Zameen Par Data Formats, Dynamic Filter Matrix, and Legal/KYC Templates.
 * Single source of truth used by validators, controllers, and downloadable templates.
 */

const PROPERTY_DATA_FORMAT = {
  version: '1.0.0',
  platform: 'Zameen Par',
  mandatoryVerificationPeriodDays: 7,
  sections: [
    {
      id: 'basic_classification',
      title: '1. Basic Classification & Transaction Scope',
      fields: [
        { key: 'title', label: 'Property Title', type: 'string', required: true, example: '3 BHK East-Facing Residence near Airport Square' },
        { key: 'transactionType', label: 'Transaction Type', type: 'enum', options: ['BUY', 'RENT', 'LAND'], required: true },
        { key: 'category', label: 'Property Category', type: 'enum', options: ['RESIDENTIAL', 'COMMERCIAL', 'LAND'], required: true },
        { key: 'landCategory', label: 'Land Classification (if Land)', type: 'enum', options: ['COMMERCIAL', 'RESIDENTIAL', 'AGRICULTURE'], conditionalOn: 'transactionType === LAND || category === LAND' },
        { key: 'subtype', label: 'Property Subtype', type: 'enum', options: ['FLAT', 'HOUSE_VILLA', 'INDEPENDENT_HOUSE', 'VILLA', 'PENTHOUSE', 'COMMERCIAL_SHOP', 'COMMERCIAL_OFFICE', 'OFFICE', 'WAREHOUSE', 'COMMERCIAL_PLOT', 'RESIDENTIAL_PLOT', 'AGRICULTURAL_LAND', 'PLOT', 'FARM_LAND'], required: true },
        { key: 'propertySource', label: 'Ownership / Acquisition Source', type: 'enum', options: ['COMPANY_OWNED', 'EXTERNAL_SOURCE'], required: true },
        { key: 'description', label: 'Detailed Description', type: 'text', required: true },
      ],
    },
    {
      id: 'location_address',
      title: '2. Location & Address Specifications',
      fields: [
        { key: 'localityName', label: 'Locality / Zone', type: 'string', required: true },
        { key: 'subLocality', label: 'Sub-Locality / Layout', type: 'string', required: false },
        { key: 'address', label: 'Full Street Address / Plot No.', type: 'string', required: true },
        { key: 'landmark', label: 'Nearby Landmark', type: 'string', required: false },
        { key: 'city', label: 'City', type: 'string', required: true, default: 'Nagpur' },
        { key: 'state', label: 'State', type: 'string', required: true, default: 'Maharashtra' },
        { key: 'pincode', label: 'PIN Code', type: 'string', required: true },
      ],
    },
    {
      id: 'area_configuration',
      title: '3. Area & Structural Configuration',
      fields: [
        { key: 'areaSqFt', label: 'Total / Super Area (Sq.Ft)', type: 'number', required: true, note: 'Mandatory for all categories; replaces BHK for Land listings.' },
        { key: 'carpetAreaSqFt', label: 'Carpet Area (Sq.Ft)', type: 'number', required: false },
        { key: 'builtUpAreaSqFt', label: 'Built-up Area (Sq.Ft)', type: 'number', required: false },
        { key: 'plotAreaSqFt', label: 'Plot / Land Area (Sq.Ft)', type: 'number', required: false },
        { key: 'roadWidthFt', label: 'Frontage Road Width (Ft)', type: 'number', required: false },
        { key: 'bedrooms', label: 'Bedrooms / BHK (Residential only)', type: 'number', required: false },
        { key: 'bathrooms', label: 'Bathrooms', type: 'number', required: false },
        { key: 'balconies', label: 'Balconies', type: 'number', required: false },
        { key: 'furnishing', label: 'Furnishing Status', type: 'enum', options: ['UNFURNISHED', 'SEMI_FURNISHED', 'FULLY_FURNISHED'] },
        { key: 'possessionStatus', label: 'Possession Status', type: 'enum', options: ['READY_TO_MOVE', 'UNDER_CONSTRUCTION'] },
        { key: 'facing', label: 'Facing Direction', type: 'enum', options: ['NORTH', 'SOUTH', 'EAST', 'WEST', 'NORTH_EAST', 'NORTH_WEST', 'SOUTH_EAST', 'SOUTH_WEST'] },
      ],
    },
    {
      id: 'pricing_legal',
      title: '4. Commercial Pricing & Title Compliance',
      fields: [
        { key: 'price', label: 'Price / Monthly Rent (INR)', type: 'number', required: true },
        { key: 'priceUnit', label: 'Price Basis', type: 'string', example: 'Total / Per Month / Per Sq.Ft' },
        { key: 'priceNegotiable', label: 'Price Negotiable', type: 'boolean', required: false },
        { key: 'ownershipType', label: 'Ownership Type', type: 'string', example: 'Freehold / Leasehold' },
        { key: 'approvedBy', label: 'Sanctioning Authority', type: 'string', example: 'NMC / NIT / NMRDA' },
        { key: 'surveyNumber', label: 'Survey / Khasra / Gat No.', type: 'string', required: false },
        { key: 'reraNumber', label: 'MahaRERA Registration No.', type: 'string', required: false },
      ],
    },
    {
      id: 'mandatory_documents',
      title: '5. Mandatory Verification Documents (3 Required + 7-Day SLA)',
      fields: [
        { key: 'documents.propertyTaxReceipt.url', label: 'Property Tax Receipt (PDF/Image)', type: 'file', required: true },
        { key: 'documents.propertyTaxReceipt.docNumber', label: 'Tax Receipt Reference No.', type: 'string', required: false },
        { key: 'documents.electricityBill.url', label: 'Electricity Bill (PDF/Image)', type: 'file', required: true },
        { key: 'documents.electricityBill.consumerNumber', label: 'Electricity Consumer / Meter No.', type: 'string', required: false },
        { key: 'documents.surveyPropertyCard.url', label: 'Survey / Property Card / 7-12 Extract (PDF/Image)', type: 'file', required: true },
        { key: 'documents.surveyPropertyCard.cardNumber', label: 'Survey / Property Card No.', type: 'string', required: false },
      ],
    },
    {
      id: 'owner_external_source',
      title: '6. Owner / Seller / External Source Attribution',
      fields: [
        { key: 'clientSellerDetails.name', label: 'Owner / Seller Contact Name', type: 'string', required: false },
        { key: 'clientSellerDetails.phone', label: 'Owner / Seller Phone', type: 'string', required: false },
        { key: 'externalSourceDetails.sourceName', label: 'External Source / Partner Name (if External Source)', type: 'string', required: false },
        { key: 'externalSourceDetails.sellerEntity', label: 'Original Vendor / Entity', type: 'string', required: false },
        { key: 'externalSourceDetails.referenceNumber', label: 'Acquisition / Deed Ref No.', type: 'string', required: false },
        { key: 'externalSourceDetails.purchaseDate', label: 'Purchase / Agreement Date', type: 'string', required: false },
      ],
    },
  ],
};

const COMPANY_DETAILS_FORMAT = {
  version: '1.0.0',
  platform: 'Zameen Par',
  sectionTitle: 'Standardized Agent / Agency Company Details Format',
  fields: [
    { key: 'companyName', label: 'Registered Legal Company Name', type: 'string', required: true, example: 'Sharma Real Estate Consultants Pvt. Ltd.' },
    { key: 'entityType', label: 'Legal Entity Type', type: 'enum', options: ['PRIVATE_LIMITED', 'LLP', 'PARTNERSHIP', 'PROPRIETORSHIP', 'PUBLIC_LIMITED', 'INDIVIDUAL_BROKER'], required: true },
    { key: 'gstNumber', label: 'GSTIN Number', type: 'string', required: false, example: '27AABCS1429B1Z5' },
    { key: 'panNumber', label: 'Company / Proprietor PAN', type: 'string', required: false, example: 'AABCS1429B' },
    { key: 'cinOrRegistrationNumber', label: 'CIN / LLPIN / Firm Reg. No.', type: 'string', required: false, example: 'U70100MH2014PTC256412' },
    { key: 'reraNumber', label: 'MahaRERA Agent Registration No.', type: 'string', required: true, example: 'A50500001234' },
    { key: 'establishedYear', label: 'Year Established', type: 'number', required: false, example: 2014 },
    { key: 'teamSize', label: 'Team Size (Advisory Staff)', type: 'number', required: false, example: 14 },
    { key: 'registeredAddress', label: 'Registered Office Street Address', type: 'string', required: true },
    { key: 'city', label: 'City', type: 'string', required: true, default: 'Nagpur' },
    { key: 'state', label: 'State', type: 'string', required: true, default: 'Maharashtra' },
    { key: 'pincode', label: 'PIN Code', type: 'string', required: true },
    { key: 'officialEmail', label: 'Official Corporate Email', type: 'string', required: true },
    { key: 'officialPhone', label: 'Official Desk Phone', type: 'string', required: true },
    { key: 'websiteUrl', label: 'Corporate Website URL', type: 'string', required: false },
    { key: 'authorizedSignatory', label: 'Authorized Signatory Full Name', type: 'string', required: true },
    { key: 'designation', label: 'Signatory Designation', type: 'string', required: true, example: 'Managing Director' },
    { key: 'serviceCategories', label: 'Core Service Categories', type: 'array', required: false, example: ['Residential Sales', 'Commercial Leasing', 'Land Advisory'] },
  ],
};

const DYNAMIC_FILTER_MATRIX = {
  BUY: {
    categories: ['RESIDENTIAL', 'COMMERCIAL'],
    subtypesByCategory: {
      ALL: ['FLAT', 'HOUSE_VILLA', 'INDEPENDENT_HOUSE', 'VILLA', 'PENTHOUSE', 'COMMERCIAL_SHOP', 'COMMERCIAL_OFFICE', 'WAREHOUSE'],
      RESIDENTIAL: ['FLAT', 'HOUSE_VILLA', 'INDEPENDENT_HOUSE', 'VILLA', 'PENTHOUSE'],
      COMMERCIAL: ['COMMERCIAL_SHOP', 'COMMERCIAL_OFFICE', 'OFFICE', 'WAREHOUSE'],
    },
    showBhkForCategories: ['RESIDENTIAL', 'ALL'],
    showAreaSelector: true,
    showFurnishing: true,
    showPossessionStatus: true,
    priceRanges: [
      { label: 'Under ₹25L', minPrice: 0, maxPrice: 2500000 },
      { label: '₹25L - ₹50L', minPrice: 2500000, maxPrice: 5000000 },
      { label: '₹50L - ₹1Cr', minPrice: 5000000, maxPrice: 10000000 },
      { label: '₹1Cr - ₹2Cr', minPrice: 10000000, maxPrice: 20000000 },
      { label: '₹2Cr+', minPrice: 20000000, maxPrice: null },
    ],
  },
  RENT: {
    categories: ['RESIDENTIAL', 'COMMERCIAL'],
    subtypesByCategory: {
      ALL: ['FLAT', 'HOUSE_VILLA', 'PENTHOUSE', 'COMMERCIAL_SHOP', 'COMMERCIAL_OFFICE', 'WAREHOUSE'],
      RESIDENTIAL: ['FLAT', 'HOUSE_VILLA', 'INDEPENDENT_HOUSE', 'VILLA', 'PENTHOUSE'],
      COMMERCIAL: ['COMMERCIAL_SHOP', 'COMMERCIAL_OFFICE', 'OFFICE', 'WAREHOUSE'],
    },
    showBhkForCategories: ['RESIDENTIAL', 'ALL'],
    showAreaSelector: true,
    showFurnishing: true,
    showPossessionStatus: false,
    priceRanges: [
      { label: 'Under ₹10K/mo', minPrice: 0, maxPrice: 10000 },
      { label: '₹10K - ₹20K/mo', minPrice: 10000, maxPrice: 20000 },
      { label: '₹20K - ₹35K/mo', minPrice: 20000, maxPrice: 35000 },
      { label: '₹35K - ₹60K/mo', minPrice: 35000, maxPrice: 60000 },
      { label: '₹60K+/mo', minPrice: 60000, maxPrice: null },
    ],
  },
  LAND: {
    categories: ['COMMERCIAL', 'RESIDENTIAL', 'AGRICULTURE'],
    subtypesByCategory: {
      ALL: ['COMMERCIAL_PLOT', 'RESIDENTIAL_PLOT', 'AGRICULTURAL_LAND'],
      COMMERCIAL: ['COMMERCIAL_PLOT'],
      RESIDENTIAL: ['RESIDENTIAL_PLOT', 'PLOT'],
      AGRICULTURE: ['AGRICULTURAL_LAND', 'FARM_LAND'],
    },
    showBhkForCategories: [],
    showAreaSelector: true,
    replaceBhkWithSqFt: true,
    sqFtRanges: [
      { label: 'Under 1,500 Sq.Ft', minArea: 0, maxArea: 1500 },
      { label: '1,500 - 3,000 Sq.Ft', minArea: 1500, maxArea: 3000 },
      { label: '3,000 - 10,000 Sq.Ft', minArea: 3000, maxArea: 10000 },
      { label: '10,000+ Sq.Ft', minArea: 10000, maxArea: null },
    ],
    showFurnishing: false,
    showPossessionStatus: false,
    priceRanges: [
      { label: 'Under ₹20L', minPrice: 0, maxPrice: 2000000 },
      { label: '₹20L - ₹50L', minPrice: 2000000, maxPrice: 5000000 },
      { label: '₹50L - ₹1Cr', minPrice: 5000000, maxPrice: 10000000 },
      { label: '₹1Cr - ₹3Cr', minPrice: 10000000, maxPrice: 30000000 },
      { label: '₹3Cr+', minPrice: 30000000, maxPrice: null },
    ],
  },
};

module.exports = {
  PROPERTY_DATA_FORMAT,
  COMPANY_DETAILS_FORMAT,
  DYNAMIC_FILTER_MATRIX,
};
