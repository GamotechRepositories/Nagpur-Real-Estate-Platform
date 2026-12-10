import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { PLATFORM_CONTACT } from '../config/landingConfig';

const AppInstallContext = createContext({
  canPromptInstall: false,
  isInstalled: false,
  isModalOpen: false,
  triggerInstall: () => {},
  openInstallModal: () => {},
  closeInstallModal: () => {},
});

export const AppInstallProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true;
    if (isStandalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsModalOpen(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const openInstallModal = useCallback(() => setIsModalOpen(true), []);
  const closeInstallModal = useCallback(() => setIsModalOpen(false), []);

  const triggerInstall = useCallback(async () => {
    if (PLATFORM_CONTACT.androidApkUrl) {
      window.open(PLATFORM_CONTACT.androidApkUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setDeferredPrompt(null);
          return;
        }
      } catch {
        // Fall back to instructional modal if native prompt fails
      }
    }

    setIsModalOpen(true);
  }, [deferredPrompt]);

  return (
    <AppInstallContext.Provider
      value={{
        canPromptInstall: Boolean(deferredPrompt),
        isInstalled,
        isModalOpen,
        triggerInstall,
        openInstallModal,
        closeInstallModal,
      }}
    >
      {children}
    </AppInstallContext.Provider>
  );
};

export const useAppInstall = () => useContext(AppInstallContext);
