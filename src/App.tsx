import { useState } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ServicesAndNationalities from './components/ServicesAndNationalities';
import VerificationAndTrustSection from './components/VerificationAndTrustSection';
import RequestAndLocationSection from './components/RequestAndLocationSection';
import FaqAndFooter from './components/FaqAndFooter';

export default function App() {
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>('philippines');
  const [preselectedCountry, setPreselectedCountry] = useState<string>('الفلبين');
  const [preselectedProfession, setPreselectedProfession] = useState<string>('عاملة منزلية');

  const scrollToRequestForm = () => {
    const el = document.getElementById('request');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookWithSelection = (countryName: string, profession?: string) => {
    setPreselectedCountry(countryName);
    if (profession) {
      setPreselectedProfession(profession);
    }
    scrollToRequestForm();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#0F172A]">
      <Header onRequestClick={scrollToRequestForm} />

      <main className="flex-1">
        <HeroSection
          selectedCountryId={selectedCountryId}
          onSelectCountry={setSelectedCountryId}
          onRequestClick={scrollToRequestForm}
        />

        <ServicesAndNationalities
          selectedCountryId={selectedCountryId}
          onSelectCountry={(id) => setSelectedCountryId(id)}
          onBookWithSelection={handleBookWithSelection}
        />

        <VerificationAndTrustSection />

        <RequestAndLocationSection
          preselectedCountry={preselectedCountry}
          preselectedProfession={preselectedProfession}
        />
      </main>

      <FaqAndFooter />
    </div>
  );
}
