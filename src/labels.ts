import type { Status } from './releases';

export const statusLabels: Record<Status, string> = {
  'Pending review': 'To review',
  'Changes requested': 'Needs changes',
  Approved: 'Approved',
  Draft: 'Draft',
};
