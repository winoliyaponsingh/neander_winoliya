import type { Comment, Release } from './releases';

export type FeedbackResolutions = Record<string, Record<string, boolean>>;

// History is append-only. Origin + index also identifies seeded and legacy comments
// without rewriting them or changing their dates, text, or review decisions.
export function releaseFeedback(release: Release, reviews: Record<string, Comment[]>, resolutions: FeedbackResolutions) {
  return [
    ...release.comments.map((entry, index) => ({ id: `seed:${index}`, entry })),
    ...(reviews[release.id] ?? []).map((entry, index) => ({ id: `review:${index}`, entry })),
  ].map(({ id, entry }) => ({
    id,
    entry,
    actionable: Boolean(entry.text.trim()),
    resolved: resolutions[release.id]?.[id] === true,
    // Older change requests have no category; they still represent required work.
    required: entry.category === 'Required change' || (!entry.category && entry.decision === 'Changes requested'),
  }));
}

export function feedbackCounts(release: Release, reviews: Record<string, Comment[]>, resolutions: FeedbackResolutions) {
  const open = releaseFeedback(release, reviews, resolutions).filter((item) => item.actionable && !item.resolved);
  return { unresolved: open.length, required: open.filter((item) => item.required).length };
}

export function approvalRequiredCount(openRequired: number, text: string, category?: Comment['category']) {
  return openRequired + (text.trim() && category === 'Required change' ? 1 : 0);
}
