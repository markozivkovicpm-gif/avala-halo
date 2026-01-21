'use client';

import { useState, useEffect } from 'react';
import { 
  SiteConfig, 
  PageSection, 
  CustomPage,
  GallerySettings,
  GalleryImage,
  TextSectionContent,
  ImageSectionContent,
  CTASectionContent,
  FeaturesSectionContent,
  FeatureItem,
  DividerSectionContent,
} from '@/types/siteConfig';
import Image from 'next/image';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

interface MediaItem {
  id: string;
  url: string;
  originalName: string;
}

const SECTION_TYPES = [
  { type: 'text', label: 'Text Block', icon: '📝', description: 'Heading and paragraph text' },
  { type: 'image', label: 'Image', icon: '🖼️', description: 'Single image with caption' },
  { type: 'gallery', label: 'Photo Gallery', icon: '🎨', description: 'Grid of images' },
  { type: 'cta', label: 'Call to Action', icon: '🎯', description: 'Button with message' },
  { type: 'features', label: 'Features', icon: '⭐', description: 'Feature cards grid' },
  { type: 'divider', label: 'Divider', icon: '➖', description: 'Visual separator' },
  { type: 'video', label: 'Video', icon: '🎬', description: 'Embedded video' },
] as const;

const GALLERY_LAYOUTS = [
  { value: 'grid-2', label: '2 Columns', preview: '▢ ▢' },
  { value: 'grid-3', label: '3 Columns', preview: '▢ ▢ ▢' },
  { value: 'grid-4', label: '4 Columns', preview: '▢▢▢▢' },
  { value: 'masonry', label: 'Masonry', preview: '▢▢▯' },
  { value: 'carousel', label: 'Carousel', preview: '◀ ▢ ▶' },
  { value: 'filmstrip', label: 'Filmstrip', preview: '▢▢▢→' },
] as const;

const DEFAULT_GALLERY: GallerySettings = {
  images: [],
  layout: 'grid-3',
  gap: 'medium',
  aspectRatio: 'square',
  showCaptions: true,
  enableLightbox: true,
  hoverEffect: 'zoom',
};

const DEFAULT_TEXT: TextSectionContent = {
  heading: '',
  subheading: '',
  body: '',
  alignment: 'center',
  maxWidth: 'medium',
};

const DEFAULT_IMAGE: ImageSectionContent = {
  url: '',
  alt: '',
  caption: '',
  size: 'medium',
  alignment: 'center',
  rounded: true,
  shadow: true,
};

const DEFAULT_CTA: CTASectionContent = {
  heading: 'Ready to Get Started?',
  subheading: '',
  buttonText: 'Contact Us',
  buttonLink: '#contact',
  buttonStyle: 'primary',
  backgroundStyle: 'gradient',
};

const DEFAULT_FEATURES: FeaturesSectionContent = {
  heading: '',
  subheading: '',
  items: [],
  columns: 3,
  iconStyle: 'emoji',
};

const DEFAULT_DIVIDER: DividerSectionContent = {
  style: 'stars',
  height: 'medium',
  color: '#00f0ff',
};

