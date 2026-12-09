import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/formatters.dart';
import '../../core/widgets/app_network_image.dart';
import '../../models/project_model.dart';
import '../../models/property_model.dart';
import '../../providers/property_provider.dart';
import '../properties/property_details_screen.dart';

class ProjectDetailsScreen extends StatefulWidget {
  final ProjectModel project;

  const ProjectDetailsScreen({Key? key, required this.project})
      : super(key: key);

  @override
  State<ProjectDetailsScreen> createState() => _ProjectDetailsScreenState();
}

class _ProjectDetailsScreenState extends State<ProjectDetailsScreen> {
  late ProjectModel _project;
  bool _loadingDetails = true;
  int _activeTabIndex = 0; // 0: Properties & Units, 1: Specs & Approvals, 2: Gallery & Plans
  String _unitStatusFilter = 'ALL'; // 'ALL' | 'LIVE' | 'SOLD'
  final TextEditingController _unitSearchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _project = widget.project;
    _fetchFullProject();
  }

  @override
  void dispose() {
    _unitSearchController.dispose();
    super.dispose();
  }

  Future<void> _fetchFullProject() async {
    final key = _project.id.isNotEmpty ? _project.id : _project.slug;
    if (key.isEmpty) {
      if (mounted) setState(() => _loadingDetails = false);
      return;
    }
    if (mounted) setState(() => _loadingDetails = true);
    final prov = Provider.of<PropertyProvider>(context, listen: false);
    final fresh = await prov.fetchProjectDetails(key);
    if (!mounted) return;
    setState(() {
      if (fresh != null) {
        _project = fresh;
      }
      _loadingDetails = false;
    });
  }

  List<PropertyModel> get _filteredUnits {
    final q = _unitSearchController.text.trim().toLowerCase();
    return _project.properties.where((unit) {
      if (_unitStatusFilter != 'ALL' &&
          unit.status.toUpperCase() != _unitStatusFilter) {
        return false;
      }
      if (q.isNotEmpty) {
        final matchTitle = unit.title.toLowerCase().contains(q);
        final matchSubtype = unit.subtype.toLowerCase().contains(q);
        final matchBhk = unit.bedrooms.toString().contains(q);
        final matchSlug =
            unit.slug.toLowerCase().contains(q) || unit.id.toLowerCase().contains(q);
        return matchTitle || matchSubtype || matchBhk || matchSlug;
      }
      return true;
    }).toList();
  }

  void _openFullscreenImage(String imageUrl, String caption) {
    showDialog(
      context: context,
      builder: (_) => Dialog(
        backgroundColor: Colors.black,
        insetPadding: const EdgeInsets.all(12),
        child: Stack(
          children: [
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                ConstrainedBox(
                  constraints: BoxConstraints(
                    maxHeight: MediaQuery.of(context).size.height * 0.72,
                  ),
                  child: InteractiveViewer(
                    child: AppNetworkImage(
                      imageUrl: imageUrl,
                      fit: BoxFit.contain,
                    ),
                  ),
                ),
                if (caption.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Text(
                      caption,
                      style: GoogleFonts.inter(
                        fontSize: 12.5,
                        color: Colors.white,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
              ],
            ),
            Positioned(
              top: 6,
              right: 6,
              child: IconButton(
                icon: const Icon(Icons.close, color: Colors.white),
                onPressed: () => Navigator.pop(context),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final units = _project.properties;
    final liveCount = units.where((u) => u.status.toUpperCase() == 'LIVE').length;
    final soldCount = units.where((u) => u.status.toUpperCase() == 'SOLD').length;
    final mediaCount =
        _project.images.length + _project.floorPlans.length + (_project.masterPlanUrl.isNotEmpty ? 1 : 0);

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: AppColors.primaryGreen,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              _project.name,
              style: GoogleFonts.inter(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: Colors.white,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            Text(
              '${_project.localityName}, Nagpur',
              style: GoogleFonts.inter(fontSize: 11, color: Colors.white.withValues(alpha: 0.9)),
            ),
          ],
        ),
      ),
      body: RefreshIndicator(
        color: AppColors.primaryGreen,
        onRefresh: _fetchFullProject,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // 1. Hero Showcase Banner (matches Admin ProjectDetailsPage Hero)
              _buildHeroBanner(),

              // 2. Fast Facts 6-Card KPI Ribbon (matches Admin Fast Facts Ribbon)
              _buildFastFactsRibbon(units.length, liveCount),

              if (_loadingDetails)
                const LinearProgressIndicator(
                  minHeight: 2.5,
                  color: AppColors.primaryGreen,
                  backgroundColor: AppColors.lightGreen,
                ),

              // 3. Three Admin Navigation Tabs (Properties & Units | Specs & Approvals | Gallery & Plans)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  border: Border(
                    top: BorderSide(color: AppColors.borderGrey),
                    bottom: BorderSide(color: AppColors.borderGrey),
                  ),
                ),
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _buildSectionTab(
                        index: 0,
                        icon: Icons.layers_outlined,
                        label: 'Properties & Units',
                        badgeCount: units.length,
                      ),
                      const SizedBox(width: 8),
                      _buildSectionTab(
                        index: 1,
                        icon: Icons.description_outlined,
                        label: 'Specs & Approvals',
                      ),
                      const SizedBox(width: 8),
                      _buildSectionTab(
                        index: 2,
                        icon: Icons.photo_library_outlined,
                        label: 'Gallery & Plans',
                        badgeCount: mediaCount > 0 ? mediaCount : null,
                      ),
                    ],
                  ),
                ),
              ),

              // 4. Tab Content
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
                child: _activeTabIndex == 0
                    ? _buildUnitsTab(units, liveCount, soldCount)
                    : (_activeTabIndex == 1
                        ? _buildSpecsAndApprovalsTab()
                        : _buildGalleryAndPlansTab()),
              ),
            ],
          ),
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
          decoration: const BoxDecoration(
            color: Colors.white,
            border: Border(top: BorderSide(color: AppColors.borderGrey)),
          ),
          child: Row(
            children: [
              Expanded(
                flex: 3,
                child: ElevatedButton.icon(
                  onPressed: () {
                    final targetPhone = _project.contactWhatsApp.isNotEmpty
                        ? _project.contactWhatsApp
                        : '919823000000';
                    final cleanDigits = targetPhone.replaceAll(RegExp(r'[^0-9]'), '');
                    final waDigits =
                        cleanDigits.length == 10 ? '91$cleanDigits' : cleanDigits;
                    final text = Uri.encodeComponent(
                      'Hello, I would like the brochure, price sheet, and available unit details for "${_project.name}" in Nagpur.',
                    );
                    launchUrl(
                      Uri.parse('https://wa.me/$waDigits?text=$text'),
                      mode: LaunchMode.externalApplication,
                    );
                  },
                  icon: const Icon(Icons.download_for_offline_outlined, size: 18),
                  label: Text(
                    'Brochure & Price',
                    style: GoogleFonts.inter(fontWeight: FontWeight.bold, fontSize: 13),
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryGreen,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    elevation: 0,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                flex: 2,
                child: OutlinedButton.icon(
                  onPressed: () {
                    final phone = _project.contactPhone.isNotEmpty
                        ? _project.contactPhone
                        : '+919823000000';
                    launchUrl(Uri.parse('tel:$phone'));
                  },
                  icon: const Icon(Icons.phone_outlined, size: 18, color: AppColors.primaryText),
                  label: Text(
                    'Call Desk',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w700,
                      fontSize: 13,
                      color: AppColors.primaryText,
                    ),
                  ),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    side: const BorderSide(color: AppColors.borderGrey),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeroBanner() {
    return Stack(
      children: [
        AspectRatio(
          aspectRatio: 16 / 10,
          child: AppNetworkImage(
            imageUrl: _project.image,
            fit: BoxFit.cover,
          ),
        ),
        Positioned.fill(
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  Colors.black.withValues(alpha: 0.35),
                  Colors.transparent,
                  Colors.black.withValues(alpha: 0.85),
                ],
              ),
            ),
          ),
        ),
        // Top Floating Badges (Type, Status, Featured, MahaRERA)
        Positioned(
          top: 12,
          left: 12,
          right: 12,
          child: Wrap(
            spacing: 6,
            runSpacing: 6,
            alignment: WrapAlignment.spaceBetween,
            children: [
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  _heroPill(
                    _project.projectTypeLabel.toUpperCase(),
                    bg: Colors.white.withValues(alpha: 0.92),
                    fg: AppColors.primaryText,
                  ),
                  _heroPill(
                    _project.projectStatus,
                    bg: AppColors.primaryGreen,
                    fg: Colors.white,
                  ),
                  if (_project.isFeatured)
                    _heroPill(
                      '★ Featured',
                      bg: Colors.amber.shade500,
                      fg: Colors.black87,
                    ),
                ],
              ),
              if (_project.reraNumber.isNotEmpty)
                GestureDetector(
                  onTap: () {
                    final url = _project.reraWebsite.isNotEmpty
                        ? _project.reraWebsite
                        : 'https://maharera.mahaonline.gov.in';
                    launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0F172A).withValues(alpha: 0.85),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: Colors.teal.shade300.withValues(alpha: 0.6)),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.shield_outlined, size: 12, color: Colors.teal.shade200),
                        const SizedBox(width: 4),
                        Text(
                          'MahaRERA: ${_project.reraNumber}',
                          style: GoogleFonts.inter(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: Colors.teal.shade100,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
        // Bottom Title & Pricing Overlay
        Positioned(
          bottom: 12,
          left: 14,
          right: 14,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                _project.name,
                style: GoogleFonts.inter(
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                ),
              ),
              if (_project.tagline.isNotEmpty) ...[
                const SizedBox(height: 2),
                Text(
                  _project.tagline,
                  style: GoogleFonts.inter(
                    fontSize: 12,
                    color: Colors.white.withValues(alpha: 0.88),
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
              const SizedBox(height: 6),
              Wrap(
                spacing: 10,
                runSpacing: 4,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.location_on, size: 13, color: Colors.white70),
                      const SizedBox(width: 3),
                      Text(
                        _project.address.isNotEmpty
                            ? '${_project.localityName}, ${_project.address}'
                            : '${_project.localityName}, Nagpur',
                        style: GoogleFonts.inter(fontSize: 11.5, color: Colors.white70),
                      ),
                    ],
                  ),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.business, size: 13, color: Colors.white70),
                      const SizedBox(width: 3),
                      Text(
                        'Developer: ${_project.builderName}',
                        style: GoogleFonts.inter(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                          color: Colors.white,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'Starts ${_project.priceStarting}${_project.pricePerSqFt > 0 ? ' • ₹ ${_project.pricePerSqFt.toInt()}/sq.ft' : ''}',
                style: GoogleFonts.inter(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w800,
                  color: Colors.amber.shade300,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _heroPill(String text, {required Color bg, required Color fg}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        text,
        style: GoogleFonts.inter(
          fontSize: 10,
          fontWeight: FontWeight.bold,
          color: fg,
        ),
      ),
    );
  }

  Widget _buildFastFactsRibbon(int totalPosted, int livePosted) {
    final effectiveUnits =
        totalPosted > 0 ? totalPosted : _project.totalUnitsPosted;
    final items = [
      (
        'LAND PARCEL',
        _project.totalLandArea.isNotEmpty
            ? _project.totalLandArea
            : 'Master Township',
        false,
      ),
      (
        'TOWERS / BLOCKS',
        _project.totalTowers.isNotEmpty
            ? _project.totalTowers
            : 'High-Rise Blocks',
        false,
      ),
      (
        'PLANNED UNITS',
        _project.totalUnits > 0 ? '${_project.totalUnits} Units' : 'N/A',
        false,
      ),
      (
        'IN SYSTEM',
        '$effectiveUnits ${effectiveUnits == 1 ? 'Unit' : 'Units'}',
        true,
      ),
      (
        'OPEN SPACE',
        _project.openSpacePercentage.isNotEmpty
            ? _project.openSpacePercentage
            : '65% Landscaping',
        false,
      ),
      (
        'POSSESSION',
        _project.formattedPossession,
        false,
      ),
    ];

    Widget buildTile((String, String, bool) item) {
      return Expanded(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 7),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.center,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                item.$1,
                style: GoogleFonts.inter(
                  fontSize: 8.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.secondaryText,
                  letterSpacing: 0.3,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 2),
              Text(
                item.$2,
                style: GoogleFonts.inter(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color: item.$3 ? AppColors.secondaryGreen : AppColors.primaryText,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      );
    }

    return Container(
      color: const Color(0xFFF8FAFC),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      child: Column(
        children: [
          Row(
            children: [
              buildTile(items[0]),
              const SizedBox(width: 6),
              buildTile(items[1]),
              const SizedBox(width: 6),
              buildTile(items[2]),
            ],
          ),
          const SizedBox(height: 6),
          Row(
            children: [
              buildTile(items[3]),
              const SizedBox(width: 6),
              buildTile(items[4]),
              const SizedBox(width: 6),
              buildTile(items[5]),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSectionTab({
    required int index,
    required IconData icon,
    required String label,
    int? badgeCount,
  }) {
    final active = _activeTabIndex == index;
    return InkWell(
      onTap: () => setState(() => _activeTabIndex = index),
      borderRadius: BorderRadius.circular(8),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
        decoration: BoxDecoration(
          color: active ? AppColors.lightGreen : const Color(0xFFF8FAFC),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: active ? AppColors.secondaryGreen : AppColors.borderGrey,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 14,
              color: active ? AppColors.secondaryGreen : AppColors.secondaryText,
            ),
            const SizedBox(width: 6),
            Text(
              label,
              style: GoogleFonts.inter(
                fontSize: 11.5,
                fontWeight: active ? FontWeight.w700 : FontWeight.w600,
                color: active ? AppColors.darkGreen : AppColors.primaryText,
              ),
            ),
            if (badgeCount != null) ...[
              const SizedBox(width: 6),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                decoration: BoxDecoration(
                  color: active ? AppColors.secondaryGreen : Colors.grey.shade300,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  '$badgeCount',
                  style: GoogleFonts.inter(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: active ? Colors.white : AppColors.primaryText,
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  // =========================================================================
  // TAB 1: PROPERTIES & UNITS IN PROJECT (View-Only Admin Inventory Table Parity)
  // =========================================================================
  Widget _buildUnitsTab(
    List<PropertyModel> allUnits,
    int liveCount,
    int soldCount,
  ) {
    final filtered = _filteredUnits;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Search & Filter Box
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: Column(
            children: [
              Container(
                height: 40,
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                child: TextField(
                  controller: _unitSearchController,
                  onChanged: (_) => setState(() {}),
                  style: GoogleFonts.inter(fontSize: 12.5, color: AppColors.primaryText),
                  decoration: InputDecoration(
                    hintText: 'Search unit by BHK, title, ID...',
                    hintStyle: GoogleFonts.inter(fontSize: 11.5, color: AppColors.secondaryText),
                    prefixIcon: const Icon(Icons.search, size: 18, color: AppColors.secondaryText),
                    suffixIcon: _unitSearchController.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear, size: 16),
                            onPressed: () {
                              _unitSearchController.clear();
                              setState(() {});
                            },
                          )
                        : null,
                    border: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(vertical: 10),
                  ),
                ),
              ),
              const SizedBox(height: 10),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _buildUnitStatusChip('ALL', 'All Units', allUnits.length),
                    const SizedBox(width: 8),
                    _buildUnitStatusChip('LIVE', 'Live', liveCount),
                    const SizedBox(width: 8),
                    _buildUnitStatusChip('SOLD', 'Sold Out', soldCount),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        if (filtered.isEmpty)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 32, horizontal: 20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.borderGrey),
            ),
            child: Column(
              children: [
                const Icon(Icons.layers_outlined, size: 36, color: AppColors.secondaryGreen),
                const SizedBox(height: 10),
                Text(
                  allUnits.isEmpty
                      ? 'No individual units listed in this project yet'
                      : 'No units match the selected filter',
                  style: GoogleFonts.inter(
                    fontSize: 14,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primaryText,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 4),
                Text(
                  allUnits.isEmpty
                      ? 'Use Brochure & Price below to request unit availability directly from the sales desk.'
                      : 'Try resetting your search query or switching status tabs.',
                  style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          )
        else
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: filtered.length,
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (context, idx) => _buildUnitRowCard(filtered[idx]),
          ),
      ],
    );
  }

  Widget _buildUnitStatusChip(String key, String label, int count) {
    final active = _unitStatusFilter == key;
    return InkWell(
      onTap: () => setState(() => _unitStatusFilter = key),
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: active ? AppColors.secondaryGreen : const Color(0xFFF1F5F9),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              label,
              style: GoogleFonts.inter(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                color: active ? Colors.white : AppColors.primaryText,
              ),
            ),
            const SizedBox(width: 6),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
              decoration: BoxDecoration(
                color: active ? Colors.white.withValues(alpha: 0.22) : Colors.grey.shade300,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Text(
                '$count',
                style: GoogleFonts.inter(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  color: active ? Colors.white : AppColors.primaryText,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildUnitRowCard(PropertyModel unit) {
    final thumb = unit.coverImage.isNotEmpty
        ? unit.coverImage
        : (unit.images.isNotEmpty ? unit.images.first.url : _project.image);
    final shortId = unit.slug.isNotEmpty
        ? (unit.slug.length > 6 ? unit.slug.substring(unit.slug.length - 6) : unit.slug)
        : (unit.id.length > 6 ? unit.id.substring(unit.id.length - 6) : unit.id);
    final configText = unit.bedrooms > 0
        ? '${unit.bedrooms} BHK'
        : (unit.subtype.isNotEmpty ? unit.subtype.replaceAll('_', ' ') : unit.category);
    final areaText = unit.carpetAreaSqFt > 0
        ? '${unit.carpetAreaSqFt.toInt()} sq.ft (Carpet)'
        : '${unit.areaSqFt.toInt()} sq.ft';
    final statusUpper = unit.status.toUpperCase();
    final isLive = statusUpper == 'LIVE';
    final repName = unit.assignedAgent?.name.isNotEmpty == true
        ? unit.assignedAgent!.name
        : 'Central Desk';

    return GestureDetector(
      onTap: () {
        if (unit.slug.isNotEmpty) {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => PropertyDetailsScreen(slug: unit.slug),
            ),
          );
        }
      },
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.borderGrey),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.03),
              blurRadius: 6,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Unit Thumbnail, Title & Price
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Stack(
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: AppNetworkImage(
                        imageUrl: thumb,
                        width: 74,
                        height: 62,
                        fit: BoxFit.cover,
                      ),
                    ),
                    Positioned(
                      bottom: 0,
                      left: 0,
                      right: 0,
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 1.5),
                        decoration: BoxDecoration(
                          color: Colors.black.withValues(alpha: 0.78),
                          borderRadius: const BorderRadius.vertical(
                            bottom: Radius.circular(8),
                          ),
                        ),
                        child: Text(
                          unit.purpose.toUpperCase(),
                          textAlign: TextAlign.center,
                          style: GoogleFonts.inter(
                            fontSize: 8.5,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        unit.title,
                        style: GoogleFonts.inter(
                          fontSize: 13.5,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primaryText,
                          height: 1.25,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          Text(
                            'ID: $shortId',
                            style: GoogleFonts.inter(
                              fontSize: 10.5,
                              color: AppColors.secondaryText,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: isLive
                                  ? AppColors.lightGreen
                                  : Colors.grey.shade200,
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              statusUpper,
                              style: GoogleFonts.inter(
                                fontSize: 9.5,
                                fontWeight: FontWeight.bold,
                                color: isLive
                                    ? AppColors.secondaryGreen
                                    : AppColors.primaryText,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppColors.borderGrey),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'CONFIGURATION',
                          style: GoogleFonts.inter(
                            fontSize: 9,
                            fontWeight: FontWeight.bold,
                            color: AppColors.secondaryText,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          unit.floor > 0 ? '$configText • Fl ${unit.floor}' : configText,
                          style: GoogleFonts.inter(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                            color: AppColors.primaryText,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'AREA',
                          style: GoogleFonts.inter(
                            fontSize: 9,
                            fontWeight: FontWeight.bold,
                            color: AppColors.secondaryText,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          areaText,
                          style: GoogleFonts.inter(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                            color: AppColors.primaryText,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        'PRICE',
                        style: GoogleFonts.inter(
                          fontSize: 9,
                          fontWeight: FontWeight.bold,
                          color: AppColors.secondaryText,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        Formatters.formatIndianPrice(unit.price, priceUnit: unit.purpose),
                        style: GoogleFonts.inter(
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                          color: AppColors.primaryGreen,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Rep: $repName',
                  style: GoogleFonts.inter(
                    fontSize: 11,
                    color: AppColors.secondaryText,
                    fontStyle: unit.assignedAgent == null
                        ? FontStyle.italic
                        : FontStyle.normal,
                  ),
                ),
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      'Inspect Unit Details',
                      style: GoogleFonts.inter(
                        fontSize: 11.5,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primaryGreen,
                      ),
                    ),
                    const SizedBox(width: 3),
                    const Icon(
                      Icons.arrow_forward_ios_rounded,
                      size: 11,
                      color: AppColors.primaryGreen,
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // =========================================================================
  // TAB 2: PROJECT SPECIFICATIONS & APPROVALS (Matches Admin Tab 2)
  // =========================================================================
  Widget _buildSpecsAndApprovalsTab() {
    final amenities = _project.amenities.isNotEmpty
        ? _project.amenities
        : [
            'Grand Lifestyle Clubhouse',
            '24x7 Multi-tier CCTV & Gated Security',
            'Power Backup for Common Areas',
            'Landscaped Gardens & Walkways',
            'Rainwater Harvesting & Solar Lighting',
          ];
    final approvals = _project.approvals.isNotEmpty
        ? _project.approvals
        : [
            'MahaRERA Registered',
            'NMRDA / NIT Sanctioned Layout',
            'NMC Water & Fire Compliant',
          ];
    final banks = _project.approvedBanks.isNotEmpty
        ? _project.approvedBanks
        : [
            'State Bank of India',
            'HDFC Bank',
            'ICICI Bank',
            'Axis Bank',
            'Bank of Maharashtra',
          ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // About Project
        _sectionCard(
          icon: Icons.description_outlined,
          title: 'About ${_project.name}',
          child: Text(
            _project.description.isNotEmpty
                ? _project.description
                : 'Modern development in prime Nagpur featuring well-planned residences, open landscaping, clubhouse facilities, and clear legal approvals.',
            style: GoogleFonts.inter(
              fontSize: 12.5,
              color: AppColors.primaryText,
              height: 1.55,
            ),
          ),
        ),
        const SizedBox(height: 14),

        // Available Unit Typologies & Configurations
        _sectionCard(
          icon: Icons.layers_outlined,
          title: 'Available Typologies & Configurations',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_project.configurations.isNotEmpty) ...[
                ..._project.configurations.map(
                  (cfg) => Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    decoration: BoxDecoration(
                      color: AppColors.lightGreen,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(
                        color: AppColors.secondaryGreen.withValues(alpha: 0.3),
                      ),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                cfg.type,
                                style: GoogleFonts.inter(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.primaryText,
                                ),
                              ),
                              if (cfg.carpetAreaSqFt > 0)
                                Text(
                                  '${cfg.carpetAreaSqFt.toInt()} sq.ft Carpet Area',
                                  style: GoogleFonts.inter(
                                    fontSize: 11,
                                    color: AppColors.secondaryText,
                                  ),
                                ),
                            ],
                          ),
                        ),
                        if (cfg.price > 0)
                          Text(
                            Formatters.formatIndianPrice(cfg.price),
                            style: GoogleFonts.inter(
                              fontSize: 13,
                              fontWeight: FontWeight.w800,
                              color: AppColors.secondaryGreen,
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
              if (_project.availableConfigurations.isNotEmpty) ...[
                const SizedBox(height: 4),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _project.availableConfigurations.map((cfg) {
                    return Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: AppColors.lightGreen,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: AppColors.secondaryGreen.withValues(alpha: 0.3)),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.check_circle, size: 13, color: AppColors.secondaryGreen),
                          const SizedBox(width: 5),
                          Text(
                            cfg,
                            style: GoogleFonts.inter(
                              fontSize: 11.5,
                              fontWeight: FontWeight.bold,
                              color: AppColors.darkGreen,
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
              ],
              if (_project.configurations.isEmpty &&
                  _project.availableConfigurations.isEmpty)
                Text(
                  _project.configurationsText,
                  style: GoogleFonts.inter(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primaryText,
                  ),
                ),
              if (_project.carpetAreaRange.isNotEmpty) ...[
                const SizedBox(height: 8),
                Text(
                  'Carpet Area Range: ${_project.carpetAreaRange}',
                  style: GoogleFonts.inter(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.secondaryText,
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Amenities
        _sectionCard(
          icon: Icons.auto_awesome_outlined,
          title: 'Amenities & Lifestyle Facilities',
          child: Wrap(
            spacing: 8,
            runSpacing: 8,
            children: amenities.map((a) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.check, size: 13, color: AppColors.secondaryGreen),
                    const SizedBox(width: 5),
                    Flexible(
                      child: Text(
                        a,
                        style: GoogleFonts.inter(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.primaryText,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),

        // Custom Fields (matches Admin Custom Attributes)
        if (_project.customFields.isNotEmpty) ...[
          _sectionCard(
            icon: Icons.tune_outlined,
            title: 'Project Specifications & Attributes',
            child: GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 8,
                crossAxisSpacing: 8,
                childAspectRatio: 2.0,
              ),
              itemCount: _project.customFields.length,
              itemBuilder: (_, idx) {
                final cf = _project.customFields[idx];
                return Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppColors.borderGrey),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        cf.label.toUpperCase(),
                        style: GoogleFonts.inter(
                          fontSize: 9.5,
                          fontWeight: FontWeight.bold,
                          color: AppColors.secondaryText,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        cf.value,
                        style: GoogleFonts.inter(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primaryText,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 14),
        ],

        // Legal Sanctions & Approvals
        _sectionCard(
          icon: Icons.verified_user_outlined,
          title: 'Legal Sanctions & Approvals',
          child: Column(
            children: approvals.map((appr) {
              return Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  children: [
                    const Icon(Icons.check_circle, size: 15, color: AppColors.secondaryGreen),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        appr,
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                          color: AppColors.primaryText,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),

        // Approved Banks
        _sectionCard(
          icon: Icons.account_balance_outlined,
          title: 'Home Loan Approved Banks',
          child: Wrap(
            spacing: 8,
            runSpacing: 8,
            children: banks.map((bank) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                child: Text(
                  bank,
                  style: GoogleFonts.inter(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primaryText,
                  ),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),

        // Site Office & Sales Desk
        _sectionCard(
          icon: Icons.storefront_outlined,
          title: 'Site Office & Sales Desk',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _kvRow(
                'Site Address',
                '${_project.address.isNotEmpty ? _project.address : _project.localityName}, ${_project.localityName}, Nagpur - ${_project.pincode}',
              ),
              if (_project.landmark.isNotEmpty)
                _kvRow('Landmark', _project.landmark),
              if (_project.contactPhone.isNotEmpty)
                GestureDetector(
                  onTap: () => launchUrl(Uri.parse('tel:${_project.contactPhone}')),
                  child: _kvRow('Inquiry Helpline', _project.contactPhone, isLink: true),
                ),
              if (_project.contactEmail.isNotEmpty)
                GestureDetector(
                  onTap: () => launchUrl(Uri.parse('mailto:${_project.contactEmail}')),
                  child: _kvRow('Official Email', _project.contactEmail, isLink: true),
                ),
              _kvRow('Site Visit Hours', _project.siteOfficeTimings),
            ],
          ),
        ),
      ],
    );
  }

  Widget _kvRow(String label, String value, {bool isLink = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: GoogleFonts.inter(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: AppColors.secondaryText,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: GoogleFonts.inter(
              fontSize: 12.5,
              fontWeight: isLink ? FontWeight.bold : FontWeight.w500,
              color: isLink ? AppColors.primaryGreen : AppColors.primaryText,
            ),
          ),
        ],
      ),
    );
  }

  // =========================================================================
  // TAB 3: PHOTO GALLERY & PLANS (Matches Admin Tab 3)
  // =========================================================================
  Widget _buildGalleryAndPlansTab() {
    final images = _project.images.isNotEmpty
        ? _project.images
        : [ProjectGalleryImage(url: _project.image, caption: _project.name)];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _sectionCard(
          icon: Icons.photo_library_outlined,
          title: 'Photo Gallery (${images.length})',
          child: GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 1.12,
            ),
            itemCount: images.length,
            itemBuilder: (_, idx) {
              final img = images[idx];
              return GestureDetector(
                onTap: () => _openFullscreenImage(img.url, img.caption),
                child: Container(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: AppColors.borderGrey),
                    color: Colors.white,
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Expanded(
                        child: AppNetworkImage(
                          imageUrl: img.url,
                          fit: BoxFit.cover,
                        ),
                      ),
                      if (img.caption.isNotEmpty)
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
                          child: Text(
                            img.caption,
                            style: GoogleFonts.inter(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: AppColors.primaryText,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
        if (_project.masterPlanUrl.isNotEmpty) ...[
          const SizedBox(height: 14),
          _sectionCard(
            icon: Icons.map_outlined,
            title: 'Master Layout Plan',
            child: GestureDetector(
              onTap: () => _openFullscreenImage(_project.masterPlanUrl, 'Master Layout Plan'),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(10),
                child: AspectRatio(
                  aspectRatio: 16 / 10,
                  child: AppNetworkImage(
                    imageUrl: _project.masterPlanUrl,
                    fit: BoxFit.cover,
                  ),
                ),
              ),
            ),
          ),
        ],
        if (_project.floorPlans.isNotEmpty) ...[
          const SizedBox(height: 14),
          _sectionCard(
            icon: Icons.grid_view_outlined,
            title: 'Floor Plans (${_project.floorPlans.length})',
            child: Column(
              children: _project.floorPlans.map((fp) {
                return GestureDetector(
                  onTap: () => _openFullscreenImage(fp.imageUrl, fp.title),
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: AppColors.borderGrey),
                    ),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: AppNetworkImage(
                            imageUrl: fp.imageUrl,
                            width: 72,
                            height: 54,
                            fit: BoxFit.cover,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                fp.title,
                                style: GoogleFonts.inter(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.primaryText,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                [
                                  if (fp.bhk > 0) '${fp.bhk} BHK',
                                  if (fp.areaSqFt > 0) '${fp.areaSqFt.toInt()} sq.ft',
                                ].join(' • '),
                                style: GoogleFonts.inter(
                                  fontSize: 11,
                                  color: AppColors.secondaryText,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(Icons.zoom_in, size: 18, color: AppColors.primaryGreen),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ],
        if (_project.brochureUrl.isNotEmpty) ...[
          const SizedBox(height: 14),
          _sectionCard(
            icon: Icons.picture_as_pdf_outlined,
            title: 'Official Project Brochure',
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Download or view the official brochure covering floor plans, specifications, and layout.',
                  style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText),
                ),
                const SizedBox(height: 10),
                ElevatedButton.icon(
                  onPressed: () => launchUrl(
                    Uri.parse(_project.brochureUrl),
                    mode: LaunchMode.externalApplication,
                  ),
                  icon: const Icon(Icons.open_in_new, size: 16),
                  label: const Text('View / Download PDF Brochure'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.secondaryGreen,
                    foregroundColor: Colors.white,
                    elevation: 0,
                  ),
                ),
              ],
            ),
          ),
        ],
        if (_project.videoUrl.isNotEmpty || _project.virtualTourUrl.isNotEmpty) ...[
          const SizedBox(height: 14),
          _sectionCard(
            icon: Icons.videocam_outlined,
            title: 'Video & Virtual Walkthrough',
            child: Wrap(
              spacing: 10,
              runSpacing: 8,
              children: [
                if (_project.videoUrl.isNotEmpty)
                  OutlinedButton.icon(
                    onPressed: () => launchUrl(
                      Uri.parse(_project.videoUrl),
                      mode: LaunchMode.externalApplication,
                    ),
                    icon: const Icon(Icons.play_circle_outline, size: 16),
                    label: const Text('Watch Project Video'),
                  ),
                if (_project.virtualTourUrl.isNotEmpty)
                  OutlinedButton.icon(
                    onPressed: () => launchUrl(
                      Uri.parse(_project.virtualTourUrl),
                      mode: LaunchMode.externalApplication,
                    ),
                    icon: const Icon(Icons.view_in_ar_outlined, size: 16),
                    label: const Text('3D Virtual Tour'),
                  ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget _sectionCard({
    required IconData icon,
    required String title,
    required Widget child,
  }) {
    return Container(
      padding: const EdgeInsets.all(14),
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
              Icon(icon, size: 16.5, color: AppColors.secondaryGreen),
              const SizedBox(width: 7),
              Expanded(
                child: Text(
                  title,
                  style: GoogleFonts.inter(
                    fontSize: 13.5,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primaryText,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          child,
        ],
      ),
    );
  }
}
