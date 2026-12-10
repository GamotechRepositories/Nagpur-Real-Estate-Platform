export const PLATFORM_CONTACT = {
  brandName: 'Zameen Par',
  tagline: 'Har Property Zameen Par • Nagpur',
  phoneDisplay: '+91 712 2550100',
  phoneHref: 'tel:+917122550100',
  whatsappNumber: '919823000000',
  email: 'support@zameenpar.in',
  officeAddress: 'Civil Lines, Nagpur, Maharashtra 440001',
  hours: 'Mon – Sat, 9:30 AM – 7:30 PM IST',
  androidApkUrl: import.meta.env.VITE_ANDROID_APP_URL || '',
};

export const getWhatsAppUrl = (
  customMessage = 'Hello Zameen Par Team, I would like information about Nagpur properties and the Zameen Par mobile app.'
) => `https://wa.me/${PLATFORM_CONTACT.whatsappNumber}?text=${encodeURIComponent(customMessage)}`;

export const CONTACT_INTEREST_OPTIONS = [
  { value: 'BUYING', labelKey: 'landing.contact.topics.buying', fallback: 'Buying Property' },
  { value: 'RENTING', labelKey: 'landing.contact.topics.renting', fallback: 'Renting / Leasing' },
  { value: 'PLOT_LAND', labelKey: 'landing.contact.topics.land', fallback: 'Plot / Land Inquiry' },
  { value: 'COMMERCIAL', labelKey: 'landing.contact.topics.commercial', fallback: 'Commercial Space' },
  { value: 'SELLING', labelKey: 'landing.contact.topics.selling', fallback: 'List / Verify Property' },
  { value: 'GENERAL_ADVICE', labelKey: 'landing.contact.topics.general', fallback: 'App & General Support' },
];

export const NAGPUR_CORRIDORS = [
  'Dharampeth',
  'Civil Lines',
  'Wardha Road',
  'Manish Nagar',
  'Besa & Beltodi',
  'Ramdaspeth',
  'Shankar Nagar',
  'MIHAN & Hingna',
];
