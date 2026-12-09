import 'dart:io';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/zameen_formats.dart';
import '../../core/network/api_client.dart';
import '../../core/services/upload_service.dart';
import '../../core/utils/formatters.dart';
import '../../core/widgets/auth_dialog.dart';
import '../../models/property_model.dart';
import '../../providers/auth_provider.dart';
import '../../providers/property_provider.dart';
import '../post_property/post_property_screen.dart';

class DocumentVerificationScreen extends StatefulWidget {
  const DocumentVerificationScreen({Key? key}) : super(key: key);

  @override
  State<DocumentVerificationScreen> createState() =>
      _DocumentVerificationScreenState();
}

class _DocumentVerificationScreenState
    extends State<DocumentVerificationScreen> {
  String _sourceFilter = 'ALL'; // 'ALL' | 'COMPANY_OWNED' | 'EXTERNAL_SOURCE'

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final auth = Provider.of<AuthProvider>(context, listen: false);
      if (auth.isAuthenticated) {
        Provider.of<PropertyProvider>(context, listen: false)
            .fetchMyProperties();
      }
    });
  }

  Future<void> _uploadOrUpdateDocument(
    PropertyModel prop,
    MandatoryDocSpec docSpec,
  ) async {
    final existing = prop.documents[docSpec.key];
    final refCtrl = TextEditingController(text: existing?.refNumber ?? '');
    String uploadedUrl = existing?.url ?? '';
    String uploadedName = existing?.fileName ?? '';
    String sourceValue = prop.propertySource;
    bool uploading = false;
    bool saving = false;

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            return Padding(
              padding: EdgeInsets.fromLTRB(
                20,
                20,
                20,
                20 + MediaQuery.of(ctx).viewInsets.bottom,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'Upload ${docSpec.label}',
                    style: GoogleFonts.inter(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primaryText,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    prop.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: AppColors.secondaryText,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    'Ownership Source',
                    style: GoogleFonts.inter(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                      color: AppColors.primaryText,
                    ),
                  ),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: sourceValue,
                    decoration: const InputDecoration(
                      fillColor: AppColors.lightGrey,
                      filled: true,
                      contentPadding: EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 10,
                      ),
                    ),
                    items: ZameenFormats.propertySources
                        .map(
                          (s) => DropdownMenuItem(
                            value: s.value,
                            child: Text(s.label, style: const TextStyle(fontSize: 13)),
                          ),
                        )
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setSheetState(() => sourceValue = v);
                    },
                  ),
                  const SizedBox(height: 12),
                  Text(
                    docSpec.numberLabel,
                    style: GoogleFonts.inter(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                      color: AppColors.primaryText,
                    ),
                  ),
                  const SizedBox(height: 6),
                  TextField(
                    controller: refCtrl,
                    decoration: InputDecoration(
                      hintText: docSpec.numberPlaceholder,
                      filled: true,
                      fillColor: AppColors.lightGrey,
                    ),
                  ),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: uploading
                        ? null
                        : () async {
                            final picker = ImagePicker();
                            final picked = await picker.pickImage(
                              source: ImageSource.gallery,
                              imageQuality: 85,
                            );
                            if (picked == null) return;
                            setSheetState(() => uploading = true);
                            try {
                              final url = await UploadService.uploadImage(
                                File(picked.path),
                                folder: 'documents',
                              );
                              setSheetState(() {
                                uploadedUrl = url;
                                uploadedName = picked.name;
                                uploading = false;
                              });
                            } catch (e) {
                              setSheetState(() => uploading = false);
                              if (ctx.mounted) {
                                ScaffoldMessenger.of(ctx).showSnackBar(
                                  SnackBar(content: Text('Upload failed: $e')),
                                );
                              }
                            }
                          },
                    icon: const Icon(Icons.upload_file),
                    label: Text(
                      uploading
                          ? 'Uploading...'
                          : uploadedUrl.isNotEmpty
                              ? 'Uploaded: ${uploadedName.isNotEmpty ? uploadedName : "Document Ready"}'
                              : 'Pick Document Scan / Photo',
                    ),
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: (saving || uploadedUrl.isEmpty)
                        ? null
                        : () async {
                            setSheetState(() => saving = true);
                            try {
                              await ApiClient().dio.patch(
                                '/properties/${prop.id}/documents',
                                data: {
                                  'propertySource': sourceValue,
                                  'documents': {
                                    docSpec.key: {
                                      'url': uploadedUrl,
                                      'fileName': uploadedName,
                                      docSpec.numberField: refCtrl.text.trim(),
                                    },
                                  },
                                },
                              );
                              if (mounted) {
                                await Provider.of<PropertyProvider>(
                                  context,
                                  listen: false,
                                ).fetchMyProperties();
                              }
                              if (ctx.mounted) Navigator.pop(ctx);
                            } catch (e) {
                              setSheetState(() => saving = false);
                              if (ctx.mounted) {
                                ScaffoldMessenger.of(ctx).showSnackBar(
                                  SnackBar(content: Text('Save failed: $e')),
                                );
                              }
                            }
                          },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primaryGreen,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: Text(
                      saving ? 'Saving...' : 'Submit for 7-Day Verification',
                      style: GoogleFonts.inter(fontWeight: FontWeight.bold),
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final prov = Provider.of<PropertyProvider>(context);

    final filteredProps = prov.myProperties.where((p) {
      if (_sourceFilter == 'ALL') return true;
      return p.propertySource == _sourceFilter;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.mainBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryGreen,
        elevation: 0,
        title: Text(
          'Document Verification',
          style: GoogleFonts.inter(
            fontSize: 17,
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
      ),
      body: RefreshIndicator(
        color: AppColors.primaryGreen,
        onRefresh: () async {
          if (auth.isAuthenticated) {
            await prov.fetchMyProperties();
          }
        },
        child: ListView(
          padding: EdgeInsets.fromLTRB(
            16,
            16,
            16,
            32 + MediaQuery.of(context).padding.bottom,
          ),
          children: [
            // 7-Day Mandatory SLA + Scope Banner
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: AppColors.primaryGreen.withOpacity(0.3)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: AppColors.lightGreen,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: const Icon(
                          Icons.verified_user_outlined,
                          color: AppColors.primaryGreen,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Mandatory 7-Day Property Verification',
                              style: GoogleFonts.inter(
                                fontSize: 14.5,
                                fontWeight: FontWeight.bold,
                                color: AppColors.primaryText,
                              ),
                            ),
                            Text(
                              'Covers Company-Owned & External Source Properties',
                              style: GoogleFonts.inter(
                                fontSize: 11.5,
                                color: AppColors.secondaryText,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Every property submitted on Zameen Par undergoes a mandatory 7-day compliance review before going live. All 3 documents below must be provided:',
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: AppColors.primaryText,
                      height: 1.4,
                    ),
                  ),
                  const SizedBox(height: 10),
                  ...ZameenFormats.mandatoryDocuments.map(
                    (d) => Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        children: [
                          const Icon(
                            Icons.check_circle,
                            size: 16,
                            color: AppColors.primaryGreen,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              '${d.label} — ${d.helper}',
                              style: GoogleFonts.inter(
                                fontSize: 11.5,
                                color: AppColors.primaryText,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),

            // Source Filter Tabs: All / Company-Owned / External Source
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: AppColors.borderGrey),
              ),
              child: Row(
                children: [
                  _buildSourceChip('ALL', 'All Sources'),
                  _buildSourceChip('COMPANY_OWNED', 'Company-Owned'),
                  _buildSourceChip('EXTERNAL_SOURCE', 'External Source'),
                ],
              ),
            ),
            const SizedBox(height: 14),

            if (!auth.isAuthenticated)
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                child: Column(
                  children: [
                    const Icon(Icons.lock_outline, size: 36, color: AppColors.primaryGreen),
                    const SizedBox(height: 10),
                    Text(
                      'Sign In to Track Your Verification',
                      style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'View 7-day verification progress and upload mandatory documents for Company-Owned or External Source listings.',
                      textAlign: TextAlign.center,
                      style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton(
                      onPressed: () {
                        showDialog(context: context, builder: (_) => const AuthDialog());
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primaryGreen,
                        foregroundColor: Colors.white,
                      ),
                      child: const Text('Sign In'),
                    ),
                  ],
                ),
              )
            else if (prov.myPropertiesLoading)
              const Padding(
                padding: EdgeInsets.all(32),
                child: Center(child: CircularProgressIndicator(color: AppColors.primaryGreen)),
              )
            else if (filteredProps.isEmpty)
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.borderGrey),
                ),
                child: Column(
                  children: [
                    const Icon(Icons.description_outlined, size: 38, color: AppColors.secondaryText),
                    const SizedBox(height: 10),
                    Text(
                      'No Properties Under This Source',
                      style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Submit a property with all 3 mandatory documents to start its 7-day verification.',
                      textAlign: TextAlign.center,
                      style: GoogleFonts.inter(fontSize: 12, color: AppColors.secondaryText),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton.icon(
                      onPressed: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(builder: (_) => const PostPropertyScreen()),
                        );
                      },
                      icon: const Icon(Icons.add),
                      label: const Text('Post Property'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primaryGreen,
                        foregroundColor: Colors.white,
                      ),
                    ),
                  ],
                ),
              )
            else
              ...filteredProps.map((prop) {
                final isCompany = prop.propertySource == 'COMPANY_OWNED';
                return Container(
                  margin: const EdgeInsets.only(bottom: 14),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.borderGrey),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: isCompany ? Colors.teal.shade50 : Colors.indigo.shade50,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              isCompany ? 'COMPANY-OWNED' : 'EXTERNAL SOURCE',
                              style: GoogleFonts.inter(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                color: isCompany ? Colors.teal.shade800 : Colors.indigo.shade800,
                              ),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: prop.status == 'LIVE' ? AppColors.lightGreen : Colors.amber.shade50,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              prop.status == 'LIVE'
                                  ? 'VERIFIED LIVE'
                                  : '${prop.verificationDaysRemaining}d LEFT IN 7-DAY SLA',
                              style: GoogleFonts.inter(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                color: prop.status == 'LIVE' ? AppColors.primaryGreen : Colors.amber.shade900,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        prop.title,
                        style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${Formatters.formatIndianPrice(prop.price)} • ${prop.areaSqFt} Sq.Ft • ${prop.localityName}',
                        style: GoogleFonts.inter(fontSize: 11.5, color: AppColors.secondaryText),
                      ),
                      const SizedBox(height: 12),
                      ...ZameenFormats.mandatoryDocuments.map((docSpec) {
                        final doc = prop.documents[docSpec.key];
                        final status = doc?.status ?? 'MISSING';
                        final badgeColor = status == 'VERIFIED'
                            ? AppColors.primaryGreen
                            : status == 'REJECTED'
                                ? AppColors.errorRed
                                : status == 'PENDING'
                                    ? Colors.amber.shade800
                                    : Colors.grey;
                        return Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppColors.lightGrey,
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
                                      docSpec.label,
                                      style: GoogleFonts.inter(
                                        fontSize: 12,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    Text(
                                      doc?.refNumber.isNotEmpty == true
                                          ? 'Ref: ${doc!.refNumber} • $status'
                                          : 'Status: $status',
                                      style: GoogleFonts.inter(
                                        fontSize: 10.5,
                                        color: badgeColor,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              TextButton(
                                onPressed: () => _uploadOrUpdateDocument(prop, docSpec),
                                child: Text(
                                  doc?.url.isNotEmpty == true ? 'Update' : 'Upload',
                                  style: GoogleFonts.inter(
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.primaryGreen,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        );
                      }),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }

  Widget _buildSourceChip(String value, String label) {
    final active = _sourceFilter == value;
    return Expanded(
      child: GestureDetector(
        onTap: () => setState(() => _sourceFilter = value),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: active ? AppColors.primaryGreen : Colors.transparent,
            borderRadius: BorderRadius.circular(7),
          ),
          alignment: Alignment.center,
          child: Text(
            label,
            style: GoogleFonts.inter(
              fontSize: 11,
              fontWeight: active ? FontWeight.bold : FontWeight.w600,
              color: active ? Colors.white : AppColors.secondaryText,
            ),
          ),
        ),
      ),
    );
  }
}
