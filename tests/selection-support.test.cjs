const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const handlerCode = fs.readFileSync(path.join(root, 'api/send-inquiry.js'), 'utf8');

async function request(body, options = {}) {
  const sent = [];
  const context = {module: {exports: {}}, process: {env: options.noKey ? {} : {RESEND_API_KEY: 'test-only-not-a-real-key'}}, console: {error() {}}, fetch: async (url, config) => {
    assert.equal(url, 'https://api.resend.com/emails');
    sent.push(JSON.parse(config.body));
    if (options.networkError) throw new Error('offline');
    return {ok: !options.providerError, status: options.providerError ? 500 : 200, json: async () => ({id: 'mock-email'})};
  }};
  vm.runInNewContext(handlerCode, context);
  const result = {sent};
  const response = {setHeader() {}, status(code) {result.code = code; return this;}, json(value) {result.body = value; return this;}};
  await context.module.exports({method: options.method || 'POST', body}, response);
  return result;
}
const selection = {requestType: 'selection_support', product: 'AC Gear Motor Selection', email: 'selection-test@example.com', message: 'Replacement review', sourcePage: '/blog-ac-gear-motor-selection-guide.html'};
test('selection support accepts unknown name and quantity', async () => {
  const r = await request(selection);
  assert.equal(r.code, 200); assert.equal(r.body.success, true); assert.equal(r.sent.length, 1);
  assert.deepEqual(r.sent[0].to, ['info@smktrans.com']);
  assert.equal(r.sent[0].reply_to, selection.email);
  assert.match(r.sent[0].text, /Quantity: To be confirmed/);
  assert.match(r.sent[0].text, /Source page: \/blog-ac-gear-motor-selection-guide.html/);
});
for (const product of ['GH/GV Coaxial Geared Motor', 'GH Foot Mounted', 'GV Flange Mounted', 'Other', 'NMRV150 Worm Gearbox', 'RV75 / NMRV075 Worm Gearbox']) {
  test('selection support accepts configured product: ' + product, async () => assert.equal((await request({...selection, product})).code, 200));
}
for (const quantity of ['0', '-1', '1.5', 'unknown', '99999999999999999999']) {
  test('rejects invalid quantity: ' + quantity, async () => {const r = await request({...selection, quantity}); assert.equal(r.code, 400); assert.equal(r.sent.length, 0);});
}
test('valid known quantity retained', async () => assert.match((await request({...selection, quantity: '20'})).sent[0].text, /Quantity: 20/));
test('legacy quote forms retain required name and quantity', async () => {
  assert.equal((await request({...selection, requestType: undefined})).code, 400);
  assert.equal((await request({...selection, requestType: undefined, name: 'Test', quantity: '5'})).code, 200);
  assert.equal((await request({...selection, product: 'Unsupported product'})).code, 400);
});
test('invalid email and missing message never call provider', async () => {
  for (const fields of [{email: 'invalid'}, {message: ''}]) {const r = await request({...selection, ...fields}); assert.equal(r.code, 400); assert.equal(r.sent.length, 0);}
});
test('HTML escaped and external source rejected', async () => {
  const r = await request({...selection, message: '<script>alert(1)</script>', sourcePage: 'https://example.com/'});
  assert.match(r.sent[0].html, /&lt;script&gt;/); assert.doesNotMatch(r.sent[0].html, /<script>/); assert.match(r.sent[0].text, /Source page: Not provided/);
});
test('provider and network failures return 502', async () => {
  assert.equal((await request(selection, {providerError: true})).code, 502);
  assert.equal((await request(selection, {networkError: true})).code, 502);
});
test('honeypot does not send mail', async () => assert.equal((await request({...selection, website: 'bot'})).sent.length, 0));
test('missing service key returns 503; GET returns 405', async () => {
  assert.equal((await request(selection, {noKey: true})).code, 503);
  assert.equal((await request(selection, {method: 'GET'})).code, 405);
});

const pages = ['blog-ac-gear-motor-selection-guide.html','product-small-ac-gear-reduction-motor.html','ac-gear-motor.html','blog-gh-gv-geared-motor-mounting-dimensions.html','blog-gh-gv-geared-motor-model-number.html','blog-2-pole-vs-4-pole-vs-6-pole-motors.html','news-nmrv150-worm-gearbox-dimensions-ratios-motor-flange-selection.html','news-rv75-worm-gearbox-dimensions-ratio-motor-selection.html'];
for (const file of pages) {
  test('metadata, schema and local links: ' + file, () => {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.ok(html.includes('https://www.smktrans.com/' + file));
    assert.doesNotMatch(html, /\uFFFD/);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = match[1];
      if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
      const [local, anchor] = url.split('#');
      let relative = local.split('?')[0].replace(/^\//, '');
      if (!relative) relative = local ? 'index.html' : file;
      if (relative === 'products' || relative === 'news') relative += '.html';
      if (relative.endsWith('/')) relative += 'index.html';
      const target = path.join(root, relative);
      assert.ok(fs.existsSync(target), file + ': missing ' + url);
      if (anchor && target.endsWith('.html')) assert.ok(fs.readFileSync(target,'utf8').includes('id="' + anchor + '"'), 'Missing anchor ' + url);
    }
  });
}
test('five contextual pages link into the AC selection guide', () => {
  for (const file of pages.slice(1,6)) assert.ok(fs.readFileSync(path.join(root,file),'utf8').includes('href="blog-ac-gear-motor-selection-guide.html"'));
});
