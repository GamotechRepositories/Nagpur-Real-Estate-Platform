import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Download,
  MessageCircle,
  ArrowDownRight,
  ShieldCheck,
  Building2,
  PhoneCall,
  Sparkles,
} from 'lucide-react';
import { useAppInstall } from '../../context/AppInstallContext';
import { getWhatsAppUrl } from '../../config/landingConfig';

const LandingHero = () => {
  const { t } = useTranslation();
  const { triggerInstall } = useAppInstall();

  const scrollToContact = () => {
    const el = document.querySelector('#contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="overview"
      className="relative bg-[#1E1B18] text-white overflow-hidden w-full"
    >
      {/* Responsive Background Imagery */}
      <img
        src="/images/hero-desktop.jpg"
        alt="Nagpur Real Estate Skyline"
        className="hidden md:block absolute inset-0 w-full h-full object-cover object-right opacity-45"
      />
      <img
        src="/images/hero-mobile.jpg"
        alt="Nagpur Real Estate"
        className="block md:hidden absolute inset-0 w-full h-full object-cover object-center opacity-40"
      />

      {/* Contrast Gradient Overlays matching warm charcoal + orange warmth */}
      <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#1A1614] via-[#1A1614]/88 to-[#1A1614]/50 pointer-events-none" />
      <div className="block md:hidden absolute inset-0 bg-gradient-to-b from-[#1A1614]/88 via-[#1A1614]/80 to-[#1A1614] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Informative Hero Copy + Primary CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF792B]/15 border border-[#FF792B]/60 text-[#FFB07D] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em]">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#FF792B]" />
              <span>{t('landing.hero.badge', "Nagpur's Verified Real Estate Platform")}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.12] text-white">
              {t('landing.hero.titlePrefix', 'Har Property Verified,')}
              <br />
              <span className="text-[#FF792B]">
                {t('landing.hero.titleHighlight', 'Har Deal Transparent.')}
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-2xl">
              {t(
                'landing.hero.subtitle',
                'Explore verified residential flats, commercial spaces, and classified plots across Nagpur on the Zameen Par mobile app — backed by mandatory 7-day compliance verification and direct advisory.'
              )}
            </p>

            {/* Primary CTA Buttons: Install App + WhatsApp + Contact Us */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={triggerInstall}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF792B] hover:bg-[#E56214] text-white font-bold text-sm sm:text-base shadow-lg shadow-black/25 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>{t('landing.hero.installCta', 'Install App')}</span>
              </button>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm sm:text-base shadow-lg shadow-black/25 transition-all"
              >
                <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>{t('landing.hero.whatsappCta', 'WhatsApp Us')}</span>
              </a>

              <button
                type="button"
                onClick={scrollToContact}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-sm sm:text-base border border-white/30 backdrop-blur-sm transition-all cursor-pointer"
              >
                <span>{t('landing.hero.contactCta', 'Contact Us')}</span>
                <ArrowDownRight className="w-4 h-4 text-[#FF9E5E] shrink-0" />
              </button>
            </div>

            {/* Key Verification Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-white/15">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/15">
                <p className="font-serif text-lg sm:text-xl font-bold text-[#FF9E5E]">
                  {t('landing.hero.stats.verificationValue', '7-Day Review')}
                </p>
                <p className="text-xs text-white/80 mt-0.5">
                  {t('landing.hero.stats.verificationLabel', 'Mandatory Property Verification')}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/15">
                <p className="font-serif text-lg sm:text-xl font-bold text-[#FF9E5E]">
                  {t('landing.hero.stats.docsValue', '3 Key Docs')}
                </p>
                <p className="text-xs text-white/80 mt-0.5">
                  {t('landing.hero.stats.docsLabel', 'Tax Receipt, Bill & Survey Card')}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/15">
                <p className="font-serif text-lg sm:text-xl font-bold text-[#FF9E5E]">
                  {t('landing.hero.stats.langsValue', 'EN • हिं • मर')}
                </p>
                <p className="text-xs text-white/80 mt-0.5">
                  {t('landing.hero.stats.langsLabel', 'Multilingual Mobile Experience')}
                </p>
              </div>
            </div>
          </div>

          {/* Right Informative Summary Card (White Surface + Orange Top Accent matching Mobile App) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white text-[#242424] border border-[#E6E6E6] border-t-4 border-t-[#FF792B] p-5 sm:p-6 shadow-2xl space-y-5">
              <div className="border-b border-[#E6E6E6] pb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4B8708]">
                  {t('landing.hero.preview.eyebrow', 'Inside the Zameen Par App')}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#242424] mt-1">
                  {t('landing.hero.preview.title', 'Everything Nagpur Property Needs, Verified First')}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF2EB] border border-[#FF792B]/30 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-[#FF792B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#242424]">
                      {t('landing.hero.preview.item1Title', 'Buy, Rent & Land Clarity')}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666666] leading-relaxed mt-0.5">
                      {t(
                        'landing.hero.preview.item1Desc',
                        'Dedicated Residential, Commercial & Agriculture land categories with Sq.Ft area standards.'
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F1F8EB] border border-[#4B8708]/30 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#4B8708]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#242424]">
                      {t('landing.hero.preview.item2Title', '7-Day Verification Shield')}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666666] leading-relaxed mt-0.5">
                      {t(
                        'landing.hero.preview.item2Desc',
                        'Every Company-Owned and External Source listing is screened for essential documentation.'
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF2EB] border border-[#FF792B]/30 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5 text-[#FF792B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#242424]">
                      {t('landing.hero.preview.item3Title', 'Direct Nagpur Desk')}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666666] leading-relaxed mt-0.5">
                      {t(
                        'landing.hero.preview.item3Desc',
                        'Speak directly with verified local representatives or connect instantly via WhatsApp.'
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
