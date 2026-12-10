import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Download,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
} from 'lucide-react';
import { useAppInstall } from '../../context/AppInstallContext';
import { getWhatsAppUrl, PLATFORM_CONTACT } from '../../config/landingConfig';
import LegalInfoModal from '../common/LegalInfoModal';
import ZameenLogo from '../common/ZameenLogo';

const Footer = () => {
  const { t } = useTranslation();
  const { triggerInstall } = useAppInstall();
  const [legalSlug, setLegalSlug] = useState(null);

  const handleScroll = (e, href) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const sectionLinks = [
    { href: '#overview', label: t('landing.nav.overview', 'Overview') },
    { href: '#features', label: t('landing.nav.features', 'Platform Highlights') },
    { href: '#install-app', label: t('landing.nav.app', 'Mobile App') },
    { href: '#why-us', label: t('landing.nav.whyUs', 'Why Zameen Par') },
    { href: '#contact', label: t('landing.nav.contact', 'Contact Us') },
  ];

  return (
    <>
      <footer className="bg-[#242424] text-white border-t-4 border-[#FF792B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <div>
                <ZameenLogo onDarkBg className="h-12 sm:h-14 w-auto" />
              </div>

              <p className="text-sm text-white/80 leading-relaxed max-w-md">
                {t(
                  'landing.footer.description',
                  "Zameen Par is Nagpur's informative real estate platform connecting homebuyers, landowners, and investors with verified documentation and direct local guidance."
                )}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF792B] hover:bg-[#E56214] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{t('landing.nav.installApp', 'Install App')}</span>
                </button>

                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{t('landing.nav.whatsapp', 'WhatsApp')}</span>
                </a>
              </div>
            </div>

            {/* Section Links */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF792B]">
                {t('landing.footer.sectionsTitle', 'Page Sections')}
              </h4>
              <ul className="space-y-2.5 text-sm text-white/80">
                {sectionLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => handleScroll(e, link.href)}
                      className="hover:text-[#FF792B] transition-colors inline-block"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nagpur Desk Contact */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF792B]">
                {t('landing.footer.deskTitle', 'Nagpur Helpdesk')}
              </h4>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#FF792B] shrink-0 mt-0.5" />
                  <span>{PLATFORM_CONTACT.officeAddress}</span>
                </li>
                <li>
                  <a
                    href={PLATFORM_CONTACT.phoneHref}
                    className="flex items-center gap-2.5 hover:text-[#FF792B] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#FF792B] shrink-0" />
                    <span>{PLATFORM_CONTACT.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${PLATFORM_CONTACT.email}`}
                    className="flex items-center gap-2.5 hover:text-[#FF792B] transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 text-[#FF792B] shrink-0" />
                    <span>{PLATFORM_CONTACT.email}</span>
                  </a>
                </li>
                <li className="flex items-center gap-2.5 text-white/75">
                  <Clock className="w-4 h-4 text-[#4B8708] shrink-0" />
                  <span>{PLATFORM_CONTACT.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Legal Modal Triggers */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
            <p className="text-center sm:text-left">
              © {new Date().getFullYear()} {t('landing.footer.rights', 'Zameen Par. All rights reserved.')}
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalSlug('privacy-policy')}
                className="hover:text-[#FF792B] transition-colors cursor-pointer"
              >
                {t('landing.footer.privacy', 'Privacy Policy (Draft)')}
              </button>
              <button
                type="button"
                onClick={() => setLegalSlug('terms-of-service')}
                className="hover:text-[#FF792B] transition-colors cursor-pointer"
              >
                {t('landing.footer.terms', 'Terms & Conditions (Draft)')}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <LegalInfoModal docSlug={legalSlug} onClose={() => setLegalSlug(null)} />
    </>
  );
};

export default Footer;
