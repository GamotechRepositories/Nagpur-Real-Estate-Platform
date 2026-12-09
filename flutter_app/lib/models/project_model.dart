import '../core/utils/formatters.dart';
import '../core/utils/image_utils.dart';
import 'property_model.dart';

class ProjectGalleryImage {
  final String url;
  final String caption;
  final bool isCover;

  const ProjectGalleryImage({
    required this.url,
    this.caption = '',
    this.isCover = false,
  });

  factory ProjectGalleryImage.fromJson(Map<String, dynamic> json) {
    return ProjectGalleryImage(
      url: resolveMediaUrl(json['url']?.toString()),
      caption: json['caption']?.toString() ?? '',
      isCover: json['isCover'] == true,
    );
  }
}

class ProjectConfigurationItem {
  final int bhk;
  final String type;
  final num carpetAreaSqFt;
  final num price;

  const ProjectConfigurationItem({
    this.bhk = 0,
    required this.type,
    this.carpetAreaSqFt = 0,
    this.price = 0,
  });

  factory ProjectConfigurationItem.fromJson(Map<String, dynamic> json) {
    final rawBhk = int.tryParse(json['bhk']?.toString() ?? '0') ?? 0;
    final rawType = json['type']?.toString().trim() ?? '';
    return ProjectConfigurationItem(
      bhk: rawBhk,
      type: rawType.isNotEmpty
          ? rawType
          : (rawBhk > 0 ? '$rawBhk BHK Residence' : 'Unit'),
      carpetAreaSqFt:
          num.tryParse(json['carpetAreaSqFt']?.toString() ?? '0') ?? 0,
      price: num.tryParse(json['price']?.toString() ?? '0') ?? 0,
    );
  }
}

class ProjectFloorPlan {
  final String title;
  final String imageUrl;
  final int bhk;
  final num areaSqFt;

  const ProjectFloorPlan({
    required this.title,
    required this.imageUrl,
    this.bhk = 0,
    this.areaSqFt = 0,
  });

  factory ProjectFloorPlan.fromJson(Map<String, dynamic> json) {
    return ProjectFloorPlan(
      title: json['title']?.toString() ?? 'Floor Plan',
      imageUrl: resolveMediaUrl(json['imageUrl']?.toString()),
      bhk: int.tryParse(json['bhk']?.toString() ?? '0') ?? 0,
      areaSqFt: num.tryParse(json['areaSqFt']?.toString() ?? '0') ?? 0,
    );
  }
}

class ProjectCustomField {
  final String label;
  final String value;

  const ProjectCustomField({
    required this.label,
    required this.value,
  });

  factory ProjectCustomField.fromJson(Map<String, dynamic> json) {
    return ProjectCustomField(
      label: json['label']?.toString() ?? '',
      value: json['value']?.toString() ?? '',
    );
  }
}

class ProjectModel {
  static const String _defaultImage =
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80';

  final String id;
  final String name;
  final String slug;
  final String tagline;
  final String projectType;
  final String builderName;
  final String localityName;
  final String address;
  final String landmark;
  final String pincode;
  final String projectStatus;
  final String rawProjectStatus;
  final String reraNumber;
  final String reraWebsite;
  final String priceStarting;
  final num minPrice;
  final num maxPrice;
  final num pricePerSqFt;
  final String configurationsText;
  final String image;
  final String description;
  final bool isFeatured;

  // Fast Facts KPIs (matches Admin ProjectDetailsPage)
  final String totalLandArea;
  final String totalTowers;
  final int totalUnits;
  final int totalUnitsPosted;
  final int liveUnitsPosted;
  final int soldUnitsPosted;
  final String openSpacePercentage;
  final String carpetAreaRange;
  final String possessionDate;

  // Structured details & tabs
  final List<String> availableConfigurations;
  final List<ProjectConfigurationItem> configurations;
  final List<String> amenities;
  final List<String> approvals;
  final List<String> approvedBanks;
  final List<ProjectCustomField> customFields;
  final List<ProjectGalleryImage> images;
  final List<ProjectFloorPlan> floorPlans;
  final String masterPlanUrl;
  final String brochureUrl;
  final String videoUrl;
  final String virtualTourUrl;

