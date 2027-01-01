import assert from 'node:assert/strict';
import { test } from 'node:test';
import { releases } from '../src/releases.ts';
import { approvalRequiredCount, feedbackCounts, releaseFeedback } from '../src/feedback.ts';

const release = releases[0];
const review = (text, category, decision = 'Changes requested') => ({ author: 'You', date: '2027-01-01', text, category, decision });

test('seeded and legacy comments receive distinct stable identities without changing their contents', () => {
  const history = { [release.id]: [review('Legacy required work'), review('Is this intentional?', 'Question')] };
  const original = JSON.stringify({ release, history });
  const feedback = releaseFeedback(release, history, {});
  assert.deepEqual(feedback.map(({ id }) => id), ['seed:0', 'seed:1', 'review:0', 'review:1']);
  assert.equal(feedback[2].required, false);
  assert.equal(feedback[2].actionable, false);
  assert.equal(feedback[3].required, false);
  assert.equal(JSON.stringify({ release, history }), original);
  assert.deepEqual(feedbackCounts(release, history, {}), { unresolved: 1, required: 0 });
});

test('resolving and reopening affect only the selected release and feedback item', () => {
  const history = { [release.id]: [review('Fix the label', 'Required change'), review('Consider a hint', 'Suggestion')] };
  const resolved = { [release.id]: { 'seed:0': true, 'review:0': true } };
  assert.deepEqual(feedbackCounts(release, history, resolved), { unresolved: 1, required: 0 });
  assert.equal(feedbackCounts(releases[1], history, resolved).unresolved, 0);
  const reopened = { [release.id]: { ...resolved[release.id], 'review:0': false } };
  assert.deepEqual(feedbackCounts(release, history, reopened), { unresolved: 2, required: 1 });
  history[release.id].push(review('Another question', 'Question'));
  assert.equal(releaseFeedback(release, history, resolved).find(({ id }) => id === 'review:0').resolved, true);
});

test('empty approval entries are not actionable and do not inflate feedback counts', () => {
  const history = { [release.id]: [review('', undefined, 'Approved'), review('  ', 'Required change', 'Approved')] };
  assert.deepEqual(feedbackCounts(release, history, {}), { unresolved: 0, required: 0 });
  assert.equal(releaseFeedback(release, history, {}).at(-1).actionable, false);
});

test('responses and unclassified historical comments remain history instead of outstanding issues', () => {
  const history = { [release.id]: [
    review('I added the requested explanation.', undefined, 'Approved'),
    review('An older change request without a category'),
    review('A historical question without a category?'),
  ] };
  const original = JSON.stringify(history);
  assert.deepEqual(feedbackCounts(release, history, {}), { unresolved: 0, required: 0 });
  assert.ok(releaseFeedback(release, history, {}).every((item) => !item.actionable));
  assert.equal(JSON.stringify(history), original);
  for (const item of releases) assert.deepEqual(feedbackCounts(item, {}, {}), { unresolved: 0, required: 0 });
});

test('only explicitly categorized nonempty feedback counts until resolved, including questions and suggestions', () => {
  const history = { [release.id]: [
    review('Clarify the scope?', 'Question'),
    review('Consider a shorter label.', 'Suggestion'),
    review('Correct the timezone.', 'Required change'),
    review('Thanks for updating it.', undefined, 'Approved'),
  ] };
  assert.deepEqual(feedbackCounts(release, history, {}), { unresolved: 3, required: 1 });
  assert.deepEqual(feedbackCounts(release, history, { [release.id]: { 'review:0': true, 'review:2': true } }), { unresolved: 1, required: 0 });
});

test('approval warning includes existing required work and a newly submitted required comment', () => {
  assert.equal(approvalRequiredCount(0, '', undefined), 0);
  assert.equal(approvalRequiredCount(2, 'Looks good', 'Suggestion'), 2);
  assert.equal(approvalRequiredCount(0, 'Fix the label', 'Required change'), 1);
  assert.equal(approvalRequiredCount(2, 'Fix the label', 'Required change'), 3);
  assert.equal(approvalRequiredCount(0, '  ', 'Required change'), 0);
});
