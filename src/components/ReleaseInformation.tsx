import type { Release } from '../releases';
import { InfoGrid } from './InfoGrid';
import { DateLabel, Owner } from './ui';

export function ReleaseInformation({ release }: { release: Release }) {
  return <section className="panel detail-panel release-information" aria-label="Release information">
    <section className="information-panel" aria-label="Release context">
      <h2>Release context</h2>
      <p>{release.context}</p>
      <InfoGrid className="details" items={[
        { label: 'Owner', value: <Owner name={release.owner} /> },
        { label: 'Product area', value: release.area },
        { label: 'Review date', value: <DateLabel date={release.reviewDate} /> },
      ]} />
    </section>
    <section className="information-panel change-preview" aria-label="Proposed change">
      <h2>Proposed change</h2>
      <figure className="preview">
        <figcaption>{release.preview.title}</figcaption>
        <dl className="preview-rows">
          {release.preview.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <span className="preview-action">{release.preview.action}</span>
      </figure>
    </section>
  </section>;
}
