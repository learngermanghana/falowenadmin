import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { requestAiMarking } from '../src/services/aiMarkingRequest.js';
import worker from '../functions/automaticMarkingContext.js';

test('browser examiner requests include a Firebase bearer token', async () => {
  const payload = { submissionText: 'test answer' };
  const expected = { ok: true };
  const result = await requestAiMarking(payload, { currentUser: { getIdToken: async () => 'test-token' } }, async (url, options) => {
    assert.equal(url, '/api/marking/ai');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    assert.deepEqual(JSON.parse(options.body), payload);
    return expected;
  });
  assert.equal(result, expected);
});

test('browser transport refuses missing auth, missing user and missing token before network', async () => {
  for (const auth of [null, { currentUser: null }, { currentUser: { getIdToken: async () => '' } }]) {
    await assert.rejects(requestAiMarking({}, auth, () => assert.fail('unexpected network request')), /Sign in again/);
  }
});

test('worker examiner requests require an active trusted transport and no browser token', async () => {
  await assert.rejects(worker.requestAiMarking({}), /Unsupported automatic marking transport/);
  const received = [];
  await worker.withMarkingTransport(async payload => {
    received.push(payload);
    return { score: 80 };
  }, async () => {
    for (const payload of [{ submissionText: 'test answer' }, { markingMode: 'second_examiner' }]) {
      const response = await worker.requestAiMarking(payload, null);
      assert.deepEqual(await response.json(), { result: { score: 80 } });
    }
  });
  assert.deepEqual(received, [{ submissionText: 'test answer' }, { markingMode: 'second_examiner' }]);
});

test('both examiner services use the shared request and the Firebase build aliases it to the worker', () => {
  for (const file of ['markingServiceBase.js', 'markingService.js']) {
    const source = readFileSync(new URL('../src/services/' + file, import.meta.url), 'utf8');
    assert.match(source, /await requestAiMarking\(payload, auth\)/);
    assert.doesNotMatch(source, /auth\.currentUser\?\.getIdToken/);
  }
  const build = readFileSync(new URL('../scripts/buildAutomaticMarking.mjs', import.meta.url), 'utf8');
  assert.ok(build.includes("path: './automaticMarkingContext.js', external: true"));
  assert.ok(build.includes('aiMarkingRequest'));
});
