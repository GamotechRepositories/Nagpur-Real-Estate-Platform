import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/zameen_formats.dart';
import '../../core/network/api_client.dart';
import '../../core/services/upload_service.dart';
import '../../core/widgets/app_network_image.dart';
import '../../models/project_model.dart';
import '../../providers/property_provider.dart';
import '../account/my_properties_screen.dart';

class PostPropertyScreen extends StatefulWidget {
  const PostPropertyScreen({super.key});

  @override
  State<PostPropertyScreen> createState() => _PostPropertyScreenState();
}

class _PostPropertyScreenState extends State<PostPropertyScreen> {
  int _currentStep = 1;
  static const int _totalSteps = 6;
  bool _loading = false;
  String _error = '';
  bool _success = false;

  // -------------------------------------------------------------
  // ROLE SELECTOR (Owner / Broker / Builder - User Requested Feature)
  // -------------------------------------------------------------
  String _listedBy = 'Owner'; // 'Owner' | 'Agent' | 'Builder'

  // -------------------------------------------------------------
  // ALL 24 NAGPUR LOCALITIES (Matching Admin NAGPUR_LOCALITIES)
  // -------------------------------------------------------------
  static const List<String> _nagpurLocalities = [
    'Dharampeth',
    'Ramdaspeth',
    'Civil Lines',
    'Wardha Road',
    'Manish Nagar',
    'Besa',
    'Shankar Nagar',
    'Pratap Nagar',
    'Laxmi Nagar',
    'Hingna Road',
    'Khamla',
    'Sadar',
    'Sitabuldi',
    'Trimurti Nagar',
    'Narendra Nagar',
    'Koradi Road',
    'Jaripatka',
    'Katol Road',
    'Medical Square',
    'Ghat Road',
    'Ayodhya Nagar',
    'Hudkeshwar',
    'Godhani',
    'Kamptee Road',
  ];

  // -------------------------------------------------------------
  // AMENITIES LISTS (Categorized matching Admin AddPropertyPage)
  // -------------------------------------------------------------
  static const List<String> _basicAmenities = [
    '24/7 Water Supply',
    'Power Backup',
    'Lift / Elevator',
    'Reserved Car Parking',
    'Visitor Parking',
    'Gated Community',
    'Security Personnel',
    'CCTV Surveillance',
    'Fire Safety Equipment',
    'Rainwater Harvesting',
  ];

  static const List<String> _lifestyleAmenities = [
    'Swimming Pool',
    'Gymnasium',
    'Clubhouse',
    'Landscaped Garden',
    "Children's Play Area",
    'Jogging Track',
    'Indoor Games Room',
    'Sports Facilities / Badminton Court',
    'Community Hall',
    'Yoga / Meditation Area',
  ];

  static const List<String> _interiorFeatures = [
    'Modular Kitchen',
    'Built-in Wardrobes',
    'Air Conditioning',
    'Balcony with City View',
    'Attached Bathrooms',
    'Pooja Room',
    'Servant Room',
    'Store Room',
    'False Ceiling with LED Lights',
    'Vastu Compliant',
    'Piped Gas Connection',
    'Wifi / Broadband',
  ];

  static const List<String> _suitableForOptions = [
    'Families',
    'Bachelors / Students',
    'Working Professionals',
    'Doctors / Clinics',
    'IT / Software Offices',
    'Investors',
    'Retail Businesses',
  ];

  // Projects dropdown
  List<ProjectModel> _projectsList = [];
  String _selectedProjectId = '';

  // Step 1: Role & Basic Information
  final _titleController = TextEditingController();
  String _transactionType = 'BUY'; // 'BUY' | 'RENT' | 'LAND' | 'OTHER'
  String _customTransactionLabel = '';
  String _purpose = 'BUY'; // 'BUY' | 'RENT' | 'OTHER'
  String _category = 'RESIDENTIAL'; // 'RESIDENTIAL' | 'COMMERCIAL' | 'LAND' | 'OTHER'
  String _customCategoryLabel = '';
  String _landCategory = 'COMMERCIAL'; // 'COMMERCIAL' | 'RESIDENTIAL' | 'AGRICULTURE'
  String _subtype = 'FLAT'; // dynamically filtered by transaction & category
  String _customSubtypeLabel = '';
  String _propertySource = 'EXTERNAL_SOURCE'; // 'COMPANY_OWNED' | 'EXTERNAL_SOURCE'
  final _extSourceNameController = TextEditingController();
  final _extSellerEntityController = TextEditingController();
  final _extRefController = TextEditingController();
  final _surveyNumberController = TextEditingController();
  String _condition = 'Ready to Move'; // 'Ready to Move' | 'Under Construction' | 'New Launch' | 'Resale'
  String _ownershipType = 'Freehold'; // 'Freehold' | 'Leasehold' | 'Co-operative Society' | 'Power of Attorney'
  final _descController = TextEditingController();
  final _propertyUspController = TextEditingController();

  // Step 2: Pricing & Financials
  final _priceController = TextEditingController();
  bool _priceNegotiable = false;
  final _pricePerSqFtController = TextEditingController();
  final _bookingAmountController = TextEditingController();
  final _maintenanceChargesController = TextEditingController();
  String _maintenanceFrequency = 'Monthly'; // 'Monthly' | 'Quarterly' | 'Yearly' | 'One Time'
  final _securityDepositController = TextEditingController();
  String _brokerage = 'Zero Brokerage'; // 'Zero Brokerage' | '1 Month Rent' | '15 Days Rent' | '1% of Value' | '2% of Value' | 'Negotiable'
  bool _loanAvailable = true;

  // Step 3: Specifications & Layout
  final _areaController = TextEditingController(); // Super built-up
  final _carpetAreaController = TextEditingController();
  final _builtUpAreaController = TextEditingController();
  final _plotAreaController = TextEditingController();
  final _roadWidthController = TextEditingController();
  int? _bedrooms;
  int? _bathrooms;
  int? _balconies;
  int? _floor;
  int? _totalFloors;
  String _furnishing = 'UNFURNISHED'; // 'UNFURNISHED' | 'SEMI_FURNISHED' | 'FURNISHED'
  String _possessionStatus = 'READY_TO_MOVE'; // 'READY_TO_MOVE' | 'UNDER_CONSTRUCTION'
  String _propertyAge = '0-1 year'; // 'Under Construction' | '0-1 year' | '1-5 years' | '5-10 years' | '10+ years'
  String _facing = 'EAST'; // 'EAST' | 'NORTH' | 'NORTH_EAST' | 'WEST' | 'SOUTH' | 'SOUTH_EAST' | 'SOUTH_WEST' | 'NORTH_WEST'
  // Commercial-specific
  final _cabinsController = TextEditingController();
  final _workstationsController = TextEditingController();
  final _conferenceRoomsController = TextEditingController();

  // Step 4: Location & Legal Approvals
  String _localityName = '';
  final _subLocalityController = TextEditingController();
  final _addressController = TextEditingController();
  final _landmarkController = TextEditingController();
  final _pincodeController = TextEditingController();
  String _reraRegistered = 'No'; // 'Yes' | 'No'
  final _reraController = TextEditingController();
  String _approvedBy = 'NMC (Nagpur Municipal Corporation)'; // 'NMC (Nagpur Municipal Corporation)' | 'NIT (Nagpur Improvement Trust)' | 'NMRDA' | 'Gram Panchayat'
  final _bankLoanApprovedByController = TextEditingController();

  // Step 5: Amenities & Media
  final List<String> _amenities = [];
  final List<String> _suitableFor = [];
  final List<String> _photos = [];
  String _floorPlanUrl = '';
  final _videoUrlController = TextEditingController();
  final ImagePicker _picker = ImagePicker();
  bool _isUploadingImage = false;
  String _uploadStatusText = '';
  bool _showManualUrlInput = false;
  final _manualUrlController = TextEditingController();
  final _manualFloorPlanController = TextEditingController();

  // Mandatory Verification Documents (Property Tax Receipt, Electricity Bill, Survey/Property Card)
  final Map<String, String> _docUrls = {
    'propertyTaxReceipt': '',
    'electricityBill': '',
    'surveyPropertyCard': '',
  };
  final Map<String, String> _docFileNames = {
    'propertyTaxReceipt': '',
    'electricityBill': '',
    'surveyPropertyCard': '',
  };
  final Map<String, TextEditingController> _docNumberControllers = {
    'propertyTaxReceipt': TextEditingController(),
    'electricityBill': TextEditingController(),
    'surveyPropertyCard': TextEditingController(),
  };
  String _uploadingDocKey = '';

