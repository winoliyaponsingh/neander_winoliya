import { releases } from '../releases';
import type { Release, Status } from '../releases';
import { defaultFilters, selectReleases } from '../release-view';
import { DateLabel, Icon, Owner, PriorityIndicator } from './ui';
import { InfoGrid } from './InfoGrid';
import { statusLabels } from '../labels';
import { Avatar } from './Avatar';

export function OverviewIntro({ statusFor, onViewAll }: {
  statusFor: (release: Release) => Status;
  onViewAll: () => void;
}) {
  const queue = selectReleases(releases, { ...defaultFilters, status: 'Pending review' }, statusFor);
  const next = queue[0];

  return <section className="overview-intro" aria-label="Your release briefing">
    <header className="greeting-row">
      <h1 tabIndex={-1}>Good afternoon, Winoliya</h1>
    </header>

    <div className="briefing-grid">
      <article className="next-release" aria-labelledby="next-release-title">
        <div className="next-release-topline"><span className="next-up-label"><Icon name={next ? 'clock' : 'check'} />{next ? 'Next to review' : 'All caught up'}</span>
          {next && <span className="featured-id">{next.id}</span>}
        </div>
        <div className="next-release-content">
          <h2 id="next-release-title">{next ? next.title : 'Your review queue is clear.'}</h2>
          <p>{next ? next.description : 'Every pending release has a decision. Explore the rest of your team’s releases below.'}</p>
        </div>
        {next && <InfoGrid className="featured-meta" items={[
          { label: 'Review date', value: <DateLabel date={next.reviewDate} /> },
          { label: 'Product area', value: next.area },
          { label: 'Priority', value: <PriorityIndicator priority={next.priority} /> },
        ]} />}
        <div className="next-release-footer">
          {next ? <Owner name={next.owner} /> : <span className="queue-complete"><Icon name="check" />Nothing waiting on you</span>}
          {next ? <a className="button primary-button" href={`#/releases/${next.id}`}>Start review<Icon name="arrow" /></a>
            : <button type="button" className="button primary-button" onClick={onViewAll}>Browse releases<Icon name="arrow" /></button>}
        </div>
      </article>

      <aside className="queue-preview" aria-labelledby="queue-preview-title">
        <div className="queue-preview-heading"><h2 id="queue-preview-title">Review queue</h2><span className="queue-total">{queue.length} to review</span></div>
        {queue.length ? <ul className="queue-preview-list">{queue.slice(0, 3).map((release) => <li key={release.id}>
          <Avatar name={release.owner} className="queue-avatar" />
          <a href={`#/releases/${release.id}`}><strong>{release.title}</strong><span>{release.owner}<span aria-hidden="true"> · </span><DateLabel date={release.reviewDate} /></span></a>
          <Icon name="arrow" />
        </li>)}</ul> : <div className="queue-preview-empty"><span><Icon name="check" /></span><p>No pending reviews.<br />You’re ready for what’s next.</p></div>}
        <div className="queue-preview-footer"><span className="queue-footer-status"><Icon name={queue.length ? 'clock' : 'check'} />{queue.length ? statusLabels['Pending review'] : 'All reviewed'}</span><span>Priority order</span></div>
      </aside>
    </div>
  </section>;
}
