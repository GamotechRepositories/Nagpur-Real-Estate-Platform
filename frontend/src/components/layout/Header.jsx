import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  X,
  Download,
  MessageCircle,
  Globe,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useAppInstall } from '../../context/AppInstallContext';
import { getWhatsAppUrl } from '../../config/landingConfig';
import ZameenLogo from '../common/ZameenLogo';

const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'hi', short: 'हिं', label: 'हिन्दी' },
  { code: 'mr', short: 'मर', label: 'मराठी' },
];

const Header = () => {
  const { t, i18n } = useTranslation();
  const { triggerInstall } = useAppInstall();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langRef = useRef(null);

  const currentLangCode = (i18n.language || 'en').split('-')[0];
  const activeLanguage =
    LANGUAGES.find((lang) => lang.code === currentLangCode) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { href: '#overview', label: t('landing.nav.overview', 'Overview') },
    { href: '#features', label: t('landing.nav.features', 'Platform Highlights') },
    { href: '#install-app', label: t('landing.nav.app', 'Mobile App') },
    { href: '#why-us', label: t('landing.nav.whyUs', 'Why Zameen Par') },
    { href: '#contact', label: t('landing.nav.contact', 'Contact Us') },
  ];

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    setLangDropdownOpen(false);
  };

  const whatsappUrl = getWhatsAppUrl();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-[#242424] border-b border-[#E6E6E6] shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-20 flex items-center justify-between gap-3">
        {/* Official App Brand Logo */}
        <a
          href="#overview"
          onClick={(e) => handleNavClick(e, '#overview')}
          className="flex items-center shrink-0 focus:outline-none py-1"
          aria-label="Zameen Par Home"
        >
          <ZameenLogo className="h-12 sm:h-14 w-auto" />
        </a>

        {/* Desktop Anchor Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="text-sm font-semibold text-[#242424]/85 hover:text-[#FF792B] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Desktop/Tablet Language Switcher */}
          <div className="relative hidden sm:block" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#242424] bg-[#F7F7F7] hover:bg-[#FFF2EB] border border-[#E6E6E6] hover:border-[#FF792B]/40 transition-colors cursor-pointer"
              aria-label={t('landing.nav.language', 'Language')}
              aria-expanded={langDropdownOpen}
            >
              <Globe className="w-3.5 h-3.5 text-[#4B8708]" />
              <span>{activeLanguage.short}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#858585]" />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-36 rounded-xl bg-white border border-[#E6E6E6] shadow-xl py-1.5 z-50">
                {LANGUAGES.map((lang) => {
                  const selected = lang.code === activeLanguage.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                        selected
                          ? 'bg-[#FFF2EB] text-[#FF792B] font-bold'
                          : 'text-[#242424] hover:bg-[#F7F7F7]'
                      }`}
                    >
                      <span>{lang.label}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-[#FF792B]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* WhatsApp CTA (Desktop / Tablet) */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#F1F8EB] hover:bg-[#25D366] text-[#4B8708] hover:text-white border border-[#4B8708]/35 transition-all whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t('landing.nav.whatsapp', 'WhatsApp')}</span>
          </a>

          {/* Install App CTA */}
          <button
            type="button"
            onClick={triggerInstall}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FF792B] hover:bg-[#E56214] text-white shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{t('landing.nav.installApp', 'Install App')}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl bg-[#F7F7F7] hover:bg-[#FFF2EB] text-[#242424] border border-[#E6E6E6] transition-colors"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#E6E6E6] px-4 py-4 space-y-4 shadow-lg">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-[#242424] hover:text-[#FF792B] hover:bg-[#FFF2EB] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Language Pills for Mobile */}
          <div className="pt-2 border-t border-[#E6E6E6] flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#858585] mr-1 flex items-center gap-1 font-medium">
              <Globe className="w-3.5 h-3.5 text-[#4B8708]" />
              {t('landing.nav.language', 'Language')}:
            </span>
            {LANGUAGES.map((lang) => {
              const selected = lang.code === activeLanguage.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => changeLanguage(lang.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-[#FF792B] text-white'
                      : 'bg-[#F7F7F7] text-[#242424] border border-[#E6E6E6] hover:bg-[#FFF2EB]'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          {/* Mobile Drawer Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                triggerInstall();
              }}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FF792B] hover:bg-[#E56214] text-white font-semibold text-xs"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{t('landing.nav.installApp', 'Install App')}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-xs"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t('landing.nav.whatsapp', 'WhatsApp')}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
