'use client';

import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import BookingWizard from "@/components/BookingWizard";
import AboutSection from "@/components/AboutSection";
import { useSiteConfig } from "@/contexts/SiteConfigContext";

// Map section types to components
const SECTION_COMPONENTS: Record<string, React.ComponentType> = {
  hero: HeroSection,
  services: ServicesSection,
  about: AboutSection,
};

// Booking section as a standalone component for the map
function BookingSection() {
  return (
    <section id="booking" className="py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h2 className="font-cinzel text-2xl md:text-3xl text-center text-gradient-hero mb-2">
          Book Your Reading
        </h2>
        <p className="text-center text-text-blue/70 mb-6 max-w-2xl mx-auto text-sm">
          Choose a date and time that resonates with your spirit. The stars will guide our session.
        </p>
        <BookingWizard />
      </div>
    </section>
  );
}

// Add booking to the components map
SECTION_COMPONENTS.booking = BookingSection;

export default function Home() {
  const { config } = useSiteConfig();
  
  // Get enabled sections sorted by order
  const sections = [...(config.homeSections || [])]
    .filter(section => section.enabled)
    .sort((a, b) => a.order - b.order);

  // If no sections configured, show default layout
  if (sections.length === 0) {
    return (
      <div className="relative">
        <HeroSection />
        <ServicesSection />
        <AboutSection />
        <BookingSection />
      </div>
    );
  }

  return (
    <div className="relative">
      {sections.map(section => {
        const Component = SECTION_COMPONENTS[section.type];
        if (!Component) return null;
        return <Component key={section.id} />;
      })}
    </div>
  );
}
