const { AsyncLocalStorage } = require('node:async_hooks');
const transport = new AsyncLocalStorage();
exports.withMarkingTransport = (callAi, work) => transport.run(callAi, work);
exports.markingTransport = async (url, options) => {
  if (url !== '/api/marking/ai' || !transport.getStore()) throw new Error('Unsupported automatic marking transport');
  const result = await transport.getStore()(JSON.parse(options.body));
  return { ok: true, json: async () => ({ result }) };
};

// Used only by the Firebase build's explicit module alias. markingTransport
// rejects calls outside withMarkingTransport's trusted worker context.
exports.requestAiMarking = (payload) => exports.markingTransport('/api/marking/ai', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
});
