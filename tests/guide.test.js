import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { buildDraft, guidance, getGuidance } from '../public/guide.js';

for (const [symptom, advice] of Object.entries(guidance)) {
  test('complete route: ' + symptom, () => {
    assert.equal(getGuidance(symptom), advice);
    assert.ok(advice.action && advice.limit);
    assert.equal(advice.records.length, 3);
    const inquiry = buildDraft({ symptom, kind: 'inquiry' });
    const complaint = buildDraft({ symptom, kind: 'complaint' });
    assert.ok(inquiry.includes(advice.fact));
    assert.ok(complaint.includes(advice.fact));
    assert.ok(inquiry.includes('Prośba o wyjaśnienie'));
    assert.ok(complaint.includes('jakiego rozwiązania oczekujesz'));
    assert.ok(!inquiry.includes('jakiego rozwiązania oczekujesz'));
  });
}

test('unknown and hostile keys use the neutral route', () => {
  for (const symptom of ['__proto__', 'constructor', 'not_a_known_key', null]) {
    assert.equal(getGuidance(symptom), guidance.unknown);
  }
});

test('trim and cap the optional note; preserve it as plain text', () => {
  const text = buildDraft({ symptom: 'payment', notes: '  <img> urwane\n' + 'x'.repeat(900) });
  assert.ok(text.includes('\n<img> urwane\n'));
  assert.ok(!text.includes('x'.repeat(801)));
});

test('no persistence API or network client used for inputs', async () => {
  const source = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|document\.cookie/);
});
