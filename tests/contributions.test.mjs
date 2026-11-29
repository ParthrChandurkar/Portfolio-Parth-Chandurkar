import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const snapshot = JSON.parse(await readFile(new URL('../src/data/contributions.json', import.meta.url), 'utf8'));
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
