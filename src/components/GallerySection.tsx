'use client';

import { useState } from 'react';
import Image from 'next/image';
import { GallerySettings, GalleryImage } from '@/types/siteConfig';

interface Props {
  settings: GallerySettings;
  className?: string;
}

const GAP_CLASSES = {
  none: 'gap-0',
  small: 'gap-2',
  medium: 'gap-4',
  large: 'gap-6',
};

const GRID_CLASSES = {
  'grid-2': 'grid-cols-1 sm:grid-cols-2',
  'grid-3': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  'grid-4': 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  'masonry': 'columns-2 md:columns-3 lg:columns-4',
  'carousel': 'flex overflow-x-auto snap-x snap-mandatory',
  'filmstrip': 'flex overflow-x-auto',
};

const ASPECT_CLASSES = {
  square: 'aspect-square',
  landscape: 'aspect-video',
  portrait: 'aspect-[3/4]',
  auto: '',
};

const HOVER_CLASSES = {
  none: '',
  zoom: 'hover:scale-110',
  fade: 'hover:opacity-80',
  slide: 'hover:-translate-y-2',
  glow: 'hover:shadow-[0_0_30px_rgba(0,240,255,0.5)]',
};

export default function GallerySection({ settings, className = '' }: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const sortedImages = [...settings.images].sort((a, b) => a.order - b.order);

  const openLightbox = (index: number) => {
    if (settings.enableLightbox) {
      setLightboxIndex(index);
      setLightboxOpen(true);
    }
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const nextImage = () => {
    setLightboxIndex((prev) => (prev + 1) % sortedImages.length);
  };

  const prevImage = () => {
    setLightboxIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  };

  if (sortedImages.length === 0) {
    return null;
  }

  const isMasonry = settings.layout === 'masonry';
  const isCarousel = settings.layout === 'carousel' || settings.layout === 'filmstrip';

  return (
    <section className={`py-12 ${className}`}>
      <div className="container mx-auto px-4">
        {/* Gallery Grid */}
        {isMasonry ? (
          // Masonry Layout
          <div className={`${GRID_CLASSES[settings.layout]} ${GAP_CLASSES[settings.gap]}`}>
            {sortedImages.map((image, index) => (
              <GalleryItem
                key={image.id}
                image={image}
                index={index}
                settings={settings}
                onClick={() => openLightbox(index)}
                isMasonry
              />
            ))}
          </div>
        ) : isCarousel ? (
          // Carousel/Filmstrip Layout
          <div className={`${GRID_CLASSES[settings.layout]} ${GAP_CLASSES[settings.gap]} pb-4`}>
            {sortedImages.map((image, index) => (
              <div
                key={image.id}
                className={`flex-shrink-0 ${settings.layout === 'carousel' ? 'w-full snap-center' : 'w-72'}`}
              >
                <GalleryItem
                  image={image}
                  index={index}
                  settings={settings}
                  onClick={() => openLightbox(index)}
                />
              </div>
            ))}
          </div>
        ) : (
          // Standard Grid Layout
          <div className={`grid ${GRID_CLASSES[settings.layout]} ${GAP_CLASSES[settings.gap]}`}>
            {sortedImages.map((image, index) => (
              <GalleryItem
                key={image.id}
                image={image}
                index={index}
                settings={settings}
                onClick={() => openLightbox(index)}
              />
            ))}
          </div>
        )}

        {/* Lightbox */}
        {lightboxOpen && (
          <div
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
            onClick={closeLightbox}
            onKeyDown={handleKeyDown}
            tabIndex={0}
          >
            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 text-white/60 hover:text-white text-4xl z-10"
            >
              ×
            </button>

            {/* Previous button */}
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white text-5xl z-10"
            >
              ‹
            </button>

            {/* Image */}
            <div
              className="relative max-w-[90vw] max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={sortedImages[lightboxIndex].url}
                alt={sortedImages[lightboxIndex].alt}
                width={1200}
                height={800}
                className="max-w-full max-h-[85vh] object-contain"
              />
              
              {/* Caption */}
              {settings.showCaptions && sortedImages[lightboxIndex].caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <p className="text-white text-center">
                    {sortedImages[lightboxIndex].caption}
                  </p>
                </div>
              )}

              {/* Image counter */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
                {lightboxIndex + 1} / {sortedImages.length}
              </div>
            </div>

            {/* Next button */}
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white text-5xl z-10"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// Individual Gallery Item Component
interface GalleryItemProps {
  image: GalleryImage;
  index: number;
  settings: GallerySettings;
  onClick: () => void;
  isMasonry?: boolean;
}

function GalleryItem({ image, settings, onClick, isMasonry = false }: GalleryItemProps) {
  const aspectClass = settings.aspectRatio !== 'auto' ? ASPECT_CLASSES[settings.aspectRatio] : '';
  const hoverClass = HOVER_CLASSES[settings.hoverEffect];

  if (isMasonry) {
    return (
      <div className="mb-4 break-inside-avoid">
        <button
          onClick={onClick}
          className="relative w-full overflow-hidden rounded-lg group cursor-pointer block"
        >
          <Image
            src={image.url}
            alt={image.alt}
            width={600}
            height={600}
            className={`w-full h-auto transition-all duration-300 ${hoverClass}`}
          />
          
          {/* Overlay with caption */}
          {settings.showCaptions && image.caption && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
              <p className="text-white text-sm">{image.caption}</p>
            </div>
          )}

          {/* Glow effect overlay */}
          {settings.hoverEffect === 'glow' && (
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-2 border-halo-cyan/50 rounded-lg" />
          )}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`relative overflow-hidden rounded-lg group cursor-pointer ${aspectClass}`}
    >
      <Image
        src={image.url}
        alt={image.alt}
        fill
        className={`object-cover transition-all duration-300 ${hoverClass}`}
      />
      
      {/* Overlay with caption */}
      {settings.showCaptions && image.caption && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
          <p className="text-white text-sm">{image.caption}</p>
        </div>
      )}

      {/* Glow effect overlay */}
      {settings.hoverEffect === 'glow' && (
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-2 border-halo-cyan/50 rounded-lg" />
      )}
    </button>
  );
}
