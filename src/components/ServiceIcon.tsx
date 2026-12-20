import { BedDouble, Droplets, Flame, Layers, Package, Shirt, Zap } from 'lucide-react';
import type { ServiceIconKey } from '../config/siteConfig';

interface ServiceIconProps {
  icon: ServiceIconKey;
  className?: string;
}

export function ServiceIcon({ icon, className = 'h-5 w-5' }: ServiceIconProps) {
  switch (icon) {
    case 'kiloan':
      return <Shirt className={className} aria-hidden="true" />;
    case 'express':
      return <Zap className={className} aria-hidden="true" />;
    case 'cuci-setrika':
      return <Droplets className={className} aria-hidden="true" />;
    case 'setrika-saja':
      return <Flame className={className} aria-hidden="true" />;
    case 'bed-cover':
      return <BedDouble className={className} aria-hidden="true" />;
    case 'sprei':
      return <Layers className={className} aria-hidden="true" />;
    case 'satuan':
      return <Package className={className} aria-hidden="true" />;
  }
}
