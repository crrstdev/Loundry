import { BookingSection } from '../components/BookingSection';

interface BookingPageProps {
  initialServiceId?: string;
  initialWeight?: string;
}

export function BookingPage({ initialServiceId, initialWeight }: BookingPageProps) {
  return (
    <BookingSection
      initialServiceId={initialServiceId}
      initialWeight={initialWeight}
      standalone
    />
  );
}
