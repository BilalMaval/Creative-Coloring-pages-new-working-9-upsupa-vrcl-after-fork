'use client';

import { useState, useRef } from 'react';
import ThumbImage from '@/components/ThumbImage';
import { ChevronLeft, ChevronRight, ZoomIn, Play } from 'lucide-react';
import { isVideoUrl, videoPosterUrl } from '@/lib/media';

export default function PhotoGallery({ images = [], mainImage, title }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const imageContainerRef = useRef(null);
  
  // Combine main image with gallery images
  const allImages = mainImage ? [mainImage, ...images] : images;
  
  if (allImages.length === 0) return null;
  const current = allImages[currentIndex];
  const currentIsVideo = isVideoUrl(current);
  
  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
  };
  
  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };
  
  const selectImage = (index) => {
    setCurrentIndex(index);
  };

  const handleMouseMove = (e) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };
  
  return (
    <div className="space-y-4">
      {/* Main Image Display with Navigation Arrows */}
      <div className="relative">
        <div 
          ref={imageContainerRef}
          className="aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl relative overflow-hidden cursor-crosshair"
          onMouseMove={currentIsVideo ? undefined : handleMouseMove}
          onMouseEnter={currentIsVideo ? undefined : handleMouseEnter}
          onMouseLeave={currentIsVideo ? undefined : handleMouseLeave}
        >
          {currentIsVideo ? (
            <video
              key={current}
              src={current}
              poster={videoPosterUrl(current) || undefined}
              controls
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-contain bg-black"
              aria-label={`${title} - video`}
            />
          ) : (
          <div 
            className="w-full h-full relative transition-transform duration-100 ease-out"
            style={isHovering ? {
              transform: 'scale(2.5)',
              transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`
            } : {
              transform: 'scale(1)',
              transformOrigin: 'center center'
            }}
          >
            <ThumbImage
              variant={isHovering ? 'original' : 'medium'}
              src={allImages[currentIndex]}
              alt={`${title} - Image ${currentIndex + 1}`}
              fill
              className="object-contain p-4"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          )}
          
          {/* Zoom indicator - only show when not hovering */}
          {!isHovering && !currentIsVideo && (
            <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 pointer-events-none">
              <ZoomIn className="h-4 w-4" />
              Hover to zoom
            </div>
          )}
        </div>
        
        {/* Navigation Arrows - Only show if multiple images */}
        {allImages.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-2 transition-all hover:scale-110 z-10 bg-black/30"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-7 w-7 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 transition-all hover:scale-110 z-10 bg-black/30"
              aria-label="Next image"
            >
              <ChevronRight className="h-7 w-7 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]" />
            </button>
            
            {/* Image counter */}
            <div className={`absolute left-4 ${currentIsVideo ? 'top-4' : 'bottom-4'} bg-black/50 text-white px-3 py-1 rounded-full text-sm font-bold z-10`}>
              {currentIndex + 1} / {allImages.length}
            </div>
          </>
        )}
      </div>
      
      {/* Thumbnail Gallery */}
      {allImages.length > 1 && (
        <div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {allImages.map((img, index) => (
              <button
                key={index}
                onClick={() => selectImage(index)}
                aria-label={isVideoUrl(img) ? `Play video` : `Show image ${index + 1}`}
                aria-current={index === currentIndex}
                className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-3 transition-all hover:scale-105 ${
                  index === currentIndex 
                    ? 'border-blue-500 ring-2 ring-blue-300' 
                    : 'border-gray-200 hover:border-blue-400'
                }`}
              >
                {isVideoUrl(img) ? (
                  <>
                    <span className="absolute inset-0 bg-gray-800" aria-hidden="true" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={videoPosterUrl(img)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    <span className="absolute inset-0 flex items-center justify-center"><span className="bg-black/60 rounded-full p-1.5"><Play className="h-4 w-4 text-white fill-white" aria-hidden="true" /></span></span>
                    <span className="sr-only">{`${title} - Video`}</span>
                  </>
                ) : (
                <ThumbImage
                  variant="tiny"
                  src={img}
                  alt={`${title} - Thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