  // Site office
  final String contactPhone;
  final String contactEmail;
  final String contactWhatsApp;
  final String siteOfficeTimings;

  // Linked units returned by GET /projects/:idOrSlug
  final List<PropertyModel> properties;

  ProjectModel({
    required this.id,
    required this.name,
    required this.slug,
    this.tagline = '',
    this.projectType = 'RESIDENTIAL',
    this.builderName = 'Reputed Developer',
    this.localityName = 'Nagpur',
    this.address = '',
    this.landmark = '',
    this.pincode = '440010',
    this.projectStatus = 'Under Construction',
    this.rawProjectStatus = 'UNDER_CONSTRUCTION',
    this.reraNumber = '',
    this.reraWebsite = '',
    this.priceStarting = 'Price on Request',
    this.minPrice = 0,
    this.maxPrice = 0,
    this.pricePerSqFt = 0,
    this.configurationsText = 'Apartments & Plots',
    required this.image,
    this.description = '',
    this.isFeatured = false,
    this.totalLandArea = '',
    this.totalTowers = '',
    this.totalUnits = 0,
    this.totalUnitsPosted = 0,
    this.liveUnitsPosted = 0,
    this.soldUnitsPosted = 0,
    this.openSpacePercentage = '',
    this.carpetAreaRange = '',
    this.possessionDate = '',
    this.availableConfigurations = const [],
    this.configurations = const [],
    this.amenities = const [],
    this.approvals = const [],
    this.approvedBanks = const [],
    this.customFields = const [],
    this.images = const [],
    this.floorPlans = const [],
    this.masterPlanUrl = '',
    this.brochureUrl = '',
    this.videoUrl = '',
    this.virtualTourUrl = '',
    this.contactPhone = '',
    this.contactEmail = '',
    this.contactWhatsApp = '',
    this.siteOfficeTimings = '10:00 AM - 7:00 PM',
    this.properties = const [],
  });

  String get formattedPossession {
    if (possessionDate.isEmpty) return 'Ready / In Phases';
    final formatted = Formatters.formatDate(possessionDate);
    return formatted.isNotEmpty ? formatted : 'Ready / In Phases';
  }

  String get projectTypeLabel {
    switch (projectType.toUpperCase()) {
      case 'COMMERCIAL':
        return 'Commercial';
      case 'PLOTTED':
        return 'Plotted Layout';
      case 'MIXED_USE':
        return 'Mixed Use';
      case 'VILLA_TOWNSHIP':
        return 'Villa Township';
      case 'INDUSTRIAL':
        return 'Industrial';
      default:
        return 'Residential';
    }
  }

