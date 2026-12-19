interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

export function BrandMark({ className = 'h-7 w-7', inverted = false }: BrandMarkProps) {
  const stroke = inverted ? '#FFFFFF' : '#32143F';
  const dotA = inverted ? '#DCCCF5' : '#66BDEB';
  const dotB = '#FFC3A5';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="20" cy="20" r="16" stroke={stroke} strokeWidth="2.8" />
      <path
        d="M9.5 21.5c3.5-4.5 7-4.5 10.5 0s7 4.5 10.5 0"
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="15" cy="14" r="1.8" fill={dotA} />
      <circle cx="21" cy="12.5" r="1.4" fill={dotB} />
    </svg>
  );
}
