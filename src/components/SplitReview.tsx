import type { ReactNode } from 'react';
import type { Release, Status } from '../releases';
import { releaseHref } from '../routes';
import { Avatar } from './Avatar';
import { PriorityIndicator, StatusBadge } from './ui';

export function SplitReview({ selected, items, statusFor, children }: {
  selected: Release;
  items: Release[];
  statusFor: (release: Release) => Status;
  children: ReactNode;
}) {
  return <div className="split-review">
    <aside className="split-release-nav">
      <div className="split-nav-heading"><h2>Releases</h2><span className="tab-count">{items.length}</span></div>
      <nav aria-label="Release navigator" className="split-nav-list">
        <ul>{items.map((release) => <li key={release.id}>
          <a href={releaseHref(release.id, true)} aria-label={`Review ${release.title}`} aria-current={release.id === selected.id ? 'page' : undefined}>
            <span className="split-item-top"><span className="release-id">{release.id}</span><StatusBadge status={statusFor(release)} /></span>
            <strong>{release.title}</strong>
            <span className="split-item-meta"><span><Avatar name={release.owner} />{release.owner}</span><PriorityIndicator priority={release.priority} /></span>
          </a>
        </li>)}</ul>
      </nav>
      <label className="split-mobile-picker">Switch release
        <select value={selected.id} onChange={(event) => { window.location.hash = releaseHref(event.target.value, true); }}>
          {items.map((release) => <option key={release.id} value={release.id}>{release.id} · {release.title}</option>)}
        </select>
      </label>
    </aside>
    <article className="split-detail" aria-label={`Review ${selected.title}`}>{children}</article>
  </div>;
}
