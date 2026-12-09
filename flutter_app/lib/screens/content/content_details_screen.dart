import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/zameen_formats.dart';
import '../../core/network/api_client.dart';

class ContentDetailsScreen extends StatefulWidget {
  final String slug;
  final String? initialTitle;
  final String? initialSummary;
  final String? initialImage;

  const ContentDetailsScreen({
    Key? key,
    required this.slug,
    this.initialTitle,
    this.initialSummary,
    this.initialImage,
  }) : super(key: key);

  @override
  State<ContentDetailsScreen> createState() => _ContentDetailsScreenState();
}

class _ContentDetailsScreenState extends State<ContentDetailsScreen> {
  String? _liveTitle;
  String? _liveBody;
  bool _isDraft = false;

  @override
  void initState() {
    super.initState();
    _fetchLiveContent();
  }

  Future<void> _fetchLiveContent() async {
    try {
      final res = await ApiClient().dio.get('/content/${widget.slug}');
      final data = res.data?['data'];
      if (data is Map<String, dynamic> && mounted) {
        final t = data['title']?.toString() ?? '';
        final c = data['content']?.toString() ?? '';
        setState(() {
          if (t.isNotEmpty) _liveTitle = t;
          if (c.isNotEmpty) _liveBody = c;
          _isDraft = t.toLowerCase().contains('draft') ||
              (data['tags'] is List &&
                  (data['tags'] as List)
                      .any((tag) => tag.toString().toLowerCase() == 'draft'));
        });
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final legalData = ZameenFormats.legalDrafts[widget.slug];
    final title = _liveTitle ?? widget.initialTitle ?? legalData?['title'] ?? 'Zameen Par Documentation';
    final category = legalData?['category'] ?? 'ZAMEEN PAR LEGAL & ADVISORY';
    final readTime = legalData?['readTime'] ?? 'Official Policy Document';
    final isLegalDraft = _isDraft || ZameenFormats.legalDrafts.containsKey(widget.slug);
    final body = _liveBody ??
        legalData?['body'] ??
        (widget.initialSummary != null
            ? '${widget.initialSummary}\n\nZameen Par connects verified developers, certified agencies, landowners, and buyers across Maharashtra with structured 7-day verification and mandatory document compliance.'
            : 'Detailed compliance guidelines curated by Zameen Par advisory teams.');

    return Scaffold(
      backgroundColor: AppColors.mainBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryGreen,
        elevation: 0,
        title: Text(
          category,
          style: GoogleFonts.inter(fontSize: 12.5, fontWeight: FontWeight.bold, letterSpacing: 0.6, color: Colors.white),
        ),
      ),
      body: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(16, 16, 16, 36 + MediaQuery.of(context).padding.bottom),
        child: Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.borderGrey),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.03),
                blurRadius: 8,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.lightGreen,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      readTime,
                      style: GoogleFonts.inter(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
                    ),
                  ),
                  if (isLegalDraft)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.amber.shade50,
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(color: Colors.amber.shade400),
                      ),
                      child: Text(
                        'INITIAL DRAFT • FOR CLIENT REVIEW',
                        style: GoogleFonts.inter(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.amber.shade900),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                title,
                style: GoogleFonts.inter(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: AppColors.primaryText,
                  height: 1.3,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                'Zameen Par Compliance & Legal Advisory Desk',
                style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
              ),
              const SizedBox(height: 16),
              const Divider(color: AppColors.borderGrey),
              const SizedBox(height: 16),
              Text(
                body,
                style: GoogleFonts.inter(fontSize: 13.5, color: AppColors.primaryText, height: 1.6),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
