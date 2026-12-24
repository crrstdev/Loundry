import { ChevronRight } from 'lucide-react';
import type { AppRoute } from './Header';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate?: (path: AppRoute) => void;
  tone?: 'onLavender' | 'onLight';
}

export function Breadcrumbs({ items, onNavigate, tone = 'onLavender' }: BreadcrumbsProps) {
  const linkClass =
    tone === 'onLavender'
      ? 'text-[#32143F]/75 hover:text-[#32143F] transition-colors underline-offset-2 hover:underline'
      : 'text-[#5C3D68] hover:text-[#32143F] transition-colors underline-offset-2 hover:underline';

  const currentClass =
    tone === 'onLavender' ? 'text-[#32143F] font-bold' : 'text-[#32143F] font-bold';

  const sepClass = tone === 'onLavender' ? 'text-[#32143F]/45' : 'text-[#5C3D68]/50';

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href?: string) => {
    if (!href || !onNavigate) return;
    if (!href.startsWith('/blog/')) {
      e.preventDefault();
      onNavigate(href as AppRoute);
    } else {
      e.preventDefault();
      window.history.pushState({}, '', href);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className={`h-3.5 w-3.5 ${sepClass}`} aria-hidden="true" />}
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className={currentClass}>
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  onClick={(e) => handleClick(e, item.href)}
                  className={linkClass}
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
