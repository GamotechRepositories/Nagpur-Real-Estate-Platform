/**
 * Standardized Zameen Par Dynamic Filter Rules, Land Classifications,
 * Mandatory Verification Documents & Initial Legal Drafts
 */

export const LAND_CLASSIFICATIONS = [
  { value: 'COMMERCIAL', label: 'Commercial', subtype: 'COMMERCIAL_PLOT' },
  { value: 'RESIDENTIAL', label: 'Residential', subtype: 'RESIDENTIAL_PLOT' },
  { value: 'AGRICULTURE', label: 'Agriculture', subtype: 'AGRICULTURAL_LAND' },
];

export const PROPERTY_SOURCES = [
  { value: 'COMPANY_OWNED', label: 'Company-Owned Property' },
  { value: 'EXTERNAL_SOURCE', label: 'External Source Property' },
];

export const MANDATORY_DOCUMENT_DEFS = [
  {
    key: 'propertyTaxReceipt',
    label: 'Property Tax Receipt',
    numberField: 'docNumber',
    numberLabel: 'Receipt / Tax Ref No.',
    placeholder: 'e.g. NMC-TAX-9012',
    helper: 'Latest municipal / gram panchayat tax receipt (PDF, JPG, PNG)',
  },
  {
    key: 'electricityBill',
    label: 'Electricity Bill',
    numberField: 'consumerNumber',
    numberLabel: 'Consumer / Meter No.',
    placeholder: 'e.g. MSEDCL-410088',
    helper: 'Recent electricity / agricultural pump bill (PDF, JPG, PNG)',
  },
  {
    key: 'surveyPropertyCard',
    label: 'Survey / Property Card',
    numberField: 'cardNumber',
    numberLabel: 'Survey / Card / 7-12 No.',
    placeholder: 'e.g. Khasra No. 48/2B',
    helper: 'City survey property card, 7/12 extract, or survey record (PDF, JPG, PNG)',
  },
];

export const CUSTOM_OPT_PREFIX = 'CUSTOM:';

export const parseCustomOption = (val = '') => {
  const s = (val || '').toString();
  if (s.startsWith(CUSTOM_OPT_PREFIX)) {
    return { isCustom: true, label: s.slice(CUSTOM_OPT_PREFIX.length).trim() };
  }
  return { isCustom: false, label: '' };
};

