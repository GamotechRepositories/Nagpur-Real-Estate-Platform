class DynamicFilterOption {
  final String value;
  final String label;

  const DynamicFilterOption(this.value, this.label);
}

class ScopedCustomFilterOption {
  final String scope; // 'TRANSACTION' | 'CATEGORY' | 'SUBTYPE'
  final String transactionType; // 'BUY' | 'RENT' | 'LAND' | 'OTHER' | ''
  final String category; // 'RESIDENTIAL' | 'COMMERCIAL' | 'AGRICULTURE' | 'OTHER' | ''
  final String label;

  const ScopedCustomFilterOption({
    required this.scope,
    required this.transactionType,
    required this.category,
    required this.label,
  });

  factory ScopedCustomFilterOption.fromJson(Map<String, dynamic> json) {
    return ScopedCustomFilterOption(
      scope: (json['scope'] ?? '').toString().toUpperCase(),
      transactionType: (json['transactionType'] ?? '').toString().toUpperCase(),
      category: (json['category'] ?? '').toString().toUpperCase(),
      label: (json['label'] ?? '').toString().trim(),
    );
  }
}

class MandatoryDocSpec {
  final String key;
  final String label;
  final String numberField;
  final String numberLabel;
  final String numberPlaceholder;
  final String helper;

  const MandatoryDocSpec({
    required this.key,
    required this.label,
    required this.numberField,
    required this.numberLabel,
    required this.numberPlaceholder,
    required this.helper,
  });
}

class ZameenFormats {
  ZameenFormats._();

  static const int mandatoryVerificationDays = 7;

  // Restricted exclusively to Commercial, Residential & Agriculture for Land
  static const List<DynamicFilterOption> landClassifications = [
    DynamicFilterOption('COMMERCIAL', 'Commercial'),
    DynamicFilterOption('RESIDENTIAL', 'Residential'),
    DynamicFilterOption('AGRICULTURE', 'Agriculture'),
  ];

  static const List<DynamicFilterOption> propertySources = [
    DynamicFilterOption('COMPANY_OWNED', 'Company-Owned Property'),
    DynamicFilterOption('EXTERNAL_SOURCE', 'External Source Property'),
  ];

  static const List<MandatoryDocSpec> mandatoryDocuments = [
    MandatoryDocSpec(
      key: 'propertyTaxReceipt',
      label: 'Property Tax Receipt',
      numberField: 'docNumber',
      numberLabel: 'Receipt / Tax Ref No.',
      numberPlaceholder: 'e.g. NMC-TAX-9012',
      helper: 'Latest municipal / gram panchayat property tax receipt',
    ),
    MandatoryDocSpec(
      key: 'electricityBill',
      label: 'Electricity Bill',
      numberField: 'consumerNumber',
      numberLabel: 'Consumer / Meter No.',
      numberPlaceholder: 'e.g. MSEDCL-410088',
      helper: 'Recent electricity / agricultural pump utility bill',
    ),
    MandatoryDocSpec(
      key: 'surveyPropertyCard',
      label: 'Survey / Property Card',
      numberField: 'cardNumber',
      numberLabel: 'Survey / Card / 7-12 No.',
      numberPlaceholder: 'e.g. Khasra No. 48/2B',
      helper: 'Property card, 7/12 extract, or sanctioned survey map',
    ),
  ];

  static const String customOptionPrefix = 'CUSTOM:';

  static String? extractCustomLabel(String value) {
    if (value.startsWith(customOptionPrefix)) {
      final lbl = value.substring(customOptionPrefix.length).trim();
      return lbl.isEmpty ? null : lbl;
    }
    return null;
  }

  static String _txKeyForTab(String activeTab) {
    if (activeTab == 'Land') return 'LAND';
    if (activeTab == 'Rent') return 'RENT';
    if (activeTab == 'Buy') return 'BUY';
    return 'OTHER';
  }

  static List<String> transactionTabs(List<ScopedCustomFilterOption> scopedOptions) {
    final tabs = <String>['Buy', 'Rent', 'Land'];
    final seen = tabs.map((t) => t.toLowerCase()).toSet();
    for (final opt in scopedOptions) {
      if (opt.scope == 'TRANSACTION' &&
          opt.label.isNotEmpty &&
          !seen.contains(opt.label.toLowerCase())) {
        seen.add(opt.label.toLowerCase());
        tabs.add(opt.label);
      }
    }
    return tabs;
  }

