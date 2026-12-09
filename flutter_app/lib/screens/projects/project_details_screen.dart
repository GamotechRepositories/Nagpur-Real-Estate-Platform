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
  int _activeTabIndex = 0; // 0: Units, 1: Specs & Approvals, 2: Gallery & Plans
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
        _project.images.length +
        _project.floorPlans.length +
        (_project.masterPlanUrl.isNotEmpty ? 1 : 0);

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
              style: GoogleFonts.inter(
                fontSize: 11,
                color: Colors.white.withValues(alpha: 0.9),
              ),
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
              // 1. Clean Compact Project Header (No top hero image)
              _buildProjectSummaryHeader(),

              // 2. Flat Divider KPI Ribbon (No separate boxed tiles)
              _buildFastFactsStrip(units.length),

              if (_loadingDetails)
                const LinearProgressIndicator(
                  minHeight: 2.5,
                  color: AppColors.primaryGreen,
                  backgroundColor: AppColors.lightGreen,
                ),

              // 3. Clean Full-Width Underline Tabs (Zero cutoff, zero box clutter)
              Container(
                decoration: const BoxDecoration(
                  color: Colors.white,
                  border: Border(
                    top: BorderSide(color: AppColors.borderGrey),
                    bottom: BorderSide(color: AppColors.borderGrey),
                  ),
                ),
                child: Row(
                  children: [
                    _buildUnderlineTab(
                      index: 0,
                      label: 'Units (${units.length})',
                    ),
                    _buildUnderlineTab(
                      index: 1,
                      label: 'Specs & Info',
                    ),
                    _buildUnderlineTab(
                      index: 2,
                      label: mediaCount > 0 ? 'Gallery ($mediaCount)' : 'Gallery',
                    ),
                  ],
                ),
              ),

              // 4. Tab Content
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 28),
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
                    final cleanDigits =
                        targetPhone.replaceAll(RegExp(r'[^0-9]'), '');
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
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.bold,
                      fontSize: 13,
                    ),
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryGreen,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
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
                  icon: const Icon(
                    Icons.phone_outlined,
                    size: 18,
                    color: AppColors.primaryText,
                  ),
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
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildProjectSummaryHeader() {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            spacing: 6,
            runSpacing: 6,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  _project.projectTypeLabel.toUpperCase(),
                  style: GoogleFonts.inter(
                    fontSize: 9.5,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primaryText,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(
                  color: AppColors.lightGreen,
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  _project.projectStatus,
                  style: GoogleFonts.inter(
                    fontSize: 9.5,
                    fontWeight: FontWeight.w700,
                    color: AppColors.secondaryGreen,
                  ),
                ),
              ),
              if (_project.reraNumber.isNotEmpty)
                GestureDetector(
                  onTap: () {
                    final url = _project.reraWebsite.isNotEmpty
                        ? _project.reraWebsite
                        : 'https://maharera.mahaonline.gov.in';
                    launchUrl(
                      Uri.parse(url),
                      mode: LaunchMode.externalApplication,
                    );
                  },
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.verified_user,
                        size: 13,
                        color: AppColors.secondaryGreen,
                      ),
                      const SizedBox(width: 3),
                      Text(
                        'MahaRERA: ${_project.reraNumber}',
                        style: GoogleFonts.inter(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.secondaryGreen,
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      _project.name,
                      style: GoogleFonts.inter(
                        fontSize: 19,
                        fontWeight: FontWeight.w800,
                        color: AppColors.primaryText,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'By ${_project.builderName} • ${_project.address.isNotEmpty ? "${_project.localityName}, ${_project.address}" : "${_project.localityName}, Nagpur"}',
                      style: GoogleFonts.inter(
                        fontSize: 12,
                        color: AppColors.secondaryText,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    _project.priceStarting,
                    style: GoogleFonts.inter(
                      fontSize: 14,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primaryGreen,
                    ),
                  ),
                  if (_project.pricePerSqFt > 0)
                    Text(
                      '₹ ${_project.pricePerSqFt.toInt()}/sq.ft',
                      style: GoogleFonts.inter(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                        color: AppColors.secondaryText,
                      ),
                    ),
                ],
              ),
            ],
          ),
          if (_project.tagline.isNotEmpty) ...[
            const SizedBox(height: 4),
            Text(
              _project.tagline,
              style: GoogleFonts.inter(
                fontSize: 11.5,
                color: AppColors.secondaryText,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildFastFactsStrip(int totalPosted) {
    final effectiveUnits =
        totalPosted > 0 ? totalPosted : _project.totalUnitsPosted;

    Widget factCell(String label, String value, {bool highlight = false}) {
      return Expanded(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                label,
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
                value,
                style: GoogleFonts.inter(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: highlight
                      ? AppColors.secondaryGreen
                      : AppColors.primaryText,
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
      decoration: const BoxDecoration(
        color: Color(0xFFFAFAFA),
        border: Border(
          top: BorderSide(color: AppColors.borderGrey),
        ),
      ),
      child: Column(
        children: [
          IntrinsicHeight(
            child: Row(
              children: [
                factCell(
                  'LAND PARCEL',
                  _project.totalLandArea.isNotEmpty
                      ? _project.totalLandArea
                      : 'Master Township',
                ),
                const VerticalDivider(width: 1, thickness: 1, color: AppColors.borderGrey),
                factCell(
                  'TOWERS / BLOCKS',
                  _project.totalTowers.isNotEmpty
                      ? _project.totalTowers
                      : 'High-Rise Blocks',
                ),
                const VerticalDivider(width: 1, thickness: 1, color: AppColors.borderGrey),
                factCell(
                  'PLANNED UNITS',
                  _project.totalUnits > 0 ? '${_project.totalUnits} Units' : 'N/A',
                ),
              ],
            ),
          ),
          const Divider(height: 1, thickness: 1, color: AppColors.borderGrey),
          IntrinsicHeight(
            child: Row(
              children: [
                factCell(
                  'IN SYSTEM',
                  '$effectiveUnits ${effectiveUnits == 1 ? 'Unit' : 'Units'}',
                  highlight: true,
                ),
                const VerticalDivider(width: 1, thickness: 1, color: AppColors.borderGrey),
                factCell(
                  'OPEN SPACE',
                  _project.openSpacePercentage.isNotEmpty
                      ? _project.openSpacePercentage
                      : '65% Landscaping',
                ),
                const VerticalDivider(width: 1, thickness: 1, color: AppColors.borderGrey),
                factCell(
                  'POSSESSION',
                  _project.formattedPossession,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUnderlineTab({
    required int index,
    required String label,
  }) {
    final active = _activeTabIndex == index;
    return Expanded(
      child: InkWell(
        onTap: () => setState(() => _activeTabIndex = index),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                color: active ? AppColors.primaryGreen : Colors.transparent,
                width: 2.5,
              ),
            ),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: GoogleFonts.inter(
              fontSize: 12,
              fontWeight: active ? FontWeight.w700 : FontWeight.w600,
              color: active ? AppColors.primaryGreen : AppColors.secondaryText,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ),
    );
  }

  // =========================================================================
  // TAB 1: PROPERTIES & UNITS IN PROJECT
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
        // Clean flat search bar (No double-box wrapping)
        Container(
          height: 42,
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: AppColors.borderGrey),
          ),
          child: TextField(
            controller: _unitSearchController,
            onChanged: (_) => setState(() {}),
            style: GoogleFonts.inter(fontSize: 13, color: AppColors.primaryText),
            decoration: InputDecoration(
              hintText: 'Search unit by BHK, title, ID...',
              hintStyle: GoogleFonts.inter(
                fontSize: 12,
                color: AppColors.secondaryText,
              ),
              prefixIcon: const Icon(
                Icons.search,
                size: 18,
                color: AppColors.secondaryText,
              ),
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
              contentPadding: const EdgeInsets.symmetric(vertical: 11),
            ),
          ),
        ),
        const SizedBox(height: 10),

        // Clean Filter Pills
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _buildUnitStatusChip('ALL', 'All Units (${allUnits.length})'),
              const SizedBox(width: 8),
              _buildUnitStatusChip('LIVE', 'Available ($liveCount)'),
              const SizedBox(width: 8),
              _buildUnitStatusChip('SOLD', 'Sold Out ($soldCount)'),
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
                const Icon(
                  Icons.layers_outlined,
                  size: 36,
                  color: AppColors.secondaryGreen,
                ),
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
                      ? 'Tap Brochure & Price below to request unit availability directly from the sales desk.'
                      : 'Try resetting your search query or switching status tabs.',
                  style: GoogleFonts.inter(
                    fontSize: 12,
                    color: AppColors.secondaryText,
                  ),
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

  Widget _buildUnitStatusChip(String key, String label) {
    final active = _unitStatusFilter == key;
    return GestureDetector(
      onTap: () => setState(() => _unitStatusFilter = key),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: active ? AppColors.secondaryGreen : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: active ? AppColors.secondaryGreen : AppColors.borderGrey,
          ),
        ),
        child: Text(
          label,
          style: GoogleFonts.inter(
            fontSize: 11.5,
            fontWeight: active ? FontWeight.w700 : FontWeight.w600,
            color: active ? Colors.white : AppColors.primaryText,
          ),
        ),
      ),
    );
  }

  Widget _buildUnitRowCard(PropertyModel unit) {
    final thumb = unit.coverImage.isNotEmpty
        ? unit.coverImage
        : (unit.images.isNotEmpty ? unit.images.first.url : _project.image);
    final configText = unit.bedrooms > 0
        ? '${unit.bedrooms} BHK'
        : (unit.subtype.isNotEmpty
            ? unit.subtype.replaceAll('_', ' ')
            : unit.category);
    final floorText = unit.floor > 0 ? ' • Floor ${unit.floor}' : '';
    final areaText = unit.carpetAreaSqFt > 0
        ? '${unit.carpetAreaSqFt.toInt()} sq.ft Carpet'
        : '${unit.areaSqFt.toInt()} sq.ft';
    final statusUpper = unit.status.toUpperCase();
    final isSold = statusUpper == 'SOLD';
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
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Stack(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: AppNetworkImage(
                          imageUrl: thumb,
                          width: 92,
                          height: 80,
                          fit: BoxFit.cover,
                        ),
                      ),
                      Positioned(
                        bottom: 4,
                        left: 4,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 6,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.black.withValues(alpha: 0.78),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            unit.purpose.toUpperCase(),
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
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              Formatters.formatIndianPrice(
                                unit.price,
                                priceUnit: unit.purpose,
                              ),
                              style: GoogleFonts.inter(
                                fontSize: 16,
                                fontWeight: FontWeight.w800,
                                color: AppColors.primaryGreen,
                              ),
                            ),
                            if (isSold)
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.grey.shade200,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  'SOLD OUT',
                                  style: GoogleFonts.inter(
                                    fontSize: 9,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.primaryText,
                                  ),
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          unit.title,
                          style: GoogleFonts.inter(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w700,
                            color: AppColors.primaryText,
                            height: 1.25,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '$configText$floorText  •  $areaText',
                          style: GoogleFonts.inter(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: AppColors.secondaryText,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const Divider(height: 1, thickness: 1, color: AppColors.borderGrey),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Representative: $repName',
                    style: GoogleFonts.inter(
                      fontSize: 11,
                      color: AppColors.secondaryText,
                    ),
                  ),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'View Property',
                        style: GoogleFonts.inter(
                          fontSize: 11.5,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primaryGreen,
                        ),
                      ),
                      const SizedBox(width: 3),
                      const Icon(
                        Icons.arrow_forward_rounded,
                        size: 13,
                        color: AppColors.primaryGreen,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // =========================================================================
  // TAB 2: PROJECT SPECIFICATIONS & APPROVALS (Clean flat sections)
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

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGrey),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _flatSection(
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
          const Divider(height: 1, color: AppColors.borderGrey),
          _flatSection(
            icon: Icons.layers_outlined,
            title: 'Available Configurations',
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (_project.configurations.isNotEmpty)
                  ..._project.configurations.asMap().entries.map((entry) {
                    final cfg = entry.value;
                    return Padding(
                      padding: EdgeInsets.only(
                        bottom: entry.key == _project.configurations.length - 1
                            ? 0
                            : 10,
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
                                    fontWeight: FontWeight.w700,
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
                    );
                  })
                else if (_project.availableConfigurations.isNotEmpty)
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _project.availableConfigurations.map((cfg) {
                      return Text(
                        '• $cfg',
                        style: GoogleFonts.inter(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.primaryText,
                        ),
                      );
                    }).toList(),
                  )
                else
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
          const Divider(height: 1, color: AppColors.borderGrey),
          _flatSection(
            icon: Icons.auto_awesome_outlined,
            title: 'Amenities & Lifestyle Facilities',
            child: Wrap(
              spacing: 14,
              runSpacing: 8,
              children: amenities.map((a) {
                return Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.check,
                      size: 14,
                      color: AppColors.secondaryGreen,
                    ),
                    const SizedBox(width: 5),
                    Text(
                      a,
                      style: GoogleFonts.inter(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: AppColors.primaryText,
                      ),
                    ),
                  ],
                );
              }).toList(),
            ),
          ),
          if (_project.customFields.isNotEmpty) ...[
            const Divider(height: 1, color: AppColors.borderGrey),
            _flatSection(
              icon: Icons.tune_outlined,
              title: 'Specifications',
              child: Column(
                children: _project.customFields
                    .map((cf) => _kvInlineRow(cf.label, cf.value))
                    .toList(),
              ),
            ),
          ],
          const Divider(height: 1, color: AppColors.borderGrey),
          _flatSection(
            icon: Icons.verified_user_outlined,
            title: 'Legal Sanctions & Approvals',
            child: Column(
              children: approvals.map((appr) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 6),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.check_circle,
                        size: 14,
                        color: AppColors.secondaryGreen,
                      ),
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
          const Divider(height: 1, color: AppColors.borderGrey),
          _flatSection(
            icon: Icons.account_balance_outlined,
            title: 'Home Loan Approved Banks',
            child: Text(
              banks.join('  •  '),
              style: GoogleFonts.inter(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.primaryText,
                height: 1.45,
              ),
            ),
          ),
          const Divider(height: 1, color: AppColors.borderGrey),
          _flatSection(
            icon: Icons.storefront_outlined,
            title: 'Site Office & Sales Desk',
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _kvInlineRow(
                  'Site Address',
                  '${_project.address.isNotEmpty ? _project.address : _project.localityName}, ${_project.localityName}, Nagpur - ${_project.pincode}',
                ),
                if (_project.landmark.isNotEmpty)
                  _kvInlineRow('Landmark', _project.landmark),
                if (_project.contactPhone.isNotEmpty)
                  GestureDetector(
                    onTap: () =>
                        launchUrl(Uri.parse('tel:${_project.contactPhone}')),
                    child: _kvInlineRow(
                      'Helpline',
                      _project.contactPhone,
                      isLink: true,
                    ),
                  ),
                if (_project.contactEmail.isNotEmpty)
                  GestureDetector(
                    onTap: () =>
                        launchUrl(Uri.parse('mailto:${_project.contactEmail}')),
                    child: _kvInlineRow(
                      'Email',
                      _project.contactEmail,
                      isLink: true,
                    ),
                  ),
                _kvInlineRow('Site Visit Hours', _project.siteOfficeTimings),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _flatSection({
    required IconData icon,
    required String title,
    required Widget child,
  }) {
    return Padding(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 16, color: AppColors.secondaryGreen),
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

  Widget _kvInlineRow(String label, String value, {bool isLink = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 7),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 112,
            child: Text(
              label,
              style: GoogleFonts.inter(
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
                color: AppColors.secondaryText,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: GoogleFonts.inter(
                fontSize: 12,
                fontWeight: isLink ? FontWeight.bold : FontWeight.w500,
                color: isLink ? AppColors.primaryGreen : AppColors.primaryText,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // =========================================================================
  // TAB 3: PHOTO GALLERY & PLANS
  // =========================================================================
  Widget _buildGalleryAndPlansTab() {
    final images = _project.images.isNotEmpty
        ? _project.images
        : [ProjectGalleryImage(url: _project.image, caption: _project.name)];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Photo Gallery (${images.length})',
          style: GoogleFonts.inter(
            fontSize: 13.5,
            fontWeight: FontWeight.bold,
            color: AppColors.primaryText,
          ),
        ),
        const SizedBox(height: 10),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.15,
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
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 5,
                        ),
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
        if (_project.masterPlanUrl.isNotEmpty) ...[
          const SizedBox(height: 16),
          Text(
            'Master Layout Plan',
            style: GoogleFonts.inter(
              fontSize: 13.5,
              fontWeight: FontWeight.bold,
              color: AppColors.primaryText,
            ),
          ),
          const SizedBox(height: 8),
          GestureDetector(
            onTap: () =>
                _openFullscreenImage(_project.masterPlanUrl, 'Master Layout Plan'),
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
        ],
        if (_project.floorPlans.isNotEmpty) ...[
          const SizedBox(height: 16),
          Text(
            'Floor Plans (${_project.floorPlans.length})',
            style: GoogleFonts.inter(
              fontSize: 13.5,
              fontWeight: FontWeight.bold,
              color: AppColors.primaryText,
            ),
          ),
          const SizedBox(height: 8),
          ..._project.floorPlans.map((fp) {
            return GestureDetector(
              onTap: () => _openFullscreenImage(fp.imageUrl, fp.title),
              child: Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: Colors.white,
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
          }),
        ],
        if (_project.brochureUrl.isNotEmpty) ...[
          const SizedBox(height: 14),
          ElevatedButton.icon(
            onPressed: () => launchUrl(
              Uri.parse(_project.brochureUrl),
              mode: LaunchMode.externalApplication,
            ),
            icon: const Icon(Icons.picture_as_pdf_outlined, size: 18),
            label: const Text('View / Download PDF Brochure'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.secondaryGreen,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 12),
              elevation: 0,
            ),
          ),
        ],
        if (_project.videoUrl.isNotEmpty ||
            _project.virtualTourUrl.isNotEmpty) ...[
          const SizedBox(height: 12),
          Wrap(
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
        ],
      ],
    );
  }
}