  factory ProjectModel.fromJson(Map<String, dynamic> json) {
    final rawAmenities = json['amenities'] as List<dynamic>? ?? [];
    final amenitiesList = rawAmenities
        .map((a) => a.toString().trim())
        .where((s) => s.isNotEmpty)
        .toList();

    final rawAvailCfg =
        json['availableConfigurations'] as List<dynamic>? ?? [];
    final availCfgList = rawAvailCfg
        .map((c) => c.toString().trim())
        .where((s) => s.isNotEmpty)
        .toList();

    final rawStructuredCfg = json['configurations'] as List<dynamic>? ?? [];
    final structuredCfgList = rawStructuredCfg
        .whereType<Map>()
        .map((c) =>
            ProjectConfigurationItem.fromJson(Map<String, dynamic>.from(c)))
        .toList();

    final rawApprovals = json['approvals'] as List<dynamic>? ?? [];
    final approvalsList = rawApprovals
        .map((a) => a.toString().trim())
        .where((s) => s.isNotEmpty)
        .toList();

    final rawBanks = json['approvedBanks'] as List<dynamic>? ?? [];
    final banksList = rawBanks
        .map((b) => b.toString().trim())
        .where((s) => s.isNotEmpty)
        .toList();

    final rawCustomFields = json['customFields'] as List<dynamic>? ?? [];
    final customFieldsList = rawCustomFields
        .whereType<Map>()
        .map((cf) => ProjectCustomField.fromJson(Map<String, dynamic>.from(cf)))
        .where((cf) => cf.label.isNotEmpty || cf.value.isNotEmpty)
        .toList();

    // Gallery images
    final rawImages = json['images'] as List<dynamic>? ?? [];
    final galleryList = rawImages
        .whereType<Map>()
        .map((img) =>
            ProjectGalleryImage.fromJson(Map<String, dynamic>.from(img)))
        .where((img) => isValidImageUrl(img.url))
        .toList();

    // Floor plans
    final rawPlans = json['floorPlans'] as List<dynamic>? ?? [];
    final plansList = rawPlans
        .whereType<Map>()
        .map((fp) => ProjectFloorPlan.fromJson(Map<String, dynamic>.from(fp)))
        .where((fp) => isValidImageUrl(fp.imageUrl))
        .toList();

    // Linked unit properties
    final rawUnits = json['properties'] as List<dynamic>? ?? [];
    final unitsList = rawUnits
        .whereType<Map>()
        .map((p) => PropertyModel.fromJson(Map<String, dynamic>.from(p)))
        .toList();

    // 1. Cover Image resolution (supports relative /uploads/... too)
    String rawImage = '';
    if (galleryList.isNotEmpty) {
      final cover = galleryList.firstWhere(
        (i) => i.isCover,
        orElse: () => galleryList.first,
      );
      rawImage = cover.url;
    }
    if (rawImage.isEmpty) {
      rawImage = resolveMediaUrl(
        json['coverImage']?.toString() ??
            json['image']?.toString() ??
            json['coverPhoto']?.toString(),
      );
    }
    final cleanImage = isValidImageUrl(rawImage) ? rawImage : _defaultImage;

    // 2. Project Status
    final rawStatus = json['projectStatus']?.toString().toUpperCase() ?? '';
    String friendlyStatus;
    switch (rawStatus) {
      case 'UPCOMING':
        friendlyStatus = 'Upcoming';
        break;
      case 'UNDER_CONSTRUCTION':
        friendlyStatus = 'Under Construction';
        break;
      case 'READY_TO_MOVE':
        friendlyStatus = 'Ready Possession';
        break;
      case 'NEW_LAUNCH':
        friendlyStatus = 'New Launch';
        break;
      case 'COMPLETED':
        friendlyStatus = 'Completed';
        break;
      default:
        friendlyStatus = json['projectStatus']?.toString().isNotEmpty == true
            ? json['projectStatus'].toString()
            : 'Under Construction';
    }

    // 3. Price resolution (Admin uses startingPrice/maxPrice OR priceRange.minPrice/maxPrice)
    num minP = num.tryParse(json['startingPrice']?.toString() ?? '0') ?? 0;
    if (minP == 0 && json['priceRange'] is Map) {
      minP =
          num.tryParse(json['priceRange']['minPrice']?.toString() ?? '0') ?? 0;
    }
    if (minP == 0 && json['minPrice'] != null) {
      minP = num.tryParse(json['minPrice'].toString()) ?? 0;
    }

    num maxP = num.tryParse(json['maxPrice']?.toString() ?? '0') ?? 0;
    if (maxP == 0 && json['priceRange'] is Map) {
      maxP =
          num.tryParse(json['priceRange']['maxPrice']?.toString() ?? '0') ?? 0;
    }

    String priceStr;
    if (minP > 0) {
      priceStr = '${Formatters.formatIndianPrice(minP)} Onwards';
    } else if (json['priceStarting'] != null &&
        json['priceStarting'].toString().isNotEmpty) {
      priceStr = json['priceStarting'].toString();
    } else {
      priceStr = 'Price on Request';
    }

    // 4. Configurations Text resolution
    String cfgText = json['configurationsText']?.toString().trim() ?? '';
    if (cfgText.isEmpty && availCfgList.isNotEmpty) {
      cfgText = availCfgList.join(', ');
    }
    if (cfgText.isEmpty && structuredCfgList.isNotEmpty) {
      final bhks = structuredCfgList
          .where((c) => c.bhk > 0)
          .map((c) => '${c.bhk} BHK')
          .toSet()
          .toList();
      cfgText = bhks.isNotEmpty
          ? bhks.join(', ')
          : structuredCfgList.map((c) => c.type).take(2).join(', ');
    }
    if (cfgText.isEmpty) {
      final pType = (json['projectType']?.toString() ?? '').toUpperCase();
      cfgText = pType == 'PLOTTED'
          ? 'Residential Plots'
          : (pType == 'COMMERCIAL' ? 'Commercial Spaces' : '2 & 3 BHK Flats');
    }

    // 5. Builder Name
    String bName = 'Reputed Developer';
    if (json['builderName'] != null &&
        json['builderName'].toString().trim().isNotEmpty) {
      bName = json['builderName'].toString().trim();
    } else if (json['builder'] is Map &&
        json['builder']['name'] != null &&
        json['builder']['name'].toString().trim().isNotEmpty) {
      bName = json['builder']['name'].toString().trim();
    }

    return ProjectModel(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? 'Nagpur Project',
      slug: json['slug']?.toString() ?? '',
      tagline: json['tagline']?.toString() ?? '',
      projectType: json['projectType']?.toString() ?? 'RESIDENTIAL',
      builderName: bName,
      localityName: json['localityName']?.toString() ?? 'Nagpur',
      address: json['address']?.toString() ?? '',
      landmark: json['landmark']?.toString() ?? '',
      pincode: json['pincode']?.toString() ?? '440010',
      projectStatus: friendlyStatus,
      rawProjectStatus: rawStatus.isNotEmpty ? rawStatus : 'UNDER_CONSTRUCTION',
      reraNumber: json['reraNumber']?.toString() ?? '',
      reraWebsite: json['reraWebsite']?.toString() ?? '',
      priceStarting: priceStr,
      minPrice: minP,
      maxPrice: maxP,
      pricePerSqFt: num.tryParse(json['pricePerSqFt']?.toString() ?? '0') ?? 0,
      configurationsText: cfgText,
      image: cleanImage,
      description: json['description']?.toString() ?? '',
      isFeatured: json['isFeatured'] == true,
      totalLandArea: json['totalLandArea']?.toString() ?? '',
      totalTowers: json['totalTowers']?.toString() ?? '',
      totalUnits: int.tryParse(json['totalUnits']?.toString() ?? '0') ?? 0,
      totalUnitsPosted:
          int.tryParse(json['totalUnitsPosted']?.toString() ?? '') ??
              unitsList.length,
      liveUnitsPosted:
          int.tryParse(json['liveUnitsPosted']?.toString() ?? '') ??
              unitsList.where((u) => u.status == 'LIVE').length,
      soldUnitsPosted:
          int.tryParse(json['soldUnitsPosted']?.toString() ?? '') ??
              unitsList.where((u) => u.status == 'SOLD').length,
      openSpacePercentage: json['openSpacePercentage']?.toString() ?? '',
      carpetAreaRange: json['carpetAreaRange']?.toString() ?? '',
      possessionDate: json['possessionDate']?.toString() ?? '',
      availableConfigurations: availCfgList,
      configurations: structuredCfgList,
      amenities: amenitiesList,
      approvals: approvalsList,
      approvedBanks: banksList,
      customFields: customFieldsList,
      images: galleryList,
      floorPlans: plansList,
      masterPlanUrl: resolveMediaUrl(json['masterPlanUrl']?.toString()),
      brochureUrl: resolveMediaUrl(json['brochureUrl']?.toString()),
      videoUrl: json['videoUrl']?.toString().trim() ?? '',
      virtualTourUrl: json['virtualTourUrl']?.toString().trim() ?? '',
      contactPhone: json['contactPhone']?.toString().trim() ?? '',
      contactEmail: json['contactEmail']?.toString().trim() ?? '',
      contactWhatsApp: json['contactWhatsApp']?.toString().trim() ?? '',
      siteOfficeTimings: json['siteOfficeTimings']?.toString().trim().isNotEmpty == true
          ? json['siteOfficeTimings'].toString().trim()
          : '10:00 AM - 7:00 PM',
      properties: unitsList,
    );
  }
}
