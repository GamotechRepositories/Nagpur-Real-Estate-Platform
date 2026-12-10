import React from 'react';
import { Helmet } from 'react-helmet-async';
import LandingHero from './LandingHero';
import PlatformOverview from './PlatformOverview';
import MobileAppShowcase from './MobileAppShowcase';
import WhyChooseUs from './WhyChooseUs';
import ContactSection from './ContactSection';

const HomePage = () => {
  return (
    <>
      <Helmet>
        <title>Zameen Par — Verified Real Estate & Mobile App | Nagpur</title>
        <meta
          name="description"
          content="Zameen Par is Nagpur's verified real estate platform. Install the mobile app, connect on WhatsApp, or contact our Nagpur property desk."
        />
      </Helmet>

      <div>
        <LandingHero />
        <PlatformOverview />
        <MobileAppShowcase />
        <WhyChooseUs />
        <ContactSection />
      </div>
    </>
  );
};

export default HomePage;
