'use client';

import { useState } from 'react';
import Image from 'next/image';
import MediaLibrary from '@/app/admin/tabs/MediaLibrary';

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  size: number;
  type: string;
  alt?: string;
  tags?: string[];
  folder?: string;
  uploadedAt: string;
}

interface ImagePickerProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
}

export default function ImagePicker({ value, onChange, label, className = '' }: ImagePickerProps) {
  const [showLibrary, setShowLibrary] = useState(false);

  const handleSelect = (item: MediaItem) => {
    onChange(item.url);
    setShowLibrary(false);
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-text-blue/70 text-sm mb-2">{label}</label>
      )}
      
      <div className="flex gap-3 items-start">
        {value ? (
          <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
            <Image
              src={value}
              alt="Selected image"
              fill
              className="object-cover"
              sizes="96px"
            />
            <button
              onClick={() => onChange('')}
              className="absolute top-1 right-1 p-1 bg-red-500/80 rounded-full hover:bg-red-500"
            >
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="w-24 h-24 rounded-lg border border-dashed border-white/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-8 h-8 text-text-blue/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setShowLibrary(true)}
            className="px-4 py-2 bg-halo-cyan/20 text-halo-cyan rounded-lg text-sm hover:bg-halo-cyan/30 transition-all"
          >
            {value ? 'Change Image' : 'Select Image'}
          </button>
          {value && (
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Or paste URL..."
              className="px-3 py-1.5 bg-white/5 border border-white/10 rounded text-text-blue text-sm placeholder:text-text-blue/30"
            />
          )}
        </div>
      </div>

      {/* Media Library Modal */}
      {showLibrary && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-deep border border-white/10 rounded-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h3 className="font-cinzel text-white text-lg">Select an Image</h3>
              <button
                onClick={() => setShowLibrary(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                <svg className="w-5 h-5 text-text-blue/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <MediaLibrary
                selectionMode={true}
                onSelect={handleSelect}
                selectedIds={value ? [value] : []}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
