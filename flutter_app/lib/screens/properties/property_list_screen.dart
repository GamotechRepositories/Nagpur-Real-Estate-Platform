import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/zameen_formats.dart';
import '../../core/widgets/property_card.dart';
import '../../providers/property_provider.dart';
import '../home/widgets/hero_search_widget.dart';

class PropertyListScreen extends StatefulWidget {
  const PropertyListScreen({Key? key}) : super(key: key);

  @override
  State<PropertyListScreen> createState() => _PropertyListScreenState();
}

class _PropertyListScreenState extends State<PropertyListScreen> {
  PropertyCardLayout _viewLayout = PropertyCardLayout.horizontal;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      Provider.of<PropertyProvider>(context, listen: false).searchProperties();
    });
  }

  void _openFilterSheet(BuildContext context) {
    final prov = Provider.of<PropertyProvider>(context, listen: false);

    String tempTab = prov.activeTab;
    String tempLocality = prov.selectedLocality.isEmpty ? 'All Localities' : prov.selectedLocality;
    String tempCategory = prov.selectedCategory;
    String tempType = prov.selectedPropertyType;
    String tempBudget = prov.selectedBudget;
    String tempBeds = prov.selectedBedrooms;
    String tempArea = prov.selectedAreaRange;
    final txTabs = prov.transactionTabs;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            final isLand = tempTab == 'Land';
            final categories = ZameenFormats.categoriesForTab(
              tempTab,
              scopedOptions: prov.scopedFilterOptions,
            );
            final safeCategory = categories.any((c) => c.value == tempCategory)
                ? tempCategory
                : categories.first.value;
            final types = ZameenFormats.propertyTypesForFilter(
              tempTab,
              safeCategory,
              scopedOptions: prov.scopedFilterOptions,
            );
            final safeType = types.any((t) => t.value == tempType)
                ? tempType
                : types.first.value;
            final budgets = ZameenFormats.budgetOptionsForTab(tempTab);
            final safeBudget = budgets.any((b) => b.value == tempBudget)
                ? tempBudget
                : budgets.first.value;
            final showBhk = !isLand && safeCategory != 'COMMERCIAL' && safeCategory != 'LAND';

            final bottomNavPadding = MediaQuery.of(ctx).padding.bottom;
            final keyboardPadding = MediaQuery.of(ctx).viewInsets.bottom;
            return SafeArea(
              top: false,
              child: SingleChildScrollView(
                padding: EdgeInsets.fromLTRB(
                  20,
                  20,
                  20,
                  keyboardPadding + (bottomNavPadding > 0 ? bottomNavPadding + 8 : 20),
                ),
                child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Dynamic Filters ($tempTab)',
                        style: GoogleFonts.inter(
                          fontSize: 17,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primaryText,
                        ),
                      ),
                      TextButton(
                        onPressed: () {
                          prov.clearFilters();
                          prov.searchProperties();
                          Navigator.pop(ctx);
                        },
                        child: Text(
                          'Reset',
                          style: GoogleFonts.inter(
                            fontSize: 12.5,
                            color: AppColors.errorRed,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),

                  // Transaction Type Tabs (Buy / Rent / Land + Admin Transaction Options)
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: txTabs.map((tab) {
                      final active = tempTab == tab;
                      return GestureDetector(
                        onTap: () {
                          setModalState(() {
                            tempTab = tab;
                            tempCategory = '';
                            tempType = '';
                            tempBudget = '';
                            tempBeds = '';
                            tempArea = '';
                          });
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                          decoration: BoxDecoration(
                            color: active ? AppColors.primaryGreen : AppColors.lightGrey,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: active ? AppColors.primaryGreen : AppColors.borderGrey,
                            ),
                          ),
                          child: Text(
                            tab,
                            style: GoogleFonts.inter(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              color: active ? Colors.white : AppColors.primaryText,
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 12),

                  // Dynamic Category
                  Text(
                    isLand ? 'Land Category (Commercial / Residential / Agriculture)' : 'Property Category',
                    style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryText),
                  ),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: safeCategory,
                    decoration: const InputDecoration(
                      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      fillColor: AppColors.lightGrey,
                      filled: true,
                    ),
                    items: categories
                        .map((c) => DropdownMenuItem(value: c.value, child: Text(c.label, style: const TextStyle(fontSize: 13))))
                        .toList(),
                    onChanged: (val) {
                      if (val != null) {
                        setModalState(() {
                          tempCategory = val;
                          tempType = '';
                        });
                      }
                    },
                  ),
                  const SizedBox(height: 12),

                  // Locality
                  Text('Nagpur Locality', style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryText)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: tempLocality,
                    decoration: const InputDecoration(
                      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      fillColor: AppColors.lightGrey,
                      filled: true,
                    ),
                    items: kNagpurLocalities
                        .map((l) => DropdownMenuItem(value: l, child: Text(l, style: const TextStyle(fontSize: 13))))
                        .toList(),
                    onChanged: (val) {
                      if (val != null) setModalState(() => tempLocality = val);
                    },
                  ),
                  const SizedBox(height: 12),

                  // Property Type
                  Text('Property Subtype', style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryText)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: safeType,
                    decoration: const InputDecoration(
                      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      fillColor: AppColors.lightGrey,
                      filled: true,
                    ),
                    items: types
                        .map((t) => DropdownMenuItem(value: t.value, child: Text(t.label, style: const TextStyle(fontSize: 13))))
                        .toList(),
                    onChanged: (val) {
                      if (val != null) setModalState(() => tempType = val);
                    },
                  ),
                  const SizedBox(height: 12),

                  // Budget Range
                  Text(tempTab == 'Rent' ? 'Monthly Rent' : 'Budget Range', style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryText)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: safeBudget,
                    decoration: const InputDecoration(
                      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      fillColor: AppColors.lightGrey,
                      filled: true,
                    ),
                    items: budgets
                        .map((b) => DropdownMenuItem(value: b.value, child: Text(b.label, style: const TextStyle(fontSize: 13))))
                        .toList(),
                    onChanged: (val) {
                      if (val != null) setModalState(() => tempBudget = val);
                    },
                  ),
                  const SizedBox(height: 12),

                  // Bedrooms OR Square Feet Area Selector
                  if (showBhk) ...[
                    Text('Bedrooms (BHK)', style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryText)),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: tempBeds,
                      decoration: const InputDecoration(
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        fillColor: AppColors.lightGrey,
                        filled: true,
                      ),
                      items: ZameenFormats.bedroomOptions
                          .map((bd) => DropdownMenuItem(value: bd.value, child: Text(bd.label, style: const TextStyle(fontSize: 13))))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) setModalState(() => tempBeds = val);
                      },
                    ),
                  ] else ...[
                    Text(
                      isLand ? 'Plot / Land Area (Square Feet)' : 'Area Range (Sq.Ft)',
                      style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryText),
                    ),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: tempArea,
                      decoration: const InputDecoration(
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        fillColor: AppColors.lightGrey,
                        filled: true,
                      ),
                      items: ZameenFormats.landSqFtOptions
                          .map((ar) => DropdownMenuItem(value: ar.value, child: Text(ar.label, style: const TextStyle(fontSize: 13))))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) setModalState(() => tempArea = val);
                      },
                    ),
                  ],
                  const SizedBox(height: 20),

                  ElevatedButton(
                    onPressed: () {
                      prov.setActiveTab(tempTab);
                      prov.setFilters(
                        locality: tempLocality == 'All Localities' ? '' : tempLocality,
                        category: safeCategory,
                        propertyType: safeType,
                        customField: '',
                        budget: safeBudget,
                        bedrooms: showBhk ? tempBeds : '',
                        areaRange: showBhk ? '' : tempArea,
                      );
                      prov.searchProperties();
                      Navigator.pop(ctx);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primaryGreen,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      elevation: 0,
                    ),
                    child: Text(
                      'Apply Filters',
                      style: GoogleFonts.inter(fontWeight: FontWeight.bold, fontSize: 14),
                    ),
                  ),
                ],
              ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final prov = Provider.of<PropertyProvider>(context);
    final title = prov.activeTab == 'Rent'
        ? 'Properties for Rent'
        : prov.activeTab == 'Land'
            ? (prov.selectedCategory.isNotEmpty
                ? '${prov.selectedCategory} Land in Nagpur'
                : 'Land (Commercial, Residential & Agriculture)')
            : prov.activeTab != 'Buy'
                ? '${prov.activeTab} Properties in Nagpur'
                : prov.selectedCategory == 'COMMERCIAL'
                    ? 'Commercial Properties'
                    : 'Flats & Homes for Buy';

    return Scaffold(
      backgroundColor: AppColors.mainBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryGreen,
        elevation: 0,
        title: Text(
          prov.activeTab,
          style: GoogleFonts.inter(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
        ),
        actions: [
          IconButton(
            icon: Icon(
              _viewLayout == PropertyCardLayout.horizontal ? Icons.grid_view : Icons.view_agenda_outlined,
              color: Colors.white,
            ),
            onPressed: () {
              setState(() {
                _viewLayout = _viewLayout == PropertyCardLayout.horizontal
                    ? PropertyCardLayout.grid
                    : PropertyCardLayout.horizontal;
              });
            },
          ),
          IconButton(
            icon: const Icon(Icons.filter_list, color: Colors.white),
            onPressed: () => _openFilterSheet(context),
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter summary bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(bottom: BorderSide(color: AppColors.borderGrey)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.inter(
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primaryText,
                        ),
                      ),
                      Text(
                        '${prov.totalCount} Properties Found',
                        style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
                      ),
                    ],
                  ),
                ),

                // Sort Dropdown
                DropdownButtonHideUnderline(
                  child: DropdownButton<String>(
                    value: prov.selectedSort,
                    items: const [
                      DropdownMenuItem(value: 'latest', child: Text('Latest', style: TextStyle(fontSize: 12))),
                      DropdownMenuItem(value: 'price_asc', child: Text('Price: Low', style: TextStyle(fontSize: 12))),
                      DropdownMenuItem(value: 'price_desc', child: Text('Price: High', style: TextStyle(fontSize: 12))),
                      DropdownMenuItem(value: 'area_desc', child: Text('Area: High', style: TextStyle(fontSize: 12))),
                    ],
                    onChanged: (val) {
                      if (val != null) {
                        prov.setFilters(sort: val);
                        prov.searchProperties();
                      }
                    },
                  ),
                ),
              ],
            ),
          ),

          // Content List
          Expanded(
            child: prov.isLoading
                ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGreen))
                : prov.properties.isEmpty
                    ? Center(
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.search_off, size: 48, color: AppColors.secondaryText),
                              const SizedBox(height: 12),
                              Text(
                                'No Properties Match Your Filters',
                                style: GoogleFonts.inter(
                                  fontSize: 17,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.primaryText,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                'Try widening your budget range or selecting All Localities.',
                                textAlign: TextAlign.center,
                                style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText),
                              ),
                              const SizedBox(height: 16),
                              ElevatedButton(
                                onPressed: () {
                                  prov.clearFilters();
                                  prov.searchProperties();
                                },
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: AppColors.primaryGreen,
                                  foregroundColor: Colors.white,
                                ),
                                child: const Text('Reset All Filters'),
                              ),
                            ],
                          ),
                        ),
                      )
                    : RefreshIndicator(
                        color: AppColors.primaryGreen,
                        onRefresh: () => prov.searchProperties(),
                        child: _viewLayout == PropertyCardLayout.horizontal
                            ? ListView.builder(
                                padding: EdgeInsets.fromLTRB(14, 14, 14, 32 + MediaQuery.of(context).padding.bottom),
                                itemCount: prov.properties.length,
                                itemBuilder: (context, index) {
                                  return PropertyCard(
                                    property: prov.properties[index],
                                    layout: PropertyCardLayout.horizontal,
                                  );
                                },
                              )
                            : GridView.builder(
                                padding: EdgeInsets.fromLTRB(14, 14, 14, 32 + MediaQuery.of(context).padding.bottom),
                                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                                  crossAxisCount: 2,
                                  childAspectRatio: 0.58,
                                  crossAxisSpacing: 12,
                                  mainAxisSpacing: 12,
                                ),
                                itemCount: prov.properties.length,
                                itemBuilder: (context, index) {
                                  return PropertyCard(
                                    property: prov.properties[index],
                                    layout: PropertyCardLayout.grid,
                                  );
                                },
                              ),
                      ),
          ),
        ],
      ),
    );
  }
}
