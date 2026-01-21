'use client';

import { useState, useEffect } from 'react';
import { SiteConfig } from '@/types/siteConfig';
import ImagePicker from '@/components/ImagePicker';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

export default function ContentEditor({ config, onSave, saving }: Props) {
  const [heroTitle, setHeroTitle] = useState(config.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(config.heroSubtitle);
  const [heroButtonText, setHeroButtonText] = useState(config.heroButtonText);
  const [aboutTitle, setAboutTitle] = useState(config.aboutTitle);
  const [aboutText, setAboutText] = useState(config.aboutText);
  const [aboutSubtext, setAboutSubtext] = useState(config.aboutSubtext);
  const [aboutImage, setAboutImage] = useState(config.aboutImage || '');
  const [aboutImageSize, setAboutImageSize] = useState<'small' | 'medium' | 'large'>(config.aboutImageSize || 'medium');
  const [siteName, setSiteName] = useState(config.siteName);
  const [siteDescription, setSiteDescription] = useState(config.siteDescription);
  const [footerText, setFooterText] = useState(config.footerText);

  useEffect(() => {
    setHeroTitle(config.heroTitle);
    setHeroSubtitle(config.heroSubtitle);
    setHeroButtonText(config.heroButtonText);
    setAboutTitle(config.aboutTitle);
    setAboutText(config.aboutText);
    setAboutSubtext(config.aboutSubtext);
    setAboutImage(config.aboutImage || '');
    setAboutImageSize(config.aboutImageSize || 'medium');
    setSiteName(config.siteName);
    setSiteDescription(config.siteDescription);
    setFooterText(config.footerText);
  }, [config]);

  const handleSave = () => {
    onSave({
      heroTitle,
      heroSubtitle,
      heroButtonText,
      aboutTitle,
      aboutText,
      aboutSubtext,
      aboutImage: aboutImage || undefined,
      aboutImageSize,
      siteName,
      siteDescription,
      footerText,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-6">Content Editor</h2>
        <p className="text-text-blue/60 text-sm mb-6">Edit all text content on your website.</p>
      </div>

      {/* Hero Section */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Hero Section</h3>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Main Title</label>
          <input
            type="text"
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Subtitle</label>
          <input
            type="text"
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Button Text</label>
          <input
            type="text"
            value={heroButtonText}
            onChange={(e) => setHeroButtonText(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
      </div>

      {/* About Section */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">About Section</h3>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Title</label>
          <input
            type="text"
            value={aboutTitle}
            onChange={(e) => setAboutTitle(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImagePicker
            value={aboutImage}
            onChange={setAboutImage}
            label="Profile Photo"
          />
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Photo Size</label>
            <div className="flex gap-2">
              {(['small', 'medium', 'large'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setAboutImageSize(size)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm capitalize transition-all ${
                    aboutImageSize === size
                      ? 'bg-halo-cyan text-bg-deep'
                      : 'bg-white/5 text-text-blue border border-white/10 hover:border-halo-cyan'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            <p className="text-text-blue/40 text-xs mt-2">
              {aboutImageSize === 'small' && 'Small: 80px'}
              {aboutImageSize === 'medium' && 'Medium: 128px'}
              {aboutImageSize === 'large' && 'Large: 192px'}
            </p>
          </div>
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Main Text</label>
          <textarea
            rows={4}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none resize-none"
          />
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Secondary Text</label>
          <textarea
            rows={2}
            value={aboutSubtext}
            onChange={(e) => setAboutSubtext(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none resize-none"
          />
        </div>
      </div>

      {/* Site Meta */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Site Meta</h3>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Site Name</label>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Site Description (SEO)</label>
          <textarea
            rows={2}
            value={siteDescription}
            onChange={(e) => setSiteDescription(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none resize-none"
          />
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Footer Text</label>
          <input
            type="text"
            value={footerText}
            onChange={(e) => setFooterText(e.target.value)}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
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
