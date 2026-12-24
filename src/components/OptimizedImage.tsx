import { useState } from 'react';
import { Shirt } from 'lucide-react';
import type { MediaAsset } from '../assets/media';

interface OptimizedImageProps {
  asset: MediaAsset;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function OptimizedImage({
  asset,
  className = 'w-full h-full object-cover',
  priority = false,
  width,
  height,
}: OptimizedImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={asset.alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#78D5D4]/20 via-[#FFF8F1] to-[#FF9B88]/20 p-6 text-center ${className}`}
      >
        <Shirt className="h-8 w-8 text-[#32143F] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-700 max-w-[22ch]">{asset.alt}</span>
      </div>
    );
  }

  const resolvedWidth = width ?? asset.width;
  const resolvedHeight = height ?? asset.height;

  return (
    <picture className="block w-full h-full">
      <source srcSet={asset.webp} type="image/webp" />
      <img
        src={asset.jpg}
        alt={asset.alt}
        width={resolvedWidth}
        height={resolvedHeight}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </picture>
  );
}