  static List<DynamicFilterOption> categoriesForTab(
    String activeTab, {
    List<ScopedCustomFilterOption> scopedOptions = const [],
    bool includeAll = true,
  }) {
    final txKey = _txKeyForTab(activeTab);
    final List<DynamicFilterOption> base;
    if (txKey == 'LAND') {
      base = [
        if (includeAll) const DynamicFilterOption('', 'All Land Categories'),
        ...landClassifications,
      ];
      return base;
    } else if (txKey == 'OTHER') {
      base = [
        if (includeAll) const DynamicFilterOption('', 'All Categories'),
        const DynamicFilterOption('RESIDENTIAL', 'Residential'),
        const DynamicFilterOption('COMMERCIAL', 'Commercial'),
        const DynamicFilterOption('LAND', 'Land'),
      ];
    } else {
      base = [
        if (includeAll) const DynamicFilterOption('', 'All Categories'),
        const DynamicFilterOption('RESIDENTIAL', 'Residential'),
        const DynamicFilterOption('COMMERCIAL', 'Commercial'),
      ];
    }

    final seen = base.map((c) => c.label.toLowerCase()).toSet();
    final customCats = <DynamicFilterOption>[];
    for (final opt in scopedOptions) {
      if (opt.scope != 'CATEGORY' || opt.label.isEmpty) continue;
      final matchesTx = txKey == 'OTHER'
          ? (opt.transactionType.isEmpty || opt.transactionType == 'OTHER')
          : (opt.transactionType.isEmpty || opt.transactionType == txKey);
      if (matchesTx && !seen.contains(opt.label.toLowerCase())) {
        seen.add(opt.label.toLowerCase());
        customCats.add(DynamicFilterOption('$customOptionPrefix${opt.label}', opt.label));
      }
    }
    return [...base, ...customCats];
  }

  static List<DynamicFilterOption> propertyTypesForFilter(
    String activeTab,
    String category, {
    List<ScopedCustomFilterOption> scopedOptions = const [],
    bool includeAll = true,
  }) {
    final txKey = _txKeyForTab(activeTab);
    final customCatLabel = extractCustomLabel(category);
    final catUpper = (customCatLabel ?? category).toUpperCase();

    List<DynamicFilterOption> base;
    if (txKey == 'LAND') {
      if (catUpper == 'COMMERCIAL') {
        base = const [
          DynamicFilterOption('', 'All Commercial Land'),
          DynamicFilterOption('COMMERCIAL_PLOT', 'Commercial Land / Plot'),
        ];
      } else if (catUpper == 'AGRICULTURE') {
        base = const [
          DynamicFilterOption('', 'All Agri Land'),
          DynamicFilterOption('AGRICULTURAL_LAND', 'Agriculture Land'),
          DynamicFilterOption('FARM_LAND', 'Farm Land'),
        ];
      } else if (catUpper == 'RESIDENTIAL') {
        base = const [
          DynamicFilterOption('', 'All Residential Land'),
          DynamicFilterOption('RESIDENTIAL_PLOT', 'Residential Land / Plot'),
          DynamicFilterOption('PLOT', 'Plotted Layout'),
        ];
      } else {
        base = const [
          DynamicFilterOption('', 'All Land Types'),
          DynamicFilterOption('COMMERCIAL_PLOT', 'Commercial Land'),
          DynamicFilterOption('RESIDENTIAL_PLOT', 'Residential Land'),
          DynamicFilterOption('AGRICULTURAL_LAND', 'Agriculture Land'),
        ];
      }
    } else if (customCatLabel == null && catUpper == 'COMMERCIAL') {
      base = const [
        DynamicFilterOption('', 'All Commercial'),
        DynamicFilterOption('COMMERCIAL_SHOP', 'Shop / Showroom'),
        DynamicFilterOption('COMMERCIAL_OFFICE', 'Office Space'),
        DynamicFilterOption('WAREHOUSE', 'Warehouse / Godown'),
      ];
    } else if (customCatLabel == null && catUpper == 'RESIDENTIAL') {
      base = const [
        DynamicFilterOption('', 'All Residential'),
        DynamicFilterOption('FLAT', 'Flat / Apartment'),
        DynamicFilterOption('HOUSE_VILLA', 'Independent House / Villa'),
        DynamicFilterOption('PENTHOUSE', 'Penthouse'),
      ];
    } else if (customCatLabel == null && catUpper == 'LAND') {
      base = const [
        DynamicFilterOption('', 'All Land Types'),
        DynamicFilterOption('COMMERCIAL_PLOT', 'Commercial Land'),
        DynamicFilterOption('RESIDENTIAL_PLOT', 'Residential Land'),
        DynamicFilterOption('AGRICULTURAL_LAND', 'Agriculture Land'),
      ];
    } else {
      base = const [
        DynamicFilterOption('', 'All Property Types'),
        DynamicFilterOption('FLAT', 'Flat / Apartment'),
        DynamicFilterOption('HOUSE_VILLA', 'House / Villa'),
        DynamicFilterOption('PENTHOUSE', 'Penthouse'),
        DynamicFilterOption('COMMERCIAL_SHOP', 'Commercial Shop'),
        DynamicFilterOption('COMMERCIAL_OFFICE', 'Commercial Office'),
        DynamicFilterOption('WAREHOUSE', 'Warehouse / Godown'),
      ];
    }

    final filteredBase = includeAll
        ? base
        : base.where((item) => item.value.isNotEmpty).toList();
    final seen = filteredBase.map((s) => s.label.toLowerCase()).toSet();
    final customSubs = <DynamicFilterOption>[];

    for (final opt in scopedOptions) {
      if (opt.scope != 'SUBTYPE' || opt.label.isEmpty) continue;
      final bool matchesTx;
      if (txKey == 'LAND') {
        matchesTx = opt.transactionType == 'LAND';
      } else if (txKey == 'OTHER') {
        matchesTx = opt.transactionType.isEmpty || opt.transactionType == 'OTHER';
      } else {
        matchesTx = opt.transactionType.isEmpty || opt.transactionType == txKey;
      }

      final bool matchesCat;
      if (customCatLabel != null) {
        matchesCat = opt.category.isEmpty ||
            opt.category == 'OTHER' ||
            opt.category == catUpper;
      } else if (catUpper.isEmpty) {
        matchesCat = true;
      } else {
        matchesCat = opt.category.isEmpty || opt.category == catUpper;
      }

      if (matchesTx && matchesCat && !seen.contains(opt.label.toLowerCase())) {
        seen.add(opt.label.toLowerCase());
        customSubs.add(DynamicFilterOption('$customOptionPrefix${opt.label}', opt.label));
      }
    }

    return [...filteredBase, ...customSubs];
  }

