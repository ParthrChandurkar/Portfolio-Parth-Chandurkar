import test from 'node:test';
import assert from 'node:assert/strict';
import { groupContributions } from '../src/contribution-groups.mjs';

test('Layer5 ecosystem includes Meshery and Blowhorn, not similar names', () => {
  const records = ['meshery/meshery', 'meshery-extensions/meshery-linkerd', 'layer5io/docs', 'layer5/example', 'blowhorn-ai/blowhorn-site', 'open-telemetry/opentelemetry.io', 'meshery-other/example', 'blowhorn-ai-other/example'].map(repository => ({ repository }));
  const groups = groupContributions(records);
  assert.deepEqual(groups.authored, records.slice(0, 5));
  assert.deepEqual(groups.other, records.slice(5));
  assert.equal(new Set([...groups.authored, ...groups.other]).size, records.length);
});

test('empty snapshots and mixed-case organization names are handled', () => {
  assert.deepEqual(groupContributions([]), { authored: [], other: [] });
  assert.equal(groupContributions([{ repository: 'Meshery/meshkit' }]).authored.length, 1);
});
