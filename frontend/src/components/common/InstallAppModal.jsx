import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  Smartphone,
  Download,
  CheckCircle2,
  MessageCircle,
  Share,
  MoreVertical,
} from 'lucide-react';
import { useAppInstall } from '../../context/AppInstallContext';
import { getWhatsAppUrl, PLATFORM_CONTACT } from '../../config/landingConfig';

const InstallAppModal = () => {
  const { t } = useTranslation();
  const { isModalOpen, closeInstallModal, canPromptInstall, isInstalled, triggerInstall } =
    useAppInstall();

  if (!isModalOpen) return null;

  const apkWhatsAppUrl = getWhatsAppUrl(
    'Hello Zameen Par Team, please share the official Zameen Par mobile app download link (Android APK).'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-app-modal-title"
      onClick={closeInstallModal}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-[#F7F7F7] text-[#242424] shadow-2xl border border-[#E6E6E6] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* App Theme Header */}
        <div className="bg-gradient-to-r from-[#FF792B] to-[#E56214] text-white px-5 sm:px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white text-[#FF792B] flex items-center justify-center shrink-0 shadow-sm">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/85 font-semibold">
                {t('landing.installModal.eyebrow', 'Mobile & Web App')}
              </p>
              <h3
                id="install-app-modal-title"
                className="font-serif text-lg sm:text-xl font-bold text-white"
              >
                {t('landing.installModal.title', 'Install the Zameen Par App')}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={closeInstallModal}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            aria-label={t('common.close', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {isInstalled ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F1F8EB] border border-[#4B8708]/35 text-[#242424]">
              <CheckCircle2 className="w-5 h-5 text-[#4B8708] shrink-0 mt-0.5" />
              <p className="text-sm leading-relaxed">
                {t(
                  'landing.installModal.alreadyInstalled',
                  'Zameen Par is already installed on your device. You can also request the latest Android APK build directly via WhatsApp.'
                )}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#5A5A5A] leading-relaxed">
              {t(
                'landing.installModal.subtitle',
                'Access verified Nagpur flats, plots, projects, 7-day verification tracking, and direct advisor support from your phone.'
              )}
            </p>
          )}

          {canPromptInstall && (
            <button
              type="button"
              onClick={triggerInstall}
              className="w-full py-3 px-4 rounded-xl bg-[#FF792B] hover:bg-[#E56214] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t('landing.installModal.oneTapInstall', 'Install Now in Browser')}</span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-4 border border-[#E6E6E6]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#242424] mb-2">
                <MoreVertical className="w-4 h-4 text-[#FF792B]" />
                <span>{t('landing.installModal.androidTitle', 'Android Chrome')}</span>
              </div>
              <p className="text-xs text-[#666666] leading-relaxed">
                {t(
                  'landing.installModal.androidSteps',
                  'Tap the browser menu (⋮) in the top right and select "Install app" or "Add to Home screen".'
                )}
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 border border-[#E6E6E6]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#242424] mb-2">
                <Share className="w-4 h-4 text-[#4B8708]" />
                <span>{t('landing.installModal.iosTitle', 'iPhone / Safari')}</span>
              </div>
              <p className="text-xs text-[#666666] leading-relaxed">
                {t(
                  'landing.installModal.iosSteps',
                  'Tap the Share icon at the bottom of Safari and choose "Add to Home Screen".'
                )}
              </p>
            </div>
          </div>

          <div className="bg-[#FFF2EB] rounded-xl p-4 border border-[#FF792B]/25 space-y-3">
            <p className="text-xs font-medium text-[#242424]">
              {t(
                'landing.installModal.apkHint',
                'Need the direct Android APK or installation help from our Nagpur support team?'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {PLATFORM_CONTACT.androidApkUrl ? (
                <a
                  href={PLATFORM_CONTACT.androidApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF792B] hover:bg-[#E56214] text-white font-semibold text-xs sm:text-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('landing.installModal.downloadApk', 'Download Android APK')}</span>
                </a>
              ) : null}
              <a
                href={apkWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-xs sm:text-sm transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {t('landing.installModal.requestWhatsapp', 'Get App Link on WhatsApp')}
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstallAppModal;
