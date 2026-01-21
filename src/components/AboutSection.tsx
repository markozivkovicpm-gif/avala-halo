'use client';

import Image from 'next/image';
import { useSiteConfig } from '@/contexts/SiteConfigContext';

const sizeMap = {
  small: 'w-20 h-20',
  medium: 'w-32 h-32',
  large: 'w-48 h-48',
};

const iconSizeMap = {
  small: 'w-10 h-10',
  medium: 'w-16 h-16',
  large: 'w-24 h-24',
};

export default function AboutSection() {
  const { config } = useSiteConfig();
  const imageSize = config.aboutImageSize || 'medium';

  return (
    <section id="about" className="py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="glass-card p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6 items-center">
            {/* Profile Photo */}
            <div className="flex-shrink-0">
              <div className={`relative ${sizeMap[imageSize]} rounded-full overflow-hidden`}>
                {config.aboutImage ? (
                  <>
                    <Image
                      src={config.aboutImage}
                      alt={config.aboutTitle}
                      fill
                      className="object-cover"
                      sizes={imageSize === 'large' ? '192px' : imageSize === 'medium' ? '128px' : '80px'}
                    />
                    {/* Decorative ring overlay */}
                    <div className="absolute inset-0 rounded-full border-2 border-halo-cyan/30 pointer-events-none" />
                    <div className="absolute inset-0 rounded-full border border-card-gold/20 animate-pulse pointer-events-none" />
                  </>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-br from-halo-cyan/20 to-card-gold/20" />
                    <div className="absolute inset-2 rounded-full border-2 border-halo-cyan/30" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg
                        className={`${iconSizeMap[imageSize]} text-text-blue/30`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                      </svg>
                    </div>
                    <div className="absolute inset-0 rounded-full border border-card-gold/20 animate-pulse" />
                  </>
                )}
              </div>
            </div>

            {/* About text */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="font-cinzel text-2xl md:text-3xl text-gradient-hero mb-4">
                {config.aboutTitle}
              </h2>
              <p className="text-text-blue/80 leading-relaxed mb-4">
                {config.aboutText}
              </p>
              <p className="text-text-blue/60 leading-relaxed text-sm">
                {config.aboutSubtext}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
