import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { SupportedLanguage, useTranslation } from '../contexts/LanguageContext';

interface LanguageOption {
  code: SupportedLanguage;
  flag: string;
  label: string;
  shortLabel: string;
}

const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'id', flag: '🇮🇩', label: 'Indonesia', shortLabel: 'ID' },
  { code: 'en', flag: '🇬🇧', label: 'English', shortLabel: 'EN' },
];

interface LanguageSwitcherProps {
  variant?: 'desktop' | 'mobile';
  onAfterSelect?: () => void;
}

export function LanguageSwitcher({
  variant = 'desktop',
  onAfterSelect,
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (variant !== 'desktop' || !open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, variant]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setOpen(false);
    onAfterSelect?.();
  };

  if (variant === 'mobile') {
    return (
      <div className="mt-3 rounded-2xl bg-[#F7F6F8] p-3">
        <div className="mb-2 flex items-center gap-2 px-1 text-xs font-bold text-[#5C3D68]">
          <Globe className="h-3.5 w-3.5 text-[#32143F]" aria-hidden="true" />
          <span>{t.meta.switchLanguageLabel}</span>
        </div>
        <div
          className="grid grid-cols-2 gap-2"
          role="group"
          aria-label={t.meta.switchLanguageLabel}
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isActive = option.code === language;
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => handleSelect(option.code)}
                aria-pressed={isActive}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#32143F] text-white shadow-sm'
                    : 'bg-white text-[#32143F] hover:bg-[#EFE8FC]'
                }`}
              >
                <span aria-hidden="true">{option.flag}</span>
                <span>{option.label}</span>
                {isActive && <Check className="h-3.5 w-3.5 text-[#FFC3A5]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.meta.currentLanguageAria}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-xs font-bold text-[#32143F] border border-[#32143F]/10 shadow-sm hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F]"
      >
        <Globe className="h-3.5 w-3.5 text-[#32143F]" aria-hidden="true" />
        <span>{activeOption.shortLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#5C3D68] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        role="listbox"
        aria-label={t.meta.switchLanguageLabel}
        className={`absolute right-0 mt-2 w-44 origin-top-right rounded-2xl bg-white p-1.5 shadow-[0_14px_36px_rgba(50,20,63,0.14)] border border-[#32143F]/10 transition-all duration-150 ${
          open
            ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto'
            : 'scale-95 opacity-0 -translate-y-1 pointer-events-none'
        }`}
      >
        {LANGUAGE_OPTIONS.map((option) => {
          const isActive = option.code === language;
          return (
            <button
              key={option.code}
              type="button"
              role="option"
              aria-selected={isActive}
              onClick={() => handleSelect(option.code)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                isActive
                  ? 'bg-[#DCCCF5]/70 text-[#32143F]'
                  : 'text-[#5C3D68] hover:bg-[#F7F6F8] hover:text-[#32143F]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true">{option.flag}</span>
                <span>{option.label}</span>
              </span>
              {isActive && <Check className="h-3.5 w-3.5 text-[#32143F]" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
