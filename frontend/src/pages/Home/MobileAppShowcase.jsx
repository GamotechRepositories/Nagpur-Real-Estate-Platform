import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Download,
  MessageCircle,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useAppInstall } from '../../context/AppInstallContext';
import { getWhatsAppUrl, NAGPUR_CORRIDORS } from '../../config/landingConfig';

const MobileAppShowcase = () => {
  const { t } = useTranslation();
  const { triggerInstall } = useAppInstall();

  const bullets = t('landing.appSection.bullets', {
    returnObjects: true,
    defaultValue: [
      'Browse MahaRERA-conscious residential projects & gated townships',
      'Submit properties with Property Tax Receipt, Electricity Bill & Survey Card',
      'Direct WhatsApp & Nagpur Helpdesk assistance with zero guesswork',
      'Smooth performance in English, Hindi, and Marathi',
    ],
  });

  const safeBullets = Array.isArray(bullets) ? bullets : [];

  const handleIconError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = '1';
    e.currentTarget.src = '/app-icon.svg';
  };

  return (
    <section id="install-app" className="py-14 sm:py-20 bg-white border-b border-[#E6E6E6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#FFF2EB] text-[#242424] p-6 sm:p-10 lg:p-12 shadow-lg border border-[#FF792B]/25 overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
            {/* Left Info & Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF792B]">
                  {t('landing.appSection.eyebrow', 'Official Mobile Application')}
                </p>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#242424] mt-2 leading-tight">
                  {t(
                    'landing.appSection.title',
                    'Carry Verified Nagpur Properties in Your Pocket'
                  )}
                </h2>
                <p className="text-sm sm:text-base text-[#5A5A5A] mt-3 leading-relaxed max-w-xl">
                  {t(
                    'landing.appSection.subtitle',
                    'Install the Zameen Par app to inspect vetted projects, track document verification, view unit details, and schedule site visits from anywhere in Nagpur.'
                  )}
                </p>
              </div>

              <ul className="space-y-3">
                {safeBullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#242424]">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#4B8708] shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">{item}</span>
                  </li>
                ))}
              </ul>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF792B] hover:bg-[#E56214] text-white font-bold text-sm sm:text-base shadow-md transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  <span>{t('landing.appSection.installPrimary', 'Install App Now')}</span>
                </button>

                <a
                  href={getWhatsAppUrl(
                    'Hello Zameen Par Team, I want to install the Zameen Par mobile app.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm sm:text-base shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  <span>{t('landing.appSection.whatsappSecondary', 'Chat on WhatsApp')}</span>
                </a>
              </div>

              {/* Nagpur Corridors Covered */}
              <div className="pt-4 border-t border-[#FF792B]/20">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4B8708] mb-2.5">
                  {t('landing.appSection.corridorsLabel', 'Key Nagpur Corridors Covered')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {NAGPUR_CORRIDORS.map((area) => (
                    <span
                      key={area}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-white text-[#242424] border border-[#E6E6E6] font-medium shadow-sm"
                    >
                      <MapPin className="w-3 h-3 text-[#FF792B] shrink-0" />
                      <span>{area}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Responsive Mobile App Preview Frame matching Zameen Par Android UI */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-[320px] rounded-[28px] bg-[#F7F7F7] border-4 border-[#242424] shadow-2xl overflow-hidden">
                {/* App Bar matching AppTheme #FF792B */}
                <div className="bg-[#FF792B] text-white px-4 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white p-0.5 flex items-center justify-center shadow-sm shrink-0">
                      <img
                        src="/images/app-icon.png"
                        onError={handleIconError}
                        alt="Zameen Par Icon"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                    <div>
                      <p className="font-serif text-sm font-bold text-white tracking-wide leading-tight">
                        {t('landing.appSection.phoneMock.brand', 'ZAMEEN PAR')}
                      </p>
                      <p className="text-[10px] text-white/90">
                        {t('landing.appSection.phoneMock.sub', 'Har Property Zameen Par • Nagpur')}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F1F8EB] text-[#4B8708] border border-[#4B8708]/35">
                    LIVE
                  </span>
                </div>

                {/* Inner White/Light Grey App Body */}
                <div className="p-4 space-y-3.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-white p-3 border border-[#4B8708]/35 shadow-sm">
                      <ShieldCheck className="w-4 h-4 text-[#4B8708] mb-1.5" />
                      <p className="text-xs font-bold text-[#242424]">
                        {t('landing.appSection.phoneMock.pill1', '7-Day Verified')}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-[#E6E6E6] shadow-sm">
                      <MapPin className="w-4 h-4 text-[#FF792B] mb-1.5" />
                      <p className="text-xs font-bold text-[#242424]">
                        {t('landing.appSection.phoneMock.pill2', 'Nagpur Projects')}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white text-[#242424] p-4 border border-[#E6E6E6] shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#FF792B]">
                      <span>Nagpur Townships</span>
                      <span className="text-[#4B8708]">Buy • Rent • Land</span>
                    </div>
                    <p className="font-serif text-base font-bold leading-snug text-[#242424]">
                      {t('landing.appSection.phoneMock.cardTitle', 'Township & Verified Units')}
                    </p>
                    <p className="text-xs text-[#858585]">
                      {t(
                        'landing.appSection.phoneMock.cardMeta',
                        'Wardha Road • Dharampeth • Besa'
                      )}
                    </p>
                    <div className="pt-2 border-t border-[#E6E6E6] flex items-center justify-between text-xs font-semibold text-[#4B8708]">
                      <span>
                        {t(
                          'landing.appSection.phoneMock.cardAction',
                          'Verified Specs, Docs & Direct Desk'
                        )}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={triggerInstall}
                    className="w-full py-2.5 rounded-xl bg-[#FF792B] hover:bg-[#E56214] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t('landing.appSection.installPrimary', 'Install App Now')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MobileAppShowcase;
