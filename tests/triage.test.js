import test from 'node:test';
import assert from 'node:assert/strict';
import { triage, parseLine, toTemplate } from '../src/parse/engine.js';

test('parseLine json', () => {
  const e = parseLine('{"level":"ERROR","message":"boom","timestamp":"2026-01-01T00:00:00Z"}');
  assert.equal(e.level, 'ERROR');
  assert.equal(e.msg, 'boom');
});

test('toTemplate normalizes', () => {
  const t = toTemplate('user 42 from 10.0.0.1 id 550e8400-e29b-41d4-a716-446655440000');
  assert.match(t, /<NUM>/);
  assert.match(t, /<IP>/);
  assert.match(t, /<UUID>/);
});

test('triage counts and anomalies', () => {
  const text = [
    '{"timestamp":"2026-12-10T10:00:00Z","level":"INFO","message":"req handled"}',
    '{"timestamp":"2026-12-10T10:00:01Z","level":"ERROR","message":"db fail"}',
    '{"timestamp":"2026-12-10T10:00:02Z","level":"ERROR","message":"db fail"}',
  ].join('\n');
  const r = triage(text, 60000);
  assert.equal(r.total, 3);
  assert.ok(r.templates.length >= 2);
  assert.ok(r.levelTotals.ERROR === 2);
});
