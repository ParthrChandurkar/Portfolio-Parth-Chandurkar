import test from 'node:test';
import assert from 'node:assert/strict';
import { groupContributions } from '../src/contribution-groups.mjs';

test('Meshery and Layer5 include their extension organizations, not similar names', () => {
  const records = ['meshery/meshery', 'meshery-extensions/meshery-linkerd', 'layer5io/docs', 'layer5/example', 'open-telemetry/opentelemetry.io', 'meshery-other/example'].map(repository => ({ repository }));
  const groups = groupContributions(records);
  assert.deepEqual(groups.authored, records.slice(0, 4));
  assert.deepEqual(groups.other, records.slice(4));
  assert.equal(new Set([...groups.authored, ...groups.other]).size, records.length);
});

test('empty snapshots and mixed-case organization names are handled', () => {
  assert.deepEqual(groupContributions([]), { authored: [], other: [] });
  assert.equal(groupContributions([{ repository: 'Meshery/meshkit' }]).authored.length, 1);
});
