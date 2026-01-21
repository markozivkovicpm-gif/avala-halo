'use client';

import { useState, useEffect } from 'react';
import { SiteConfig, ThemeSettings } from '@/types/siteConfig';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

const FONT_OPTIONS = [
  'Cinzel',
  'Montserrat',
  'Playfair Display',
  'Cormorant Garamond',
  'Libre Baskerville',
  'Oswald',
  'Raleway',
  'Roboto',
  'Open Sans',
  'Lato',
  'Poppins',
  'Inter',
];

const SPACING_PRESETS = {
  compact: { sectionPadding: '3rem', cardPadding: '1.5rem', containerMaxWidth: '1000px' },
  default: { sectionPadding: '5rem', cardPadding: '2rem', containerMaxWidth: '1200px' },
  spacious: { sectionPadding: '8rem', cardPadding: '3rem', containerMaxWidth: '1400px' },
};

export default function ThemeEditor({ config, onSave, saving }: Props) {
  const [theme, setTheme] = useState<ThemeSettings>(config.theme);

  useEffect(() => {
    setTheme(config.theme);
  }, [config]);

  const handleColorChange = (key: keyof ThemeSettings['colors'], value: string) => {
    setTheme({
      ...theme,
      colors: { ...theme.colors, [key]: value },
    });
  };

  const handleFontChange = (key: keyof ThemeSettings['fonts'], value: string) => {
    setTheme({
      ...theme,
      fonts: { ...theme.fonts, [key]: value },
    });
  };

  const applySpacingPreset = (preset: keyof typeof SPACING_PRESETS) => {
    setTheme({
      ...theme,
      spacing: SPACING_PRESETS[preset],
    });
  };

  const handleSave = () => {
    onSave({ theme });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-2">Theme Editor</h2>
        <p className="text-text-blue/60 text-sm">Customize colors, fonts, and spacing</p>
      </div>

      {/* Colors */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Colors</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Background (Deep)</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.colors.bgDeep}
                onChange={(e) => handleColorChange('bgDeep', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={theme.colors.bgDeep}
                onChange={(e) => handleColorChange('bgDeep', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Primary Accent (Cyan)</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.colors.haloCyan}
                onChange={(e) => handleColorChange('haloCyan', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={theme.colors.haloCyan}
                onChange={(e) => handleColorChange('haloCyan', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Secondary Accent (Gold)</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.colors.cardGold}
                onChange={(e) => handleColorChange('cardGold', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={theme.colors.cardGold}
                onChange={(e) => handleColorChange('cardGold', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Text Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.colors.textBlue}
                onChange={(e) => handleColorChange('textBlue', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={theme.colors.textBlue}
                onChange={(e) => handleColorChange('textBlue', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Color Preview */}
        <div className="mt-4 p-4 rounded-lg" style={{ background: theme.colors.bgDeep }}>
          <p className="text-sm mb-2" style={{ color: theme.colors.textBlue }}>Preview Text</p>
          <div className="flex gap-2">
            <span className="px-3 py-1 rounded" style={{ background: theme.colors.haloCyan, color: theme.colors.bgDeep }}>Primary</span>
            <span className="px-3 py-1 rounded" style={{ background: theme.colors.cardGold, color: theme.colors.bgDeep }}>Secondary</span>
          </div>
        </div>
      </div>

      {/* Fonts */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Typography</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Heading Font</label>
            <select
              value={theme.fonts.heading}
              onChange={(e) => handleFontChange('heading', e.target.value)}
              className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>{font}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Body Font</label>
            <select
              value={theme.fonts.body}
              onChange={(e) => handleFontChange('body', e.target.value)}
              className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>{font}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Font Preview */}
        <div className="mt-4 p-4 bg-white/5 rounded-lg">
          <p className="text-xl mb-2" style={{ fontFamily: theme.fonts.heading }}>
            Heading Preview ({theme.fonts.heading})
          </p>
          <p className="text-sm" style={{ fontFamily: theme.fonts.body }}>
            Body text preview using {theme.fonts.body}. Lorem ipsum dolor sit amet.
          </p>
        </div>
      </div>

      {/* Spacing */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Spacing & Layout</h3>
        
        <div className="flex gap-2 mb-4">
          <span className="text-text-blue/70 text-sm mr-2">Presets:</span>
          {(['compact', 'default', 'spacious'] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => applySpacingPreset(preset)}
              className="px-3 py-1 rounded border border-white/20 text-sm text-text-blue hover:border-halo-cyan hover:text-halo-cyan transition-all capitalize"
            >
              {preset}
            </button>
          ))}
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Section Padding</label>
            <input
              type="text"
              value={theme.spacing.sectionPadding}
              onChange={(e) => setTheme({
                ...theme,
                spacing: { ...theme.spacing, sectionPadding: e.target.value }
              })}
              placeholder="5rem"
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Card Padding</label>
            <input
              type="text"
              value={theme.spacing.cardPadding}
              onChange={(e) => setTheme({
                ...theme,
                spacing: { ...theme.spacing, cardPadding: e.target.value }
              })}
              placeholder="2rem"
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Max Width</label>
            <input
              type="text"
              value={theme.spacing.containerMaxWidth}
              onChange={(e) => setTheme({
                ...theme,
                spacing: { ...theme.spacing, containerMaxWidth: e.target.value }
              })}
              placeholder="1200px"
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 rounded-lg bg-halo-cyan text-bg-deep font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all duration-300 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
