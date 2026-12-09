/**
 * Shared Zameen Par Formats, Dynamic Filter Rules & CSV Template Utilities for Admin Portal
 */

export const PROPERTY_SOURCES = [
  { value: 'COMPANY_OWNED', label: 'Company-Owned Property', short: 'Company-Owned' },
  { value: 'EXTERNAL_SOURCE', label: 'External Source Property', short: 'External Source' },
];

export const LAND_CLASSIFICATIONS = [
  { value: 'COMMERCIAL', label: 'Commercial Land', subtype: 'COMMERCIAL_PLOT' },
  { value: 'RESIDENTIAL', label: 'Residential Land', subtype: 'RESIDENTIAL_PLOT' },
  { value: 'AGRICULTURE', label: 'Agriculture Land', subtype: 'AGRICULTURAL_LAND' },
];

export const MANDATORY_DOCUMENT_DEFS = [
  {
    key: 'propertyTaxReceipt',
    label: 'Property Tax Receipt',
    numberField: 'docNumber',
    numberLabel: 'Receipt / Tax Ref No.',
    placeholder: 'e.g. NMC-TAX-9012',
    helper: 'Latest municipal / gram panchayat property tax paid receipt (PDF, JPG, PNG)',
  },
  {
    key: 'electricityBill',
    label: 'Electricity Bill',
    numberField: 'consumerNumber',
    numberLabel: 'Consumer / Meter No.',
    placeholder: 'e.g. MSEDCL-410088',
    helper: 'Recent electricity / pump utility connection bill (PDF, JPG, PNG)',
  },
  {
    key: 'surveyPropertyCard',
    label: 'Survey / Property Card',
    numberField: 'cardNumber',
    numberLabel: 'Survey / Card / 7-12 No.',
    placeholder: 'e.g. Khasra No. 48/2B',
    helper: 'City survey property card, 7/12 extract, or approved layout map (PDF, JPG, PNG)',
  },
];

