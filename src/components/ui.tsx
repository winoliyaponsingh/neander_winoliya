import type { ReactNode } from 'react';
import type { Release, Status } from '../releases';
import { statusLabels } from '../labels';
import { Avatar } from './Avatar';

const paths = {
  warning: <><path d="m12 3 10 18H2L12 3Z" /><path d="M12 9v5m0 3h.01" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  columns: <><rect x="3" y="4" width="18" height="16" /><path d="M10 4v16" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
  chevron: <path d="m8 10 4 4 4-4" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  back: <path d="M19 12H5m5-5-5 5 5 5" />,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  pencil: <><path d="m15 4 5 5M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15l-1 6Z" /></>,
  message: <path d="M20 14a3 3 0 0 1-3 3H9l-5 4V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8Z" />,
  sort: <><path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4" /></>,
  reset: <><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" /></>,
  calendar: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 11h16" /></>,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  inbox: <><path d="m4 4-2 10v6h20v-6L20 4H4Z" /><path d="M2 14h6l2 3h4l2-3h6" /></>,
} satisfies Record<string, ReactNode>;

export function Icon({ name, className = '' }: { name: keyof typeof paths; className?: string }) {
  return <svg className={`icon ${className}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>;
}

const statusIcons = { 'Pending review': 'clock', Approved: 'check', Draft: 'pencil', 'Changes requested': 'message' } as const;

export function StatusBadge({ status }: { status: Status }) {
  return <span className="badge status-badge" data-status={status}><Icon name={statusIcons[status]} />{statusLabels[status]}</span>;
}

export function PriorityIndicator({ priority }: { priority: Release['priority'] }) {
  const level = { High: 3, Medium: 2, Low: 1 }[priority];
  return <span className="priority" data-priority={priority}>
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {[4, 8, 12].map((height, index) => <rect key={height} x={index * 5 + 1} y={14 - height} width="3" height={height} rx="1" fill="currentColor" opacity={index < level ? 1 : 0.18} />)}
    </svg>{priority}
  </span>;
}

export function Owner({ name }: { name: string }) {
  return <span className="owner"><Avatar name={name} className="avatar" /><span>{name}</span></span>;
}