  // Contact / Seller Details
  final _sellerNameController = TextEditingController();
  final _sellerPhoneController = TextEditingController();
  final _sellerWhatsappController = TextEditingController();
  final _sellerEmailController = TextEditingController();
  final _sellerNotesController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _fetchProjects();
  }

  Future<void> _fetchProjects() async {
    if (mounted) {
      Provider.of<PropertyProvider>(context, listen: false).refreshCustomFilterFormats();
    }
    try {
      final res = await ApiClient().dio.get('/projects?limit=100');
      final rawList = res.data?['data'] as List<dynamic>? ?? [];
      final parsed = rawList
          .map((p) => ProjectModel.fromJson(p as Map<String, dynamic>))
          .toList();

      if (mounted) {
        setState(() {
          _projectsList = parsed;
        });
      }
    } catch (_) {
      if (mounted) {
        final prov = Provider.of<PropertyProvider>(context, listen: false);
        setState(() {
          _projectsList = prov.projects;
        });
      }
    }
  }

  void _onProjectSelected(String? projId) {
    setState(() {
      _selectedProjectId = projId ?? '';
      if (_selectedProjectId.isNotEmpty) {
        final selProj = _projectsList.firstWhere(
          (p) => p.id == _selectedProjectId,
          orElse: () => ProjectModel(id: '', name: '', slug: '', image: ''),
        );
        if (selProj.id.isNotEmpty) {
          if (_nagpurLocalities.contains(selProj.localityName)) {
            _localityName = selProj.localityName;
          }
          if (selProj.pincode.isNotEmpty) {
            _pincodeController.text = selProj.pincode;
          }
          if (selProj.reraNumber.isNotEmpty) {
            _reraController.text = selProj.reraNumber;
            _reraRegistered = 'Yes';
          }
          if (selProj.address.isNotEmpty) {
            _addressController.text = selProj.address;
          } else {
            _addressController.text = '${selProj.name}, ${selProj.localityName}';
          }
        }
      }
    });
  }

  void _autoCalculatePricePerSqFt() {
    final p = num.tryParse(_priceController.text);
    final a = num.tryParse(_areaController.text);
    if (p != null && a != null && a > 0 && p > 0) {
      final ppsq = (p / a).round();
      _pricePerSqFtController.text = '$ppsq';
    }
  }

  String _formatIndianPrice(num val) {
    if (val >= 10000000) {
      final cr = val / 10000000;
      return '₹ ${cr.toStringAsFixed(cr % 1 == 0 ? 0 : 2)} Crore';
    } else if (val >= 100000) {
      final lk = val / 100000;
      return '₹ ${lk.toStringAsFixed(lk % 1 == 0 ? 0 : 2)} Lakh';
    } else if (val >= 1000) {
      final th = val / 1000;
      return '₹ ${th.toStringAsFixed(th % 1 == 0 ? 0 : 1)} K';
    }
    return '₹ $val';
  }

  @override
  void dispose() {
    _titleController.dispose();
    _descController.dispose();
    _propertyUspController.dispose();
    _priceController.dispose();
    _pricePerSqFtController.dispose();
    _bookingAmountController.dispose();
    _maintenanceChargesController.dispose();
    _securityDepositController.dispose();
    _areaController.dispose();
    _carpetAreaController.dispose();
    _builtUpAreaController.dispose();
    _plotAreaController.dispose();
    _roadWidthController.dispose();
    _cabinsController.dispose();
    _workstationsController.dispose();
    _conferenceRoomsController.dispose();
    _subLocalityController.dispose();
    _addressController.dispose();
    _landmarkController.dispose();
    _pincodeController.dispose();
    _reraController.dispose();
    _bankLoanApprovedByController.dispose();
    _videoUrlController.dispose();
    _manualUrlController.dispose();
    _manualFloorPlanController.dispose();
    _sellerNameController.dispose();
    _sellerPhoneController.dispose();
    _sellerWhatsappController.dispose();
    _sellerEmailController.dispose();
    _sellerNotesController.dispose();
    _extSourceNameController.dispose();
    _extSellerEntityController.dispose();
    _extRefController.dispose();
    _surveyNumberController.dispose();
    for (final c in _docNumberControllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _pickAndUploadMandatoryDoc(String docKey, ImageSource source) async {
    try {
      final XFile? picked = await _picker.pickImage(
        source: source,
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
      );
      if (picked == null) return;
      setState(() => _uploadingDocKey = docKey);
      final url = await UploadService.uploadImage(File(picked.path), folder: 'documents');
      if (mounted) {
        setState(() {
          _docUrls[docKey] = url;
          _docFileNames[docKey] = picked.name;
          _uploadingDocKey = '';
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _uploadingDocKey = '');
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Document upload failed: $e'), backgroundColor: AppColors.errorRed),
        );
      }
    }
  }

  // -------------------------------------------------------------
  // IMAGE & MEDIA UPLOADS (AWS S3 & CloudFront CDN)
  // -------------------------------------------------------------
  Future<void> _pickAndUploadImage(ImageSource source) async {
    try {
      final XFile? picked = await _picker.pickImage(
        source: source,
        maxWidth: 1920,
        maxHeight: 1080,
        imageQuality: 85,
      );
      if (picked == null) return;

      setState(() {
        _isUploadingImage = true;
        _uploadStatusText = 'Uploading photo...';
      });

      final url = await UploadService.uploadImage(File(picked.path), folder: 'properties');

      setState(() {
        _photos.add(url);
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Photo uploaded successfully!'),
            backgroundColor: AppColors.primaryGreen,
            behavior: SnackBarBehavior.floating,
            duration: Duration(seconds: 2),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Upload failed: $e'),
            backgroundColor: AppColors.errorRed,
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isUploadingImage = false;
          _uploadStatusText = '';
        });
      }
    }
  }

  Future<void> _pickAndUploadMultipleGallery() async {
    try {
      final List<XFile> pickedList = await _picker.pickMultiImage(
        maxWidth: 1920,
        maxHeight: 1080,
        imageQuality: 85,
      );
      if (pickedList.isEmpty) return;

      setState(() {
        _isUploadingImage = true;
        _uploadStatusText = 'Uploading ${pickedList.length} photos...';
      });

      final files = pickedList.map((x) => File(x.path)).toList();
      final urls = await UploadService.uploadMultipleImages(
        files,
        folder: 'properties',
        onProgress: (current, total) {
          if (mounted) {
            setState(() {
              _uploadStatusText = 'Uploading $current of $total photos...';
            });
          }
        },
      );

      setState(() {
        _photos.addAll(urls);
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('${urls.length} photos uploaded successfully!'),
            backgroundColor: AppColors.primaryGreen,
            behavior: SnackBarBehavior.floating,
            duration: const Duration(seconds: 2),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Upload failed: $e'),
            backgroundColor: AppColors.errorRed,
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isUploadingImage = false;
          _uploadStatusText = '';
        });
      }
    }
  }

  Future<void> _pickAndUploadFloorPlan(ImageSource source) async {
    try {
      final XFile? picked = await _picker.pickImage(
        source: source,
        maxWidth: 1920,
        maxHeight: 1080,
        imageQuality: 85,
      );
      if (picked == null) return;

      setState(() {
        _isUploadingImage = true;
        _uploadStatusText = 'Uploading floor plan...';
      });

      final url = await UploadService.uploadImage(File(picked.path), folder: 'floorplans');

      setState(() {
        _floorPlanUrl = url;
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Floor plan uploaded successfully!'),
            backgroundColor: AppColors.primaryGreen,
            behavior: SnackBarBehavior.floating,
            duration: Duration(seconds: 2),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Floor plan upload failed: $e'),
            backgroundColor: AppColors.errorRed,
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isUploadingImage = false;
          _uploadStatusText = '';
        });
      }
    }
  }

  void _makeCoverPhoto(int index) {
    if (index <= 0 || index >= _photos.length) return;
    setState(() {
      final photo = _photos.removeAt(index);
      _photos.insert(0, photo);
    });
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Set as primary Cover Photo!'),
        backgroundColor: AppColors.primaryGreen,
        behavior: SnackBarBehavior.floating,
        duration: Duration(seconds: 1),
      ),
    );
  }

  // -------------------------------------------------------------
  // STEP VALIDATION
  // -------------------------------------------------------------
  bool _validateStep(int step) {
    setState(() => _error = '');
    if (step == 1) {
      if (_titleController.text.trim().length < 2) {
        setState(() => _error = 'Please enter a property title (at least 2 characters).');
        return false;
      }
      if (_descController.text.trim().length < 2) {
        setState(() => _error = 'Please enter a property description (at least 2 characters).');
        return false;
      }
    } else if (step == 2) {
      final price = num.tryParse(_priceController.text.trim());
      if (price == null || price <= 0) {
        setState(() => _error = 'Please enter a valid expected price in INR.');
        return false;
      }
    } else if (step == 3) {
      final area = num.tryParse(_areaController.text.trim());
      if (area == null || area <= 0) {
        setState(() => _error = 'Please enter area in Sq.Ft (must be greater than 0).');
        return false;
      }
    } else if (step == 4) {
      if (_localityName.trim().isEmpty) {
        setState(() => _error = 'Please select a Nagpur locality.');
        return false;
      }
      if (_addressController.text.trim().isEmpty) {
        setState(() => _error = 'Please enter full street address.');
        return false;
      }
      final pin = _pincodeController.text.trim();
      if (pin.length != 6 || int.tryParse(pin) == null) {
        setState(() => _error = 'Please enter a valid 6-digit Nagpur pincode.');
        return false;
      }
      if (_reraRegistered == 'Yes' && _reraController.text.trim().isEmpty) {
        setState(() => _error = 'Please enter MahaRERA registration number.');
        return false;
      }
    } else if (step == 5) {
      final missingDocs = <String>[];
      for (final d in ZameenFormats.mandatoryDocuments) {
        if ((_docUrls[d.key] ?? '').trim().isEmpty) {
          missingDocs.add(d.label);
        }
      }
      if (missingDocs.isNotEmpty) {
        setState(() => _error = 'Mandatory documents required: ${missingDocs.join(', ')}');
        return false;
      }
      if (_sellerNameController.text.trim().isEmpty) {
        setState(() => _error = 'Please enter contact person name.');
        return false;
      }
      final phone = _sellerPhoneController.text.trim().replaceAll(RegExp(r'\s+'), '');
      if (phone.isEmpty || !RegExp(r'^(\+91\-?)?[6789]\d{9}$').hasMatch(phone)) {
        setState(() => _error = 'Please enter a valid 10-digit Indian calling mobile number.');
        return false;
      }
    }
    return true;
  }

  // -------------------------------------------------------------
  // SUBMISSION TO /api/properties (Exact Admin Match + Role)
  // -------------------------------------------------------------
  Future<void> _submitProperty() async {
    for (int s = 1; s <= 5; s++) {
      if (!_validateStep(s)) {
        setState(() => _currentStep = s);
        return;
      }
    }

    setState(() {
      _loading = true;
      _error = '';
    });

    final cleanTitle = _titleController.text.trim();
    final cleanAddress = _addressController.text.trim().isNotEmpty
        ? _addressController.text.trim()
        : '$_localityName, Nagpur';
    final cleanDescription = _descController.text.trim().isNotEmpty
        ? _descController.text.trim()
        : '$cleanTitle located in $_localityName, Nagpur.';

    final isOtherMode = _transactionType == 'OTHER';
    final isLandMode = !isOtherMode && (_transactionType == 'LAND' || _category == 'LAND');
    // Matches Admin AddPropertyPage.jsx payload + Mandatory Docs & 7-Day SLA
    final payload = {
      'title': cleanTitle,
      'transactionType': isOtherMode ? 'OTHER' : (isLandMode ? 'LAND' : _transactionType),
      'purpose': isOtherMode ? 'OTHER' : (isLandMode ? 'BUY' : _purpose),
      'category': isLandMode ? 'LAND' : _category,
      'landCategory': (isLandMode || _category == 'LAND') ? _landCategory : '',
      'subtype': _subtype,
      'customTransactionLabel': _customTransactionLabel.trim(),
      'customCategoryLabel': _customCategoryLabel.trim(),
      'customSubtypeLabel': _customSubtypeLabel.trim(),
      'customFields': const <Map<String, String>>[],
      'propertySource': _propertySource,
      'externalSourceDetails': {
        'sourceName': _extSourceNameController.text.trim(),
        'sellerEntity': _extSellerEntityController.text.trim(),
        'referenceNumber': _extRefController.text.trim(),
      },
      'surveyNumber': _surveyNumberController.text.trim(),
      'documents': {
        'propertyTaxReceipt': {
          'url': (_docUrls['propertyTaxReceipt'] ?? '').trim(),
          'fileName': _docFileNames['propertyTaxReceipt'] ?? 'property-tax-receipt',
          'docNumber': _docNumberControllers['propertyTaxReceipt']!.text.trim(),
        },
        'electricityBill': {
          'url': (_docUrls['electricityBill'] ?? '').trim(),
          'fileName': _docFileNames['electricityBill'] ?? 'electricity-bill',
          'consumerNumber': _docNumberControllers['electricityBill']!.text.trim(),
        },
        'surveyPropertyCard': {
          'url': (_docUrls['surveyPropertyCard'] ?? '').trim(),
          'fileName': _docFileNames['surveyPropertyCard'] ?? 'survey-property-card',
          'cardNumber': _docNumberControllers['surveyPropertyCard']!.text.trim(),
        },
      },
      'condition': _condition,
      'ownershipType': _ownershipType,
      if (_selectedProjectId.isNotEmpty) 'project': _selectedProjectId,
      'description': cleanDescription,
      'propertyUsp': _propertyUspController.text.trim(),
      'suitableFor': _suitableFor,
      'price': num.tryParse(_priceController.text.trim()) ?? 0,
      'priceUnit': _purpose == 'RENT' ? 'Per Month' : 'Total',
      'priceNegotiable': _priceNegotiable,
      'pricePerSqFt': num.tryParse(_pricePerSqFtController.text.trim()) ?? 0,
      'bookingAmount': num.tryParse(_bookingAmountController.text.trim()) ?? 0,
      'maintenanceCharges': num.tryParse(_maintenanceChargesController.text.trim()) ?? 0,
      'maintenanceFrequency': _maintenanceFrequency,
      'securityDeposit': num.tryParse(_securityDepositController.text.trim()) ?? 0,
      'brokerage': _brokerage,
      'loanAvailable': _loanAvailable,
      'areaSqFt': num.tryParse(_areaController.text.trim()) ?? 0,
      'carpetAreaSqFt': num.tryParse(_carpetAreaController.text.trim()) ?? 0,
      'builtUpAreaSqFt': num.tryParse(_builtUpAreaController.text.trim()) ?? 0,
      'plotAreaSqFt': num.tryParse(_plotAreaController.text.trim()) ?? 0,
      'roadWidthFt': num.tryParse(_roadWidthController.text.trim()) ?? 0,
      'areaUnit': 'Sq.Ft',
      'bedrooms': isLandMode ? 0 : (_bedrooms ?? 0),
      'bathrooms': isLandMode ? 0 : (_bathrooms ?? 0),
      'balconies': isLandMode ? 0 : (_balconies ?? 0),
      'floor': _floor ?? 0,
      'totalFloors': _totalFloors ?? 1,
      'furnishing': _furnishing,
      'possessionStatus': _possessionStatus,
      'propertyAge': _propertyAge,
      'facing': _facing,
      'cabins': num.tryParse(_cabinsController.text) ?? 0,
      'workstations': num.tryParse(_workstationsController.text) ?? 0,
      'conferenceRooms': num.tryParse(_conferenceRoomsController.text) ?? 0,
      'address': cleanAddress,
      'localityName': _localityName,
      'subLocality': _subLocalityController.text.trim(),
      'landmark': _landmarkController.text.trim(),
      'pincode': _pincodeController.text.trim().isNotEmpty ? _pincodeController.text.trim() : '440010',
      'latitude': 21.1458,
      'longitude': 79.0882,
      'coverImage': _photos.isNotEmpty ? _photos.first : '',
      'images': _photos.asMap().entries.map((entry) => {
        'url': entry.value,
        'isCover': entry.key == 0,
        'caption': entry.key == 0 ? 'Cover Photo' : 'Property Photo ${entry.key + 1}',
      }).toList(),
      'floorPlanUrl': _floorPlanUrl.trim(),
      'videoUrl': _videoUrlController.text.trim(),
      'amenities': _amenities,
      'reraRegistered': _reraRegistered,
      'reraNumber': _reraController.text.trim(),
      'approvedBy': _approvedBy,
      'bankLoanApprovedBy': _bankLoanApprovedByController.text.trim(),
      'listedBy': _listedBy,
      'clientSellerDetails': {
        'name': _sellerNameController.text.trim(),
        'phone': _sellerPhoneController.text.trim(),
        'whatsapp': _sellerWhatsappController.text.trim(),
        'email': _sellerEmailController.text.trim(),
        'notes': _sellerNotesController.text.trim(),
        'listedBy': _listedBy,
      },
    };

    try {
      await ApiClient().dio.post('/properties', data: payload);

      if (mounted) {
        setState(() {
          _loading = false;
          _success = true;
        });
      }
    } on DioException catch (e) {
      if (mounted) {
        final data = e.response?.data;
        String msg = 'Failed to submit property. Please verify your inputs.';
        if (data != null && data['details'] is List) {
          final list = (data['details'] as List)
              .map((d) => '${d['field'] ?? d['path']}: ${d['message']}')
              .join(' • ');
          msg = 'Validation Error: $list';
        } else if (data != null && data['message'] != null) {
          msg = data['message'].toString();
        }
        setState(() {
          _loading = false;
          _error = msg;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = 'Submission failed: $e';
        });
      }
    }
  }

  // -------------------------------------------------------------
  // BUILD METHOD & SHELL
  // -------------------------------------------------------------
  @override
  Widget build(BuildContext context) {
    if (_success) {
      return Scaffold(
        backgroundColor: AppColors.mainBackground,
        appBar: AppBar(
          backgroundColor: AppColors.primaryGreen,
          elevation: 0,
          title: Text(
            'Listing Created',
            style: GoogleFonts.inter(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
          ),
        ),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.borderGrey),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.04),
                    blurRadius: 10,
                    offset: const Offset(0, 3),
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 68,
                    height: 68,
                    decoration: const BoxDecoration(
                      color: AppColors.lightGreen,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.check_circle, color: AppColors.primaryGreen, size: 48),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'Submitted for 7-Day Verification',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.primaryText),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Your listing and 3 mandatory documents have been submitted to Zameen Par. Every property undergoes a mandatory 7-day verification period before going live.',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.inter(fontSize: 12.5, color: AppColors.secondaryText, height: 1.4),
                  ),
                  const SizedBox(height: 24),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.pushReplacement(
                          context,
                          MaterialPageRoute(builder: (_) => const MyPropertiesScreen()),
                        );
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primaryGreen,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        elevation: 0,
                      ),
                      child: Text(
                        'View in My Listings',
                        style: GoogleFonts.inter(fontWeight: FontWeight.bold, fontSize: 13.5),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: AppColors.mainBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryGreen,
        elevation: 0,
        title: Text(
          'Post Property (नागपूर)',
          style: GoogleFonts.inter(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
        ),
      ),
      body: Column(
        children: [
          // Step Progress Bar (Scrollable horizontally)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            color: Colors.white,
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _buildStepPill(1, 'Role & Info'),
                  _buildStepDivider(1),
                  _buildStepPill(2, 'Pricing'),
                  _buildStepDivider(2),
                  _buildStepPill(3, 'Specs'),
                  _buildStepDivider(3),
                  _buildStepPill(4, 'Location'),
                  _buildStepDivider(4),
                  _buildStepPill(5, 'Amenities & Photos'),
                  _buildStepDivider(5),
                  _buildStepPill(6, 'Review'),
                ],
              ),
            ),
          ),
          const Divider(height: 1, color: AppColors.borderGrey),

          // Error Banner if any
          if (_error.isNotEmpty)
            Container(
              margin: const EdgeInsets.fromLTRB(16, 12, 16, 0),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.red.shade200),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.error_outline, size: 16, color: AppColors.errorRed),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      _error,
                      style: GoogleFonts.inter(fontSize: 12, color: AppColors.errorRed),
                    ),
                  ),
                ],
              ),
            ),

          // Scrollable Steps Content
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: _buildStepContent(),
            ),
          ),

          // Bottom Action Navigation Bar
          Container(
            padding: EdgeInsets.fromLTRB(
              16,
              12,
              16,
              12 + MediaQuery.of(context).padding.bottom,
            ),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: AppColors.borderGrey)),
            ),
            child: Row(
              children: [
                if (_currentStep > 1)
                  Expanded(
                    flex: 1,
                    child: OutlinedButton(
                      onPressed: () => setState(() {
                        _error = '';
                        _currentStep--;
                      }),
                      style: OutlinedButton.styleFrom(
                        side: const BorderSide(color: AppColors.borderGrey),
                        padding: const EdgeInsets.symmetric(vertical: 13),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      child: Text(
                        'Back',
                        style: GoogleFonts.inter(
                          fontWeight: FontWeight.w600,
                          fontSize: 13,
                          color: AppColors.primaryText,
                        ),
                      ),
                    ),
                  ),
                if (_currentStep > 1) const SizedBox(width: 12),
                Expanded(
                  flex: 2,
                  child: ElevatedButton(
                    onPressed: _loading
                        ? null
                        : () {
                            if (_validateStep(_currentStep)) {
                              if (_currentStep < _totalSteps) {
                                setState(() => _currentStep++);
                              } else {
                                _submitProperty();
                              }
                            }
                          },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primaryGreen,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 13),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      elevation: 0,
                    ),
                    child: _loading
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : Text(
                            _currentStep < _totalSteps ? 'Continue →' : 'Publish Property',
                            style: GoogleFonts.inter(fontWeight: FontWeight.bold, fontSize: 13.5),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStepDivider(int step) {
    final isDone = _currentStep > step;
    return Container(
      width: 20,
      height: 2,
      margin: const EdgeInsets.symmetric(horizontal: 4),
      color: isDone ? AppColors.primaryGreen : AppColors.borderGrey,
    );
  }

  Widget _buildStepPill(int step, String label) {
    final isActive = _currentStep == step;
    final isDone = _currentStep > step;

    return GestureDetector(
      onTap: () {
        if (step < _currentStep || _validateStep(_currentStep)) {
          setState(() => _currentStep = step);
        }
      },
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 24,
            height: 24,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: isDone || isActive ? AppColors.primaryGreen : AppColors.lightGrey,
              border: Border.all(
                color: isDone || isActive ? AppColors.primaryGreen : AppColors.borderGrey,
              ),
            ),
            child: Center(
              child: isDone
                  ? const Icon(Icons.check, size: 14, color: Colors.white)
                  : Text(
                      '$step',
                      style: TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.bold,
                        color: isActive ? Colors.white : AppColors.secondaryText,
                      ),
                    ),
            ),
          ),
          const SizedBox(width: 4),
          Text(
            label,
            style: GoogleFonts.inter(
              fontSize: 11,
              fontWeight: isActive ? FontWeight.bold : FontWeight.w500,
              color: isActive ? AppColors.primaryGreen : AppColors.secondaryText,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStepContent() {
    switch (_currentStep) {
      case 1:
        return _buildStep1RoleAndBasicInfo();
      case 2:
        return _buildStep2PricingAndFinancials();
      case 3:
        return _buildStep3SpecsAndDimensions();
      case 4:
        return _buildStep4LocationAndApprovals();
      case 5:
        return _buildStep5AmenitiesAndMedia();
      case 6:
        return _buildStep6ReviewAndSubmit();
      default:
        return const SizedBox.shrink();
    }
  }

  // =========================================================================
  // STEP 1: ROLE SELECTOR & BASIC INFORMATION
  // =========================================================================
  Widget _buildStep1RoleAndBasicInfo() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // ROLE SELECTOR HEADER (The core extra requirement)
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: AppColors.lightGreen,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: const Icon(Icons.badge_outlined, color: AppColors.primaryGreen, size: 20),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Who is posting this property? *',
                      style: GoogleFonts.inter(
                        fontSize: 14.5,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primaryText,
                      ),
                    ),
                    Text(
                      'आपला रोल निवडा (तुम्ही मालक आहात, ब्रोकर की बिल्डर?)',
                      style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // 3 Distinct Role Cards (Owner / Broker / Builder)
          Row(
            children: [
              _buildRoleCard(
                role: 'Owner',
                title: 'Owner',
                marathi: 'मालक',
                subtitle: 'Individual',
                icon: Icons.person_outline,
              ),
              const SizedBox(width: 8),
              _buildRoleCard(
                role: 'Agent',
                title: 'Broker',
                marathi: 'ब्रोकर',
                subtitle: 'Agent',
                icon: Icons.support_agent_outlined,
              ),
              const SizedBox(width: 8),
              _buildRoleCard(
                role: 'Builder',
                title: 'Builder',
                marathi: 'बिल्डर',
                subtitle: 'Developer',
                icon: Icons.apartment_outlined,
              ),
            ],
          ),

          const SizedBox(height: 20),
          const Divider(color: AppColors.borderGrey),
          const SizedBox(height: 16),

          Text(
            'Basic Property Details',
            style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 14),

          // Property Title *
          _buildFieldLabel('Property Title *'),
          const SizedBox(height: 6),
          TextField(
            controller: _titleController,
            decoration: _inputDecoration('e.g. 3 BHK Luxury Flat in Dharampeth, Nagpur'),
          ),
          const SizedBox(height: 16),

          // Transaction Type & Dynamic Category (2 Columns)
          Builder(
            builder: (_) {
              final propProv = Provider.of<PropertyProvider>(context);
              final scoped = propProv.scopedFilterOptions;
              final txTabs = ZameenFormats.transactionTabs(scoped);
              final uiTxValue = _transactionType == 'OTHER' && _customTransactionLabel.isNotEmpty
                  ? '${ZameenFormats.customOptionPrefix}$_customTransactionLabel'
                  : _transactionType;
              final txItems = txTabs.map((t) {
                final isBase = t == 'Buy' || t == 'Rent' || t == 'Land';
                final val = isBase
                    ? t.toUpperCase()
                    : '${ZameenFormats.customOptionPrefix}$t';
                final label = t == 'Buy'
                    ? 'Buy / Sell'
                    : (t == 'Rent' ? 'Rent / Lease' : t);
                return DropdownMenuItem(value: val, child: Text(label, overflow: TextOverflow.ellipsis));
              }).toList();
              final safeTxVal = txItems.any((i) => i.value == uiTxValue)
                  ? uiTxValue
                  : txItems.first.value!;

              final activeUiTab = _transactionType == 'LAND'
                  ? 'Land'
                  : (_transactionType == 'OTHER' && _customTransactionLabel.isNotEmpty
                      ? _customTransactionLabel
                      : (_transactionType == 'RENT' ? 'Rent' : 'Buy'));

              final uiCats = ZameenFormats.categoriesForTab(
                activeUiTab,
                scopedOptions: scoped,
                includeAll: false,
              );
              final rawCatVal = _transactionType == 'LAND'
                  ? _landCategory
                  : (_category == 'OTHER' && _customCategoryLabel.isNotEmpty
                      ? '${ZameenFormats.customOptionPrefix}$_customCategoryLabel'
                      : _category);
              final safeCatVal = uiCats.any((c) => c.value == rawCatVal)
                  ? rawCatVal
                  : uiCats.first.value;

              final uiSubs = ZameenFormats.propertyTypesForFilter(
                activeUiTab,
                safeCatVal,
                scopedOptions: scoped,
                includeAll: false,
              );
              final rawSubVal = _subtype == 'OTHER' && _customSubtypeLabel.isNotEmpty
                  ? '${ZameenFormats.customOptionPrefix}$_customSubtypeLabel'
                  : _subtype;
              final safeSubVal = uiSubs.any((s) => s.value == rawSubVal)
                  ? rawSubVal
                  : uiSubs.first.value;

              return Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildFieldLabel('Transaction Type *'),
                            const SizedBox(height: 6),
                            DropdownButtonFormField<String>(
                              value: safeTxVal,
                              isExpanded: true,
                              decoration: _inputDecoration(''),
                              items: txItems,
                              onChanged: (v) {
                                final picked = v ?? 'BUY';
                                final customTx = ZameenFormats.extractCustomLabel(picked);
                                final nextTx = customTx != null ? 'OTHER' : picked;
                                final nextTab = customTx ?? (nextTx == 'LAND' ? 'Land' : (nextTx == 'RENT' ? 'Rent' : 'Buy'));
                                final nextCats = ZameenFormats.categoriesForTab(nextTab, scopedOptions: scoped, includeAll: false);
                                final firstCat = nextCats.first.value;
                                final parsedFirstCat = ZameenFormats.extractCustomLabel(firstCat);
                                final nextSubs = ZameenFormats.propertyTypesForFilter(nextTab, firstCat, scopedOptions: scoped, includeAll: false);
                                final firstSub = nextSubs.first.value;
                                final parsedFirstSub = ZameenFormats.extractCustomLabel(firstSub);

                                setState(() {
                                  _transactionType = nextTx;
                                  _customTransactionLabel = customTx ?? '';
                                  _purpose = nextTx == 'OTHER' ? 'OTHER' : (nextTx == 'RENT' ? 'RENT' : 'BUY');
                                  if (nextTx == 'LAND') {
                                    _category = 'LAND';
                                    _customCategoryLabel = '';
                                    _landCategory = firstCat;
                                    _bedrooms = 0;
                                  } else {
                                    _category = parsedFirstCat != null ? 'OTHER' : firstCat;
                                    _customCategoryLabel = parsedFirstCat ?? '';
                                  }
                                  _subtype = parsedFirstSub != null ? 'OTHER' : firstSub;
                                  _customSubtypeLabel = parsedFirstSub ?? '';
                                });
                              },
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildFieldLabel(
                              _transactionType == 'LAND' ? 'Land Category (3 Only) *' : 'Category *',
                            ),
                            const SizedBox(height: 6),
                            DropdownButtonFormField<String>(
                              value: safeCatVal,
                              isExpanded: true,
                              decoration: _inputDecoration(''),
                              items: uiCats
                                  .map((c) => DropdownMenuItem(value: c.value, child: Text(c.label, overflow: TextOverflow.ellipsis)))
                                  .toList(),
                              onChanged: (v) {
                                final nextCat = v ?? safeCatVal;
                                final parsedCat = ZameenFormats.extractCustomLabel(nextCat);
                                final nextSubs = ZameenFormats.propertyTypesForFilter(activeUiTab, nextCat, scopedOptions: scoped, includeAll: false);
                                final firstSub = nextSubs.first.value;
                                final parsedSub = ZameenFormats.extractCustomLabel(firstSub);
                                setState(() {
                                  if (_transactionType == 'LAND') {
                                    _landCategory = nextCat;
                                    _bedrooms = 0;
                                  } else {
                                    _category = parsedCat != null ? 'OTHER' : nextCat;
                                    _customCategoryLabel = parsedCat ?? '';
                                  }
                                  _subtype = parsedSub != null ? 'OTHER' : firstSub;
                                  _customSubtypeLabel = parsedSub ?? '';
                                });
                              },
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Subtype & Condition (2 Columns)
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildFieldLabel('Property Subtype *'),
                            const SizedBox(height: 6),
                            DropdownButtonFormField<String>(
                              value: safeSubVal,
                              isExpanded: true,
                              decoration: _inputDecoration(''),
                              items: uiSubs
                                  .map((s) => DropdownMenuItem(value: s.value, child: Text(s.label, overflow: TextOverflow.ellipsis)))
                                  .toList(),
                              onChanged: (v) {
                                if (v == null) return;
                                final parsedSub = ZameenFormats.extractCustomLabel(v);
                                setState(() {
                                  _subtype = parsedSub != null ? 'OTHER' : v;
                                  _customSubtypeLabel = parsedSub ?? '';
                                });
                              },
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildFieldLabel('Property Condition'),
                            const SizedBox(height: 6),
                            DropdownButtonFormField<String>(
                              value: _condition,
                              isExpanded: true,
                              decoration: _inputDecoration(''),
                              items: const [
                                DropdownMenuItem(value: 'Ready to Move', child: Text('Ready to Move')),
                                DropdownMenuItem(value: 'Under Construction', child: Text('Under Construction')),
                                DropdownMenuItem(value: 'New Launch', child: Text('New Launch')),
                                DropdownMenuItem(value: 'Resale', child: Text('Resale')),
                              ],
                              onChanged: (v) => setState(() => _condition = v ?? 'Ready to Move'),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ],
              );
            },
          ),
          const SizedBox(height: 16),

          // Ownership Type & Builder Project (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Ownership Type'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _ownershipType,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'Freehold', child: Text('Freehold')),
                        DropdownMenuItem(value: 'Leasehold', child: Text('Leasehold')),
                        DropdownMenuItem(value: 'Co-operative Society', child: Text('Co-op Society')),
                        DropdownMenuItem(value: 'Power of Attorney', child: Text('Power of Attorney')),
                      ],
                      onChanged: (v) => setState(() => _ownershipType = v ?? 'Freehold'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Builder Project (Optional)'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _selectedProjectId,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: [
                        const DropdownMenuItem(value: '', child: Text('None / Standalone')),
                        ..._projectsList.map((p) => DropdownMenuItem(
                              value: p.id,
                              child: Text(p.name, overflow: TextOverflow.ellipsis),
                            )),
                      ],
                      onChanged: _onProjectSelected,
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Description *
          _buildFieldLabel('Description *'),
          const SizedBox(height: 6),
          TextField(
            controller: _descController,
            maxLines: 4,
            decoration: _inputDecoration('Describe highlights, floor layout, views, sunlight, connectivity...'),
          ),
          const SizedBox(height: 16),

          // Property USP / Highlights
          _buildFieldLabel('Key Highlights / USP (Optional)'),
          const SizedBox(height: 6),
          TextField(
            controller: _propertyUspController,
            decoration: _inputDecoration('e.g. Corner Flat, Metro Station 200m, Vastu Compliant'),
          ),
        ],
      ),
    );
  }

  Widget _buildRoleCard({
    required String role,
    required String title,
    required String marathi,
    required String subtitle,
    required IconData icon,
  }) {
    final isSelected = _listedBy == role;
    return Expanded(
      child: GestureDetector(
        onTap: () => setState(() => _listedBy = role),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.lightGreen : Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: isSelected ? AppColors.primaryGreen : AppColors.borderGrey,
              width: isSelected ? 2 : 1,
            ),
            boxShadow: isSelected
                ? [
                    BoxShadow(
                      color: AppColors.primaryGreen.withValues(alpha: 0.15),
                      blurRadius: 8,
                      offset: const Offset(0, 3),
                    ),
                  ]
                : [],
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                size: 26,
                color: isSelected ? AppColors.primaryGreen : AppColors.secondaryText,
              ),
              const SizedBox(height: 6),
              Text(
                title,
                textAlign: TextAlign.center,
                style: GoogleFonts.inter(
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  color: isSelected ? AppColors.primaryGreen : AppColors.primaryText,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                marathi,
                style: GoogleFonts.inter(
                  fontSize: 10,
                  fontWeight: FontWeight.w600,
                  color: isSelected ? AppColors.primaryGreen : AppColors.secondaryText,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // =========================================================================
  // STEP 2: PRICING & FINANCIALS
  // =========================================================================
  Widget _buildStep2PricingAndFinancials() {
    final priceVal = num.tryParse(_priceController.text) ?? 0;

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Pricing & Financial Details',
            style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 4),
          Text(
            'Specify pricing, maintenance, token and brokerage terms',
            style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
          ),
          const SizedBox(height: 16),

          // Total Asking Price & Price Preview
          _buildFieldLabel('Expected Price (INR ₹) *'),
          const SizedBox(height: 6),
          TextField(
            controller: _priceController,
            keyboardType: TextInputType.number,
            onChanged: (val) {
              setState(() {});
              _autoCalculatePricePerSqFt();
            },
            decoration: _inputDecoration('e.g. 7500000').copyWith(
              prefixIcon: const Icon(Icons.currency_rupee, size: 18, color: AppColors.secondaryText),
            ),
          ),
          if (priceVal > 0) ...[
            const SizedBox(height: 4),
            Row(
              children: [
                const Icon(Icons.info_outline, size: 13, color: AppColors.primaryGreen),
                const SizedBox(width: 4),
                Text(
                  _formatIndianPrice(priceVal),
                  style: GoogleFonts.inter(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primaryGreen,
                  ),
                ),
                Text(
                  _purpose == 'RENT' ? ' / month' : ' (Total Price)',
                  style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
                ),
              ],
            ),
          ],
          const SizedBox(height: 16),

          // Price Negotiable & Price Per Sq.Ft (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Price Negotiable?'),
                    const SizedBox(height: 6),
                    Container(
                      height: 48,
                      padding: const EdgeInsets.symmetric(horizontal: 8),
                      decoration: BoxDecoration(
                        color: AppColors.lightGrey,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: AppColors.borderGrey),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              _priceNegotiable ? 'Negotiable' : 'Fixed Price',
                              style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w600),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          Transform.scale(
                            scale: 0.82,
                            child: Switch(
                              value: _priceNegotiable,
                              activeThumbColor: AppColors.primaryGreen,
                              materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                              onChanged: (v) => setState(() => _priceNegotiable = v),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Price / Sq.Ft (₹)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _pricePerSqFtController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 5172'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Booking Token & Maintenance Charges (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Booking / Token (₹)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _bookingAmountController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 100000'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Maintenance (₹)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _maintenanceChargesController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 2000'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Maintenance Frequency & Security Deposit (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Maintenance Frequency'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _maintenanceFrequency,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'Monthly', child: Text('Monthly')),
                        DropdownMenuItem(value: 'Quarterly', child: Text('Quarterly')),
                        DropdownMenuItem(value: 'Yearly', child: Text('Yearly')),
                        DropdownMenuItem(value: 'One Time', child: Text('One Time')),
                      ],
                      onChanged: (v) => setState(() => _maintenanceFrequency = v ?? 'Monthly'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Security Deposit (₹)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _securityDepositController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 50000'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Brokerage & Bank Loan (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Brokerage'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _brokerage,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'Zero Brokerage', child: Text('Zero Brokerage')),
                        DropdownMenuItem(value: '1 Month Rent', child: Text('1 Month Rent')),
                        DropdownMenuItem(value: '15 Days Rent', child: Text('15 Days Rent')),
                        DropdownMenuItem(value: '1% of Value', child: Text('1% of Value')),
                        DropdownMenuItem(value: '2% of Value', child: Text('2% of Value')),
                        DropdownMenuItem(value: 'Negotiable', child: Text('Negotiable')),
                      ],
                      onChanged: (v) => setState(() => _brokerage = v ?? 'Zero Brokerage'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Bank Loan Available?'),
                    const SizedBox(height: 6),
                    Container(
                      height: 48,
                      padding: const EdgeInsets.symmetric(horizontal: 8),
                      decoration: BoxDecoration(
                        color: AppColors.lightGrey,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: AppColors.borderGrey),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              _loanAvailable ? 'Loan Available' : 'No Loan',
                              style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w600),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          Transform.scale(
                            scale: 0.82,
                            child: Switch(
                              value: _loanAvailable,
                              activeThumbColor: AppColors.primaryGreen,
                              materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                              onChanged: (v) => setState(() => _loanAvailable = v),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // =========================================================================
  // STEP 3: SPECIFICATIONS & DIMENSIONS
  // =========================================================================
  Widget _buildStep3SpecsAndDimensions() {
    final isCommercial = _category == 'COMMERCIAL';

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Specifications & Dimensions',
            style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 4),
          Text(
            'Areas, rooms, floor levels, facing and furnishing status',
            style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
          ),
          const SizedBox(height: 16),

          // Super Built-up Area & Carpet Area (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Super Built-up (Sq.Ft) *'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _areaController,
                      keyboardType: TextInputType.number,
                      onChanged: (_) => _autoCalculatePricePerSqFt(),
                      decoration: _inputDecoration('e.g. 1450'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Carpet Area (Sq.Ft)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _carpetAreaController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 1150'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Built-up Area & Plot Area (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Built-up Area (Sq.Ft)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _builtUpAreaController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 1300'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Plot Area (Sq.Ft)'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _plotAreaController,
                      keyboardType: TextInputType.number,
                      decoration: _inputDecoration('e.g. 1500'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Replace BHK selector with Square Feet Area Selector when Land is selected
          if (_transactionType == 'LAND' || _category == 'LAND') ...[
            _buildFieldLabel('Land Area (Square Feet Selector) *'),
            const SizedBox(height: 6),
            Text(
              'BHK configuration is disabled for Land. Pick a preset or enter custom Sq.Ft above.',
              style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: ['1500', '3000', '5000', '10000', '21780', '43560'].map((sq) {
                final selected = _areaController.text.trim() == sq;
                return ChoiceChip(
                  label: Text('$sq Sq.Ft', style: const TextStyle(fontSize: 11.5)),
                  selected: selected,
                  selectedColor: AppColors.lightGreen,
                  onSelected: (_) {
                    setState(() {
                      _areaController.text = sq;
                      _plotAreaController.text = sq;
                    });
                    _autoCalculatePricePerSqFt();
                  },
                );
              }).toList(),
            ),
            const SizedBox(height: 16),
          ] else ...[
          // Bedrooms, Bathrooms, Balconies (3 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Bedrooms'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<int>(
                      value: _bedrooms,
                      isExpanded: true,
                      hint: const Text('Select', style: TextStyle(fontSize: 12)),
                      decoration: _inputDecoration(''),
                      items: [0, 1, 2, 3, 4, 5, 6].map((b) => DropdownMenuItem(value: b, child: Text('$b BHK'))).toList(),
                      onChanged: (v) => setState(() => _bedrooms = v),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Bathrooms'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<int>(
                      value: _bathrooms,
                      isExpanded: true,
                      hint: const Text('Select', style: TextStyle(fontSize: 12)),
                      decoration: _inputDecoration(''),
                      items: [0, 1, 2, 3, 4, 5].map((b) => DropdownMenuItem(value: b, child: Text('$b Baths'))).toList(),
                      onChanged: (v) => setState(() => _bathrooms = v),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Balconies'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<int>(
                      value: _balconies,
                      isExpanded: true,
                      hint: const Text('Select', style: TextStyle(fontSize: 12)),
                      decoration: _inputDecoration(''),
                      items: [0, 1, 2, 3, 4, 5].map((b) => DropdownMenuItem(value: b, child: Text('$b Balc.'))).toList(),
                      onChanged: (v) => setState(() => _balconies = v),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Floor Number & Total Floors (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Floor Number'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<int>(
                      value: _floor,
                      isExpanded: true,
                      hint: const Text('Select Floor', style: TextStyle(fontSize: 12)),
                      decoration: _inputDecoration(''),
                      items: List.generate(41, (i) => i).map((f) => DropdownMenuItem(
                        value: f,
                        child: Text(f == 0 ? 'Ground (0)' : 'Floor $f'),
                      )).toList(),
                      onChanged: (v) => setState(() => _floor = v),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Total Floors'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<int>(
                      value: _totalFloors,
                      isExpanded: true,
                      hint: const Text('Select Total', style: TextStyle(fontSize: 12)),
                      decoration: _inputDecoration(''),
                      items: List.generate(50, (i) => i + 1).map((f) => DropdownMenuItem(
                        value: f,
                        child: Text('$f Floors'),
                      )).toList(),
                      onChanged: (v) => setState(() => _totalFloors = v),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          ],

          // Furnishing & Possession Status (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Furnishing'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _furnishing,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'UNFURNISHED', child: Text('Unfurnished')),
                        DropdownMenuItem(value: 'SEMI_FURNISHED', child: Text('Semi Furnished')),
                        DropdownMenuItem(value: 'FURNISHED', child: Text('Fully Furnished')),
                      ],
                      onChanged: (v) => setState(() => _furnishing = v ?? 'SEMI_FURNISHED'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Possession Status'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _possessionStatus,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'READY_TO_MOVE', child: Text('Ready to Move')),
                        DropdownMenuItem(value: 'UNDER_CONSTRUCTION', child: Text('Under Construction')),
                      ],
                      onChanged: (v) => setState(() => _possessionStatus = v ?? 'READY_TO_MOVE'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Facing Direction & Property Age (2 Columns)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Facing Direction'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _facing,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'EAST', child: Text('East Facing')),
                        DropdownMenuItem(value: 'NORTH', child: Text('North Facing')),
                        DropdownMenuItem(value: 'NORTH_EAST', child: Text('North-East Facing')),
                        DropdownMenuItem(value: 'WEST', child: Text('West Facing')),
                        DropdownMenuItem(value: 'SOUTH', child: Text('South Facing')),
                        DropdownMenuItem(value: 'SOUTH_EAST', child: Text('South-East Facing')),
                        DropdownMenuItem(value: 'SOUTH_WEST', child: Text('South-West Facing')),
                        DropdownMenuItem(value: 'NORTH_WEST', child: Text('North-West Facing')),
                      ],
                      onChanged: (v) => setState(() => _facing = v ?? 'EAST'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Property Age'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _propertyAge,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'Under Construction', child: Text('Under Construction')),
                        DropdownMenuItem(value: '0-1 year', child: Text('0-1 Year (New)')),
                        DropdownMenuItem(value: '1-5 years', child: Text('1-5 Years')),
                        DropdownMenuItem(value: '5-10 years', child: Text('5-10 Years')),
                        DropdownMenuItem(value: '10+ years', child: Text('10+ Years')),
                      ],
                      onChanged: (v) => setState(() => _propertyAge = v ?? '0-1 year'),
                    ),
                  ],
                ),
              ),
            ],
          ),

          if (isCommercial) ...[
            const SizedBox(height: 16),
            const Divider(color: AppColors.borderGrey),
            const SizedBox(height: 12),
            Text(
              'Commercial Fitouts',
              style: GoogleFonts.inter(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.primaryText),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _buildFieldLabel('Cabins'),
                      const SizedBox(height: 6),
                      TextField(controller: _cabinsController, keyboardType: TextInputType.number, decoration: _inputDecoration('0')),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _buildFieldLabel('Workstations'),
                      const SizedBox(height: 6),
                      TextField(controller: _workstationsController, keyboardType: TextInputType.number, decoration: _inputDecoration('0')),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _buildFieldLabel('Conference Rms'),
                      const SizedBox(height: 6),
                      TextField(controller: _conferenceRoomsController, keyboardType: TextInputType.number, decoration: _inputDecoration('0')),
                    ],
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  // =========================================================================
  // STEP 4: LOCATION & LEGAL APPROVALS (All 24 Nagpur Localities)
  // =========================================================================
  Widget _buildStep4LocationAndApprovals() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Location & Legal Approvals',
            style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 4),
          Text(
            'Nagpur locality, street address, MahaRERA & local body sanctions',
            style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
          ),
          const SizedBox(height: 16),

          // Locality * (24 Nagpur Localities Dropdown)
          _buildFieldLabel('Nagpur Locality * (24 Major Areas)'),
          const SizedBox(height: 6),
          DropdownButtonFormField<String>(
            value: _localityName,
            isExpanded: true,
            decoration: _inputDecoration('Select Locality'),
            items: [
              const DropdownMenuItem(value: '', child: Text('Select Nagpur Locality')),
              ..._nagpurLocalities
                  .map((loc) => DropdownMenuItem(
                        value: loc,
                        child: Text(loc, overflow: TextOverflow.ellipsis),
                      )),
            ],
            onChanged: (v) => setState(() => _localityName = v ?? ''),
          ),
          const SizedBox(height: 16),

          // Sub-Locality / Society & Pincode (2 Columns)
          Row(
            children: [
              Expanded(
                flex: 3,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Sub-Locality / Society'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _subLocalityController,
                      decoration: _inputDecoration('e.g. Shivaji Nagar, Gokulpeth'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                flex: 2,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('Pincode *'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _pincodeController,
                      keyboardType: TextInputType.number,
                      maxLength: 6,
                      decoration: _inputDecoration('440010').copyWith(counterText: ''),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Street Address *
          _buildFieldLabel('Full Street Address *'),
          const SizedBox(height: 6),
          TextField(
            controller: _addressController,
            decoration: _inputDecoration('e.g. Flat 402, Royal Palms, West High Court Road'),
          ),
          const SizedBox(height: 16),

          // Landmark
          _buildFieldLabel('Landmark (Optional)'),
          const SizedBox(height: 6),
          TextField(
            controller: _landmarkController,
            decoration: _inputDecoration('e.g. Opposite Children Park, Near Metro Pillar 124'),
          ),
          const SizedBox(height: 16),
          const Divider(color: AppColors.borderGrey),
          const SizedBox(height: 12),

          Text(
            'MahaRERA & Legal Sanctions',
            style: GoogleFonts.inter(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 14),

          // RERA Registered & RERA Number
          Row(
            children: [
              Expanded(
                flex: 2,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('RERA Registered?'),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: _reraRegistered,
                      isExpanded: true,
                      decoration: _inputDecoration(''),
                      items: const [
                        DropdownMenuItem(value: 'Yes', child: Text('Yes (Registered)')),
                        DropdownMenuItem(value: 'No', child: Text('No / Not Applicable')),
                      ],
                      onChanged: (v) => setState(() => _reraRegistered = v ?? 'Yes'),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                flex: 3,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildFieldLabel('MahaRERA Number'),
                    const SizedBox(height: 6),
                    TextField(
                      controller: _reraController,
                      decoration: _inputDecoration('e.g. P50500012345'),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Approving Authority
          _buildFieldLabel('Approving Authority / Sanction Body'),
          const SizedBox(height: 6),
          DropdownButtonFormField<String>(
            value: _approvedBy,
            isExpanded: true,
            decoration: _inputDecoration(''),
            items: const [
              DropdownMenuItem(value: 'NMC (Nagpur Municipal Corporation)', child: Text('NMC (Nagpur Municipal Corporation)')),
              DropdownMenuItem(value: 'NIT (Nagpur Improvement Trust)', child: Text('NIT (Nagpur Improvement Trust)')),
              DropdownMenuItem(value: 'NMRDA', child: Text('NMRDA (Metropolitan Region)')),
              DropdownMenuItem(value: 'Gram Panchayat', child: Text('Gram Panchayat Sanctioned')),
              DropdownMenuItem(value: 'Not Approved / Applied', child: Text('Not Approved / Applied')),
            ],
            onChanged: (v) => setState(() => _approvedBy = v ?? 'NMC (Nagpur Municipal Corporation)'),
          ),
          const SizedBox(height: 16),

          // Bank Loans Approved By
          _buildFieldLabel('Approved Banks for Loan (Optional)'),
          const SizedBox(height: 6),
          TextField(
            controller: _bankLoanApprovedByController,
            decoration: _inputDecoration('e.g. SBI, HDFC Bank, ICICI Bank, Axis Bank'),
          ),
        ],
      ),
    );
  }

  // =========================================================================
  // STEP 5: AMENITIES, SUITABLE FOR, PHOTOS & MEDIA
  // =========================================================================
  Widget _buildStep5AmenitiesAndMedia() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Amenities & Suitable For Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Amenities & Features (Matching Admin)',
                style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryText),
              ),
              const SizedBox(height: 4),
              Text(
                'Select all available amenities and buyer profile suitability',
                style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
              ),
              const SizedBox(height: 16),

              // Basic Amenities
              Text(
                'Basic Amenities',
                style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
              ),
              const SizedBox(height: 8),
              _buildAmenityChips(_basicAmenities),
              const SizedBox(height: 16),

              // Lifestyle Amenities
              Text(
                'Lifestyle & Sports Amenities',
                style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
              ),
              const SizedBox(height: 8),
              _buildAmenityChips(_lifestyleAmenities),
              const SizedBox(height: 16),

              // Interior Features
              Text(
                'Interior & Architecture Features',
                style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
              ),
              const SizedBox(height: 8),
              _buildAmenityChips(_interiorFeatures),
              const SizedBox(height: 16),

              // Suitable For
              Text(
                'Suitable For',
                style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: _suitableForOptions.map((item) {
                  final isSelected = _suitableFor.contains(item);
                  return FilterChip(
                    label: Text(item),
                    selected: isSelected,
                    selectedColor: AppColors.lightGreen,
                    checkmarkColor: AppColors.primaryGreen,
                    labelStyle: GoogleFonts.inter(
                      fontSize: 11,
                      fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                      color: isSelected ? AppColors.primaryGreen : AppColors.primaryText,
                    ),
                    backgroundColor: AppColors.lightGrey,
                    side: BorderSide(color: isSelected ? AppColors.primaryGreen : AppColors.borderGrey),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
                    onSelected: (selected) {
                      setState(() {
                        if (selected) {
                          _suitableFor.add(item);
                        } else {
                          _suitableFor.remove(item);
                        }
                      });
                    },
                  );
                }).toList(),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        // Photos & Gallery Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Property Photos (AWS S3 & CloudFront)',
                style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryText),
              ),
              const SizedBox(height: 2),
              Text(
                'Upload real property photos. The first photo will be used as the Cover Image.',
                style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
              ),
              const SizedBox(height: 14),

              // Upload Action Buttons Box
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.lightGreen.withValues(alpha: 0.4),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.primaryGreen.withValues(alpha: 0.3)),
                ),
                child: Column(
                  children: [
                    const Icon(Icons.cloud_upload_outlined, size: 36, color: AppColors.primaryGreen),
                    const SizedBox(height: 8),
                    Text(
                      'Upload Property Photos',
                      style: GoogleFonts.inter(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.primaryText),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'JPG, PNG, or WEBP. Fast CDN hosted.',
                      textAlign: TextAlign.center,
                      style: GoogleFonts.inter(fontSize: 10.5, color: AppColors.secondaryText),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        ElevatedButton.icon(
                          onPressed: _isUploadingImage ? null : () => _pickAndUploadImage(ImageSource.camera),
                          icon: const Icon(Icons.camera_alt_outlined, size: 16),
                          label: const Text('Camera'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primaryGreen,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                            elevation: 0,
                          ),
                        ),
                        const SizedBox(width: 12),
                        ElevatedButton.icon(
                          onPressed: _isUploadingImage ? null : _pickAndUploadMultipleGallery,
                          icon: const Icon(Icons.photo_library_outlined, size: 16),
                          label: const Text('Gallery'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.white,
                            foregroundColor: AppColors.primaryGreen,
                            side: const BorderSide(color: AppColors.primaryGreen),
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                            elevation: 0,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              if (_isUploadingImage) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: AppColors.lightGreen,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.primaryGreen),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          _uploadStatusText,
                          style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryGreen),
                        ),
                      ),
                    ],
                  ),
                ),
              ],

              const SizedBox(height: 14),

              // Uploaded Photos List
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Uploaded Gallery (${_photos.length} photos)',
                    style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold, color: AppColors.primaryText),
                  ),
                  Text(
                    '★ Tap star to set Cover',
                    style: GoogleFonts.inter(fontSize: 10.5, color: AppColors.secondaryText),
                  ),
                ],
              ),
              const SizedBox(height: 8),

              if (_photos.isEmpty)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 20),
                  decoration: BoxDecoration(
                    color: AppColors.lightGrey,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppColors.borderGrey),
                  ),
                  child: Center(
                    child: Text(
                      'No photos uploaded yet',
                      style: GoogleFonts.inter(fontSize: 11.5, color: AppColors.secondaryText),
                    ),
                  ),
                )
              else
                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: _photos.length,
                  itemBuilder: (context, index) {
                    final isCover = index == 0;
                    return Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: isCover ? AppColors.primaryGreen : AppColors.borderGrey,
                          width: isCover ? 1.5 : 1,
                        ),
                      ),
                      child: Row(
                        children: [
                          ClipRRect(
                            borderRadius: BorderRadius.circular(6),
                            child: AppNetworkImage(
                              imageUrl: _photos[index],
                              width: 54,
                              height: 54,
                              fit: BoxFit.cover,
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    if (isCover)
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                                        margin: const EdgeInsets.only(right: 6),
                                        decoration: BoxDecoration(
                                          color: AppColors.primaryGreen,
                                          borderRadius: BorderRadius.circular(4),
                                        ),
                                        child: Text(
                                          'COVER PHOTO',
                                          style: GoogleFonts.inter(fontSize: 8.5, fontWeight: FontWeight.bold, color: Colors.white),
                                        ),
                                      ),
                                    Text(
                                      'Photo ${index + 1}',
                                      style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.bold),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  _photos[index],
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: GoogleFonts.inter(fontSize: 10, color: AppColors.secondaryText),
                                ),
                              ],
                            ),
                          ),
                          if (!isCover)
                            IconButton(
                              icon: const Icon(Icons.star_outline, size: 20, color: Colors.amber),
                              tooltip: 'Make Cover',
                              onPressed: () => _makeCoverPhoto(index),
                            ),
                          IconButton(
                            icon: const Icon(Icons.delete_outline, size: 20, color: AppColors.errorRed),
                            tooltip: 'Delete',
                            onPressed: () => setState(() => _photos.removeAt(index)),
                          ),
                        ],
                      ),
                    );
                  },
                ),

              const SizedBox(height: 10),
              // Optional Manual Image URL link
              InkWell(
                onTap: () => setState(() => _showManualUrlInput = !_showManualUrlInput),
                child: Row(
                  children: [
                    Icon(
                      _showManualUrlInput ? Icons.arrow_drop_down : Icons.arrow_right,
                      size: 18,
                      color: AppColors.secondaryText,
                    ),
                    Text(
                      'Or add external image URL directly',
                      style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText, decoration: TextDecoration.underline),
                    ),
                  ],
                ),
              ),
              if (_showManualUrlInput) ...[
                const SizedBox(height: 6),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _manualUrlController,
                        decoration: _inputDecoration('https://...'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                      onPressed: () {
                        final val = _manualUrlController.text.trim();
                        if (val.isNotEmpty) {
                          setState(() {
                            _photos.add(val);
                            _manualUrlController.clear();
                          });
                        }
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primaryGreen,
                        foregroundColor: Colors.white,
                      ),
                      child: const Text('Add'),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),

        const SizedBox(height: 16),

        // Floor Plan & Video Tour Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Floor Plan & Video Tour',
                style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.primaryText),
              ),
              const SizedBox(height: 12),

              // Floor plan upload
              _buildFieldLabel('2D / 3D Floor Plan (Optional)'),
              const SizedBox(height: 6),
              if (_floorPlanUrl.isNotEmpty) ...[
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.lightGreen,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(6),
                        child: AppNetworkImage(imageUrl: _floorPlanUrl, width: 44, height: 44, fit: BoxFit.cover),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Floor Plan Attached',
                          style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.delete_outline, size: 18, color: AppColors.errorRed),
                        onPressed: () => setState(() => _floorPlanUrl = ''),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
              ],
              OutlinedButton.icon(
                onPressed: _isUploadingImage ? null : () => _pickAndUploadFloorPlan(ImageSource.gallery),
                icon: const Icon(Icons.architecture, size: 16),
                label: Text(_floorPlanUrl.isEmpty ? 'Upload Floor Plan Image' : 'Change Floor Plan'),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: AppColors.primaryGreen),
                  foregroundColor: AppColors.primaryGreen,
                ),
              ),
              const SizedBox(height: 14),

              // Video URL
              _buildFieldLabel('YouTube Video / Virtual Tour Link (Optional)'),
              const SizedBox(height: 6),
              TextField(
                controller: _videoUrlController,
                decoration: _inputDecoration('https://youtube.com/watch?v=...'),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        // Mandatory Documents & Ownership Source Card (3 Required + 7-Day SLA)
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.primaryGreen.withOpacity(0.35)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.verified_user_outlined, size: 20, color: AppColors.primaryGreen),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Mandatory Verification Documents (3 Required) *',
                      style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.primaryText),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: Colors.amber.shade50,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.amber.shade300),
                ),
                child: Text(
                  '7-Day Mandatory Verification Period: Every property submitted undergoes a 7-day verification review before approval for listing.',
                  style: GoogleFonts.inter(fontSize: 11, color: Colors.amber.shade900, fontWeight: FontWeight.w600),
                ),
              ),
              const SizedBox(height: 12),

              _buildFieldLabel('Property Ownership Source *'),
              const SizedBox(height: 6),
              DropdownButtonFormField<String>(
                value: _propertySource,
                isExpanded: true,
                decoration: _inputDecoration(''),
                items: ZameenFormats.propertySources
                    .map((s) => DropdownMenuItem(value: s.value, child: Text(s.label)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setState(() => _propertySource = v);
                },
              ),
              if (_propertySource == 'EXTERNAL_SOURCE') ...[
                const SizedBox(height: 10),
                TextField(
                  controller: _extSourceNameController,
                  decoration: _inputDecoration('External Source / Broker / Partner Name'),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _extSellerEntityController,
                        decoration: _inputDecoration('Seller / Owner Entity'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: _extRefController,
                        decoration: _inputDecoration('Purchase Ref No.'),
                      ),
                    ),
                  ],
                ),
              ],
              const SizedBox(height: 10),
              TextField(
                controller: _surveyNumberController,
                decoration: _inputDecoration('Survey / Khasra / Gat Number (Optional)'),
              ),
              const SizedBox(height: 14),

              ...ZameenFormats.mandatoryDocuments.map((docDef) {
                final docUrl = _docUrls[docDef.key] ?? '';
                final docName = _docFileNames[docDef.key] ?? '';
                final isBusy = _uploadingDocKey == docDef.key;

                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: docUrl.isNotEmpty ? AppColors.lightGreen.withOpacity(0.35) : AppColors.lightGrey,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: docUrl.isNotEmpty ? AppColors.primaryGreen : AppColors.borderGrey,
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Icon(
                            docUrl.isNotEmpty ? Icons.check_circle : Icons.upload_file,
                            size: 16,
                            color: docUrl.isNotEmpty ? AppColors.primaryGreen : AppColors.secondaryText,
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: Text(
                              '${docDef.label} *',
                              style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold),
                            ),
                          ),
                          Text(
                            docUrl.isNotEmpty ? 'Attached' : 'Required',
                            style: GoogleFonts.inter(
                              fontSize: 10.5,
                              fontWeight: FontWeight.bold,
                              color: docUrl.isNotEmpty ? AppColors.primaryGreen : AppColors.errorRed,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(docDef.helper, style: GoogleFonts.inter(fontSize: 10.5, color: AppColors.secondaryText)),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _docNumberControllers[docDef.key],
                        decoration: _inputDecoration(docDef.numberPlaceholder),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: isBusy ? null : () => _pickAndUploadMandatoryDoc(docDef.key, ImageSource.gallery),
                              icon: const Icon(Icons.photo_library_outlined, size: 15),
                              label: Text(isBusy ? 'Uploading...' : 'Gallery', style: const TextStyle(fontSize: 11.5)),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: isBusy ? null : () => _pickAndUploadMandatoryDoc(docDef.key, ImageSource.camera),
                              icon: const Icon(Icons.camera_alt_outlined, size: 15),
                              label: const Text('Camera', style: TextStyle(fontSize: 11.5)),
                            ),
                          ),
                        ],
                      ),
                      if (docName.isNotEmpty)
                        Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Text(
                            'File: $docName',
                            style: GoogleFonts.inter(fontSize: 10.5, color: AppColors.primaryGreen, fontWeight: FontWeight.w600),
                          ),
                        ),
                    ],
                  ),
                );
              }),
            ],
          ),
        ),

        const SizedBox(height: 16),

        // Contact / Poster Details Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.contact_phone_outlined, size: 18, color: AppColors.primaryGreen),
                  const SizedBox(width: 8),
                  Text(
                    'Poster & Seller Contact Details',
                    style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.primaryText),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              _buildFieldLabel('Full Name / Contact Person *'),
              const SizedBox(height: 6),
              TextField(
                controller: _sellerNameController,
                decoration: _inputDecoration('e.g. Ramesh Sharma'),
              ),
              const SizedBox(height: 12),

              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildFieldLabel('Calling Phone *'),
                        const SizedBox(height: 6),
                        TextField(
                          controller: _sellerPhoneController,
                          keyboardType: TextInputType.phone,
                          decoration: _inputDecoration('+91 9876543210'),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildFieldLabel('WhatsApp Number'),
                        const SizedBox(height: 6),
                        TextField(
                          controller: _sellerWhatsappController,
                          keyboardType: TextInputType.phone,
                          decoration: _inputDecoration('+91 9876543210'),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              _buildFieldLabel('Email Address (Optional)'),
              const SizedBox(height: 6),
              TextField(
                controller: _sellerEmailController,
                keyboardType: TextInputType.emailAddress,
                decoration: _inputDecoration('contact@example.com'),
              ),
              const SizedBox(height: 12),

              _buildFieldLabel('Special Notes / Visiting Timing (Optional)'),
              const SizedBox(height: 6),
              TextField(
                controller: _sellerNotesController,
                maxLines: 2,
                decoration: _inputDecoration('e.g. Available for site visit on weekends 10am to 5pm'),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildAmenityChips(List<String> list) {
    return Wrap(
      spacing: 6,
      runSpacing: 6,
      children: list.map((amenity) {
        final isSelected = _amenities.contains(amenity);
        return FilterChip(
          label: Text(amenity),
          selected: isSelected,
          selectedColor: AppColors.lightGreen,
          checkmarkColor: AppColors.primaryGreen,
          labelStyle: GoogleFonts.inter(
            fontSize: 11,
            fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
            color: isSelected ? AppColors.primaryGreen : AppColors.primaryText,
          ),
          backgroundColor: AppColors.lightGrey,
          side: BorderSide(
            color: isSelected ? AppColors.primaryGreen : AppColors.borderGrey,
          ),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
          onSelected: (bool selected) {
            setState(() {
              if (selected) {
                _amenities.add(amenity);
              } else {
                _amenities.remove(amenity);
              }
            });
          },
        );
      }).toList(),
    );
  }

  // =========================================================================
  // STEP 6: REVIEW & FINAL SUBMIT
  // =========================================================================
  Widget _buildStep6ReviewAndSubmit() {
    final selProj = _projectsList.firstWhere(
      (p) => p.id == _selectedProjectId,
      orElse: () => ProjectModel(id: '', name: '', slug: '', image: ''),
    );
    final priceVal = num.tryParse(_priceController.text) ?? 0;

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.checklist_rtl_rounded, color: AppColors.primaryGreen, size: 24),
              const SizedBox(width: 8),
              Text(
                'Review Your Property Listing',
                style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryText),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Role Badge & Purpose Badge
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.primaryGreen,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  'ROLE: ${_listedBy.toUpperCase()} (${_listedBy == "Owner" ? "मालक" : _listedBy == "Agent" ? "ब्रोकर" : "बिल्डर"})',
                  style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.lightGreen,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  _transactionType == 'OTHER' && _customTransactionLabel.isNotEmpty
                      ? _customTransactionLabel
                      : (_transactionType == 'LAND'
                          ? 'Land / Plot'
                          : (_purpose == 'RENT' ? 'For Rent' : 'For Sale')),
                  style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Title & Locality
          Text(
            _titleController.text.trim(),
            style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 4),
          Text(
            '${_addressController.text.trim()}, $_localityName, Nagpur - ${_pincodeController.text.trim()}',
            style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText),
          ),
          const SizedBox(height: 12),
          const Divider(color: AppColors.borderGrey),
          const SizedBox(height: 10),

          // Highlighted Pricing
          _buildReviewRow(
            'Total Price',
            '${_formatIndianPrice(priceVal)} ${_purpose == "RENT" ? "/month" : ""} ${_priceNegotiable ? "(Negotiable)" : ""}',
            isHighlight: true,
          ),
          if (_pricePerSqFtController.text.trim().isNotEmpty)
            _buildReviewRow('Rate per Sq.Ft', '₹ ${_pricePerSqFtController.text.trim()} / Sq.Ft'),
          _buildReviewRow('Super Built-up Area', '${_areaController.text.trim()} Sq.Ft'),
          if (_carpetAreaController.text.isNotEmpty)
            _buildReviewRow('Carpet Area', '${_carpetAreaController.text.trim()} Sq.Ft'),
          _buildReviewRow(
            'Transaction & Category',
            _transactionType == 'LAND'
                ? 'LAND • $_landCategory Land (${_subtype == "OTHER" && _customSubtypeLabel.isNotEmpty ? _customSubtypeLabel : _subtype})'
                : '${_transactionType == "OTHER" && _customTransactionLabel.isNotEmpty ? _customTransactionLabel : _transactionType} • ${_category == "OTHER" && _customCategoryLabel.isNotEmpty ? _customCategoryLabel : _category} • ${_subtype == "OTHER" && _customSubtypeLabel.isNotEmpty ? _customSubtypeLabel : _subtype}',
          ),
          _buildReviewRow(
            'Ownership Source',
            _propertySource == 'COMPANY_OWNED' ? 'Company-Owned Property' : 'External Source Property',
          ),
          if (_transactionType != 'LAND' && _category != 'LAND')
            _buildReviewRow(
              'Configuration',
              '${_bedrooms ?? 0} BHK • ${_bathrooms ?? 0} Baths • ${_balconies ?? 0} Balconies',
            )
          else
            _buildReviewRow('Land Area', '${_areaController.text.trim()} Sq.Ft (BHK N/A)'),
          _buildReviewRow('Mandatory Documents', 'Tax Receipt, Electricity Bill & Survey Card Attached (3/3)'),
          if (_floor != null || _totalFloors != null)
            _buildReviewRow('Floor Level', 'Floor ${_floor ?? 0} of ${_totalFloors ?? 1}'),
          _buildReviewRow('Furnishing', _furnishing),
          _buildReviewRow('Possession Status', _possessionStatus == 'READY_TO_MOVE' ? 'Ready to Move' : 'Under Construction'),
          _buildReviewRow('Facing Direction', _facing),
          _buildReviewRow('Approving Authority', _approvedBy),

          if (_reraController.text.trim().isNotEmpty)
            _buildReviewRow('MahaRERA Reg No', _reraController.text.trim()),

          if (_selectedProjectId.isNotEmpty && selProj.id.isNotEmpty)
            _buildReviewRow('Builder Project', selProj.name),

          _buildReviewRow('Photos Uploaded', '${_photos.length} photos ready'),
          _buildReviewRow('Floor Plan', _floorPlanUrl.isNotEmpty ? 'Attached' : 'Not provided'),

          if (_sellerNameController.text.trim().isNotEmpty)
            _buildReviewRow('Contact Person', '${_sellerNameController.text.trim()} (${_sellerPhoneController.text.trim()})'),

          const SizedBox(height: 12),
          const Divider(color: AppColors.borderGrey),
          const SizedBox(height: 10),

          Text(
            'Selected Amenities (${_amenities.length}):',
            style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.bold, color: AppColors.primaryText),
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: _amenities.map((a) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.lightGrey,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                child: Text(
                  a,
                  style: GoogleFonts.inter(fontSize: 10.5, color: AppColors.primaryText),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildReviewRow(String label, String value, {bool isHighlight = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText)),
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.end,
              style: GoogleFonts.inter(
                fontSize: isHighlight ? 14 : 12,
                fontWeight: isHighlight ? FontWeight.bold : FontWeight.w600,
                color: isHighlight ? AppColors.primaryGreen : AppColors.primaryText,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFieldLabel(String label) {
    return Text(
      label,
      style: GoogleFonts.inter(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: AppColors.primaryText,
      ),
    );
  }

  InputDecoration _inputDecoration(String hint) {
    return InputDecoration(
      hintText: hint,
      isDense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 11),
      fillColor: AppColors.lightGrey,
      filled: true,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: const BorderSide(color: AppColors.borderGrey),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: const BorderSide(color: AppColors.borderGrey),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: const BorderSide(color: AppColors.primaryGreen, width: 1.5),
      ),
    );
  }
}
