'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useSiteConfig } from '@/contexts/SiteConfigContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { config } = useSiteConfig();
  
  // Get enabled navigation items sorted by order
  const navItems = (config.navigation?.items || [])
    .filter(item => item.enabled)
    .sort((a, b) => a.order - b.order);
  
  const logoText = config.navigation?.logoText || 'AVALA HALO';
  const ctaButton = config.navigation?.ctaButton || { text: 'Book a Reading', href: '#booking' };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div
        className="backdrop-blur-xl bg-white/5 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10">
                {/* Mini logo SVG */}
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Cyan ring */}
                  <circle
                    cx="50"
                    cy="50"
                    r="35"
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth="2"
                    className="group-hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.8)] transition-all duration-300"
                  />
                  {/* Mountain silhouette */}
                  <path
                    d="M25 70 L50 35 L75 70 Z"
                    fill="#050510"
                    stroke="#00f0ff"
                    strokeWidth="1"
                  />
                  <path
                    d="M35 70 L50 50 L65 70 Z"
                    fill="#1a103c"
                    stroke="none"
                  />
                  {/* Gold card overlay */}
                  <rect
                    x="55"
                    y="20"
                    width="25"
                    height="35"
                    rx="2"
                    fill="none"
                    stroke="#eebc51"
                    strokeWidth="2"
                    transform="rotate(15, 67, 37)"
                    className="group-hover:drop-shadow-[0_0_8px_rgba(238,188,81,0.8)] transition-all duration-300"
                  />
                </svg>
              </div>
              <span className="font-cinzel text-lg tracking-widest text-gradient-hero">
                {logoText}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navItems.map(item => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="font-montserrat text-sm text-text-blue/80 hover:text-halo-cyan transition-colors duration-300"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={ctaButton.href}
                className="font-montserrat text-sm px-4 py-2 rounded-full border border-halo-cyan/50 text-halo-cyan hover:bg-halo-cyan/10 hover:border-halo-cyan transition-all duration-300"
              >
                {ctaButton.text}
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-text-blue hover:text-halo-cyan transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden backdrop-blur-xl bg-bg-deep/90 border-t border-white/10">
            <div className="px-4 py-4 space-y-4">
              {navItems.map(item => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="block font-montserrat text-sm text-text-blue/80 hover:text-halo-cyan transition-colors duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={ctaButton.href}
                className="block font-montserrat text-sm text-halo-cyan"
                onClick={() => setIsMenuOpen(false)}
              >
                {ctaButton.text}
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
