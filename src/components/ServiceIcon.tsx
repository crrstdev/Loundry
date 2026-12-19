import { Flame, Package, Shirt, Sparkles, Zap } from 'lucide-react';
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
      return <Sparkles className={className} aria-hidden="true" />;
    case 'setrika-saja':
      return <Flame className={className} aria-hidden="true" />;
    case 'bed-cover':
      return <Package className={className} aria-hidden="true" />;
  }
}