export const DYNAMIC_FILTERS = {
  Buy: {
    categories: [
      { value: '', label: 'All Categories' },
      { value: 'RESIDENTIAL', label: 'Residential' },
      { value: 'COMMERCIAL', label: 'Commercial' },
    ],
    subtypesByCategory: {
      '': [
        { value: '', label: 'All Types' },
        { value: 'FLAT', label: 'Flat / Apartment' },
        { value: 'HOUSE_VILLA', label: 'House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
        { value: 'COMMERCIAL_SHOP', label: 'Commercial Shop' },
        { value: 'COMMERCIAL_OFFICE', label: 'Commercial Office' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
      ],
      RESIDENTIAL: [
        { value: '', label: 'All Residential' },
        { value: 'FLAT', label: 'Flat / Apartment' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
      ],
      COMMERCIAL: [
        { value: '', label: 'All Commercial' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
      ],
    },
    budgets: [
      { value: '', label: 'Any Budget' },
      { value: '0-5000000', label: 'Under ₹50 Lakh' },
      { value: '5000000-10000000', label: '₹50 Lakh - ₹1 Cr' },
      { value: '10000000-20000000', label: '₹1 Cr - ₹2 Cr' },
      { value: '20000000-50000000', label: '₹2 Cr - ₹5 Cr' },
      { value: '50000000-999999999', label: 'Above ₹5 Cr' },
    ],
  },
  Rent: {
    categories: [
      { value: '', label: 'All Categories' },
      { value: 'RESIDENTIAL', label: 'Residential' },
      { value: 'COMMERCIAL', label: 'Commercial' },
    ],
    subtypesByCategory: {
      '': [
        { value: '', label: 'All Rental Types' },
        { value: 'FLAT', label: 'Flat / Apartment' },
        { value: 'HOUSE_VILLA', label: 'House / Villa' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
      ],
      RESIDENTIAL: [
        { value: '', label: 'All Residential' },
        { value: 'FLAT', label: 'Flat / Apartment' },
        { value: 'HOUSE_VILLA', label: 'House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
      ],
      COMMERCIAL: [
        { value: '', label: 'All Commercial' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
      ],
    },
    budgets: [
      { value: '', label: 'Any Monthly Rent' },
      { value: '0-10000', label: 'Under ₹10,000/mo' },
      { value: '10000-20000', label: '₹10k - ₹20k/mo' },
      { value: '20000-35000', label: '₹20k - ₹35k/mo' },
      { value: '35000-60000', label: '₹35k - ₹60k/mo' },
      { value: '60000-9999999', label: 'Above ₹60,000/mo' },
    ],
  },
  Land: {
    categories: [
      { value: '', label: 'All Land (3 Classes)' },
      ...LAND_CLASSIFICATIONS,
    ],
    subtypesByCategory: {
      '': [
        { value: '', label: 'All Land Categories' },
        { value: 'COMMERCIAL_PLOT', label: 'Commercial Land / Plot' },
        { value: 'RESIDENTIAL_PLOT', label: 'Residential Land / Plot' },
        { value: 'AGRICULTURAL_LAND', label: 'Agriculture Land' },
      ],
      COMMERCIAL: [
        { value: '', label: 'All Commercial Land' },
        { value: 'COMMERCIAL_PLOT', label: 'Commercial Land / Plot' },
      ],
      RESIDENTIAL: [
        { value: '', label: 'All Residential Land' },
        { value: 'RESIDENTIAL_PLOT', label: 'Residential Land / Plot' },
        { value: 'PLOT', label: 'Plotted Layout' },
      ],
      AGRICULTURE: [
        { value: '', label: 'All Agri Land' },
        { value: 'AGRICULTURAL_LAND', label: 'Agriculture Land' },
        { value: 'FARM_LAND', label: 'Farm Land' },
      ],
    },
    budgets: [
      { value: '', label: 'Any Land Budget' },
      { value: '0-2000000', label: 'Under ₹20 Lakh' },
      { value: '2000000-5000000', label: '₹20L - ₹50L' },
      { value: '5000000-10000000', label: '₹50L - ₹1 Cr' },
      { value: '10000000-30000000', label: '₹1 Cr - ₹3 Cr' },
      { value: '30000000-999999999', label: 'Above ₹3 Cr' },
    ],
  },
};

const _txScopeKey = (tab = 'Buy') => {
  if (tab === 'Land') return 'LAND';
  if (tab === 'Rent') return 'RENT';
  if (tab === 'Buy') return 'BUY';
  return 'OTHER';
};

export const getTransactionTabs = (scopedOptions = []) => {
  const base = ['Buy', 'Rent', 'Land'];
  const customTx = Array.from(
    new Set(
      (scopedOptions || [])
        .filter((o) => o?.scope === 'TRANSACTION' && o?.label?.trim())
        .map((o) => o.label.trim())
    )
  ).filter((lbl) => !base.some((b) => b.toLowerCase() === lbl.toLowerCase()));
  return [...base, ...customTx];
};

export const getCategoriesForTab = (activeTab, scopedOptions = [], { includeAll = true } = {}) => {
  const txKey = _txScopeKey(activeTab);
  const baseList =
    txKey === 'LAND'
      ? DYNAMIC_FILTERS.Land.categories
      : txKey === 'OTHER'
      ? [
          { value: '', label: 'All Categories' },
          { value: 'RESIDENTIAL', label: 'Residential' },
          { value: 'COMMERCIAL', label: 'Commercial' },
          { value: 'LAND', label: 'Land' },
        ]
      : (DYNAMIC_FILTERS[activeTab] || DYNAMIC_FILTERS.Buy).categories;

  const filteredBase = includeAll ? baseList : baseList.filter((c) => c.value);
  if (txKey === 'LAND') {
    return filteredBase;
  }

  const seenLabels = new Set(filteredBase.map((c) => c.label.toLowerCase()));
  const customCats = [];
  for (const o of scopedOptions || []) {
    if (o?.scope !== 'CATEGORY' || !o?.label?.trim()) continue;
    const optTx = (o.transactionType || '').toUpperCase();
    const matchesTx = txKey === 'OTHER' ? (!optTx || optTx === 'OTHER') : (!optTx || optTx === txKey);
    const lbl = o.label.trim();
    if (matchesTx && !seenLabels.has(lbl.toLowerCase())) {
      seenLabels.add(lbl.toLowerCase());
      customCats.push({ value: `${CUSTOM_OPT_PREFIX}${lbl}`, label: lbl });
    }
  }
  return [...filteredBase, ...customCats];
};

export const getSubtypesForFilter = (activeTab, category = '', scopedOptions = [], { includeAll = true } = {}) => {
  const txKey = _txScopeKey(activeTab);
  const customCat = parseCustomOption(category);
  const catUpper = customCat.isCustom ? customCat.label.toUpperCase() : (category || '').toUpperCase();

  let baseList;
  if (txKey === 'LAND') {
    baseList = DYNAMIC_FILTERS.Land.subtypesByCategory[catUpper] || DYNAMIC_FILTERS.Land.subtypesByCategory[''];
  } else if (txKey === 'OTHER') {
    baseList =
      catUpper === 'LAND'
        ? DYNAMIC_FILTERS.Land.subtypesByCategory['']
        : DYNAMIC_FILTERS.Buy.subtypesByCategory[customCat.isCustom ? '' : catUpper] ||
          DYNAMIC_FILTERS.Buy.subtypesByCategory[''];
  } else {
    const src = DYNAMIC_FILTERS[activeTab] || DYNAMIC_FILTERS.Buy;
    baseList =
      src.subtypesByCategory[customCat.isCustom ? '' : catUpper] ||
      src.subtypesByCategory[''];
  }

  const filteredBase = includeAll ? baseList : baseList.filter((s) => s.value);
  const seenLabels = new Set(filteredBase.map((s) => s.label.toLowerCase()));
  const customSubtypes = [];

  for (const o of scopedOptions || []) {
    if (o?.scope !== 'SUBTYPE' || !o?.label?.trim()) continue;
    const optTx = (o.transactionType || '').toUpperCase();
    const optCat = (o.category || '').toUpperCase();

    let matchesTx = false;
    if (txKey === 'LAND') {
      matchesTx = optTx === 'LAND';
    } else if (txKey === 'OTHER') {
      matchesTx = !optTx || optTx === 'OTHER';
    } else {
      matchesTx = !optTx || optTx === txKey;
    }

    let matchesCat = false;
    if (customCat.isCustom) {
      matchesCat = !optCat || optCat === 'OTHER' || optCat === catUpper;
    } else if (!catUpper) {
      matchesCat = true;
    } else {
      matchesCat = !optCat || optCat === catUpper;
    }

    const lbl = o.label.trim();
    if (matchesTx && matchesCat && !seenLabels.has(lbl.toLowerCase())) {
      seenLabels.add(lbl.toLowerCase());
      customSubtypes.push({ value: `${CUSTOM_OPT_PREFIX}${lbl}`, label: lbl });
    }
  }

  return [...filteredBase, ...customSubtypes];
};

export const getBudgetsForTab = (activeTab) =>
  (DYNAMIC_FILTERS[activeTab] || DYNAMIC_FILTERS.Buy).budgets;

export const LAND_SQFT_RANGES = [
  { value: '', label: 'Any Area (Sq.Ft)' },
  { value: '0-1500', label: 'Under 1,500 Sq.Ft' },
  { value: '1500-3000', label: '1,500 - 3,000 Sq.Ft' },
  { value: '3000-10000', label: '3,000 - 10,000 Sq.Ft' },
  { value: '10000-99999999', label: '10,000+ Sq.Ft' },
];

export const BEDROOM_OPTIONS = [
  { value: '', label: 'Any BHK' },
  { value: '1', label: '1 BHK' },
  { value: '2', label: '2 BHK' },
  { value: '3', label: '3 BHK' },
  { value: '4', label: '4+ BHK' },
];

export const LEGAL_DRAFT_CONTENT = {
  'privacy-policy': {
    title: 'Zameen Par Privacy Policy (Draft)',
    category: 'LEGAL • INITIAL DRAFT',
    readTime: 'Pending Client Approval',
    publishedAt: '2026-12-09',
    author: 'Zameen Par Legal & Compliance',
    excerpt: 'Initial draft of the Zameen Par Privacy Policy covering user accounts, property verification documents, and standardized company KYC data.',
    body: `
      <h3>1. Overview</h3>
      <p>Welcome to Zameen Par. We are committed to protecting the privacy, personal information, and property documentation of buyers, sellers, landowners, property owners, and real estate agents using the Zameen Par platform.</p>
      <h3>2. Information We Collect</h3>
      <p><strong>a) Account &amp; Identity:</strong> Name, mobile number, email address, and profile photo.<br/>
      <strong>b) Agent &amp; Company Information:</strong> Company name, entity type, GSTIN, PAN, CIN/Registration number, MahaRERA number, registered address, official contact information, and authorized signatory.<br/>
      <strong>c) Property Verification Documents:</strong> Property Tax Receipt, Electricity Bill, and Survey / Property Card along with standardized property metadata (Buy/Rent/Land, Land Classification: Commercial/Residential/Agriculture, Sq.Ft area, and Ownership Source: Company-Owned vs External Source).</p>
      <h3>3. Mandatory 7-Day Verification &amp; Confidentiality</h3>
      <p>Submitted documents are used strictly for internal compliance, title authenticity checks, and fraud prevention during Zameen Par's mandatory 7-day verification period prior to approval. Sensitive tax receipts, utility bills, and survey cards are restricted to authorized verification staff and are never exposed publicly without consent.</p>
      <h3>4. Data Security &amp; Contact</h3>
      <p>Documents and KYC profiles are transmitted over HTTPS/TLS and stored in access-controlled storage. Contact support@zameenpar.in for review or data inquiries.</p>
    `,
  },
  'terms-of-service': {
    title: 'Zameen Par Terms & Conditions (Draft)',
    category: 'LEGAL • INITIAL DRAFT',
    readTime: 'Pending Client Approval',
    publishedAt: '2026-12-09',
    author: 'Zameen Par Legal & Compliance',
    excerpt: 'Initial draft of Zameen Par Terms & Conditions covering 3 mandatory documents, 7-day verification period, Land rules, and Agent Company Details.',
    body: `
      <h3>1. Acceptance of Terms</h3>
      <p>By accessing or listing properties on Zameen Par, you agree to comply with these Terms &amp; Conditions, our Privacy Policy, and applicable MahaRERA regulations.</p>
      <h3>2. Mandatory Documents for Posting Property</h3>
      <p>Every property submission requires all three (3) mandatory documents: (i) Property Tax Receipt, (ii) Electricity Bill, and (iii) Survey / Property Card. Incomplete submissions remain in Draft status and cannot be listed.</p>
      <h3>3. Mandatory 7-Day Verification Period</h3>
      <p>Every property submitted to Zameen Par (both Company-Owned Properties and External Source Properties) undergoes a mandatory 7-day verification period before approval for public listing.</p>
      <h3>4. Land Section &amp; Standardized Formats</h3>
      <p>Land listings on Zameen Par are strictly classified into three categories: Commercial, Residential, and Agriculture, measured in Square Feet (Sq.Ft) rather than residential BHK. Agents must maintain accurate standardized Company Details.</p>
    `,
  },
};
