import test from 'node:test';
import assert from 'node:assert/strict';
import { contactMailto } from '../src/contact.mjs';

test('contact draft preserves the message and entered reply address', () => {
  const url = new URL(contactMailto('owner@example.com', { name: ' Ada ', email: ' ada+jobs@example.com ', message: 'Hello & thanks\nA new role?' }));
  assert.equal(url.searchParams.get('subject'), 'Portfolio inquiry from Ada');
  assert.equal(url.searchParams.get('body'), 'Hello & thanks\nA new role?\n\nReply-to email: ada+jobs@example.com');
  assert.equal(url.pathname, 'owner@example.com');
});

test('empty optional fields produce a useful draft without a blank reply address', () => {
  const url = new URL(contactMailto('owner@example.com', { name: ' ', email: ' ', message: ' ' }));
  assert.equal(url.searchParams.get('subject'), 'Portfolio inquiry from visitor');
  assert.equal(url.searchParams.get('body'), 'Hi Parth, I found your portfolio.');
});
