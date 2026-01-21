'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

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

interface MediaLibraryProps {
  onSelect?: (item: MediaItem) => void;
  selectionMode?: boolean;
  selectedIds?: string[];
  multiSelect?: boolean;
}

const FOLDERS = ['general', 'gallery', 'services', 'pages', 'backgrounds'];

export default function MediaLibrary({ 
  onSelect, 
  selectionMode = false,
  selectedIds = [],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  multiSelect = false 
}: MediaLibraryProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fetchMedia = useCallback(async () => {
    try {
      const url = selectedFolder === 'all' 
        ? '/api/media' 
        : `/api/media?folder=${selectedFolder}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setItems(data.items || []);
      }
    } catch (error) {
      console.error('Error fetching media:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedFolder]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const handleUpload = async (files: FileList) => {
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });
    formData.append('folder', selectedFolder === 'all' ? 'general' : selectedFolder);

    try {
      const response = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setUploadProgress(100);
        fetchMedia();
      } else {
        console.error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`/api/media?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchMedia();
        if (selectedItem?.id === id) setSelectedItem(null);
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleUpdateAlt = async (id: string, alt: string) => {
    try {
      await fetch('/api/media', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, alt }),
      });
      fetchMedia();
    } catch (error) {
      console.error('Update error:', error);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const isSelected = (id: string) => selectedIds.includes(id);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-2 border-halo-cyan/30 border-t-halo-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!selectionMode && (
        <div>
          <h2 className="font-cinzel text-xl text-white mb-2">Media Library</h2>
          <p className="text-text-blue/60 text-sm">Upload and manage images for galleries, services, and pages</p>
        </div>
      )}

      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          dragActive 
            ? 'border-halo-cyan bg-halo-cyan/10' 
            : 'border-white/20 hover:border-white/40'
        }`}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => e.target.files && handleUpload(e.target.files)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="pointer-events-none">
          <svg className="w-12 h-12 mx-auto text-text-blue/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-text-blue/70 mb-2">
            {uploading ? 'Uploading...' : 'Drag & drop images here, or click to browse'}
          </p>
          <p className="text-text-blue/40 text-sm">Supports JPG, PNG, GIF, WebP</p>
        </div>
        {uploading && (
          <div className="mt-4">
            <div className="w-full bg-white/10 rounded-full h-2">
              <div 
                className="bg-halo-cyan h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedFolder('all')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
              selectedFolder === 'all'
                ? 'bg-halo-cyan/20 text-halo-cyan'
                : 'text-text-blue/70 hover:bg-white/5'
            }`}
          >
            All ({items.length})
          </button>
          {FOLDERS.map(folder => {
            const count = items.filter(i => i.folder === folder).length;
            return (
              <button
                key={folder}
                onClick={() => setSelectedFolder(folder)}
                className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-all ${
                  selectedFolder === folder
                    ? 'bg-halo-cyan/20 text-halo-cyan'
                    : 'text-text-blue/70 hover:bg-white/5'
                }`}
              >
                {folder} ({count})
              </button>
            );
          })}
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-text-blue/50'}`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded transition-all ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-text-blue/50'}`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {/* Media Grid/List */}
      {items.length === 0 ? (
        <div className="text-center py-12 text-text-blue/50">
          No images uploaded yet. Drag & drop images above to get started.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (selectionMode && onSelect) {
                  onSelect(item);
                } else {
                  setSelectedItem(item);
                }
              }}
              className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer group transition-all ${
                isSelected(item.id) || selectedItem?.id === item.id
                  ? 'ring-2 ring-halo-cyan'
                  : 'hover:ring-2 hover:ring-white/30'
              }`}
            >
              <Image
                src={item.url}
                alt={item.alt || item.originalName}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              />
              {isSelected(item.id) && (
                <div className="absolute inset-0 bg-halo-cyan/30 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="text-white text-xs truncate">{item.originalName}</p>
                  <p className="text-white/60 text-xs">{formatFileSize(item.size)}</p>
                </div>
              </div>
              {!selectionMode && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item.id);
                  }}
                  className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                >
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-white/10 rounded-lg overflow-hidden">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (selectionMode && onSelect) {
                  onSelect(item);
                } else {
                  setSelectedItem(item);
                }
              }}
              className={`flex items-center gap-4 p-3 border-b border-white/5 cursor-pointer transition-all ${
                isSelected(item.id) || selectedItem?.id === item.id
                  ? 'bg-halo-cyan/10'
                  : 'hover:bg-white/5'
              }`}
            >
              <div className="relative w-16 h-16 rounded overflow-hidden flex-shrink-0">
                <Image
                  src={item.url}
                  alt={item.alt || item.originalName}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text-blue truncate">{item.originalName}</p>
                <p className="text-text-blue/50 text-sm">
                  {formatFileSize(item.size)} • {item.folder}
                </p>
              </div>
              <div className="text-text-blue/40 text-sm">
                {new Date(item.uploadedAt).toLocaleDateString()}
              </div>
              {!selectionMode && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item.id);
                  }}
                  className="p-2 text-red-400 hover:bg-red-500/20 rounded transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Image Details Sidebar */}
      {selectedItem && !selectionMode && (
        <div className="fixed inset-y-0 right-0 w-80 bg-bg-deep border-l border-white/10 p-6 overflow-y-auto z-50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-cinzel text-white">Image Details</h3>
            <button
              onClick={() => setSelectedItem(null)}
              className="p-1 hover:bg-white/10 rounded"
            >
              <svg className="w-5 h-5 text-text-blue/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="relative aspect-video rounded-lg overflow-hidden mb-4">
            <Image
              src={selectedItem.url}
              alt={selectedItem.alt || selectedItem.originalName}
              fill
              className="object-contain bg-black/50"
            />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-text-blue/50 text-sm mb-1">Filename</label>
              <p className="text-text-blue text-sm break-all">{selectedItem.originalName}</p>
            </div>

            <div>
              <label className="block text-text-blue/50 text-sm mb-1">URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={selectedItem.url}
                  readOnly
                  className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-1 text-text-blue text-sm"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(selectedItem.url)}
                  className="px-2 py-1 bg-halo-cyan/20 text-halo-cyan rounded text-sm hover:bg-halo-cyan/30"
                >
                  Copy
                </button>
              </div>
            </div>

            <div>
              <label className="block text-text-blue/50 text-sm mb-1">Alt Text</label>
              <input
                type="text"
                value={selectedItem.alt || ''}
                onChange={(e) => handleUpdateAlt(selectedItem.id, e.target.value)}
                placeholder="Describe this image..."
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-text-blue text-sm placeholder:text-text-blue/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-text-blue/50">Size:</span>
                <p className="text-text-blue">{formatFileSize(selectedItem.size)}</p>
              </div>
              <div>
                <span className="text-text-blue/50">Folder:</span>
                <p className="text-text-blue capitalize">{selectedItem.folder}</p>
              </div>
            </div>

            <div>
              <span className="text-text-blue/50 text-sm">Uploaded:</span>
              <p className="text-text-blue text-sm">
                {new Date(selectedItem.uploadedAt).toLocaleString()}
              </p>
            </div>

            <button
              onClick={() => handleDelete(selectedItem.id)}
              className="w-full py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
            >
              Delete Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
