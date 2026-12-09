import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/zameen_formats.dart';
import '../../../providers/property_provider.dart';
import '../../properties/property_list_screen.dart';

const List<String> kNagpurLocalities = [
  'All Localities',
  'Dharampeth',
  'Civil Lines',
  'Ramdaspeth',
  'Manish Nagar',
  'Wardha Road',
  'Besa',
  'Shankar Nagar',
  'Sitabuldi',
  'Hingna Road',
  'Pratap Nagar',
];

const List<Map<String, String>> kPropertyTypes = [
  {'value': '', 'label': 'All Types'},
  {'value': 'FLAT', 'label': 'Flat / Apartment'},
  {'value': 'INDEPENDENT_HOUSE', 'label': 'Independent House'},
  {'value': 'VILLA', 'label': 'Villa'},
  {'value': 'PLOT', 'label': 'Plot / Land'},
  {'value': 'COMMERCIAL_OFFICE', 'label': 'Commercial Office'},
];

const List<Map<String, String>> kBudgetOptions = [
  {'value': '', 'label': 'Any Budget'},
  {'value': '0-5000000', 'label': 'Under ₹50 Lakh'},
  {'value': '5000000-10000000', 'label': '₹50 Lakh - ₹1 Cr'},
  {'value': '10000000-20000000', 'label': '₹1 Cr - ₹2 Cr'},
  {'value': '20000000-50000000', 'label': '₹2 Cr - ₹5 Cr'},
  {'value': '50000000-999999999', 'label': 'Above ₹5 Cr'},
];

const List<Map<String, String>> kBedroomOptions = [
  {'value': '', 'label': 'Any BHK'},
  {'value': '1', 'label': '1 BHK'},
  {'value': '2', 'label': '2 BHK'},
  {'value': '3', 'label': '3 BHK'},
  {'value': '4', 'label': '4+ BHK'},
];

class HeroSearchWidget extends StatefulWidget {
  const HeroSearchWidget({Key? key}) : super(key: key);

  @override
  State<HeroSearchWidget> createState() => _HeroSearchWidgetState();
}

class _HeroSearchWidgetState extends State<HeroSearchWidget> {
  String _locality = 'All Localities';
  String _category = '';
  String _propertyType = '';
  String _budget = '';
  String _bedrooms = '';
  String _areaRange = '';
  String _lastSyncedTab = 'Buy';

  void _onSearchPressed() {
    final propProv = Provider.of<PropertyProvider>(context, listen: false);
    final isLand = propProv.activeTab == 'Land';
    propProv.setFilters(
      locality: _locality == 'All Localities' ? '' : _locality,
      category: _category,
      propertyType: _propertyType,
      customField: '',
      budget: _budget,
      bedrooms: isLand ? '' : _bedrooms,
      areaRange: isLand ? _areaRange : '',
    );

    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const PropertyListScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    final propProv = Provider.of<PropertyProvider>(context);
    final tabs = propProv.transactionTabs;
    final activeTab = tabs.contains(propProv.activeTab) ? propProv.activeTab : tabs.first;
    if (_lastSyncedTab != activeTab) {
      _lastSyncedTab = activeTab;
      _category = '';
      _propertyType = '';
      _budget = '';
      _bedrooms = '';
      _areaRange = '';
    }

    final isLand = activeTab == 'Land';
    final categories = ZameenFormats.categoriesForTab(
      activeTab,
      scopedOptions: propProv.scopedFilterOptions,
    );
    final safeCategory = categories.any((c) => c.value == _category)
        ? _category
        : categories.first.value;
    final types = ZameenFormats.propertyTypesForFilter(
      activeTab,
      safeCategory,
      scopedOptions: propProv.scopedFilterOptions,
    );
    final safeType = types.any((t) => t.value == _propertyType)
        ? _propertyType
        : types.first.value;
    final budgets = ZameenFormats.budgetOptionsForTab(activeTab);
    final safeBudget = budgets.any((b) => b.value == _budget)
        ? _budget
        : budgets.first.value;
    final showBhk = !isLand && safeCategory != 'COMMERCIAL' && safeCategory != 'LAND';
    final topInset = MediaQuery.of(context).padding.top + 96;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 1. BANNER SECTION (Hero Image with Headline & Tagline)
        Container(
          width: double.infinity,
          decoration: const BoxDecoration(
            color: AppColors.primaryText,
            image: DecorationImage(
              image: AssetImage('assets/images/hero-mobile.jpg'),
              fit: BoxFit.cover,
              colorFilter: ColorFilter.mode(
                Color(0x65000000), // Clean transparent overlay for contrast
                BlendMode.darken,
              ),
            ),
          ),
          padding: EdgeInsets.fromLTRB(16, topInset, 16, 26),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              // Subtitle Badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3.5),
                decoration: BoxDecoration(
                  color: AppColors.primaryOrange.withOpacity(0.3),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: Colors.white.withOpacity(0.6), width: 0.8),
                ),
                child: Text(
                  'HAR PROPERTY ZAMEEN PAR',
                  style: GoogleFonts.inter(
                    fontSize: 9.5,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                    letterSpacing: 1.1,
                  ),
                ),
              ),
              const SizedBox(height: 8),

              // Main Headline
              Text(
                'Find Your Next Address in Nagpur',
                textAlign: TextAlign.center,
                style: GoogleFonts.inter(
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                  height: 1.2,
                ),
              ),
              const SizedBox(height: 5),

