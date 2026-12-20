import { BookingSection } from '../components/BookingSection';
import type { AppRoute } from '../components/Header';

interface BookingPageProps {
  initialServiceId?: string;
  initialWeight?: string;
  onNavigate?: (path: AppRoute) => void;
}

export function BookingPage({ initialServiceId, initialWeight, onNavigate }: BookingPageProps) {
  return (
    <BookingSection
      initialServiceId={initialServiceId}
      initialWeight={initialWeight}
      onNavigate={onNavigate}
      standalone
    />
  );
}
