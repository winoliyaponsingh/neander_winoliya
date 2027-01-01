import { useId, useRef, useState } from 'react';
import type { Release } from '../releases';
import { InfoGrid } from './InfoGrid';
import { DateLabel, Owner } from './ui';

export function ReleaseInformation({ release }: { release: Release }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const labels = ['Release context', 'Proposed change'];

  return <section className="panel detail-panel release-information" aria-label="Release information">
    <div ref={tabs} className="information-tabs" role="tablist" aria-label="Release information"
      onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - active;
        setActive(next);
        tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
      }}>
      {labels.map((label, index) => <button key={label} type="button" role="tab"
        id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`}
        aria-selected={active === index} tabIndex={active === index ? 0 : -1}
        onClick={() => setActive(index)}>{label}</button>)}
    </div>
    <div className="information-panel" role="tabpanel" id={`${id}-panel-0`}
      aria-labelledby={`${id}-tab-0`} hidden={active !== 0} tabIndex={0}>
      <p>{release.context}</p>
      <InfoGrid className="details" items={[
        { label: 'Owner', value: <Owner name={release.owner} /> },
        { label: 'Product area', value: release.area },
        { label: 'Review date', value: <DateLabel date={release.reviewDate} /> },
      ]} />
    </div>
    <div className="information-panel change-preview" role="tabpanel" id={`${id}-panel-1`}
      aria-labelledby={`${id}-tab-1`} hidden={active !== 1} tabIndex={0}>
      <figure className="preview">
        <figcaption>{release.preview.title}</figcaption>
        <dl className="preview-rows">
          {release.preview.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <span className="preview-action">{release.preview.action}</span>
      </figure>
    </div>
  </section>;
}
