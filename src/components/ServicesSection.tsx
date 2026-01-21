'use client';

import { useSiteConfig } from '@/contexts/SiteConfigContext';

const iconMap: Record<string, string> = {
  tarot: 'tarot',
  photography: 'camera',
  birthchart: 'stars',
  ceremony: 'moon',
};

function ServiceIcon({ type }: { type: string }) {
  const iconClass = "w-12 h-12 text-halo-cyan group-hover:text-card-gold transition-colors duration-300";
  
  switch (type) {
    case "tarot":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 6v2M12 16v2M6 12h2M16 12h2" />
        </svg>
      );
    case "camera":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    case "stars":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "moon":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      );
    default:
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      );
  }
}

export default function ServicesSection() {
  const { config } = useSiteConfig();
  
  // Filter to only show enabled services
  const enabledServices = config.services.filter(s => s.enabled);

  return (
    <section id="services" className="py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="font-cinzel text-2xl md:text-3xl text-center text-gradient-hero mb-2">
          Cosmic Services
        </h2>
        <p className="text-center text-text-blue/70 mb-8 max-w-2xl mx-auto text-sm">
          Each offering is designed to connect you with the mystical energies that guide your path.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enabledServices.map((service, index) => (
            <div
              key={service.id || index}
              className="group glass-card glass-card-hover p-8 transition-all duration-300 hover:scale-[1.02]"
            >
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  <ServiceIcon type={iconMap[service.id] || 'tarot'} />
                </div>
                <div className="flex-1">
                  <h3 className="font-cinzel text-xl text-white mb-2 group-hover:text-halo-cyan transition-colors duration-300">
                    {service.title}
                  </h3>
                  <p className="text-text-blue/70 text-sm mb-4 leading-relaxed">
                    {service.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-card-gold font-semibold">{service.price}</span>
                    <span className="text-text-blue/50">•</span>
                    <span className="text-text-blue/60">{service.duration}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