  static List<DynamicFilterOption> budgetOptionsForTab(String activeTab) {
    if (activeTab == 'Rent') {
      return const [
        DynamicFilterOption('', 'Any Monthly Rent'),
        DynamicFilterOption('0-10000', 'Under ₹10,000/mo'),
        DynamicFilterOption('10000-20000', '₹10k - ₹20k/mo'),
        DynamicFilterOption('20000-35000', '₹20k - ₹35k/mo'),
        DynamicFilterOption('35000-60000', '₹35k - ₹60k/mo'),
        DynamicFilterOption('60000-9999999', 'Above ₹60,000/mo'),
      ];
    }
    if (activeTab == 'Land') {
      return const [
        DynamicFilterOption('', 'Any Land Budget'),
        DynamicFilterOption('0-2000000', 'Under ₹20 Lakh'),
        DynamicFilterOption('2000000-5000000', '₹20L - ₹50L'),
        DynamicFilterOption('5000000-10000000', '₹50L - ₹1 Cr'),
        DynamicFilterOption('10000000-30000000', '₹1 Cr - ₹3 Cr'),
        DynamicFilterOption('30000000-999999999', 'Above ₹3 Cr'),
      ];
    }
    return const [
      DynamicFilterOption('', 'Any Budget'),
      DynamicFilterOption('0-5000000', 'Under ₹50 Lakh'),
      DynamicFilterOption('5000000-10000000', '₹50 Lakh - ₹1 Cr'),
      DynamicFilterOption('10000000-20000000', '₹1 Cr - ₹2 Cr'),
      DynamicFilterOption('20000000-50000000', '₹2 Cr - ₹5 Cr'),
      DynamicFilterOption('50000000-999999999', 'Above ₹5 Cr'),
    ];
  }

  // Used when tab == 'Land' to replace BHK selector with Square Feet area selector
  static const List<DynamicFilterOption> landSqFtOptions = [
    DynamicFilterOption('', 'Any Area (Sq.Ft)'),
    DynamicFilterOption('0-1500', 'Under 1,500 Sq.Ft'),
    DynamicFilterOption('1500-3000', '1,500 - 3,000 Sq.Ft'),
    DynamicFilterOption('3000-10000', '3,000 - 10,000 Sq.Ft'),
    DynamicFilterOption('10000-99999999', '10,000+ Sq.Ft'),
  ];

  static const List<DynamicFilterOption> bedroomOptions = [
    DynamicFilterOption('', 'Any BHK'),
    DynamicFilterOption('1', '1 BHK'),
    DynamicFilterOption('2', '2 BHK'),
    DynamicFilterOption('3', '3 BHK'),
    DynamicFilterOption('4', '4+ BHK'),
  ];

