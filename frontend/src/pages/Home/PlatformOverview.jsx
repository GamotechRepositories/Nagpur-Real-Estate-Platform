import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, ShieldCheck, FileCheck2, Languages } from 'lucide-react';

const PlatformOverview = () => {
  const { t } = useTranslation();

  const cards = [
    {
      icon: Building2,
      title: t('landing.features.cards.categoriesTitle', 'Residential, Commercial & Land'),
      description: t(
        'landing.features.cards.categoriesDesc',
        'Structured browsing for Buy, Rent, and Land parcels across Commercial, Residential, and Agriculture classifications measured in Sq.Ft.'
      ),
    },
    {
      icon: ShieldCheck,
      title: t('landing.features.cards.verificationTitle', '7-Day Mandatory Verification'),
      description: t(
        'landing.features.cards.verificationDesc',
        'Every submitted property undergoes a strict 7-day compliance inspection covering both company-owned and external-source listings.'
      ),
    },
    {
      icon: FileCheck2,
      title: t('landing.features.cards.documentsTitle', 'Mandatory Document Screening'),
      description: t(
        'landing.features.cards.documentsDesc',
        'Listings require Property Tax Receipt, Electricity Bill, and Survey / Property Card records before approval to go live.'
      ),
    },
    {
      icon: Languages,
      title: t('landing.features.cards.languageTitle', 'English, Hindi & Marathi'),
      description: t(
        'landing.features.cards.languageDesc',
        'Switch seamlessly between English, Hindi, and Marathi in our mobile app for effortless access by owners, buyers, and agents.'
      ),
    },
  ];

  return (
    <section id="features" className="py-14 sm:py-20 bg-[#F7F7F7] border-b border-[#E6E6E6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4B8708]">
            {t('landing.features.eyebrow', 'Platform Overview')}
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#242424] mt-2 leading-tight">
            {t('landing.features.title', 'Built for Clarity & Trust in Nagpur Real Estate')}
          </h2>
          <p className="text-sm sm:text-base text-[#666666] mt-3 leading-relaxed">
            {t(
              'landing.features.subtitle',
              'Zameen Par removes unverified clutter by focusing on documented properties, transparent categories, and instant human support.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-[#E6E6E6] shadow-sm hover:shadow-md hover:border-[#4B8708]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#FFF2EB] text-[#FF792B] border border-[#FF792B]/25 flex items-center justify-center mb-5 shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#242424] mb-2.5 leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PlatformOverview;
