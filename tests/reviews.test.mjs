import assert from 'node:assert/strict';
import { test } from 'node:test';

test('optional feedback categories preserve existing reviews and survive storage reloads', async () => {
  const storageKey = 'release-desk-reviews-v1';
  const earlier = { author: 'You', date: '2027-01-01', text: 'Existing review', decision: 'Approved' };
  const storage = new Map([[storageKey, JSON.stringify({ 'RD-101': [earlier] })]]);
  const previousWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
    addEventListener() {},
  };
  try {
    const { recordReview, currentStatus, setFeedbackResolved } = await import('../src/reviews.ts');
    recordReview('RD-101', 'Changes requested', 'Clarify the time zone.', 'Question');
    recordReview('RD-101', 'Approved', 'Looks good.');
    recordReview('RD-102', 'Approved', '', 'Suggestion');
    const saved = JSON.parse(storage.get(storageKey));
    assert.deepEqual(saved['RD-101'][0], earlier);
    assert.equal(saved['RD-101'][1].category, 'Question');
    assert.equal(saved['RD-101'][2].text, 'Looks good.');
    assert.equal('category' in saved['RD-101'][2], false);
    assert.equal('category' in saved['RD-102'][0], false);
    assert.equal(currentStatus({ id: 'RD-101', status: 'Pending review' }, saved), 'Approved');
    const reviewBytes = storage.get(storageKey);
    setFeedbackResolved('RD-101', 'seed:0', true);
    setFeedbackResolved('RD-101', 'review:0', true);
    setFeedbackResolved('RD-102', 'seed:0', true);
    assert.equal(storage.get(storageKey), reviewBytes);
    assert.deepEqual(JSON.parse(storage.get('release-desk-feedback-v1')), {
      'RD-101': { 'seed:0': true, 'review:0': true }, 'RD-102': { 'seed:0': true },
    });

    // A fresh module reads the same optional metadata without migrating old entries.
    const reloaded = await import('../src/reviews.ts?reload');
    reloaded.recordReview('RD-101', 'Changes requested', 'Update the label.', 'Required change');
    const afterReload = JSON.parse(storage.get(storageKey));
    assert.equal(afterReload['RD-101'].length, 4);
    assert.equal(afterReload['RD-101'][1].category, 'Question');
    assert.equal(afterReload['RD-101'][3].category, 'Required change');
    reloaded.setFeedbackResolved('RD-101', 'review:0', false);
    assert.deepEqual(JSON.parse(storage.get('release-desk-feedback-v1')), {
      'RD-101': { 'seed:0': true, 'review:0': false }, 'RD-102': { 'seed:0': true },
    });
    reloaded.resetReviews();
    assert.equal(storage.has(storageKey), false);
    assert.equal(storage.has('release-desk-feedback-v1'), false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
