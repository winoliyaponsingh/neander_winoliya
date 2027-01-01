import { useRef } from 'react';
import type { ReactNode } from 'react';
import { releases } from '../releases';
import type { Release, Status } from '../releases';
import { defaultFilters, selectReleases } from '../release-view';
import type { ReleaseFilters, SortOrder } from '../release-view';
import { DateLabel, Icon, Owner, PriorityIndicator, StatusBadge } from './ui';
import { OverviewIntro } from './OverviewIntro';
import { statusLabels } from '../labels';
import { ColumnMenu } from './ColumnMenu';
import type { ColumnMenuGroup } from './ColumnMenu';
import { FeedbackCount } from './FeedbackCount';

const statusOrder: Status[] = ['Pending review', 'Changes requested', 'Approved', 'Draft'];
const areas = [...new Set(releases.map((release) => release.area))].sort();
const owners = [...new Set(releases.map((release) => release.owner))].sort();
const sortOptions: Record<SortOrder, string> = {
  attention: 'Review priority',
  'title-asc': 'Release: A to Z',
  'title-desc': 'Release: Z to A',
  'priority-desc': 'Priority: high to low',
  'priority-asc': 'Priority: low to high',
  'date-asc': 'Review date: earliest',
  'date-desc': 'Review date: latest',
};

