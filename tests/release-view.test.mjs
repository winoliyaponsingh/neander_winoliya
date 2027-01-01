import assert from 'node:assert/strict';
import { test } from 'node:test';
import { releases } from '../src/releases.ts';
import { defaultFilters, selectReleases, selectReviewQueue } from '../src/release-view.ts';

const seededStatus = (release) => release.status;
const select = (filters = {}, statusFor = seededStatus) => selectReleases(releases, { ...defaultFilters, ...filters }, statusFor);
const ids = (items) => items.map((item) => item.id);

test('search covers title, ID, owner, product area and description without case or surrounding-space sensitivity', () => {
  for (const [search, expected] of [
    ['  INVITE  ', ['RD-102']],
    ['rd-109', ['RD-109']],
    ['Noah Finch', ['RD-106']],
    ['Notifications', ['RD-105']],
    ['automatically', ['RD-102']],
  ]) assert.deepEqual(ids(select({ search })), expected);
});

test('search, status, area, owner and priority filters combine and can produce no results', () => {
  const filters = { search: 'weekly', status: 'Pending review', area: 'Reporting', owner: 'Mara Voss', priority: 'High' };
  assert.deepEqual(ids(select(filters)), ['RD-101']);
  assert.deepEqual(select({ ...filters, priority: 'Low' }), []);
});

test('default order prioritizes pending reviews, then requested changes, with priority and date tie-breakers', () => {
  assert.deepEqual(ids(select()), ['RD-101', 'RD-105', 'RD-109', 'RD-102', 'RD-107', 'RD-104', 'RD-108', 'RD-103', 'RD-106']);
});

test('explicit priority sorting runs across statuses in either direction', () => {
  const ranks = { High: 0, Medium: 1, Low: 2 };
  for (const [sort, direction] of [['priority-desc', 1], ['priority-asc', -1]]) {
    const result = select({ sort });
    assert.equal(result.length, releases.length);
    result.slice(1).forEach((item, index) => {
      assert.ok(direction * (ranks[item.priority] - ranks[result[index].priority]) >= 0);
    });
  }
});

test('review dates sort chronologically in both directions', () => {
  const expected = ['RD-101', 'RD-102', 'RD-103', 'RD-104', 'RD-105', 'RD-106', 'RD-107', 'RD-108', 'RD-109'];
  assert.deepEqual(ids(select({ sort: 'date-asc' })), expected);
  assert.deepEqual(ids(select({ sort: 'date-desc' })), expected.toReversed());
});

test('release titles sort alphabetically in both directions across all statuses', () => {
  const expected = [...releases].sort((a, b) => a.title.localeCompare(b.title));
  assert.deepEqual(ids(select({ sort: 'title-asc' })), ids(expected));
  assert.deepEqual(ids(select({ sort: 'title-desc' })), ids(expected.toReversed()));
  assert.deepEqual(ids(select({ status: 'Pending review', sort: 'title-asc' })), ['RD-105', 'RD-109', 'RD-101']);
});

test('filtering and attention sorting use the effective review status instead of the seed status', () => {
  const statusAfterReview = (release) => release.id === 'RD-101' ? 'Approved' : release.status;
  assert.deepEqual(ids(select({ status: 'Pending review' }, statusAfterReview)), ['RD-105', 'RD-109']);
  assert.ok(ids(select({ status: 'Approved' }, statusAfterReview)).includes('RD-101'));
  assert.deepEqual(ids(select({}, statusAfterReview)).slice(0, 2), ['RD-105', 'RD-109']);
});

test('all selection and sorting modes leave the original nine releases and their order intact', () => {
  const original = JSON.stringify(releases);
  for (const sort of ['attention', 'title-asc', 'title-desc', 'priority-desc', 'priority-asc', 'date-asc', 'date-desc']) select({ sort });
  assert.equal(releases.length, 9);
  assert.equal(JSON.stringify(releases), original);
});

test('featured release and upcoming review queue are distinct and retain priority order', () => {
  const [featured, ...upcoming] = selectReviewQueue(releases, seededStatus);
  assert.equal(featured.id, 'RD-101');
  assert.deepEqual(ids(upcoming), ['RD-105', 'RD-109']);
  assert.equal(upcoming.some((item) => item.id === featured.id), false);
  assert.deepEqual(ids(selectReviewQueue(releases, seededStatus, 'RD-101')), ids(upcoming));
});

test('Review next follows live decisions and excludes the current release for either decision', () => {
  for (const decision of ['Approved', 'Changes requested']) {
    const statusAfterReview = (item) => item.id === 'RD-101' ? decision : item.status;
    assert.deepEqual(ids(selectReviewQueue(releases, statusAfterReview, 'RD-101')), ['RD-105', 'RD-109']);
  }
  assert.deepEqual(selectReviewQueue(releases, () => 'Approved', 'RD-101'), []);
  const lastPending = (item) => item.id === 'RD-101' ? 'Pending review' : 'Approved';
  assert.deepEqual(selectReviewQueue(releases, lastPending, 'RD-101'), []);
});
