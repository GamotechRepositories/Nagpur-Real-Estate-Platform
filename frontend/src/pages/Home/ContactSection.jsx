import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import apiClient from '../../api/client';
import {
  CONTACT_INTEREST_OPTIONS,
  PLATFORM_CONTACT,
  getWhatsAppUrl,
} from '../../config/landingConfig';

const INITIAL_FORM = {
  fullName: '',
  phoneNumber: '',
  email: '',
  interestType: 'BUYING',
  locality: '',
  message: '',
};

const normalizeIndianPhone = (raw) => {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
};

const ContactSection = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = formData.fullName.trim();
    const cleanPhone = normalizeIndianPhone(formData.phoneNumber);
    const cleanEmail = formData.email.trim();
    const cleanMessage = formData.message.trim();

    if (cleanName.length < 2) {
      setErrorMsg(
        t('landing.contact.form.errors.nameRequired', 'Please enter your full name (at least 2 characters).')
      );
      return;
    }

    if (cleanPhone.length !== 10) {
      setErrorMsg(
        t('landing.contact.form.errors.phoneInvalid', 'Please enter a valid 10-digit Indian mobile number.')
      );
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(
        t('landing.contact.form.errors.emailInvalid', 'Please enter a valid email address.')
      );
      return;
    }

    if (cleanMessage.length < 3) {
      setErrorMsg(
        t('landing.contact.form.errors.messageRequired', 'Please enter your message (at least 3 characters).')
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/contact', {
        fullName: cleanName,
        phoneNumber: cleanPhone,
        email: cleanEmail,
        interestType: formData.interestType,
        locality: formData.locality.trim(),
        message: cleanMessage,
        source: 'WEBSITE_LANDING_CONTACT',
      });

      setSubmittedSummary({
        fullName: cleanName,
        phoneNumber: cleanPhone,
        interestType: formData.interestType,
        locality: formData.locality.trim(),
        message: cleanMessage,
      });
      setFormData(INITIAL_FORM);
    } catch (err) {
      const serverMsg = err?.response?.data?.message || err?.response?.data?.error;
      setErrorMsg(
        serverMsg ||
          t(
            'landing.contact.form.errors.submitFailed',
            'Could not reach the server right now. Please connect with us directly on WhatsApp below.'
          )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getSummaryWhatsAppUrl = () => {
    if (!submittedSummary) return getWhatsAppUrl();
    const text = `Hello Zameen Par Team, I submitted an inquiry on the website.\nName: ${submittedSummary.fullName}\nPhone: ${submittedSummary.phoneNumber}\nTopic: ${submittedSummary.interestType}${
      submittedSummary.locality ? `\nLocality: ${submittedSummary.locality}` : ''
    }\nMessage: ${submittedSummary.message}`;
    return getWhatsAppUrl(text);
  };

  return (
    <section id="contact" className="py-14 sm:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4B8708]">
            {t('landing.contact.eyebrow', 'Get in Touch')}
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#242424] mt-2 leading-tight">
            {t('landing.contact.title', 'Contact Our Nagpur Property Desk')}
          </h2>
          <p className="text-sm sm:text-base text-[#666666] mt-3 leading-relaxed">
            {t(
              'landing.contact.subtitle',
              'Have a question about buying, renting, land verification, or installing the Zameen Par mobile app? Send us a message or reach out on WhatsApp.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Direct Advisory & WhatsApp */}
          <div className="lg:col-span-5 rounded-3xl bg-[#242424] text-white p-6 sm:p-8 shadow-xl border border-[#E6E6E6] border-t-4 border-t-[#FF792B] space-y-6">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                {t('landing.contact.directTitle', 'Direct Advisory & Support')}
              </h3>
              <p className="text-sm text-white/80 mt-2 leading-relaxed">
                {t(
                  'landing.contact.directSubtitle',
                  'Reach our Civil Lines, Nagpur office directly or start an instant WhatsApp conversation.'
                )}
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-white/10 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF792B]/20 border border-[#FF792B]/40 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#FF9E5E]" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">
                    {t('landing.contact.officeLabel', 'Nagpur Office')}
                  </p>
                  <p className="text-white/95 mt-0.5">{PLATFORM_CONTACT.officeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF792B]/20 border border-[#FF792B]/40 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#FF9E5E]" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">
                    {t('landing.contact.phoneLabel', 'Phone Desk')}
                  </p>
                  <a
                    href={PLATFORM_CONTACT.phoneHref}
                    className="text-white/95 hover:text-[#FF792B] transition-colors mt-0.5 block"
                  >
                    {PLATFORM_CONTACT.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF792B]/20 border border-[#FF792B]/40 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#FF9E5E]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">
                    {t('landing.contact.emailLabel', 'Email Support')}
                  </p>
                  <a
                    href={`mailto:${PLATFORM_CONTACT.email}`}
                    className="text-white/95 hover:text-[#FF792B] transition-colors mt-0.5 block break-all"
                  >
                    {PLATFORM_CONTACT.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#4B8708]/25 border border-[#4B8708]/50 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#8BD43B]" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">
                    {t('landing.contact.hoursLabel', 'Working Hours')}
                  </p>
                  <p className="text-white/90 mt-0.5">{PLATFORM_CONTACT.hours}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm shadow-md transition-all"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{t('landing.contact.whatsappBtn', 'Chat on WhatsApp Now')}</span>
              </a>

              <a
                href={PLATFORM_CONTACT.phoneHref}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/25 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FF9E5E] shrink-0" />
                <span>{t('landing.contact.callBtn', 'Call Nagpur Desk')}</span>
              </a>
            </div>
          </div>

          {/* Right Panel: Contact Us Form */}
          <div className="lg:col-span-7 bg-[#F7F7F7] rounded-3xl p-6 sm:p-8 border border-[#E6E6E6] shadow-sm">
            {submittedSummary ? (
              <div className="py-8 sm:py-10 text-center space-y-5 max-w-md mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-[#F1F8EB] text-[#4B8708] border border-[#4B8708]/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-2xl font-bold text-[#242424]">
                    {t('landing.contact.form.successTitle', 'Thank You! Inquiry Received')}
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">
                    {t(
                      'landing.contact.form.successHint',
                      'Our Nagpur advisory desk has received your request and will get in touch shortly.'
                    )}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={getSummaryWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{t('landing.contact.form.continueWhatsapp', 'Continue on WhatsApp')}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedSummary(null)}
                    className="flex-1 inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white hover:bg-[#FFF2EB] text-[#242424] font-semibold text-sm border border-[#E6E6E6] transition-colors cursor-pointer"
                  >
                    {t('landing.contact.form.sendAnother', 'Send Another Message')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#242424]">
                  {t('landing.contact.form.title', 'Send Us an Inquiry')}
                </h3>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
                  >
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-fullName"
                      className="block text-xs font-semibold text-[#242424] mb-1.5"
                    >
                      {t('landing.contact.form.fullName', 'Full Name *')}
                    </label>
                    <input
                      id="contact-fullName"
                      name="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder={t(
                        'landing.contact.form.fullNamePlaceholder',
                        'Enter your full name'
                      )}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E6E6] focus:outline-none focus:border-[#4B8708] text-sm text-[#242424] placeholder-[#A0A0A0]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phoneNumber"
                      className="block text-xs font-semibold text-[#242424] mb-1.5"
                    >
                      {t('landing.contact.form.phone', '10-Digit Mobile Number *')}
                    </label>
                    <input
                      id="contact-phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      inputMode="tel"
                      required
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      placeholder={t('landing.contact.form.phonePlaceholder', 'e.g. 9823000000')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E6E6] focus:outline-none focus:border-[#4B8708] text-sm text-[#242424] placeholder-[#A0A0A0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#242424] mb-1.5"
                    >
                      {t('landing.contact.form.email', 'Email Address (Optional)')}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t('landing.contact.form.emailPlaceholder', 'you@example.com')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E6E6] focus:outline-none focus:border-[#4B8708] text-sm text-[#242424] placeholder-[#A0A0A0]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-interestType"
                      className="block text-xs font-semibold text-[#242424] mb-1.5"
                    >
                      {t('landing.contact.form.interestType', 'How can we help?')}
                    </label>
                    <select
                      id="contact-interestType"
                      name="interestType"
                      value={formData.interestType}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E6E6] focus:outline-none focus:border-[#4B8708] text-sm text-[#242424]"
                    >
                      {CONTACT_INTEREST_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey, opt.fallback)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-locality"
                    className="block text-xs font-semibold text-[#242424] mb-1.5"
                  >
                    {t('landing.contact.form.locality', 'Preferred Locality in Nagpur (Optional)')}
                  </label>
                  <input
                    id="contact-locality"
                    name="locality"
                    type="text"
                    value={formData.locality}
                    onChange={handleChange}
                    placeholder={t(
                      'landing.contact.form.localityPlaceholder',
                      'e.g. Dharampeth, Wardha Road, Besa'
                    )}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E6E6] focus:outline-none focus:border-[#4B8708] text-sm text-[#242424] placeholder-[#A0A0A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#242424] mb-1.5"
                  >
                    {t('landing.contact.form.message', 'Your Requirement / Message *')}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t(
                      'landing.contact.form.messagePlaceholder',
                      'Tell us what information or assistance you need...'
                    )}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E6E6] focus:outline-none focus:border-[#4B8708] text-sm text-[#242424] placeholder-[#A0A0A0] resize-y"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF792B] hover:bg-[#E56214] disabled:opacity-60 text-white font-bold text-sm sm:text-base transition-colors shadow-sm cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>{t('landing.contact.form.submitting', 'Submitting...')}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-white" />
                        <span>{t('landing.contact.form.submit', 'Send Inquiry')}</span>
                      </>
                    )}
                  </button>

                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F1F8EB] hover:bg-[#25D366] text-[#4B8708] hover:text-white border border-[#4B8708]/35 font-bold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{t('landing.nav.whatsapp', 'WhatsApp')}</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
