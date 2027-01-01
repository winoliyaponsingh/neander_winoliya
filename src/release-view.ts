import type { Release, Status } from './releases';

export type SortOrder = 'attention' | 'title-asc' | 'title-desc' | 'priority-desc' | 'priority-asc' | 'date-asc' | 'date-desc';

export interface ReleaseFilters {
  search: string;
  status: Status | '';
  area: string;
  owner: string;
  priority: Release['priority'] | '';
  sort: SortOrder;
}

export const defaultFilters: ReleaseFilters = {
  search: '', status: '', area: '', owner: '', priority: '', sort: 'attention',
};

const priorityRank = { High: 0, Medium: 1, Low: 2 };
const statusRank = { 'Pending review': 0, 'Changes requested': 1, Draft: 2, Approved: 3 };

export function selectReleases(items: Release[], filters: ReleaseFilters, statusFor: (release: Release) => Status) {
  const query = filters.search.trim().toLowerCase();
  return items.filter((item) => {
    const text = [item.title, item.id, item.owner, item.area, item.description].join(' ').toLowerCase();
    return (!filters.status || statusFor(item) === filters.status)
      && (!filters.area || item.area === filters.area)
      && (!filters.owner || item.owner === filters.owner)
      && (!filters.priority || item.priority === filters.priority)
      && text.includes(query);
  }).sort((a, b) => {
    const priority = priorityRank[a.priority] - priorityRank[b.priority];
    const date = a.reviewDate.localeCompare(b.reviewDate);
    const fallback = a.id.localeCompare(b.id);
    switch (filters.sort) {
      case 'title-asc': return a.title.localeCompare(b.title) || fallback;
      case 'title-desc': return b.title.localeCompare(a.title) || fallback;
      case 'priority-desc': return priority || date || fallback;
      case 'priority-asc': return -priority || date || fallback;
      case 'date-asc': return date || priority || fallback;
      case 'date-desc': return -date || priority || fallback;
      default: return statusRank[statusFor(a)] - statusRank[statusFor(b)] || priority || date || fallback;
    }
  });
}

export function selectReviewQueue(items: Release[], statusFor: (release: Release) => Status, excludeId?: string) {
  return selectReleases(items, { ...defaultFilters, status: 'Pending review' }, statusFor)
    .filter((release) => release.id !== excludeId);
}
