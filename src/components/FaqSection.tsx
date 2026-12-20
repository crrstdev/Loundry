import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { RevealOnScroll } from './RevealOnScroll';

interface FaqSectionProps {
  hideHeading?: boolean;
}

export function FaqSection({ hideHeading = false }: FaqSectionProps) {
  const { t } = useTranslation();
  const [openId, setOpenId] = useState<string | null>(t.faq.items[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="bg-[#F7F6F8] py-16 lg:py-24 scroll-mt-20">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        {!hideHeading && (
          <RevealOnScroll className="text-center mb-12">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">{t.faq.eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
              {t.faq.title}
            </h2>
          </RevealOnScroll>
        )}

        <RevealOnScroll delayMs={80}>
          <div className="divide-y divide-[#32143F]/12 border-t border-b border-[#32143F]/12">
            {t.faq.items.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${faq.id}-panel`}
                    onClick={() => toggleItem(faq.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base sm:text-lg font-bold text-[#32143F] hover:text-[#4e2163] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#5C3D68] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#32143F]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div id={`${faq.id}-panel`} data-open={isOpen} className="accordion-panel">
                    <div className="accordion-inner">
                      <p className="pb-5 pr-8 text-sm sm:text-base leading-relaxed text-[#5C3D68]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