              Text(
                'Verified flats, NMRDA plots & villas across Nagpur',
                textAlign: TextAlign.center,
                style: GoogleFonts.inter(
                  fontSize: 11.5,
                  color: Colors.white.withOpacity(0.9),
                  height: 1.3,
                ),
              ),
            ],
          ),
        ),

        // 2. SEARCH FORM SECTION (Shown BELOW the banner section, not on top of it)
        Container(
          margin: const EdgeInsets.fromLTRB(14, 12, 14, 14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderGrey),
            boxShadow: const [
              BoxShadow(
                color: Color(0x0C000000),
                blurRadius: 10,
                offset: Offset(0, 3),
              ),
            ],
          ),
          padding: const EdgeInsets.all(10),
          child: Column(
            children: [
              // Dynamic Tabs: Buy / Rent / Land (+ Admin configured Transaction options)
              Container(
                decoration: BoxDecoration(
                  color: AppColors.lightGrey,
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                padding: const EdgeInsets.all(2),
                child: tabs.length <= 3
                    ? Row(
                        children: tabs
                            .map((t) => _buildTabButton(t, activeTab, propProv, expand: true))
                            .toList(),
                      )
                    : SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          children: tabs
                              .map((t) => _buildTabButton(t, activeTab, propProv, expand: false))
                              .toList(),
                        ),
                      ),
              ),
              const SizedBox(height: 7),

              // Locality & Dynamic Category Row
              Row(
                children: [
                  Expanded(
                    child: _buildDropdown<String>(
                      icon: Icons.location_on_outlined,
                      value: _locality,
                      items: kNagpurLocalities
                          .map((loc) => DropdownMenuItem(value: loc, child: Text(loc, overflow: TextOverflow.ellipsis)))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) setState(() => _locality = val);
                      },
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: _buildDropdown<String>(
                      icon: Icons.category_outlined,
                      value: safeCategory,
                      items: categories
                          .map((c) => DropdownMenuItem(value: c.value, child: Text(c.label, overflow: TextOverflow.ellipsis)))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) {
                          setState(() {
                            _category = val;
                            _propertyType = '';
                          });
                        }
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),

              // Dynamic Property Type & (BHK or Sq.Ft Selector) Row
              Row(
                children: [
                  Expanded(
                    child: _buildDropdown<String>(
                      icon: Icons.home_work_outlined,
                      value: safeType,
                      items: types
                          .map((t) => DropdownMenuItem(value: t.value, child: Text(t.label, overflow: TextOverflow.ellipsis)))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) setState(() => _propertyType = val);
                      },
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: showBhk
                        ? _buildDropdown<String>(
                            icon: Icons.bed_outlined,
                            value: _bedrooms,
                            items: ZameenFormats.bedroomOptions
                                .map((b) => DropdownMenuItem(value: b.value, child: Text(b.label)))
                                .toList(),
                            onChanged: (val) {
                              if (val != null) setState(() => _bedrooms = val);
                            },
                          )
                        : _buildDropdown<String>(
                            icon: Icons.square_foot_outlined,
                            value: _areaRange,
                            items: ZameenFormats.landSqFtOptions
                                .map((a) => DropdownMenuItem(value: a.value, child: Text(a.label, overflow: TextOverflow.ellipsis)))
                                .toList(),
                            onChanged: (val) {
                              if (val != null) setState(() => _areaRange = val);
                            },
                          ),
                  ),
                ],
              ),
              const SizedBox(height: 6),

              // Dynamic Budget Dropdown
              _buildDropdown<String>(
                icon: Icons.currency_rupee,
                value: safeBudget,
                items: budgets
                    .map((b) => DropdownMenuItem(value: b.value, child: Text(b.label)))
                    .toList(),
                onChanged: (val) {
                  if (val != null) setState(() => _budget = val);
                },
              ),
              // Search Action Button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: _onSearchPressed,
                  icon: const Icon(Icons.search, size: 17),
                  label: Text(
                    'Search Properties',
                    style: GoogleFonts.inter(
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryOrange,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 9),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(7),
                    ),
                    elevation: 0,
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildTabButton(
    String tab,
    String currentTab,
    PropertyProvider provider, {
    bool expand = true,
  }) {
    final isSelected = currentTab == tab;
    final inner = GestureDetector(
      onTap: () => provider.setActiveTab(tab),
      child: Container(
        padding: EdgeInsets.symmetric(
          vertical: 5.5,
          horizontal: expand ? 4 : 14,
        ),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryOrange : Colors.transparent,
          borderRadius: BorderRadius.circular(5),
        ),
        child: Center(
          child: Text(
            tab,
            style: GoogleFonts.inter(
              fontSize: 11.5,
              fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
              color: isSelected ? Colors.white : AppColors.secondaryText,
            ),
          ),
        ),
      ),
    );
    return expand ? Expanded(child: inner) : inner;
  }

  Widget _buildDropdown<T>({
    required IconData icon,
    required T value,
    required List<DropdownMenuItem<T>> items,
    required ValueChanged<T?> onChanged,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: AppColors.lightGrey,
        borderRadius: BorderRadius.circular(7),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Row(
        children: [
          Icon(icon, size: 16, color: AppColors.primaryOrange),
          const SizedBox(width: 6),
          Expanded(
            child: DropdownButtonHideUnderline(
              child: DropdownButton<T>(
                value: value,
                isDense: true,
                isExpanded: true,
                items: items,
                onChanged: onChanged,
                style: GoogleFonts.inter(
                  fontSize: 12,
                  color: AppColors.primaryText,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
