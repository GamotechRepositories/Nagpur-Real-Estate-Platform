class AgentCompanyDetails {
  final String companyName;
  final String entityType;
  final String gstNumber;
  final String panNumber;
  final String cinOrRegistrationNumber;
  final String reraNumber;
  final int? establishedYear;
  final int? teamSize;
  final String registeredAddress;
  final String city;
  final String state;
  final String pincode;
  final String officialEmail;
  final String officialPhone;
  final String websiteUrl;
  final String authorizedSignatory;
  final String designation;
  final List<String> serviceCategories;

  AgentCompanyDetails({
    this.companyName = '',
    this.entityType = '',
    this.gstNumber = '',
    this.panNumber = '',
    this.cinOrRegistrationNumber = '',
    this.reraNumber = '',
    this.establishedYear,
    this.teamSize,
    this.registeredAddress = '',
    this.city = 'Nagpur',
    this.state = 'Maharashtra',
    this.pincode = '',
    this.officialEmail = '',
    this.officialPhone = '',
    this.websiteUrl = '',
    this.authorizedSignatory = '',
    this.designation = '',
    this.serviceCategories = const [],
  });

  bool get hasDetails =>
      companyName.isNotEmpty ||
      gstNumber.isNotEmpty ||
      panNumber.isNotEmpty ||
      reraNumber.isNotEmpty ||
      registeredAddress.isNotEmpty;

  String get entityTypeLabel {
    switch (entityType) {
      case 'PRIVATE_LIMITED':
        return 'Private Limited';
      case 'LLP':
        return 'LLP';
      case 'PARTNERSHIP':
        return 'Partnership Firm';
      case 'PROPRIETORSHIP':
        return 'Proprietorship';
      case 'PUBLIC_LIMITED':
        return 'Public Limited';
      case 'INDIVIDUAL_BROKER':
        return 'Licensed Consultant';
      default:
        return entityType;
    }
  }

  factory AgentCompanyDetails.fromJson(Map<String, dynamic> json) {
    final services = json['serviceCategories'] as List<dynamic>? ?? [];
    return AgentCompanyDetails(
      companyName: json['companyName']?.toString() ?? '',
      entityType: json['entityType']?.toString() ?? '',
      gstNumber: json['gstNumber']?.toString() ?? '',
      panNumber: json['panNumber']?.toString() ?? '',
      cinOrRegistrationNumber: json['cinOrRegistrationNumber']?.toString() ?? '',
      reraNumber: json['reraNumber']?.toString() ?? '',
      establishedYear: int.tryParse(json['establishedYear']?.toString() ?? ''),
      teamSize: int.tryParse(json['teamSize']?.toString() ?? ''),
      registeredAddress: json['registeredAddress']?.toString() ?? '',
      city: json['city']?.toString() ?? 'Nagpur',
      state: json['state']?.toString() ?? 'Maharashtra',
      pincode: json['pincode']?.toString() ?? '',
      officialEmail: json['officialEmail']?.toString() ?? '',
      officialPhone: json['officialPhone']?.toString() ?? '',
      websiteUrl: json['websiteUrl']?.toString() ?? '',
      authorizedSignatory: json['authorizedSignatory']?.toString() ?? '',
      designation: json['designation']?.toString() ?? '',
      serviceCategories: services.map((s) => s.toString()).toList(),
    );
  }
}

class AgentModel {
  final String id;
  final String name;
  final String agency;
  final double rating;
  final int reviewsCount;
  final String experience;
  final String phone;
  final String avatar;
  final String specialization;
  final bool verified;
  final String reraNumber;
  final List<String> areasServed;
  final AgentCompanyDetails? companyDetails;

  AgentModel({
    required this.id,
    required this.name,
    required this.agency,
    this.rating = 4.8,
    this.reviewsCount = 28,
    this.experience = '8+ Years Exp.',
    required this.phone,
    required this.avatar,
    this.specialization = 'Nagpur Real Estate Specialist',
    this.verified = true,
    this.reraNumber = '',
    this.areasServed = const [],
    this.companyDetails,
  });

  factory AgentModel.fromJson(Map<String, dynamic> json) {
    const defaultAvatar =
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80';

    final userObj = json['user'] as Map<String, dynamic>?;
    final rawAvatar = userObj?['avatar']?.toString() ?? json['avatar']?.toString() ?? '';
    final cleanAvatar = (rawAvatar.trim().startsWith('http://') || rawAvatar.trim().startsWith('https://'))
        ? rawAvatar.trim()
        : defaultAvatar;

    final rawAreas = json['areasServed'] as List<dynamic>? ?? [];
    final parsedComp = json['companyDetails'] is Map<String, dynamic>
        ? AgentCompanyDetails.fromJson(json['companyDetails'] as Map<String, dynamic>)
        : null;

    final expYears = json['experienceYears']?.toString();
    final expLabel = expYears != null && expYears.isNotEmpty
        ? '$expYears+ Years Exp.'
        : (json['experience']?.toString() ?? '8+ Years Exp.');

    return AgentModel(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      name: userObj?['name']?.toString() ?? json['name']?.toString() ?? 'Zameen Par Advisor',
      agency: parsedComp?.companyName.isNotEmpty == true
          ? parsedComp!.companyName
          : (json['agencyName']?.toString() ?? json['agency']?.toString() ?? 'Prime Realty'),
      rating: double.tryParse(json['rating']?.toString() ?? '4.8') ?? 4.8,
      reviewsCount: int.tryParse(json['reviewsCount']?.toString() ?? '28') ?? 28,
      experience: expLabel,
      phone: json['contactPhone']?.toString() ?? userObj?['phone']?.toString() ?? json['phone']?.toString() ?? '9823000000',
      avatar: cleanAvatar,
      specialization: json['bio']?.toString() ?? json['specialization']?.toString() ?? 'Nagpur Specialist',
      verified: (json['verificationStatus']?.toString().toUpperCase() ?? 'VERIFIED') == 'VERIFIED',
      reraNumber: json['reraNumber']?.toString() ?? parsedComp?.reraNumber ?? '',
      areasServed: rawAreas.map((e) => e.toString()).toList(),
      companyDetails: parsedComp,
    );
  }
}

