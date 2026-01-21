'use client';

import { useState, useEffect, useRef } from 'react';
import { SiteConfig, PageSection, CustomPage } from '@/types/siteConfig';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

const SECTION_ICONS: Record<string, string> = {
  hero: '🏠',
  services: '⭐',
  about: '👤',
  booking: '📅',
  testimonials: '💬',
  contact: '📧',
  gallery: '🖼️',
};

export default function PagesEditor({ config, onSave, saving }: Props) {
  const [homeSections, setHomeSections] = useState<PageSection[]>(config.homeSections);
  const [customPages, setCustomPages] = useState<CustomPage[]>(config.customPages);
  const [editingPage, setEditingPage] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const dragNode = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHomeSections(config.homeSections);
    setCustomPages(config.customPages);
  }, [config]);

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    dragNode.current = e.currentTarget as HTMLDivElement;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
    // Add a slight delay to apply dragging styles
    setTimeout(() => {
      if (dragNode.current) {
        dragNode.current.style.opacity = '0.5';
      }
    }, 0);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    // Only clear if leaving the container entirely
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragOverIndex(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const sections = [...homeSections].sort((a, b) => a.order - b.order);
    const [draggedSection] = sections.splice(draggedIndex, 1);
    sections.splice(dropIndex, 0, draggedSection);
    
    // Update order values
    sections.forEach((s, i) => (s.order = i));
    setHomeSections(sections);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    if (dragNode.current) {
      dragNode.current.style.opacity = '1';
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
    dragNode.current = null;
  };

  // Home Sections Management
  const toggleSection = (id: string, enabled: boolean) => {
    setHomeSections(
      homeSections.map((section) =>
        section.id === id ? { ...section, enabled } : section
      )
    );
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const sections = [...homeSections];
    const index = sections.findIndex((s) => s.id === id);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < sections.length - 1)
    ) {
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [sections[index], sections[newIndex]] = [sections[newIndex], sections[index]];
      sections.forEach((s, i) => (s.order = i));
      setHomeSections(sections);
    }
  };

  // Custom Pages Management
  const addCustomPage = () => {
    const newPage: CustomPage = {
      id: `page-${Date.now()}`,
      title: 'New Page',
      slug: 'new-page',
      enabled: true,
      content: {
        heroTitle: 'Page Title',
        heroSubtitle: 'Page description goes here',
        sections: [],
      },
    };
    setCustomPages([...customPages, newPage]);
    setEditingPage(newPage.id);
  };

  const updateCustomPage = (id: string, updates: Partial<CustomPage>) => {
    setCustomPages(
      customPages.map((page) => (page.id === id ? { ...page, ...updates } : page))
    );
  };

  const deleteCustomPage = (id: string) => {
    if (confirm('Are you sure you want to delete this page?')) {
      setCustomPages(customPages.filter((page) => page.id !== id));
      setEditingPage(null);
    }
  };

  const handleSave = () => {
    onSave({ homeSections, customPages });
  };

  const sortedSections = [...homeSections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-2">Pages Editor</h2>
        <p className="text-text-blue/60 text-sm">Manage homepage sections and create custom pages</p>
      </div>

      {/* Homepage Sections */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Homepage Sections</h3>
        <p className="text-text-blue/50 text-sm">Drag to reorder, toggle to enable/disable sections</p>
        
        <div className="space-y-2">
          {sortedSections.map((section, index) => (
            <div
              key={section.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragEnter={(e) => handleDragEnter(e, index)}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center justify-between p-4 rounded-lg border transition-all cursor-grab active:cursor-grabbing ${
                section.enabled
                  ? 'border-white/20 bg-white/5'
                  : 'border-white/10 bg-transparent opacity-50'
              } ${dragOverIndex === index ? 'border-halo-cyan border-2 bg-halo-cyan/10' : ''} ${
                draggedIndex === index ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Drag Handle */}
                <div className="flex flex-col gap-0.5 text-text-blue/40 select-none">
                  <span className="text-xs">⋮⋮</span>
                </div>
                
                {/* Reorder Buttons */}
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveSection(section.id, 'up')}
                    disabled={index === 0}
                    className="p-1 text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 disabled:cursor-not-allowed text-sm"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => moveSection(section.id, 'down')}
                    disabled={index === sortedSections.length - 1}
                    className="p-1 text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 disabled:cursor-not-allowed text-sm"
                  >
                    ▼
                  </button>
                </div>
                
                <span className="text-2xl">{SECTION_ICONS[section.type] || '📄'}</span>
                
                <div>
                  <span className="font-medium text-text-blue capitalize">{section.type}</span>
                  <span className="text-text-blue/40 text-sm ml-2">Section</span>
                </div>
              </div>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-sm text-text-blue/60">
                  {section.enabled ? 'Visible' : 'Hidden'}
                </span>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={section.enabled}
                    onChange={(e) => toggleSection(section.id, e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`w-12 h-6 rounded-full transition-colors ${
                    section.enabled ? 'bg-halo-cyan' : 'bg-white/20'
                  }`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      section.enabled ? 'translate-x-6' : 'translate-x-0.5'
                    } mt-0.5`} />
                  </div>
                </div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Pages */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-cinzel text-lg text-halo-cyan">Custom Pages</h3>
            <p className="text-text-blue/50 text-sm">Create additional pages for your site</p>
          </div>
          <button
            onClick={addCustomPage}
            className="px-4 py-2 rounded-lg border border-halo-cyan/50 text-halo-cyan hover:bg-halo-cyan/10 transition-all text-sm"
          >
            + Add Page
          </button>
        </div>
        
        <div className="space-y-3">
          {customPages.map((page) => (
            <div
              key={page.id}
              className={`border rounded-lg transition-all ${
                editingPage === page.id
                  ? 'border-halo-cyan bg-halo-cyan/5'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={page.enabled}
                      onChange={(e) => updateCustomPage(page.id, { enabled: e.target.checked })}
                      className="w-4 h-4 rounded accent-halo-cyan"
                    />
                  </label>
                  
                  <div className={!page.enabled ? 'opacity-50' : ''}>
                    <span className="font-medium text-text-blue">{page.title}</span>
                    <span className="text-text-blue/40 text-sm ml-2">/{page.slug}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingPage(editingPage === page.id ? null : page.id)}
                    className="px-3 py-1 rounded border border-white/20 text-sm text-text-blue hover:border-halo-cyan hover:text-halo-cyan transition-all"
                  >
                    {editingPage === page.id ? 'Close' : 'Edit'}
                  </button>
                  <button
                    onClick={() => deleteCustomPage(page.id)}
                    className="px-3 py-1 rounded border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
              
              {/* Expanded Edit Form */}
              {editingPage === page.id && (
                <div className="px-4 pb-4 space-y-4 border-t border-white/10 mt-2 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-text-blue/70 text-sm mb-2">Page Title</label>
                      <input
                        type="text"
                        value={page.title}
                        onChange={(e) => updateCustomPage(page.id, { title: e.target.value })}
                        className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-text-blue/70 text-sm mb-2">URL Slug</label>
                      <div className="flex items-center">
                        <span className="text-text-blue/40 mr-1">/</span>
                        <input
                          type="text"
                          value={page.slug}
                          onChange={(e) => updateCustomPage(page.id, { 
                            slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') 
                          })}
                          className="flex-1 bg-transparent border border-white/20 rounded-lg px-4 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-text-blue/70 text-sm mb-2">Hero Title</label>
                    <input
                      type="text"
                      value={page.content.heroTitle}
                      onChange={(e) => updateCustomPage(page.id, { 
                        content: { ...page.content, heroTitle: e.target.value }
                      })}
                      className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-text-blue/70 text-sm mb-2">Hero Subtitle</label>
                    <textarea
                      value={page.content.heroSubtitle}
                      onChange={(e) => updateCustomPage(page.id, { 
                        content: { ...page.content, heroSubtitle: e.target.value }
                      })}
                      rows={2}
                      className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none resize-none"
                    />
                  </div>
                  
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-text-blue/50 text-sm text-center">
                      🚀 Advanced page builder with custom sections coming soon!
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {customPages.length === 0 && (
            <div className="text-center py-8 text-text-blue/50">
              No custom pages yet. Click &quot;+ Add Page&quot; to create one.
            </div>
          )}
        </div>
      </div>

      {/* Page Preview Info */}
      <div className="border border-white/10 rounded-lg p-4">
        <h3 className="font-cinzel text-lg text-halo-cyan mb-3">Quick Tips</h3>
        <ul className="text-text-blue/60 text-sm space-y-2">
          <li>• Reorder homepage sections by clicking the arrows</li>
          <li>• Disabled sections won&apos;t appear on your live site</li>
          <li>• Custom pages are accessible at /[slug]</li>
          <li>• URL slugs should only contain lowercase letters, numbers, and dashes</li>
        </ul>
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
