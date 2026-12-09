import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/whatsapp_icon.dart';
import '../../models/agent_model.dart';
import '../../providers/property_provider.dart';

class AgentsListScreen extends StatelessWidget {
  const AgentsListScreen({Key? key}) : super(key: key);

  void _showCompanyDetailsSheet(BuildContext context, AgentModel agent) {
    final comp = agent.companyDetails;
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        Widget rowItem(String label, String value) {
          if (value.trim().isEmpty) return const SizedBox.shrink();
          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(
                  width: 130,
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
                      fontWeight: FontWeight.w600,
                      color: AppColors.primaryText,
                    ),
                  ),
                ),
              ],
            ),
          );
        }

        return Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            20,
            20,
            24 + MediaQuery.of(ctx).padding.bottom,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(Icons.business, color: AppColors.primaryGreen),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Standardized Company Details',
                        style: GoogleFonts.inter(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primaryText,
                        ),
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () => Navigator.pop(ctx),
                    ),
                  ],
                ),
                const Divider(),
                const SizedBox(height: 8),
                rowItem(
                  'Company Name',
                  comp?.companyName.isNotEmpty == true ? comp!.companyName : agent.agency,
                ),
                rowItem('Legal Entity Type', comp?.entityTypeLabel ?? ''),
                rowItem(
                  'MahaRERA No.',
                  comp?.reraNumber.isNotEmpty == true ? comp!.reraNumber : agent.reraNumber,
                ),
                rowItem('GSTIN Number', comp?.gstNumber ?? ''),
                rowItem('PAN Number', comp?.panNumber ?? ''),
                rowItem('CIN / Reg. No.', comp?.cinOrRegistrationNumber ?? ''),
                if (comp?.establishedYear != null)
                  rowItem('Established', '${comp!.establishedYear}'),
                if (comp?.teamSize != null)
                  rowItem('Team Size', '${comp!.teamSize} Professionals'),
                rowItem(
                  'Registered Office',
                  [
                    comp?.registeredAddress ?? '',
                    comp?.city ?? '',
                    comp?.state ?? '',
                    comp?.pincode ?? '',
                  ].where((e) => e.trim().isNotEmpty).join(', '),
                ),
                rowItem(
                  'Authorized Signatory',
                  comp?.authorizedSignatory.isNotEmpty == true
                      ? '${comp!.authorizedSignatory}${comp.designation.isNotEmpty ? ' (${comp.designation})' : ''}'
                      : agent.name,
                ),
                rowItem('Official Email', comp?.officialEmail ?? ''),
                rowItem(
                  'Official Phone',
                  comp?.officialPhone.isNotEmpty == true ? comp!.officialPhone : agent.phone,
                ),
                rowItem('Website', comp?.websiteUrl ?? ''),
                if (agent.areasServed.isNotEmpty)
                  rowItem('Areas Served', agent.areasServed.join(', ')),
                if (comp != null && comp.serviceCategories.isNotEmpty)
                  rowItem('Core Services', comp.serviceCategories.join(', ')),
              ],
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final prov = Provider.of<PropertyProvider>(context);
    final agents = prov.agents;

    return Scaffold(
      backgroundColor: AppColors.mainBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryGreen,
        elevation: 0,
        title: Text(
          'Verified Agents Directory',
          style: GoogleFonts.inter(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white),
        ),
      ),
      body: agents.isEmpty
          ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGreen))
          : ListView.builder(
              padding: EdgeInsets.fromLTRB(16, 16, 16, 36 + MediaQuery.of(context).padding.bottom),
              itemCount: agents.length,
              itemBuilder: (context, index) {
                final agent = agents[index];
                return Container(
                  margin: const EdgeInsets.only(bottom: 14),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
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
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          CircleAvatar(
                            radius: 28,
                            backgroundColor: AppColors.lightGreen,
                            backgroundImage: CachedNetworkImageProvider(agent.avatar),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        agent.name,
                                        style: GoogleFonts.inter(
                                          fontSize: 15,
                                          fontWeight: FontWeight.bold,
                                          color: AppColors.primaryText,
                                        ),
                                      ),
                                    ),
                                    const Icon(Icons.verified, size: 16, color: AppColors.primaryGreen),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  agent.agency,
                                  style: GoogleFonts.inter(fontSize: 11.5, color: AppColors.secondaryText),
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(Icons.star, color: Colors.amber, size: 14),
                                    const SizedBox(width: 3),
                                    Text(
                                      '${agent.rating} (${agent.reviewsCount} reviews)',
                                      style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.primaryText),
                                    ),
                                    const SizedBox(width: 10),
                                    Text(
                                      '• ${agent.experience}',
                                      style: GoogleFonts.inter(fontSize: 11, color: AppColors.secondaryText),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  agent.specialization,
                                  style: GoogleFonts.inter(fontSize: 11, color: AppColors.primaryGreen, fontWeight: FontWeight.w600),
                                ),
                                if (agent.companyDetails?.hasDetails == true) ...[
                                  const SizedBox(height: 6),
                                  Wrap(
                                    spacing: 6,
                                    runSpacing: 4,
                                    children: [
                                      if (agent.companyDetails!.entityTypeLabel.isNotEmpty)
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                          decoration: BoxDecoration(
                                            color: AppColors.lightGreen,
                                            borderRadius: BorderRadius.circular(4),
                                          ),
                                          child: Text(
                                            agent.companyDetails!.entityTypeLabel,
                                            style: GoogleFonts.inter(fontSize: 9.5, fontWeight: FontWeight.bold, color: AppColors.primaryGreen),
                                          ),
                                        ),
                                      if (agent.companyDetails!.gstNumber.isNotEmpty)
                                        Text(
                                          'GST: ${agent.companyDetails!.gstNumber}',
                                          style: GoogleFonts.inter(fontSize: 9.5, color: AppColors.secondaryText),
                                        ),
                                    ],
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Align(
                        alignment: Alignment.centerLeft,
                        child: TextButton.icon(
                          onPressed: () => _showCompanyDetailsSheet(context, agent),
                          icon: const Icon(Icons.apartment_outlined, size: 15, color: AppColors.primaryGreen),
                          label: Text(
                            'View Standardized Company Details',
                            style: GoogleFonts.inter(
                              fontSize: 11.5,
                              fontWeight: FontWeight.bold,
                              color: AppColors.primaryGreen,
                            ),
                          ),
                          style: TextButton.styleFrom(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            backgroundColor: AppColors.lightGreen.withOpacity(0.5),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      const Divider(height: 1, color: AppColors.borderGrey),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: () => launchUrl(Uri.parse('tel:+91${agent.phone}')),
                              icon: const Icon(Icons.phone, size: 15, color: AppColors.primaryText),
                              label: const Text('Call Agent', style: TextStyle(color: AppColors.primaryText, fontSize: 12)),
                              style: OutlinedButton.styleFrom(
                                padding: const EdgeInsets.symmetric(vertical: 10),
                                side: const BorderSide(color: AppColors.borderGrey),
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton.icon(
                              onPressed: () {
                                final text = Uri.encodeComponent('Hello ${agent.name}, I am reaching out from Zameen.');
                                launchUrl(Uri.parse('https://wa.me/91${agent.phone}?text=$text'), mode: LaunchMode.externalApplication);
                              },
                              icon: const WhatsAppIcon.white(size: 15),
                              label: const Text('WhatsApp', style: TextStyle(fontSize: 12)),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppColors.whatsappGreen,
                                foregroundColor: Colors.white,
                                padding: const EdgeInsets.symmetric(vertical: 10),
                                elevation: 0,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
    );
  }
}
