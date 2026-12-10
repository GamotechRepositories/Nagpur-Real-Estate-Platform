import React from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import InstallAppModal from '../common/InstallAppModal';
import { AppInstallProvider } from '../../context/AppInstallContext';
import { getWhatsAppUrl } from '../../config/landingConfig';

const PublicLayout = () => {
  const { t } = useTranslation();

  return (
    <AppInstallProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#242424] overflow-x-clip">
        <Header />
        <main className="flex-1 w-full">
          <Outlet />
        </main>
        <Footer />
        <InstallAppModal />

        {/* Floating Quick WhatsApp Action */}
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('landing.nav.whatsapp', 'WhatsApp')}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-sm shadow-lg shadow-emerald-950/25 ring-2 ring-white transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5 shrink-0" />
          <span className="hidden sm:inline">{t('landing.nav.whatsapp', 'WhatsApp')}</span>
        </a>
      </div>
    </AppInstallProvider>
  );
};

export default PublicLayout;