export default function PageBuilder({ config, onSave, saving }: Props) {
  const [customPages, setCustomPages] = useState<CustomPage[]>(config.customPages || []);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [showAddSection, setShowAddSection] = useState(false);
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPickerCallback, setMediaPickerCallback] = useState<((url: string) => void) | null>(null);

  useEffect(() => {
    setCustomPages(config.customPages || []);
    fetchMedia();
  }, [config]);

  const fetchMedia = async () => {
    try {
      const response = await fetch('/api/media');
      if (response.ok) {
        const data = await response.json();
        setMediaLibrary(data.items || []);
      }
    } catch (error) {
      console.error('Error fetching media:', error);
    }
  };

  const selectedPage = customPages.find(p => p.id === selectedPageId);

  // Page Management
  const addPage = () => {
    const newPage: CustomPage = {
      id: `page-${Date.now()}`,
      title: 'New Page',
      slug: `new-page-${Date.now()}`,
      enabled: true,
      content: {
        heroTitle: 'Page Title',
        heroSubtitle: 'Page description',
        sections: [],
      },
    };
    setCustomPages([...customPages, newPage]);
    setSelectedPageId(newPage.id);
  };

  const updatePage = (updates: Partial<CustomPage>) => {
    if (!selectedPageId) return;
    setCustomPages(
      customPages.map(p => p.id === selectedPageId ? { ...p, ...updates } : p)
    );
  };

  const deletePage = () => {
    if (!selectedPageId || !confirm('Delete this page?')) return;
    setCustomPages(customPages.filter(p => p.id !== selectedPageId));
    setSelectedPageId(null);
  };

  // Section Management
  const addSection = (type: string) => {
    if (!selectedPage) return;
    
    let content: PageSection['content'] = undefined;
    
    switch (type) {
      case 'text':
        content = { type: 'text', data: { ...DEFAULT_TEXT } };
        break;
      case 'image':
        content = { type: 'image', data: { ...DEFAULT_IMAGE } };
        break;
      case 'gallery':
        content = { type: 'gallery', data: { ...DEFAULT_GALLERY } };
        break;
      case 'cta':
        content = { type: 'cta', data: { ...DEFAULT_CTA } };
        break;
      case 'features':
        content = { type: 'features', data: { ...DEFAULT_FEATURES } };
        break;
      case 'divider':
        content = { type: 'divider', data: { ...DEFAULT_DIVIDER } };
        break;
    }

    const newSection: PageSection = {
      id: `section-${Date.now()}`,
      type: type as PageSection['type'],
      enabled: true,
      order: selectedPage.content.sections.length,
      content,
    };

    updatePage({
      content: {
        ...selectedPage.content,
        sections: [...selectedPage.content.sections, newSection],
      },
    });
    setShowAddSection(false);
    setEditingSection(newSection.id);
  };

  const updateSection = (sectionId: string, updates: Partial<PageSection>) => {
    if (!selectedPage) return;
    updatePage({
      content: {
        ...selectedPage.content,
        sections: selectedPage.content.sections.map(s =>
          s.id === sectionId ? { ...s, ...updates } : s
        ),
      },
    });
  };

  const deleteSection = (sectionId: string) => {
    if (!selectedPage || !confirm('Delete this section?')) return;
    updatePage({
      content: {
        ...selectedPage.content,
        sections: selectedPage.content.sections.filter(s => s.id !== sectionId),
      },
    });
    setEditingSection(null);
  };

  const moveSection = (sectionId: string, direction: 'up' | 'down') => {
    if (!selectedPage) return;
    const sections = [...selectedPage.content.sections];
    const index = sections.findIndex(s => s.id === sectionId);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < sections.length - 1)
    ) {
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [sections[index], sections[newIndex]] = [sections[newIndex], sections[index]];
      sections.forEach((s, i) => (s.order = i));
      updatePage({ content: { ...selectedPage.content, sections } });
    }
  };

  const openMediaPicker = (callback: (url: string) => void) => {
    setMediaPickerCallback(() => callback);
    setShowMediaPicker(true);
  };

  const handleSave = () => {
    onSave({ customPages });
  };

  const editingContent = selectedPage?.content.sections.find(s => s.id === editingSection);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-cinzel text-xl text-white">Advanced Page Builder</h2>
          <p className="text-text-blue/60 text-sm">Create custom pages with drag-and-drop sections</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-halo-cyan text-bg-deep font-semibold rounded-lg hover:bg-halo-cyan/80 transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Pages Sidebar */}
        <div className="col-span-3 border border-white/10 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-cinzel text-halo-cyan">Pages</h3>
            <button
              onClick={addPage}
              className="p-2 text-halo-cyan hover:bg-halo-cyan/10 rounded-lg transition-colors"
            >
              + Add
            </button>
          </div>
          
          <div className="space-y-2">
            {customPages.map(page => (
              <button
                key={page.id}
                onClick={() => setSelectedPageId(page.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  selectedPageId === page.id
                    ? 'border-halo-cyan bg-halo-cyan/10'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="text-text-blue font-medium">{page.title}</div>
                <div className="text-text-blue/40 text-xs">/{page.slug}</div>
              </button>
            ))}
            {customPages.length === 0 && (
              <p className="text-text-blue/40 text-sm text-center py-4">No pages yet</p>
            )}
          </div>
        </div>

        {/* Main Editor */}
        <div className="col-span-9">
          {selectedPage ? (
            <div className="space-y-6">
              {/* Page Settings */}
              <div className="border border-white/10 rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-halo-cyan">Page Settings</h3>
                  <button
                    onClick={deletePage}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Delete Page
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-text-blue/70 text-sm mb-1">Page Title</label>
                    <input
                      type="text"
                      value={selectedPage.title}
                      onChange={(e) => updatePage({ title: e.target.value })}
                      className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-text-blue/70 text-sm mb-1">URL Slug</label>
                    <input
                      type="text"
                      value={selectedPage.slug}
                      onChange={(e) => updatePage({ slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                      className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sections List */}
              <div className="border border-white/10 rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-halo-cyan">Sections</h3>
                  <button
                    onClick={() => setShowAddSection(true)}
                    className="px-4 py-2 border border-halo-cyan text-halo-cyan rounded-lg hover:bg-halo-cyan/10 transition-colors"
                  >
                    + Add Section
                  </button>
                </div>

                <div className="space-y-2">
                  {selectedPage.content.sections
                    .sort((a, b) => a.order - b.order)
                    .map((section, index) => (
                      <div
                        key={section.id}
                        className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                          editingSection === section.id
                            ? 'border-halo-cyan bg-halo-cyan/5'
                            : 'border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => moveSection(section.id, 'up')}
                            disabled={index === 0}
                            className="text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 text-xs"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => moveSection(section.id, 'down')}
                            disabled={index === selectedPage.content.sections.length - 1}
                            className="text-text-blue/50 hover:text-halo-cyan disabled:opacity-30 text-xs"
                          >
                            ▼
                          </button>
                        </div>

                        <span className="text-xl">
                          {SECTION_TYPES.find(t => t.type === section.type)?.icon || '📄'}
                        </span>

                        <div className="flex-1">
                          <div className="text-text-blue capitalize">{section.type}</div>
                          <div className="text-text-blue/40 text-xs">
                            {section.enabled ? 'Visible' : 'Hidden'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingSection(section.id)}
                            className="px-3 py-1 text-halo-cyan border border-halo-cyan/30 rounded hover:bg-halo-cyan/10 text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteSection(section.id)}
                            className="px-3 py-1 text-red-400 border border-red-400/30 rounded hover:bg-red-400/10 text-sm"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  
                  {selectedPage.content.sections.length === 0 && (
                    <div className="text-center py-8 text-text-blue/40">
                      <p>No sections yet. Click &quot;Add Section&quot; to start building.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Section Editor */}
              {editingSection && editingContent && (
                <SectionEditor
                  section={editingContent}
                  onUpdate={(updates) => updateSection(editingSection, updates)}
                  onClose={() => setEditingSection(null)}
                  openMediaPicker={openMediaPicker}
                  mediaLibrary={mediaLibrary}
                />
              )}
            </div>
          ) : (
            <div className="border border-white/10 rounded-lg p-8 text-center">
              <p className="text-text-blue/40">Select a page to edit or create a new one</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Section Modal */}
      {showAddSection && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-bg-deep border border-white/20 rounded-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-cinzel text-xl text-halo-cyan">Add Section</h3>
              <button
                onClick={() => setShowAddSection(false)}
                className="text-text-blue/60 hover:text-text-blue"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              {SECTION_TYPES.map(({ type, label, icon, description }) => (
                <button
                  key={type}
                  onClick={() => addSection(type)}
                  className="p-4 border border-white/10 rounded-lg hover:border-halo-cyan hover:bg-halo-cyan/5 transition-all text-left"
                >
                  <span className="text-2xl">{icon}</span>
                  <div className="mt-2 text-text-blue font-medium">{label}</div>
                  <div className="text-text-blue/40 text-xs">{description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      {showMediaPicker && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-bg-deep border border-white/20 rounded-xl p-6 w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-cinzel text-xl text-halo-cyan">Select Image</h3>
              <button
                onClick={() => setShowMediaPicker(false)}
                className="text-text-blue/60 hover:text-text-blue"
              >
                ✕
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1 grid grid-cols-4 gap-4">
              {mediaLibrary.map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    mediaPickerCallback?.(item.url);
                    setShowMediaPicker(false);
                  }}
                  className="aspect-square relative rounded-lg overflow-hidden border border-white/10 hover:border-halo-cyan transition-all"
                >
                  <Image
                    src={item.url}
                    alt={item.originalName}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
              {mediaLibrary.length === 0 && (
                <p className="col-span-4 text-center py-8 text-text-blue/40">
                  No images in library. Upload some in the Media tab first.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Section Editor Component
interface SectionEditorProps {
  section: PageSection;
  onUpdate: (updates: Partial<PageSection>) => void;
  onClose: () => void;
  openMediaPicker: (callback: (url: string) => void) => void;
  mediaLibrary: MediaItem[];
}

function SectionEditor({ section, onUpdate, onClose, openMediaPicker, mediaLibrary }: SectionEditorProps) {
  const content = section.content as { type: string; data: Record<string, unknown> } | undefined;

  const updateContent = (data: Record<string, unknown>) => {
    onUpdate({
      content: { ...content, data } as PageSection['content'],
    });
  };

  return (
    <div className="border border-halo-cyan/50 rounded-lg p-6 space-y-6 bg-halo-cyan/5">
      <div className="flex items-center justify-between">
        <h3 className="font-cinzel text-lg text-halo-cyan">
          Edit {section.type.charAt(0).toUpperCase() + section.type.slice(1)} Section
        </h3>
        <button onClick={onClose} className="text-text-blue/60 hover:text-text-blue">
          Done
        </button>
      </div>

      {/* Enable/Disable Toggle */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={section.enabled}
          onChange={(e) => onUpdate({ enabled: e.target.checked })}
          className="w-5 h-5 rounded"
        />
        <span className="text-text-blue">Section Visible</span>
      </label>

      {/* Type-specific editors */}
      {section.type === 'text' && content?.type === 'text' && (
        <TextEditor data={content.data as unknown as TextSectionContent} onChange={updateContent} />
      )}

      {section.type === 'image' && content?.type === 'image' && (
        <ImageEditor 
          data={content.data as unknown as ImageSectionContent} 
          onChange={updateContent}
          openMediaPicker={openMediaPicker}
        />
      )}

      {section.type === 'gallery' && content?.type === 'gallery' && (
        <GalleryEditor 
          data={content.data as unknown as GallerySettings} 
          onChange={updateContent}
          openMediaPicker={openMediaPicker}
          mediaLibrary={mediaLibrary}
        />
      )}

      {section.type === 'cta' && content?.type === 'cta' && (
        <CTAEditor data={content.data as unknown as CTASectionContent} onChange={updateContent} />
      )}

      {section.type === 'features' && content?.type === 'features' && (
        <FeaturesEditor data={content.data as unknown as FeaturesSectionContent} onChange={updateContent} />
      )}

      {section.type === 'divider' && content?.type === 'divider' && (
        <DividerEditor data={content.data as unknown as DividerSectionContent} onChange={updateContent} />
      )}
    </div>
  );
}

// Text Section Editor
function TextEditor({ data, onChange }: { data: TextSectionContent; onChange: (d: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Heading</label>
        <input
          type="text"
          value={data.heading || ''}
          onChange={(e) => onChange({ ...data, heading: e.target.value })}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          placeholder="Section heading..."
        />
      </div>
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Subheading</label>
        <input
          type="text"
          value={data.subheading || ''}
          onChange={(e) => onChange({ ...data, subheading: e.target.value })}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          placeholder="Optional subheading..."
        />
      </div>
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Body Text</label>
        <textarea
          value={data.body}
          onChange={(e) => onChange({ ...data, body: e.target.value })}
          rows={4}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none resize-none"
          placeholder="Your content here..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Alignment</label>
          <select
            value={data.alignment}
            onChange={(e) => onChange({ ...data, alignment: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Max Width</label>
          <select
            value={data.maxWidth}
            onChange={(e) => onChange({ ...data, maxWidth: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          >
            <option value="narrow">Narrow</option>
            <option value="medium">Medium</option>
            <option value="wide">Wide</option>
            <option value="full">Full</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// Image Section Editor
function ImageEditor({ 
  data, 
  onChange, 
  openMediaPicker 
}: { 
  data: ImageSectionContent; 
  onChange: (d: Record<string, unknown>) => void;
  openMediaPicker: (callback: (url: string) => void) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Image</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={data.url}
            onChange={(e) => onChange({ ...data, url: e.target.value })}
            className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
            placeholder="Image URL..."
          />
          <button
            onClick={() => openMediaPicker((url) => onChange({ ...data, url }))}
            className="px-4 py-2 border border-halo-cyan text-halo-cyan rounded hover:bg-halo-cyan/10"
          >
            Browse
          </button>
        </div>
        {data.url && (
          <div className="mt-2 relative aspect-video w-48 rounded overflow-hidden">
            <Image src={data.url} alt={data.alt} fill className="object-cover" />
          </div>
        )}
      </div>
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Alt Text</label>
        <input
          type="text"
          value={data.alt}
          onChange={(e) => onChange({ ...data, alt: e.target.value })}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Caption</label>
        <input
          type="text"
          value={data.caption || ''}
          onChange={(e) => onChange({ ...data, caption: e.target.value })}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Size</label>
          <select
            value={data.size}
            onChange={(e) => onChange({ ...data, size: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="full">Full Width</option>
          </select>
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Alignment</label>
          <select
            value={data.alignment}
            onChange={(e) => onChange({ ...data, alignment: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </div>
      </div>
      <div className="flex gap-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={data.rounded}
            onChange={(e) => onChange({ ...data, rounded: e.target.checked })}
          />
          <span className="text-text-blue text-sm">Rounded corners</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={data.shadow}
            onChange={(e) => onChange({ ...data, shadow: e.target.checked })}
          />
          <span className="text-text-blue text-sm">Drop shadow</span>
        </label>
      </div>
    </div>
  );
}

// Gallery Section Editor
function GalleryEditor({ 
  data, 
  onChange,
  openMediaPicker,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  mediaLibrary,
}: { 
  data: GallerySettings; 
  onChange: (d: Record<string, unknown>) => void;
  openMediaPicker: (callback: (url: string) => void) => void;
  mediaLibrary: MediaItem[];
}) {
  const addImage = (url: string) => {
    const newImage: GalleryImage = {
      id: `img-${Date.now()}`,
      url,
      alt: '',
      caption: '',
      order: data.images.length,
    };
    onChange({ ...data, images: [...data.images, newImage] });
  };

  const removeImage = (id: string) => {
    onChange({ ...data, images: data.images.filter(img => img.id !== id) });
  };

  const updateImage = (id: string, updates: Partial<GalleryImage>) => {
    onChange({
      ...data,
      images: data.images.map(img => img.id === id ? { ...img, ...updates } : img),
    });
  };

  const moveImage = (id: string, direction: 'up' | 'down') => {
    const images = [...data.images];
    const index = images.findIndex(img => img.id === id);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < images.length - 1)
    ) {
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [images[index], images[newIndex]] = [images[newIndex], images[index]];
      images.forEach((img, i) => (img.order = i));
      onChange({ ...data, images });
    }
  };

  return (
    <div className="space-y-6">
      {/* Layout Selection */}
      <div>
        <label className="block text-text-blue/70 text-sm mb-2">Grid Layout</label>
        <div className="grid grid-cols-6 gap-2">
          {GALLERY_LAYOUTS.map(({ value, label, preview }) => (
            <button
              key={value}
              onClick={() => onChange({ ...data, layout: value })}
              className={`p-3 border rounded-lg text-center transition-all ${
                data.layout === value
                  ? 'border-halo-cyan bg-halo-cyan/10 text-halo-cyan'
                  : 'border-white/10 text-text-blue/60 hover:border-white/20'
              }`}
            >
              <div className="text-xs font-mono mb-1">{preview}</div>
              <div className="text-xs">{label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Settings */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Gap</label>
          <select
            value={data.gap}
            onChange={(e) => onChange({ ...data, gap: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="none">None</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Aspect Ratio</label>
          <select
            value={data.aspectRatio}
            onChange={(e) => onChange({ ...data, aspectRatio: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="square">Square (1:1)</option>
            <option value="landscape">Landscape (16:9)</option>
            <option value="portrait">Portrait (3:4)</option>
            <option value="auto">Auto</option>
          </select>
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Hover Effect</label>
          <select
            value={data.hoverEffect}
            onChange={(e) => onChange({ ...data, hoverEffect: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="none">None</option>
            <option value="zoom">Zoom</option>
            <option value="fade">Fade</option>
            <option value="slide">Slide Up</option>
            <option value="glow">Glow</option>
          </select>
        </div>
      </div>

      {/* Toggle Options */}
      <div className="flex gap-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={data.showCaptions}
            onChange={(e) => onChange({ ...data, showCaptions: e.target.checked })}
          />
          <span className="text-text-blue text-sm">Show captions</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={data.enableLightbox}
            onChange={(e) => onChange({ ...data, enableLightbox: e.target.checked })}
          />
          <span className="text-text-blue text-sm">Enable lightbox</span>
        </label>
      </div>

      {/* Images */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-text-blue/70 text-sm">Images ({data.images.length})</label>
          <button
            onClick={() => openMediaPicker(addImage)}
            className="px-4 py-2 border border-halo-cyan text-halo-cyan rounded hover:bg-halo-cyan/10 text-sm"
          >
            + Add Image
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {data.images.map((img, index) => (
            <div key={img.id} className="relative group">
              <div className="aspect-square relative rounded-lg overflow-hidden border border-white/10">
                <Image src={img.url} alt={img.alt} fill className="object-cover" />
              </div>
              
              {/* Controls overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                <button
                  onClick={() => moveImage(img.id, 'up')}
                  disabled={index === 0}
                  className="p-1 bg-white/20 rounded text-white disabled:opacity-30"
                >
                  ◀
                </button>
                <button
                  onClick={() => moveImage(img.id, 'down')}
                  disabled={index === data.images.length - 1}
                  className="p-1 bg-white/20 rounded text-white disabled:opacity-30"
                >
                  ▶
                </button>
                <button
                  onClick={() => removeImage(img.id)}
                  className="p-1 bg-red-500/80 rounded text-white"
                >
                  ✕
                </button>
              </div>

              {/* Caption input */}
              <input
                type="text"
                value={img.caption || ''}
                onChange={(e) => updateImage(img.id, { caption: e.target.value })}
                placeholder="Caption..."
                className="mt-1 w-full bg-transparent border border-white/10 rounded px-2 py-1 text-xs text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          ))}
        </div>

        {data.images.length === 0 && (
          <div className="text-center py-8 border border-dashed border-white/20 rounded-lg">
            <p className="text-text-blue/40">No images yet. Click &quot;Add Image&quot; to start.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// CTA Section Editor
function CTAEditor({ data, onChange }: { data: CTASectionContent; onChange: (d: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Heading</label>
        <input
          type="text"
          value={data.heading}
          onChange={(e) => onChange({ ...data, heading: e.target.value })}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Subheading</label>
        <input
          type="text"
          value={data.subheading || ''}
          onChange={(e) => onChange({ ...data, subheading: e.target.value })}
          className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Button Text</label>
          <input
            type="text"
            value={data.buttonText}
            onChange={(e) => onChange({ ...data, buttonText: e.target.value })}
            className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Button Link</label>
          <input
            type="text"
            value={data.buttonLink}
            onChange={(e) => onChange({ ...data, buttonLink: e.target.value })}
            className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="block text-text-blue/70 text-sm mb-1">Button Style</label>
        <div className="flex gap-2">
          {['primary', 'secondary', 'outline'].map(style => (
            <button
              key={style}
              onClick={() => onChange({ ...data, buttonStyle: style })}
              className={`px-4 py-2 rounded capitalize ${
                data.buttonStyle === style
                  ? 'bg-halo-cyan text-bg-deep'
                  : 'border border-white/20 text-text-blue'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Features Section Editor
function FeaturesEditor({ data, onChange }: { data: FeaturesSectionContent; onChange: (d: Record<string, unknown>) => void }) {
  const addFeature = () => {
    const newFeature: FeatureItem = {
      id: `feature-${Date.now()}`,
      icon: '⭐',
      title: 'New Feature',
      description: 'Feature description',
    };
    onChange({ ...data, items: [...data.items, newFeature] });
  };

  const updateFeature = (id: string, updates: Partial<FeatureItem>) => {
    onChange({
      ...data,
      items: data.items.map(f => f.id === id ? { ...f, ...updates } : f),
    });
  };

  const removeFeature = (id: string) => {
    onChange({ ...data, items: data.items.filter(f => f.id !== id) });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Heading</label>
          <input
            type="text"
            value={data.heading || ''}
            onChange={(e) => onChange({ ...data, heading: e.target.value })}
            className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Columns</label>
          <select
            value={data.columns}
            onChange={(e) => onChange({ ...data, columns: Number(e.target.value) })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value={2}>2 Columns</option>
            <option value={3}>3 Columns</option>
            <option value={4}>4 Columns</option>
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-text-blue/70 text-sm">Features</label>
          <button
            onClick={addFeature}
            className="px-3 py-1 border border-halo-cyan text-halo-cyan rounded text-sm hover:bg-halo-cyan/10"
          >
            + Add
          </button>
        </div>
        
        <div className="space-y-3">
          {data.items.map(feature => (
            <div key={feature.id} className="p-3 border border-white/10 rounded-lg space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={feature.icon}
                  onChange={(e) => updateFeature(feature.id, { icon: e.target.value })}
                  className="w-16 bg-transparent border border-white/20 rounded px-2 py-1 text-center text-xl"
                  placeholder="🔥"
                />
                <input
                  type="text"
                  value={feature.title}
                  onChange={(e) => updateFeature(feature.id, { title: e.target.value })}
                  className="flex-1 bg-transparent border border-white/20 rounded px-3 py-1 text-text-blue"
                  placeholder="Feature title"
                />
                <button
                  onClick={() => removeFeature(feature.id)}
                  className="px-2 text-red-400 hover:text-red-300"
                >
                  ✕
                </button>
              </div>
              <textarea
                value={feature.description}
                onChange={(e) => updateFeature(feature.id, { description: e.target.value })}
                className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue text-sm resize-none"
                rows={2}
                placeholder="Feature description"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Divider Section Editor
function DividerEditor({ data, onChange }: { data: DividerSectionContent; onChange: (d: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Style</label>
          <select
            value={data.style}
            onChange={(e) => onChange({ ...data, style: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="line">Line</option>
            <option value="dots">Dots</option>
            <option value="stars">Stars ✦ ✦ ✦</option>
            <option value="gradient">Gradient</option>
            <option value="space">Empty Space</option>
          </select>
        </div>
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Height</label>
          <select
            value={data.height}
            onChange={(e) => onChange({ ...data, height: e.target.value })}
            className="w-full bg-bg-deep border border-white/20 rounded px-3 py-2 text-text-blue"
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>
      </div>
      {data.style !== 'space' && (
        <div>
          <label className="block text-text-blue/70 text-sm mb-1">Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={data.color || '#00f0ff'}
              onChange={(e) => onChange({ ...data, color: e.target.value })}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <input
              type="text"
              value={data.color || '#00f0ff'}
              onChange={(e) => onChange({ ...data, color: e.target.value })}
              className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-text-blue"
            />
          </div>
        </div>
      )}
    </div>
  );
}
