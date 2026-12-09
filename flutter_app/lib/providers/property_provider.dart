import 'package:flutter/material.dart';
import '../core/constants/zameen_formats.dart';
import '../core/network/api_client.dart';
import '../models/property_model.dart';
import '../models/locality_model.dart';
import '../models/project_model.dart';
import '../models/agent_model.dart';
import '../models/content_model.dart';

class PropertyProvider with ChangeNotifier {
  List<PropertyModel> _properties = [];
  List<PropertyModel> _featuredProperties = [];
  List<PropertyModel> _verifiedProperties = [];
  List<PropertyModel> _dealOfTheDayProperties = [];
  List<LocalityModel> _localities = [];
  List<ProjectModel> _projects = [];
  List<AgentModel> _agents = [];
  List<ContentModel> _articles = [];
  List<ContentModel> _faqs = [];

  bool _isLoading = false;
  int _totalCount = 0;
  int _currentPage = 1;
  int _totalPages = 1;

  // Search Filters
  String _activeTab = 'Buy'; // 'Buy', 'Rent', 'Land', or Admin custom transaction option
  String _selectedLocality = '';
  String _selectedCategory = ''; // For Buy/Rent: RESIDENTIAL/COMMERCIAL/CUSTOM:<label>; for Land: COMMERCIAL/RESIDENTIAL/AGRICULTURE
  String _selectedPropertyType = '';
  String _selectedCustomField = '';
  String _selectedBudget = '';
  String _selectedBedrooms = '';
  String _selectedAreaRange = ''; // Sq.Ft selector replacing BHK for Land
  String _selectedSort = 'latest';
  List<String> _customFilterSuggestions = [];
  List<ScopedCustomFilterOption> _scopedFilterOptions = [];

  List<PropertyModel> _myProperties = [];
  bool _myPropertiesLoading = false;

  List<PropertyModel> get properties => _properties;
  List<PropertyModel> get featuredProperties => _featuredProperties;
  List<PropertyModel> get verifiedProperties => _verifiedProperties;
  List<PropertyModel> get dealOfTheDayProperties => _dealOfTheDayProperties;
  List<PropertyModel> get myProperties => _myProperties;
  bool get myPropertiesLoading => _myPropertiesLoading;
  List<LocalityModel> get localities => _localities;
  List<ProjectModel> get projects => _projects;
  List<AgentModel> get agents => _agents;
  List<ContentModel> get articles => _articles;
  List<ContentModel> get faqs => _faqs;

  bool get isLoading => _isLoading;
  int get totalCount => _totalCount;
  int get currentPage => _currentPage;
  int get totalPages => _totalPages;

  String get activeTab => _activeTab;
  String get selectedLocality => _selectedLocality;
  String get selectedCategory => _selectedCategory;
  String get selectedPropertyType => _selectedPropertyType;
  String get selectedCustomField => _selectedCustomField;
  String get selectedBudget => _selectedBudget;
  String get selectedBedrooms => _selectedBedrooms;
  String get selectedAreaRange => _selectedAreaRange;
  String get selectedSort => _selectedSort;
  List<String> get customFilterSuggestions => _customFilterSuggestions;
  List<ScopedCustomFilterOption> get scopedFilterOptions => _scopedFilterOptions;
  List<String> get transactionTabs => ZameenFormats.transactionTabs(_scopedFilterOptions);

  void setActiveTab(String tab) {
    final normalized = (tab == 'Plots' || tab == 'Land')
        ? 'Land'
        : (tab == 'Rent'
            ? 'Rent'
            : (tab == 'Buy' || tab == 'Commercial' ? 'Buy' : tab));
    if (_activeTab != normalized) {
      _activeTab = normalized;
      _selectedCategory = tab == 'Commercial' ? 'COMMERCIAL' : '';
      _selectedPropertyType = '';
      _selectedCustomField = '';
      _selectedBudget = '';
      _selectedBedrooms = '';
      _selectedAreaRange = '';
    } else if (tab == 'Commercial') {
      _selectedCategory = 'COMMERCIAL';
    }
    notifyListeners();
  }

  void setFilters({
    String? locality,
    String? category,
    String? propertyType,
    String? customField,
    String? budget,
    String? bedrooms,
    String? areaRange,
    String? sort,
  }) {
    if (locality != null) _selectedLocality = locality;
    if (category != null) _selectedCategory = category;
    if (propertyType != null) _selectedPropertyType = propertyType;
    if (customField != null) _selectedCustomField = customField;
    if (budget != null) _selectedBudget = budget;
    if (bedrooms != null) _selectedBedrooms = bedrooms;
    if (areaRange != null) _selectedAreaRange = areaRange;
    if (sort != null) _selectedSort = sort;
    notifyListeners();
  }

  void clearFilters() {
    _selectedLocality = '';
    _selectedCategory = '';
    _selectedPropertyType = '';
    _selectedCustomField = '';
    _selectedBudget = '';
    _selectedBedrooms = '';
    _selectedAreaRange = '';
    _selectedSort = 'latest';
    notifyListeners();
  }

