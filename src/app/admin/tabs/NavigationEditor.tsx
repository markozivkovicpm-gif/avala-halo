'use client';

import { useState, useEffect } from 'react';
import { SiteConfig, NavigationSettings, NavItem } from '@/types/siteConfig';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

export default function NavigationEditor({ config, onSave, saving }: Props) {
  const [navigation, setNavigation] = useState<NavigationSettings>(config.navigation);
  const [editingItem, setEditingItem] = useState<string | null>(null);

  useEffect(() => {
    setNavigation(config.navigation);
  }, [config]);

  const addNavItem = () => {
    const newItem: NavItem = {
      id: `nav-${Date.now()}`,
      label: 'New Link',
      href: '#section',
      order: navigation.items.length,
      enabled: true,
    };
    setNavigation({
      ...navigation,
      items: [...navigation.items, newItem],
    });
    setEditingItem(newItem.id);
  };

  const updateNavItem = (id: string, updates: Partial<NavItem>) => {
    setNavigation({
      ...navigation,
      items: navigation.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    });
  };

  const deleteNavItem = (id: string) => {
    setNavigation({
      ...navigation,
      items: navigation.items.filter((item) => item.id !== id),
    });
  };

  const moveNavItem = (id: string, direction: 'up' | 'down') => {
    const items = [...navigation.items];
    const index = items.findIndex((item) => item.id === id);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < items.length - 1)
    ) {
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [items[index], items[newIndex]] = [items[newIndex], items[index]];
      items.forEach((item, i) => (item.order = i));
      setNavigation({ ...navigation, items });
    }
  };

  const handleSave = () => {
    onSave({ navigation });
  };

  const sortedItems = [...navigation.items].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-2">Navigation Editor</h2>
        <p className="text-text-blue/60 text-sm">Customize your site&apos;s navigation</p>
      </div>

      {/* Logo Settings */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Logo & Brand</h3>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Logo Text</label>
          <input
            type="text"
            value={navigation.logoText}
            onChange={(e) => setNavigation({ ...navigation, logoText: e.target.value })}
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Logo Image URL (optional)</label>
          <input
            type="text"
            value={navigation.logoImage || ''}
            onChange={(e) => setNavigation({ ...navigation, logoImage: e.target.value || undefined })}
            placeholder="https://example.com/logo.svg"
            className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none"
          />
        </div>

        {/* Logo Preview */}
        <div className="mt-4 p-4 bg-white/5 rounded-lg">
          <span className="text-sm text-text-blue/50">Preview:</span>
          <div className="mt-2 font-cinzel text-2xl bg-gradient-to-r from-halo-cyan to-card-gold bg-clip-text text-transparent">
            {navigation.logoText}
          </div>
        </div>
      </div>

      {/* Navigation Items */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-cinzel text-lg text-halo-cyan">Menu Items</h3>
          <button
            onClick={addNavItem}
            className="px-4 py-2 rounded-lg border border-halo-cyan/50 text-halo-cyan hover:bg-halo-cyan/10 transition-all text-sm"
          >
            + Add Item
          </button>
        </div>
        
        <div className="space-y-3">
          {sortedItems.map((item, index) => (
            <div
              key={item.id}
              className={`border rounded-lg p-4 transition-all ${
                editingItem === item.id
                  ? 'border-halo-cyan bg-halo-cyan/5'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Reorder Buttons */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveNavItem(item.id, 'up')}
                      disabled={index === 0}
                      className="p-1 text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => moveNavItem(item.id, 'down')}
                      disabled={index === sortedItems.length - 1}
                      className="p-1 text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ▼
                    </button>
                  </div>
                  
                  {/* Enable Toggle */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={(e) => updateNavItem(item.id, { enabled: e.target.checked })}
                      className="w-4 h-4 rounded accent-halo-cyan"
                    />
                  </label>
                  
                  <div className={!item.enabled ? 'opacity-50' : ''}>
                    <span className="font-medium text-text-blue">{item.label}</span>
                    <span className="text-text-blue/50 text-sm ml-2">→ {item.href}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingItem(editingItem === item.id ? null : item.id)}
                    className="px-3 py-1 rounded border border-white/20 text-sm text-text-blue hover:border-halo-cyan hover:text-halo-cyan transition-all"
                  >
                    {editingItem === item.id ? 'Close' : 'Edit'}
                  </button>
                  <button
                    onClick={() => deleteNavItem(item.id)}
                    className="px-3 py-1 rounded border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
              
              {/* Expanded Edit Form */}
              {editingItem === item.id && (
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-text-blue/70 text-sm mb-2">Label</label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateNavItem(item.id, { label: e.target.value })}
                      className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-text-blue/70 text-sm mb-2">Link (href)</label>
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) => updateNavItem(item.id, { href: e.target.value })}
                      placeholder="#section or /page"
                      className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-2 text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {sortedItems.length === 0 && (
            <div className="text-center py-8 text-text-blue/50">
              No navigation items. Click &quot;+ Add Item&quot; to create one.
            </div>
          )}
        </div>
      </div>

      {/* CTA Button Settings */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Call-to-Action Button</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Button Text</label>
            <input
              type="text"
              value={navigation.ctaButton.text}
              onChange={(e) => setNavigation({
                ...navigation,
                ctaButton: { ...navigation.ctaButton, text: e.target.value }
              })}
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Button Link</label>
            <input
              type="text"
              value={navigation.ctaButton.href}
              onChange={(e) => setNavigation({
                ...navigation,
                ctaButton: { ...navigation.ctaButton, href: e.target.value }
              })}
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
        </div>

        {/* CTA Button Preview */}
        <div className="mt-4">
          <span className="text-sm text-text-blue/50 block mb-2">Preview:</span>
          <button className="px-5 py-2 rounded-lg border border-card-gold text-card-gold hover:bg-card-gold/10 transition-all">
            {navigation.ctaButton.text}
          </button>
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