export const DYNAMIC_FILTER_MATRIX = {
  BUY: {
    label: 'Buy',
    categories: [
      { value: 'RESIDENTIAL', label: 'Residential' },
      { value: 'COMMERCIAL', label: 'Commercial' },
      { value: 'OTHER', label: 'Other (Custom)' },
    ],
    subtypesByCategory: {
      '': [
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      RESIDENTIAL: [
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      COMMERCIAL: [
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'OFFICE', label: 'Corporate Office' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      OTHER: [
        { value: 'OTHER', label: 'Other (Custom)' },
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
      ],
    },
  },
  RENT: {
    label: 'Rent',
    categories: [
      { value: 'RESIDENTIAL', label: 'Residential' },
      { value: 'COMMERCIAL', label: 'Commercial' },
      { value: 'OTHER', label: 'Other (Custom)' },
    ],
    subtypesByCategory: {
      '': [
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      RESIDENTIAL: [
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      COMMERCIAL: [
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      OTHER: [
        { value: 'OTHER', label: 'Other (Custom)' },
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
      ],
    },
  },
  LAND: {
    label: 'Land',
    // Strictly restricted to Commercial, Residential & Agriculture
    categories: [
      { value: 'COMMERCIAL', label: 'Commercial Land' },
      { value: 'RESIDENTIAL', label: 'Residential Land' },
      { value: 'AGRICULTURE', label: 'Agriculture Land' },
    ],
    subtypesByCategory: {
      '': [
        { value: 'COMMERCIAL_PLOT', label: 'Commercial Land / Plot' },
        { value: 'RESIDENTIAL_PLOT', label: 'Residential Land / Plot' },
        { value: 'AGRICULTURAL_LAND', label: 'Agricultural Land' },
        { value: 'OTHER', label: 'Other Custom Land' },
      ],
      COMMERCIAL: [
        { value: 'COMMERCIAL_PLOT', label: 'Commercial Land / Plot' },
        { value: 'OTHER', label: 'Other Custom Commercial Land' },
      ],
      RESIDENTIAL: [
        { value: 'RESIDENTIAL_PLOT', label: 'Residential Land / Plot' },
        { value: 'PLOT', label: 'Plotted Layout' },
        { value: 'OTHER', label: 'Other Custom Residential Land' },
      ],
      AGRICULTURE: [
        { value: 'AGRICULTURAL_LAND', label: 'Agricultural Land' },
        { value: 'FARM_LAND', label: 'Farm Land' },
        { value: 'OTHER', label: 'Other Custom Agri Land' },
      ],
    },
  },
  OTHER: {
    label: 'Other (Custom)',
    categories: [
      { value: 'RESIDENTIAL', label: 'Residential' },
      { value: 'COMMERCIAL', label: 'Commercial' },
      { value: 'LAND', label: 'Land' },
      { value: 'OTHER', label: 'Other (Custom)' },
    ],
    subtypesByCategory: {
      '': [
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
      RESIDENTIAL: [
        { value: 'OTHER', label: 'Other (Custom)' },
        { value: 'FLAT', label: 'Apartment / Flat' },
        { value: 'HOUSE_VILLA', label: 'Independent House / Villa' },
        { value: 'PENTHOUSE', label: 'Penthouse' },
      ],
      COMMERCIAL: [
        { value: 'OTHER', label: 'Other (Custom)' },
        { value: 'COMMERCIAL_SHOP', label: 'Shop / Showroom' },
        { value: 'COMMERCIAL_OFFICE', label: 'Office Space' },
        { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
      ],
      LAND: [
        { value: 'OTHER', label: 'Other Custom Land' },
        { value: 'COMMERCIAL_PLOT', label: 'Commercial Land / Plot' },
        { value: 'RESIDENTIAL_PLOT', label: 'Residential Land / Plot' },
        { value: 'AGRICULTURAL_LAND', label: 'Agricultural Land' },
      ],
      OTHER: [
        { value: 'OTHER', label: 'Other (Custom)' },
      ],
    },
  },
};

export const COMPANY_ENTITY_TYPES = [
  { value: 'PRIVATE_LIMITED', label: 'Private Limited Company' },
  { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
  { value: 'PARTNERSHIP', label: 'Partnership Firm' },
  { value: 'PROPRIETORSHIP', label: 'Sole Proprietorship' },
  { value: 'PUBLIC_LIMITED', label: 'Public Limited Company' },
  { value: 'INDIVIDUAL_BROKER', label: 'Individual Licensed Consultant' },
];

export const getFullFileUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
  const serverOrigin = apiBase.replace(/\/api(\/v\d+)?\/?$/, '');
  return `${serverOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const computeVerificationTiming = (prop) => {
  const periodDays = Number(prop?.verificationPeriodDays || 7);
  const submittedAt = prop?.verificationSubmittedAt
    ? new Date(prop.verificationSubmittedAt)
    : prop?.createdAt
    ? new Date(prop.createdAt)
    : new Date();
  const deadline = prop?.verificationDeadline
    ? new Date(prop.verificationDeadline)
    : new Date(submittedAt.getTime() + periodDays * 24 * 60 * 60 * 1000);
  const diffMs = deadline.getTime() - Date.now();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
  return { periodDays, submittedAt, deadline, daysRemaining };
};

export const triggerCsvDownload = (filename, headers, rows) => {
  const escape = (val) => {
    const str = val === undefined || val === null ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadPropertyDataTemplate = (sampleProperties = []) => {
  const headers = [
    'Title',
    'Transaction Type (BUY/RENT/LAND)',
    'Category (RESIDENTIAL/COMMERCIAL/LAND)',
    'Land Classification (COMMERCIAL/RESIDENTIAL/AGRICULTURE)',
    'Subtype',
    'Property Source (COMPANY_OWNED/EXTERNAL_SOURCE)',
    'External Source Name',
    'Locality',
    'Address',
    'City',
    'State',
    'Pincode',
    'Area (Sq.Ft)',
    'BHK (0 for Land)',
    'Price (INR)',
    'Ownership Type',
    'Survey / Khasra No.',
    'RERA Number',
    'Tax Receipt URL & No.',
    'Electricity Bill URL & Consumer No.',
    'Survey/Property Card URL & No.',
    'Verification Period (Days)',
    'Verification Stage',
  ];

  const rows =
    sampleProperties.length > 0
      ? sampleProperties.map((p) => [
          p.title,
          p.transactionType || p.purpose || 'BUY',
          p.category || 'RESIDENTIAL',
          p.landCategory || '',
          p.subtype || '',
          p.propertySource || 'EXTERNAL_SOURCE',
          p.externalSourceDetails?.sourceName || '',
          p.localityName || '',
          p.address || '',
          p.city || 'Nagpur',
          p.state || 'Maharashtra',
          p.pincode || '',
          p.areaSqFt || '',
          p.category === 'LAND' || p.transactionType === 'LAND' ? 0 : p.bedrooms || 0,
          p.price || '',
          p.ownershipType || 'Freehold',
          p.surveyNumber || '',
          p.reraNumber || '',
          [p.documents?.propertyTaxReceipt?.docNumber, p.documents?.propertyTaxReceipt?.url].filter(Boolean).join(' | '),
          [p.documents?.electricityBill?.consumerNumber, p.documents?.electricityBill?.url].filter(Boolean).join(' | '),
          [p.documents?.surveyPropertyCard?.cardNumber, p.documents?.surveyPropertyCard?.url].filter(Boolean).join(' | '),
          p.verificationPeriodDays || 7,
          p.verificationStage || 'DOCUMENTS_SUBMITTED',
        ])
      : [
          [
            'NH-44 Commercial Highway Land Parcel',
            'LAND',
            'LAND',
            'COMMERCIAL',
            'COMMERCIAL_PLOT',
            'COMPANY_OWNED',
            '',
            'Wardha Road',
            'Hingna MIDC Industrial Corridor, Nagpur',
            'Nagpur',
            'Maharashtra',
            '440016',
            '12000',
            '0',
            '18500000',
            'Freehold',
            'Khasra No. 48/2B',
            '',
            'NMC-COM-9012 | https://example.com/tax-receipt.pdf',
            'MSEDCL-410088 | https://example.com/electricity-bill.pdf',
            'Khasra 48/2B | https://example.com/survey-card.pdf',
            '7',
            'DOCUMENTS_SUBMITTED',
          ],
        ];

  triggerCsvDownload('zameen-par-property-data-format.csv', headers, rows);
};

export const downloadCompanyDetailsTemplate = (agents = []) => {
  const headers = [
    'Agent Name',
    'Agency Brand Name',
    'Company Legal Name',
    'Entity Type',
    'GST Number',
    'PAN Number',
    'CIN / Firm Reg. No.',
    'MahaRERA Number',
    'Established Year',
    'Team Size',
    'Registered Office Address',
    'City',
    'State',
    'Pincode',
    'Official Email',
    'Official Phone',
    'Website URL',
    'Authorized Signatory',
    'Designation',
    'Service Categories',
  ];

  const rows =
    agents.length > 0
      ? agents.map((a) => {
          const c = a.companyDetails || {};
          return [
            a.user?.name || '',
            a.agencyName || '',
            c.companyName || a.agencyName || '',
            c.entityType || 'PRIVATE_LIMITED',
            c.gstNumber || '',
            c.panNumber || '',
            c.cinOrRegistrationNumber || '',
            c.reraNumber || a.reraNumber || '',
            c.establishedYear || '',
            c.teamSize || '',
            c.registeredAddress || '',
            c.city || 'Nagpur',
            c.state || 'Maharashtra',
            c.pincode || '',
            c.officialEmail || a.user?.email || '',
            c.officialPhone || a.contactPhone || a.user?.phone || '',
            c.websiteUrl || '',
            c.authorizedSignatory || a.user?.name || '',
            c.designation || 'Director',
            Array.isArray(c.serviceCategories) ? c.serviceCategories.join('; ') : '',
          ];
        })
      : [
          [
            'Rajesh Sharma',
            'Sharma Real Estate Consultants',
            'Sharma Real Estate Consultants Pvt. Ltd.',
            'PRIVATE_LIMITED',
            '27AABCS1429B1Z5',
            'AABCS1429B',
            'U70100MH2014PTC256412',
            'A50500001234',
            '2014',
            '14',
            'Suite 302, Lotus Business Square, Dharampeth',
            'Nagpur',
            'Maharashtra',
            '440010',
            'desk@sharmarealestate.in',
            '+91 9822011223',
            'https://sharmarealestate.in',
            'Rajesh Sharma',
            'Managing Director',
            'Residential Sales; Commercial Leasing; Land Advisory',
          ],
        ];

  triggerCsvDownload('zameen-par-company-details-format.csv', headers, rows);
};
