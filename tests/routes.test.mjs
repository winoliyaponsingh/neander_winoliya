import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRoute, releaseHref } from '../src/routes.ts';

test('existing overview and release links preserve their original behavior', () => {
  assert.equal(parseRoute('').isOverview, true);
  assert.equal(parseRoute('#/').isOverview, true);
  assert.deepEqual(parseRoute('#/releases/RD-101'), { isOverview: false, releaseId: 'RD-101', splitView: false });
  assert.equal(releaseHref('RD-101'), '#/releases/RD-101');
});

test('split-pane links retain the selected release and view across reloads', () => {
  const href = releaseHref('RD-105', true);
  assert.equal(href, '#/releases/RD-105?view=split');
  assert.deepEqual(parseRoute(href), { isOverview: false, releaseId: 'RD-105', splitView: true });
  assert.equal(parseRoute(releaseHref('RD-105')).splitView, false);
});

test('split-view flag is read as a query parameter instead of matching unrelated text', () => {
  assert.equal(parseRoute('#/releases/RD-102?view=split&other=value').splitView, true);
  assert.equal(parseRoute('#/releases/RD-102?other=split').splitView, false);
  assert.equal(parseRoute('#/?view=split').splitView, false);
});

test('malformed or unsupported release routes retain the unavailable-release fallback', () => {
  for (const route of ['#/unknown', '#/releases/', '#/releases/RD-101/extra', '#/releases/%ZZ']) {
    assert.equal(parseRoute(route).isOverview, false);
    assert.equal(parseRoute(route).releaseId, null);
    assert.equal(parseRoute(route).splitView, false);
  }
});