  Future<void> fetchHomeData() async {
    _isLoading = true;
    notifyListeners();

    try {
      // 1. Featured Properties
      final featuredRes = await ApiClient().dio.get('/properties', queryParameters: {
        'isFeatured': 'true',
        'limit': 6,
      });
      final featuredData = featuredRes.data?['data'] as List<dynamic>? ?? [];
      _featuredProperties =
          featuredData.map((p) => PropertyModel.fromJson(p)).toList();

      // Deal of the Day Properties
      try {
        final dealsRes = await ApiClient().dio.get('/properties', queryParameters: {
          'isDealOfTheDay': 'true',
          'limit': 6,
        });
        final dealsData = dealsRes.data?['data'] as List<dynamic>? ?? [];
        _dealOfTheDayProperties =
            dealsData.map((p) => PropertyModel.fromJson(p)).toList();
      } catch (_) {}

      // 2. Verified Properties
      final verifiedRes = await ApiClient().dio.get('/properties', queryParameters: {
        'isVerified': 'true',
        'limit': 6,
      });
      final verifiedData = verifiedRes.data?['data'] as List<dynamic>? ?? [];
      _verifiedProperties =
          verifiedData.map((p) => PropertyModel.fromJson(p)).toList();

      // 3. Localities
      final locRes = await ApiClient().dio.get('/localities');
      final locData = locRes.data?['data'] as List<dynamic>? ?? [];
      _localities = locData.map((l) => LocalityModel.fromJson(l)).toList();

      // 4. Projects
      try {
        final projRes = await ApiClient().dio.get('/projects');
        final projData = projRes.data?['data'] as List<dynamic>? ?? [];
        _projects = projData.map((pj) => ProjectModel.fromJson(pj as Map<String, dynamic>)).toList();
      } catch (_) {}

      // 5. Agents
      final agRes = await ApiClient().dio.get('/agents');
      final agData = agRes.data?['data'] as List<dynamic>? ?? [];
      _agents = agData.map((a) => AgentModel.fromJson(a)).toList();

      // 6. Articles & Guides from Content Management
      try {
        final artRes = await ApiClient().dio.get('/content', queryParameters: {
          'category': 'BLOG',
        });
        final artData = artRes.data?['data'] as List<dynamic>? ?? [];
        _articles = artData.map((c) => ContentModel.fromJson(c as Map<String, dynamic>)).toList();
      } catch (_) {}

      // 7. FAQs from Content Management
      try {
        final faqRes = await ApiClient().dio.get('/content', queryParameters: {
          'category': 'FAQ',
        });
        final faqData = faqRes.data?['data'] as List<dynamic>? ?? [];
        _faqs = faqData.map((c) => ContentModel.fromJson(c as Map<String, dynamic>)).toList();
      } catch (_) {}

      // 8. Admin Custom Filter Options (/templates/formats)
      await refreshCustomFilterFormats(notify: false);
    } catch (_) {
      // Handle network errors gracefully
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> refreshCustomFilterFormats({bool notify = true}) async {
    try {
      final fmtRes = await ApiClient().dio.get('/templates/formats');
      final custom = fmtRes.data?['data']?['customOtherFields'];
      if (custom is Map) {
        final rawScoped = custom['scopedOptions'] as List? ?? [];
        _scopedFilterOptions = rawScoped
            .whereType<Map>()
            .map((e) => ScopedCustomFilterOption.fromJson(Map<String, dynamic>.from(e)))
            .where((o) => o.label.isNotEmpty)
            .toList();
        final merged = <String>{
          ...((custom['transactionFields'] as List?) ?? []).map((e) => e.toString()),
          ...((custom['categoryFields'] as List?) ?? []).map((e) => e.toString()),
          ...((custom['subtypeFields'] as List?) ?? []).map((e) => e.toString()),
          ...((custom['customFieldLabels'] as List?) ?? []).map((e) => e.toString()),
        }.where((s) => s.trim().isNotEmpty).toList();
        _customFilterSuggestions = merged;
        if (notify) notifyListeners();
      }
    } catch (_) {}
  }

  Future<void> searchProperties({int page = 1}) async {
    _isLoading = true;
    _currentPage = page;
    notifyListeners();

    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': 12,
        'sort': _selectedSort,
      };

      final customCatLbl = ZameenFormats.extractCustomLabel(_selectedCategory);
      final customSubLbl = ZameenFormats.extractCustomLabel(_selectedPropertyType);

      if (_activeTab == 'Rent') {
        queryParams['purpose'] = 'RENT';
        if (customCatLbl != null) {
          queryParams['category'] = 'OTHER';
          queryParams['customCategoryLabel'] = customCatLbl;
        } else if (_selectedCategory.isNotEmpty) {
          queryParams['category'] = _selectedCategory;
        }
      } else if (_activeTab == 'Land') {
        queryParams['transactionType'] = 'LAND';
        queryParams['category'] = 'LAND';
        if (_selectedCategory.isNotEmpty) {
          queryParams['landCategory'] = _selectedCategory;
        }
      } else if (_activeTab == 'Buy') {
        queryParams['purpose'] = 'BUY';
        if (customCatLbl != null) {
          queryParams['category'] = 'OTHER';
          queryParams['customCategoryLabel'] = customCatLbl;
        } else if (_selectedCategory.isNotEmpty) {
          queryParams['category'] = _selectedCategory;
        }
      } else {
        queryParams['transactionType'] = 'OTHER';
        queryParams['purpose'] = 'OTHER';
        queryParams['customTransactionLabel'] = _activeTab;
        if (customCatLbl != null) {
          queryParams['category'] = 'OTHER';
          queryParams['customCategoryLabel'] = customCatLbl;
        } else if (_selectedCategory.isNotEmpty) {
          queryParams['category'] = _selectedCategory;
        }
      }

      if (_selectedLocality.isNotEmpty) {
        final cleanLoc = _selectedLocality.replaceAll(', Nagpur', '').trim();
        queryParams['locality'] = cleanLoc;
      }

      if (customSubLbl != null) {
        queryParams['subtype'] = 'OTHER';
        queryParams['customSubtypeLabel'] = customSubLbl;
      } else if (_selectedPropertyType.isNotEmpty) {
        queryParams['subtype'] = _selectedPropertyType;
      }

      if (_selectedCustomField.trim().isNotEmpty) {
        queryParams['customField'] = _selectedCustomField.trim();
      }

      if (_activeTab != 'Land' && _selectedBedrooms.isNotEmpty) {
        queryParams['bedrooms'] = _selectedBedrooms;
      }

      if (_selectedAreaRange.isNotEmpty) {
        final areaParts = _selectedAreaRange.split('-');
        if (areaParts.isNotEmpty && areaParts[0].isNotEmpty) {
          queryParams['minArea'] = areaParts[0];
        }
        if (areaParts.length > 1 && areaParts[1].isNotEmpty) {
          queryParams['maxArea'] = areaParts[1];
        }
      }

      if (_selectedBudget.isNotEmpty) {
        final parts = _selectedBudget.split('-');
        if (parts.isNotEmpty && parts[0].isNotEmpty) {
          queryParams['minPrice'] = parts[0];
        }
        if (parts.length > 1 && parts[1].isNotEmpty) {
          queryParams['maxPrice'] = parts[1];
        }
      }

      final res = await ApiClient().dio.get(
        '/properties',
        queryParameters: queryParams,
      );

      final dataList = res.data?['data'] as List<dynamic>? ?? [];
      _properties = dataList.map((p) => PropertyModel.fromJson(p)).toList();

      final meta = res.data?['meta'];
      if (meta != null) {
        _totalCount = int.tryParse(meta['totalCount']?.toString() ?? '0') ?? _properties.length;
        _totalPages = int.tryParse(meta['totalPages']?.toString() ?? '1') ?? 1;
      } else {
        _totalCount = _properties.length;
        _totalPages = 1;
      }
    } catch (_) {
      _properties = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<PropertyModel?> fetchPropertyBySlug(String slug) async {
    try {
      final res = await ApiClient().dio.get('/properties/details/$slug');
      final data = res.data?['data'];
      if (data != null) {
        return PropertyModel.fromJson(data);
      }
    } catch (_) {}
    return null;
  }

  Future<void> fetchMyProperties({String? propertySource}) async {
    _myPropertiesLoading = true;
    notifyListeners();
    try {
      final params = <String, dynamic>{'limit': 50};
      if (propertySource != null && propertySource.isNotEmpty && propertySource != 'ALL') {
        params['propertySource'] = propertySource;
      }
      final res = await ApiClient().dio.get('/properties/my', queryParameters: params);
      final dataList = res.data?['data'] as List<dynamic>? ?? [];
      _myProperties = dataList.map((p) => PropertyModel.fromJson(p)).toList();
    } catch (_) {
      _myProperties = [];
    } finally {
      _myPropertiesLoading = false;
      notifyListeners();
    }
  }

  Future<List<PropertyModel>> fetchSimilarProperties(String propertyId) async {
    try {
      final res = await ApiClient().dio.get('/properties/$propertyId/similar');
      final list = res.data?['data'] as List<dynamic>? ?? [];
      return list.map((p) => PropertyModel.fromJson(p)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<ProjectModel?> fetchProjectDetails(String idOrSlug) async {
    try {
      final res = await ApiClient().dio.get('/projects/$idOrSlug');
      final data = res.data?['data'];
      if (data is Map) {
        return ProjectModel.fromJson(Map<String, dynamic>.from(data));
      }
    } catch (_) {}
    return null;
  }
}