  static const Map<String, Map<String, String>> legalDrafts = {
    'privacy-policy': {
      'title': 'Zameen Par Privacy Policy (Draft)',
      'category': 'PRIVACY POLICY • CLIENT REVIEW DRAFT',
      'readTime': 'Initial Draft • Pending Client Approval',
      'body': '''
ZAMEEN PAR — PRIVACY POLICY (INITIAL DRAFT FOR CLIENT REVIEW)
Effective Date: Pending Client Approval | Platform: Zameen Par (Mobile & Web)

1. OVERVIEW
Welcome to Zameen Par ("we", "our", "us"). We are committed to protecting the privacy, personal information, and property documentation of buyers, sellers, landowners, property owners, and real estate agents using the Zameen Par platform.

2. INFORMATION WE COLLECT
a) Account & Identity Information: Full name, phone number, email address, profile photo, and communication preferences.
b) Agent & Company Information: Agency name, legal entity type, GST number, PAN, CIN/Registration number, MahaRERA registration details, registered office address, official contact information, and authorized signatory details.
c) Property & Verification Documents: When submitting a property for listing on Zameen Par, owners or authorized representatives must provide:
   - Property Tax Receipt (municipal / gram panchayat tax record)
   - Electricity Bill (latest utility connection proof)
   - Survey / Property Card (7/12 extract, Property Card / Akhiva Patrika / Survey Record)
   Along with standardized property metadata (transaction type: Buy/Rent/Land, land classification — Commercial, Residential, or Agriculture, Sq.Ft measurements, survey number, and ownership source — Company-Owned or External Source).

3. HOW WE USE PROPERTY DOCUMENTS & VERIFICATION DATA
Submitted documents are used strictly for internal compliance, title-authenticity checks, and fraud prevention during Zameen Par's mandatory 7-day verification period prior to listing approval. Sensitive tax receipts, utility bills, and survey cards are restricted to authorized verification staff and are never published openly on public buyer listings without explicit consent.

4. DATA RETENTION & SECURITY
We employ encrypted cloud storage (HTTPS/TLS and access-controlled object storage) for all uploaded property documents and company KYC records. Verification audit logs are retained in accordance with Indian real estate compliance guidelines.

5. SHARING & DISCLOSURE
Lead enquiries submitted by prospective buyers are shared with the designated property owner or verified Zameen Par agent. We do not sell user phone numbers or verification documents to unauthorized third-party marketers.

6. USER RIGHTS & GRIEVANCE REDRESSAL
Users may request access, correction, or deletion of their profile and draft listings by contacting Zameen Par Support (support@zameenpar.in) or our Compliance Officer in Nagpur, Maharashtra.
''',
    },
    'terms-of-service': {
      'title': 'Zameen Par Terms & Conditions (Draft)',
      'category': 'TERMS & CONDITIONS • CLIENT REVIEW DRAFT',
      'readTime': 'Initial Draft • Pending Client Approval',
      'body': '''
ZAMEEN PAR — TERMS & CONDITIONS (INITIAL DRAFT FOR CLIENT REVIEW)
Effective Date: Pending Client Approval | Jurisdiction: Nagpur, Maharashtra, India

1. ACCEPTANCE OF TERMS
By accessing or listing properties on Zameen Par, you agree to comply with these Terms & Conditions, our Privacy Policy, and applicable Indian real estate regulations including MahaRERA guidelines.

2. MANDATORY PROPERTY DOCUMENTS FOR LISTING
No property may be submitted for verification on Zameen Par without uploading the following three (3) mandatory documents:
   (i) Latest Property Tax Receipt
   (ii) Latest Electricity Bill
   (iii) Survey / Property Card (City Survey Property Card / 7/12 Extract / Survey Record)
Incomplete submissions or illegible uploads remain in Draft status and will not enter public search results.

3. MANDATORY 7-DAY VERIFICATION PERIOD
Every property submitted to Zameen Par (both Company-Owned Properties and External Source Properties) undergoes a mandatory 7-day verification window. During this 7-day period, the Zameen Par verification team reviews property ownership, document authenticity, survey/area specifications, and land classification before approving the listing to go Live.

4. PROPERTY & LAND CLASSIFICATIONS
- Buy & Rent listings require accurate configuration, pricing, furnishing, and Sq.Ft area in the standardized Property Data Format.
- Land listings on Zameen Par are strictly classified into three approved categories: Commercial, Residential, and Agriculture, measured in Square Feet (Sq.Ft) rather than residential BHK configurations.

5. COMPANY-OWNED VS. EXTERNAL SOURCE PROPERTIES
All properties must accurately declare whether they are Company-Owned inventory or sourced through an External Source (owner/partner/broker), along with verifiable source attribution.

6. AGENT & COMPANY DETAILS COMPLIANCE
Registered agents and partner agencies must maintain accurate, standardized Company Details (legal entity name, GST/PAN/RERA numbers, office address, and authorized signatory).

7. DISCLAIMER & LIMITATION OF LIABILITY
While Zameen Par conducts a structured 7-day document verification prior to publishing, buyers and investors are advised to perform independent legal due diligence before executing sale deeds or lease agreements.
''',
    },
  };
}