function SelectFilter({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  return <label className={`select-control${value ? ' has-value' : ''}`}>
    <span className="sr-only">{label}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
    <Icon name="chevron" />
  </label>;
}

function ReleaseTitle({ release, unresolved }: { release: Release; unresolved: number }) {
  return <div className="release-title">
    <span className="release-id">{release.id}</span>
    <a className="release-link" href={`#/releases/${release.id}`}>{release.title}<Icon name="arrow" /></a>
    <p className="description">{release.description}</p>
    <FeedbackCount count={unresolved} />
  </div>;
}

export function ReleaseOverview({ filters, onChange, statusFor, unresolvedFor }: {
  filters: ReleaseFilters;
  onChange: (filters: ReleaseFilters) => void;
  statusFor: (release: Release) => Status;
  unresolvedFor: (release: Release) => number;
}) {
  const visible = selectReleases(releases, filters, statusFor);
  const workspace = useRef<HTMLElement>(null);
  const hasFilters = Boolean(filters.search || filters.status || filters.area || filters.owner || filters.priority);
  const extraFilters = Boolean(filters.search || filters.area || filters.owner || filters.priority);
  const update = (patch: Partial<ReleaseFilters>) => onChange({ ...filters, ...patch });
  const clearFilters = () => onChange({ ...defaultFilters, sort: filters.sort });
  const prioritySort = filters.sort.startsWith('priority');
  const dateSort = filters.sort.startsWith('date');
  const titleSort = filters.sort.startsWith('title');
  const sortGroup = (orders: SortOrder[]): ColumnMenuGroup => ({
    label: 'Sort releases',
    options: orders.map((sort) => ({ label: sortOptions[sort], selected: filters.sort === sort, onSelect: () => update({ sort }) })),
  });
  const statusGroup: ColumnMenuGroup = {
    label: 'Filter by status',
    options: (['', ...statusOrder] as const).map((status) => ({
      label: status ? statusLabels[status] : 'All statuses', selected: filters.status === status,
      count: status ? releases.filter((release) => statusFor(release) === status).length : releases.length,
      onSelect: () => update({ status }),
    })),
  };
  const priorityGroup: ColumnMenuGroup = {
    label: 'Filter by priority',
    options: (['', 'High', 'Medium', 'Low'] as const).map((priority) => ({
      label: priority || 'All priorities', selected: filters.priority === priority, onSelect: () => update({ priority }),
    })),
  };
  const ownerGroup: ColumnMenuGroup = {
    label: 'Filter by owner',
    options: ['', ...owners].map((owner) => ({ label: owner || 'All owners', selected: filters.owner === owner, onSelect: () => update({ owner }) })),
  };
  const areaGroup: ColumnMenuGroup = {
    label: 'Filter by product area',
    options: ['', ...areas].map((area) => ({ label: area || 'All areas', selected: filters.area === area, onSelect: () => update({ area }) })),
  };
  const showWorkspace = (status: Status | '') => {
    onChange({ ...defaultFilters, status });
    workspace.current?.focus();
  };
  const emptyState = <div className="empty-state">
    <span className="empty-icon"><Icon name={extraFilters ? 'search' : 'inbox'} /></span>
    <h2>{extraFilters ? 'No matching releases' : filters.status === 'Pending review' ? 'No releases to review' : filters.status === 'Changes requested' ? 'No releases need changes' : filters.status ? `No ${statusLabels[filters.status].toLowerCase()} releases` : 'No releases yet'}</h2>
    <p>{extraFilters ? 'Try a different search or adjust your filters to find what you need.' : 'You’re all caught up in this view. Explore the other releases.'}</p>
    {hasFilters && <button className="button primary-button" onClick={clearFilters}>View all releases<Icon name="arrow" /></button>}
  </div>;

  return <>
    <OverviewIntro statusFor={statusFor} onViewAll={() => showWorkspace('')} />
    <div className="releases-heading"><h2>All releases</h2></div>

    <section aria-label="Release workspace" className="release-workspace" ref={workspace} tabIndex={-1}>
      <div className="status-tabs" role="group" aria-label="Filter releases by status">
        {(['', ...statusOrder] as const).map((status) => <button
          key={status || 'all'} className="status-tab" aria-pressed={filters.status === status}
          onClick={() => update({ status })}
        >{status ? statusLabels[status] : 'All releases'}<span className="tab-count">{status ? releases.filter((release) => statusFor(release) === status).length : releases.length}</span></button>)}
      </div>

      <div className="release-toolbar">
        <label className="search-control"><span className="sr-only">Search releases</span><Icon name="search" />
          <input type="search" placeholder="Search releases…" value={filters.search} onChange={(event) => update({ search: event.target.value })} />
        </label>
        <div className="filter-controls" role="group" aria-label="Additional release filters">
          <SelectFilter label="Product area" value={filters.area} onChange={(area) => update({ area })}>
            <option value="">Product area</option>{areas.map((area) => <option key={area}>{area}</option>)}
          </SelectFilter>
          <SelectFilter label="Owner" value={filters.owner} onChange={(owner) => update({ owner })}>
            <option value="">Owner</option>{owners.map((owner) => <option key={owner}>{owner}</option>)}
          </SelectFilter>
          <SelectFilter label="Priority" value={filters.priority} onChange={(priority) => update({ priority: priority as ReleaseFilters['priority'] })}>
            <option value="">Priority</option>{['High', 'Medium', 'Low'].map((priority) => <option key={priority}>{priority}</option>)}
          </SelectFilter>
        </div>
      </div>

      <div className="list-context">
        <div className="results-summary"><p className="result-count" role="status">{hasFilters ? <>Showing <strong>{visible.length}</strong> of {releases.length} releases</> : <><strong>{visible.length}</strong> {visible.length === 1 ? 'release' : 'releases'}</>}</p>
          {hasFilters && <button className="text-button clear-filters" onClick={clearFilters}><Icon name="close" />Clear filters</button>}
        </div>
        <label className="sort-control"><Icon name="sort" /><span className="sr-only">Sort releases</span>
          <select value={filters.sort} onChange={(event) => update({ sort: event.target.value as SortOrder })}>
            {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select><Icon name="chevron" />
        </label>
      </div>

        <div className="desktop-releases">
          <table className="release-table">
            <caption className="sr-only">Releases. {sortOptions[filters.sort]}.</caption>
            <colgroup><col className="title-col" /><col className="status-col" /><col className="priority-col" /><col className="date-col" /><col className="owner-col" /><col className="area-col" /></colgroup>
            <thead><tr>
              <th scope="col" aria-sort={titleSort ? (filters.sort === 'title-asc' ? 'ascending' : 'descending') : undefined}>
                <ColumnMenu label="Release" active={titleSort} groups={[sortGroup(['title-asc', 'title-desc'])]} />
              </th>
              <th scope="col"><ColumnMenu label="Status" active={Boolean(filters.status)} groups={[statusGroup]} /></th>
              <th scope="col" aria-sort={prioritySort ? (filters.sort === 'priority-desc' ? 'descending' : 'ascending') : undefined}>
                <ColumnMenu label="Priority" active={prioritySort || Boolean(filters.priority)} groups={[sortGroup(['priority-desc', 'priority-asc']), priorityGroup]} />
              </th>
              <th scope="col" aria-sort={dateSort ? (filters.sort === 'date-asc' ? 'ascending' : 'descending') : undefined}>
                <ColumnMenu label="Review date" active={dateSort} groups={[sortGroup(['date-asc', 'date-desc'])]} />
              </th>
              <th scope="col"><ColumnMenu label="Owner" align="end" active={Boolean(filters.owner)} groups={[ownerGroup]} /></th>
              <th scope="col"><ColumnMenu label="Product area" align="end" active={Boolean(filters.area)} groups={[areaGroup]} /></th>
            </tr></thead>
            <tbody>{visible.length ? visible.map((release) => <tr key={release.id} data-status={statusFor(release)}>
              <td><ReleaseTitle release={release} unresolved={unresolvedFor(release)} /></td>
              <td><StatusBadge status={statusFor(release)} /></td>
              <td><PriorityIndicator priority={release.priority} /></td>
              <td className="date-cell"><DateLabel date={release.reviewDate} /></td>
              <td><Owner name={release.owner} /></td>
              <td><span className="area-label">{release.area}</span></td>
            </tr>) : <tr><td colSpan={6} className="empty-cell">{emptyState}</td></tr>}</tbody>
          </table>
        </div>
        {visible.length ? <ul className="mobile-releases" aria-label="Releases">{visible.map((release) => <li className="release-card" key={release.id} data-status={statusFor(release)}>
          <div className="card-status"><StatusBadge status={statusFor(release)} /><PriorityIndicator priority={release.priority} /></div>
          <ReleaseTitle release={release} unresolved={unresolvedFor(release)} />
          <div className="card-metadata"><Owner name={release.owner} /><span className="area-label">{release.area}</span></div>
          <div className="card-footer"><span><Icon name="calendar" />Review <DateLabel date={release.reviewDate} /></span>
            <a href={`#/releases/${release.id}`} aria-label={`Open ${release.title}`}>Open release<Icon name="arrow" /></a>
          </div>
        </li>)}</ul> : <div className="mobile-empty">{emptyState}</div>}
    </section>
  </>;
}
