import React from 'react';
import { useTranslation } from 'react-i18next';
import { FileCheck2, Building, Layers, Headphones } from 'lucide-react';

const WhyChooseUs = () => {
  const { t } = useTranslation();

  const pillars = [
    {
      icon: FileCheck2,
      title: t('landing.whyUs.pillars.p1Title', 'Document-First Screening'),
      desc: t(
        'landing.whyUs.pillars.p1Desc',
        'Property Tax Receipt, Electricity Bill, and Survey / Property Card checks reduce risk before buyers ever visit.'
      ),
    },
    {
      icon: Building,
      title: t('landing.whyUs.pillars.p2Title', 'Company & External Accountability'),
      desc: t(
        'landing.whyUs.pillars.p2Desc',
        'Clear segregation of company-owned inventory and external-source properties under uniform review rules.'
      ),
    },
    {
      icon: Layers,
      title: t('landing.whyUs.pillars.p3Title', 'Verified Developer Projects'),
      desc: t(
        'landing.whyUs.pillars.p3Desc',
        'Explore structured Nagpur developments with unit configurations, carpet areas, and approval specs.'
      ),
    },
    {
      icon: Headphones,
      title: t('landing.whyUs.pillars.p4Title', 'Instant WhatsApp & Desk Support'),
      desc: t(
        'landing.whyUs.pillars.p4Desc',
        'No endless ticket loops — connect directly with our Civil Lines, Nagpur team via form, phone, or WhatsApp.'
      ),
    },
  ];

  return (
    <section id="why-us" className="py-14 sm:py-20 bg-[#F7F7F7] border-b border-[#E6E6E6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4B8708]">
            {t('landing.whyUs.eyebrow', 'Advisory Standards')}
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#242424] mt-2 leading-tight">
            {t('landing.whyUs.title', 'Why Families & Investors Trust Zameen Par')}
          </h2>
          <p className="text-sm sm:text-base text-[#666666] mt-3 leading-relaxed">
            {t(
              'landing.whyUs.subtitle',
              'Every step from documentation check to site visit scheduling follows transparent standards tailored for Nagpur.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-[#E6E6E6] shadow-sm flex items-start gap-4 hover:border-[#FF792B]/60 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F1F8EB] border border-[#4B8708]/30 text-[#4B8708] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-lg font-bold text-[#242424] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
