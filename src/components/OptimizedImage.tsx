import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { MediaAsset } from '../assets/media';

interface OptimizedImageProps {
  asset: MediaAsset;
  className?: string;
  priority?: boolean;
}

export function OptimizedImage({
  asset,
  className = 'w-full h-full object-cover',
  priority = false,
}: OptimizedImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={asset.alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#78D5D4]/20 via-[#FFF8F1] to-[#FF9B88]/20 p-6 text-center ${className}`}
      >
        <Sparkles className="h-8 w-8 text-[#247B7A] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-700 max-w-[22ch]">{asset.alt}</span>
      </div>
    );
  }

  return (
    <picture className="block w-full h-full">
      <source srcSet={asset.webp} type="image/webp" />
      <img
        src={asset.jpg}
        alt={asset.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </picture>
  );
}
