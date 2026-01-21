'use client';

import { useState, useEffect } from 'react';
import { SiteConfig, ServiceItem } from '@/types/siteConfig';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

const ICON_OPTIONS = [
  { value: 'tarot', label: 'Tarot Card', icon: '🃏' },
  { value: 'camera', label: 'Camera', icon: '📷' },
  { value: 'stars', label: 'Stars', icon: '⭐' },
  { value: 'moon', label: 'Moon', icon: '🌙' },
  { value: 'sun', label: 'Sun', icon: '☀️' },
  { value: 'crystal', label: 'Crystal', icon: '💎' },
  { value: 'eye', label: 'Eye', icon: '👁️' },
  { value: 'heart', label: 'Heart', icon: '💜' },
];

export default function ServicesEditor({ config, onSave, saving }: Props) {
  const [services, setServices] = useState<ServiceItem[]>(config.services);

  useEffect(() => {
    setServices(config.services);
  }, [config]);

  const handleServiceChange = (index: number, field: keyof ServiceItem, value: string | boolean) => {
    const newServices = [...services];
    newServices[index] = { ...newServices[index], [field]: value };
    setServices(newServices);
  };

  const addService = () => {
    const newService: ServiceItem = {
      id: `service-${Date.now()}`,
      title: 'New Service',
      description: 'Describe your service here...',
      price: '$0',
      duration: '60 min',
      icon: 'stars',
      enabled: true,
    };
    setServices([...services, newService]);
  };

  const removeService = (index: number) => {
    if (confirm('Are you sure you want to delete this service?')) {
      setServices(services.filter((_, i) => i !== index));
    }
  };

  const moveService = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= services.length) return;
    
    const newServices = [...services];
    [newServices[index], newServices[newIndex]] = [newServices[newIndex], newServices[index]];
    setServices(newServices);
  };

  const handleSave = () => {
    onSave({ services });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-cinzel text-xl text-white">Services Editor</h2>
          <p className="text-text-blue/60 text-sm mt-1">Manage your service offerings</p>
        </div>
        <button
          onClick={addService}
          className="px-4 py-2 rounded-lg border border-halo-cyan text-halo-cyan hover:bg-halo-cyan/10 transition-all"
        >
          + Add Service
        </button>
      </div>

      <div className="space-y-4">
        {services.map((service, index) => (
          <div
            key={service.id}
            className={`border rounded-lg p-4 transition-all ${
              service.enabled ? 'border-white/20' : 'border-white/10 opacity-50'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveService(index, 'up')}
                    disabled={index === 0}
                    className="text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => moveService(index, 'down')}
                    disabled={index === services.length - 1}
                    className="text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ▼
                  </button>
                </div>
                <span className="text-2xl">
                  {ICON_OPTIONS.find(i => i.value === service.icon)?.icon || '✨'}
                </span>
                <span className="font-cinzel text-white">{service.title}</span>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={service.enabled}
                    onChange={(e) => handleServiceChange(index, 'enabled', e.target.checked)}
                    className="w-4 h-4 accent-halo-cyan"
                  />
                  <span className="text-text-blue/70 text-sm">Enabled</span>
                </label>
                <button
                  onClick={() => removeService(index)}
                  className="text-red-400/70 hover:text-red-400 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-text-blue/70 text-xs mb-1">Title</label>
                <input
                  type="text"
                  value={service.title}
                  onChange={(e) => handleServiceChange(index, 'title', e.target.value)}
                  className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-text-blue/70 text-xs mb-1">Icon</label>
                <select
                  value={service.icon}
                  onChange={(e) => handleServiceChange(index, 'icon', e.target.value)}
                  className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.icon} {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-text-blue/70 text-xs mb-1">Description</label>
                <textarea
                  rows={2}
                  value={service.description}
                  onChange={(e) => handleServiceChange(index, 'description', e.target.value)}
                  className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none resize-none"
                />
              </div>
              
              <div>
                <label className="block text-text-blue/70 text-xs mb-1">Price</label>
                <input
                  type="text"
                  value={service.price}
                  onChange={(e) => handleServiceChange(index, 'price', e.target.value)}
                  placeholder="$75"
                  className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-text-blue/70 text-xs mb-1">Duration</label>
                <input
                  type="text"
                  value={service.duration}
                  onChange={(e) => handleServiceChange(index, 'duration', e.target.value)}
                  placeholder="45 min"
                  className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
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
