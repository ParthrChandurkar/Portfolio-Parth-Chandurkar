import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const snapshot = JSON.parse(await readFile(new URL('../src/data/contributions.json', import.meta.url), 'utf8'));

test('Blowhorn authored contributions remain included in refreshes and other projects', async () => {
  const { groupContributions } = await import('../src/contribution-groups.mjs');
  const { authored, other } = groupContributions(snapshot.records);
  for (const number of [1021, 1022, 1042, 1045, 1057, 1059]) {
    assert.ok(other.some(pr => pr.repository === 'blowhorn-ai/blowhorn-site' && pr.number === number));
  }
  assert.ok(!authored.some(pr => pr.repository.startsWith('blowhorn-ai/')));
  const sync = await readFile(new URL('../scripts/sync-contributions.mjs', import.meta.url), 'utf8');
  assert.ok(sync.includes('org:blowhorn-ai'));
});
test('directly verified community filter fix is retained despite delayed search indexing', () => {
  const pr = snapshot.records.find(pr => pr.repository === 'layer5io/layer5' && pr.number === 8619);
  assert.ok(pr);
  assert.equal(pr.status, 'merged');
  assert.ok(pr.mergedAt);
});
test('contribution snapshot has unique upstream PR links and consistent statuses', () => {
  assert.equal(snapshot.author, 'ParthrChandurkar');
  assert.ok(Number.isFinite(Date.parse(snapshot.verifiedAt)));
  assert.equal(new Set(snapshot.records.map(pr => pr.id)).size, snapshot.records.length);
  for (const pr of snapshot.records) {
    assert.equal(pr.url, `https://github.com/${pr.repository}/pull/${pr.number}`);
    assert.ok(['merged', 'open'].includes(pr.status));
    assert.equal(Boolean(pr.mergedAt), pr.status === 'merged');
    assert.ok(!pr.repository.startsWith(`${snapshot.author}/`));
    assert.ok(!(pr.repository === 'meshery/meshery' && pr.number === 22413));
    assert.ok(Number.isFinite(Date.parse(pr.createdAt)));
  }
});
test('snapshot stays newest first for contribution rows and home preview', () => {
  const dates = snapshot.records.map(pr => Date.parse(pr.mergedAt || pr.createdAt));
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a));
});

test('reviewed PRs are unique, independently authored, and link to submitted reviews', () => {
  assert.equal(new Set(snapshot.reviews.map(pr => pr.id)).size, snapshot.reviews.length);
  for (const review of snapshot.reviews) {
    assert.notEqual(review.prAuthor.toLowerCase(), snapshot.author.toLowerCase());
    assert.ok(['APPROVED', 'CHANGES_REQUESTED', 'COMMENTED', 'DISMISSED'].includes(review.reviewState));
    assert.ok(['open', 'closed', 'merged'].includes(review.status));
    assert.ok(Number.isFinite(Date.parse(review.reviewedAt)));
    assert.equal(review.url, `https://github.com/${review.repository}/pull/${review.number}`);
    assert.ok(review.reviewUrl.startsWith(`${review.url}#pullrequestreview-`));
    assert.ok(!snapshot.records.some(pr => pr.id === review.id));
  }
  const dates = snapshot.reviews.map(pr => Date.parse(pr.reviewedAt));
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a));
});

test('created issues use issue URLs and keep closed status separate from merged PRs', () => {
  assert.equal(new Set(snapshot.issues.map(issue => issue.id)).size, snapshot.issues.length);
  for (const issue of snapshot.issues) {
    assert.equal(issue.url, `https://github.com/${issue.repository}/issues/${issue.number}`);
    assert.ok(['open', 'closed'].includes(issue.status));
    assert.equal(Boolean(issue.closedAt), issue.status === 'closed');
    assert.ok(Number.isFinite(Date.parse(issue.createdAt)));
  }
});
