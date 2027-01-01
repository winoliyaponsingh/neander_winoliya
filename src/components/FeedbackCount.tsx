import { Icon } from './ui';

export function FeedbackCount({ count }: { count: number }) {
  return <span className="feedback-count" data-open={count > 0 || undefined}>
    <Icon name="message" /><span>{count} unresolved<span className="sr-only"> feedback {count === 1 ? 'item' : 'items'}</span></span>
  </span>;
}
