import type { ReactNode } from 'react';

export function InfoGrid({ items, className = '' }: {
  items: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return <dl className={`info-grid ${className}`}>
    {items.map(({ label, value }) => <div className="info-cell" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}
