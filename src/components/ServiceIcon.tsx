import {
  BedDouble,
  Flame,
  ShieldCheck,
  Shirt,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { ServiceIconKey } from '../config/siteConfig';

interface ServiceIconProps {
  icon: ServiceIconKey;
  className?: string;
}

export function ServiceIcon({ icon, className = 'h-5 w-5' }: ServiceIconProps) {
  switch (icon) {
    case 'wash-fold':
      return <Shirt className={className} aria-hidden="true" />;
    case 'ironing':
      return <Flame className={className} aria-hidden="true" />;
    case 'dry-cleaning':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'express':
      return <Zap className={className} aria-hidden="true" />;
    case 'bedding':
      return <BedDouble className={className} aria-hidden="true" />;
    case 'special-care':
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}
