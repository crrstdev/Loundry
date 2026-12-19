import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const { t } = useTranslation();
  const sections = mode === 'privacy' ? t.legal.privacySections : t.legal.termsSections;

  return (
    <div className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
          {siteConfig.brandName} · {siteConfig.domain}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
          {mode === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle}
        </h1>

        <div className="mt-8 space-y-6 text-sm sm:text-base leading-relaxed text-[#5C3D68]">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                {section.title}
              </h2>
              <p className="mt-2">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
