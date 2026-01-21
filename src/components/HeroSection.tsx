'use client';

import { useSiteConfig } from '@/contexts/SiteConfigContext';

export default function HeroSection() {
  const { config } = useSiteConfig();

  return (
    <section className="min-h-[40vh] flex flex-col items-center justify-center px-4 py-8 md:py-10">
      {/* Compact Logo + Title Row */}
      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 mb-6">
        {/* Smaller Logo SVG */}
        <div className="relative w-24 h-24 md:w-32 md:h-32 animate-float flex-shrink-0">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <defs>
              <filter id="glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="glow-gold" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00f0ff" />
                <stop offset="100%" stopColor="#00a0cc" />
              </linearGradient>
            </defs>

            <circle
              cx="100"
              cy="100"
              r="70"
              fill="none"
              stroke="url(#ring-gradient)"
              strokeWidth="3"
              filter="url(#glow-cyan)"
              className="drop-shadow-[0_0_15px_rgba(0,240,255,0.6)]"
            />
            <circle cx="100" cy="100" r="65" fill="none" stroke="rgba(0, 240, 255, 0.2)" strokeWidth="1" />
            <path d="M40 140 L100 55 L160 140 Z" fill="#050510" stroke="#00f0ff" strokeWidth="2" filter="url(#glow-cyan)" />
            <path d="M85 85 L100 55 L115 85 Z" fill="rgba(174, 238, 255, 0.3)" stroke="none" />
            <path d="M60 140 L100 80 L140 140 Z" fill="#1a103c" stroke="none" />

            <g transform="rotate(20, 145, 70)">
              <rect x="120" y="35" width="50" height="70" rx="4" fill="rgba(238, 188, 81, 0.1)" stroke="#eebc51" strokeWidth="2.5" filter="url(#glow-gold)" className="drop-shadow-[0_0_12px_rgba(238,188,81,0.5)]" />
              <circle cx="145" cy="70" r="12" fill="none" stroke="#eebc51" strokeWidth="1" opacity="0.6" />
              <circle cx="145" cy="70" r="4" fill="#eebc51" opacity="0.8" />
            </g>

            <circle cx="30" cy="60" r="1.5" fill="#00f0ff" opacity="0.8" />
            <circle cx="170" cy="150" r="1" fill="#eebc51" opacity="0.7" />
            <circle cx="50" cy="170" r="1.2" fill="#aeeeff" opacity="0.6" />
            <circle cx="160" cy="40" r="0.8" fill="#ffffff" opacity="0.5" />
          </svg>
        </div>

        {/* Title & Subtitle stacked */}
        <div className="text-center md:text-left">
          <h1 className="font-cinzel text-3xl md:text-5xl lg:text-6xl tracking-[0.2em] text-gradient-hero mb-2">
            {config.heroTitle}
          </h1>
          <p className="font-montserrat text-sm md:text-base text-text-blue/70 tracking-wide max-w-md">
            {config.heroSubtitle}
          </p>
        </div>
      </div>

      {/* Compact CTA Button */}
      <a
        href="#booking"
        className="group relative px-6 py-3 font-montserrat text-xs tracking-widest uppercase"
      >
        <span className="relative z-10 text-halo-cyan group-hover:text-bg-deep transition-colors duration-300">
          {config.heroButtonText || 'Begin Your Journey'}
        </span>
        <div className="absolute inset-0 border-2 border-halo-cyan rounded-full group-hover:bg-halo-cyan transition-all duration-300" />
        <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl bg-halo-cyan/30" />
      </a>
    </section>
  );
}
