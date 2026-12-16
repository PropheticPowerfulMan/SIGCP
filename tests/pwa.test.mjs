import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { buildPwa, CACHE_PREFIX, isShellAsset, PWA_SCOPE, renderServiceWorker } from '../scripts/build-pwa.mjs';

const origin = 'https://example.test';
const paths = ['/SIGCP/index.html', '/SIGCP/assets/app-abc123.js', '/SIGCP/assets/app-abc123.css', '/SIGCP/manifest.webmanifest'];
const request = (pathname, extras = {}) => ({ url: origin + pathname, method: 'GET', headers: new Headers(), mode: 'cors', ...extras });

function worker({ network = async () => new Response('network'), cached = new Map() } = {}) {
  const events = new Map();
  const deleted = [];
  let claimed = 0, skipped = 0;
  const cache = {
    match: async key => cached.get(typeof key === 'string' ? key : new URL(key.url).pathname)?.clone(),
    addAll: async () => {},
    put: () => { throw new Error('No runtime cache writes are permitted'); },
  };
  const self = { location: new URL(origin + '/SIGCP/sw.js'), addEventListener: (name, fn) => events.set(name, fn), clients: { claim: async () => { claimed++; } }, skipWaiting: async () => { skipped++; } };
  const context = vm.createContext({ self, URL, Request, Response, Headers, Set, Promise, caches: { open: async () => cache, keys: async () => [CACHE_PREFIX + 'old', CACHE_PREFIX + 'rev1', 'other-app-cache'], delete: async key => { deleted.push(key); return true; } }, fetch: network });
  vm.runInContext(renderServiceWorker({ revision: 'rev1', assets: paths }), context);
  return { context, events, deleted, self, counts: () => ({ claimed, skipped }) };
}

test('manifest defines a unique project identity and complete launcher icons', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.id, '/SIGCP/');
  assert.equal(manifest.scope, '/SIGCP/');
  assert.equal(manifest.start_url, '/SIGCP/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.name, 'SIGCP');
  assert.equal(manifest.short_name, 'SIGCP');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'));
  assert.ok(manifest.icons.every(icon => icon.src.startsWith('/SIGCP/brand/')));
  assert.ok(manifest.icons.some(icon => icon.src.endsWith('/icon-round-192.png') && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src.endsWith('/icon-round-512.png') && icon.purpose === 'any'));
});

function rgbaPng(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  assert.equal(bytes[24], 8); assert.equal(bytes[25], 6); assert.equal(bytes[28], 0);
  const idat = [];
  for (let offset = 8; offset < bytes.length;) {
    const length = bytes.readUInt32BE(offset), type = bytes.toString('ascii', offset + 4, offset + 8);
    if (type === 'IDAT') idat.push(bytes.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }
  const raw = inflateSync(Buffer.concat(idat)), stride = width * 4, data = Buffer.alloc(height * stride);
  const paeth = (left, up, diagonal) => {
    const value = left + up - diagonal, dl = Math.abs(value - left), du = Math.abs(value - up), dd = Math.abs(value - diagonal);
    return dl <= du && dl <= dd ? left : du <= dd ? up : diagonal;
  };
  assert.equal(raw.length, height * (stride + 1));
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x, left = x >= 4 ? data[at - 4] : 0, up = y ? data[at - stride] : 0, diagonal = x >= 4 && y ? data[at - stride - 4] : 0;
      const predictor = [0, left, up, Math.floor((left + up) / 2), paeth(left, up, diagonal)][filter];
      data[at] = (raw[y * (stride + 1) + x + 1] + predictor) & 255;
    }
  }
  return { width, height, data };
}

test('launcher artwork is circular and transparent while maskable artwork stays opaque and the original seal is intact', async () => {
  const original = await readFile(new URL('../public/brand/emblem-presidence.jpg', import.meta.url));
  assert.equal(createHash('sha256').update(original).digest('hex'), '1d40d86235ff4169450c1beb9fd47ca4fec485f3f26fb580a1b874db6aec3261');
  for (const [name, size] of [['icon-round-192.png', 192], ['icon-round-512.png', 512], ['favicon-64.png', 64]]) {
    const { width, height, data } = rgbaPng(await readFile(new URL('../public/brand/' + name, import.meta.url)));
    assert.equal(width, size); assert.equal(height, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x + .5 - size / 2, y + .5 - size / 2), alpha = data[(y * size + x) * 4 + 3];
      if (distance > size * .49 + 1) assert.equal(alpha, 0, `${name}: outside circular silhouette`);
      if (distance < size * .46 - 1) assert.equal(alpha, 255, `${name}: intact central medallion`);
    }
  }
  for (const name of ['icon-maskable-512.png', 'apple-touch-icon-180.png']) {
    const { data } = rgbaPng(await readFile(new URL('../public/brand/' + name, import.meta.url)));
    for (let offset = 3; offset < data.length; offset += 4) assert.equal(data[offset], 255, `${name}: opaque platform artwork`);
  }
});

test('precache allowlist contains static shell resources and excludes business data', () => {
  for (const file of ['index.html', 'manifest.webmanifest', 'assets/index-AbC_123.js', 'assets/index.css', 'assets/font.woff2', 'brand/emblem-presidence.jpg', 'brand/icon-round-192.png', 'brand/icon-round-512.png', 'brand/icon-maskable-512.png', 'brand/favicon-64.png']) assert.equal(isShellAsset(file), true, file);
  for (const file of ['api/courriers', 'exports/report.csv', 'documents/note.pdf', 'uploads/scan.png', 'assets/records.json', 'records.json', 'brand/private-scan.png', '../index.html', 'assets/../auth.js', 'assets/app.js?token=secret', 'assets\\app.js', 'sw.js']) assert.equal(isShellAsset(file), false, file);
});

test('worker refuses cross-origin, API, auth, documents, queries and authorization headers', () => {
  const { context } = worker();
  assert.equal(context.isEligible(request('/SIGCP/')), true);
  assert.equal(context.isEligible(request('/SIGCP/assets/app-abc123.js')), true);
  for (const value of [
    request('/SIGCP/api/courriers'), request('/SIGCP/auth/callback'), request('/SIGCP/login'),
    request('/SIGCP/documents/note.pdf'), request('/SIGCP/exports/report.csv'),
    request('/SIGCP/?code=secret'), request('/SIGCP/assets/app-abc123.js?token=secret'),
    request('/outside/'), request('/SIGCP/unlisted-page'), request('/SIGCP/', { method: 'POST' }),
    request('/SIGCP/', { url: 'https://outside.test/SIGCP/' }),
    request('/SIGCP/', { headers: new Headers({ Authorization: 'Bearer fictitious-test' }) }),
  ]) assert.equal(context.isEligible(value), false, value.url);
});

test('offline fallback serves only the versioned application entry', async () => {
  const { events } = worker({ network: async () => { throw new TypeError('offline'); }, cached: new Map([['/SIGCP/index.html', new Response('versioned shell')]]) });
  let response;
  events.get('fetch')({ request: request('/SIGCP/', { mode: 'navigate' }), respondWith: promise => { response = promise; } });
  assert.equal(await (await response).text(), 'versioned shell');
  let intercepted = false;
  events.get('fetch')({ request: request('/SIGCP/api/courriers', { mode: 'navigate' }), respondWith: () => { intercepted = true; } });
  assert.equal(intercepted, false);
});

test('successful navigation never overwrites the versioned offline shell', async () => {
  const cached = new Map([['/SIGCP/index.html', new Response('old complete shell')]]);
  const { events } = worker({ network: async () => new Response('new network index'), cached });
  let response;
  events.get('fetch')({ request: request('/SIGCP/', { mode: 'navigate' }), respondWith: promise => { response = promise; } });
  assert.equal(await (await response).text(), 'new network index');
  assert.equal(await cached.get('/SIGCP/index.html').text(), 'old complete shell');
});

test('server authorization errors are returned instead of a cached shell', async () => {
  const { events } = worker({ network: async () => new Response('denied', { status: 403 }), cached: new Map([['/SIGCP/index.html', new Response('shell')]]) });
  let response;
  events.get('fetch')({ request: request('/SIGCP/', { mode: 'navigate' }), respondWith: promise => { response = promise; } });
  assert.equal((await response).status, 403);
});

test('activation removes only old caches owned by this app and requires explicit update message', async () => {
  const w = worker();
  let activation;
  w.events.get('activate')({ waitUntil: promise => { activation = promise; } });
  await activation;
  assert.deepEqual(w.deleted, [CACHE_PREFIX + 'old']);
  assert.equal(w.counts().claimed, 1);
  assert.equal(w.counts().skipped, 0);
  w.events.get('message')({ data: { type: 'OTHER' }, source: { url: origin + '/SIGCP/' } });
  w.events.get('message')({ data: { type: 'SKIP_WAITING' }, source: { url: 'https://outside.test/' } });
  w.events.get('message')({ data: { type: 'SKIP_WAITING' }, source: { url: origin + '/another-app/' } });
  w.events.get('message')({ data: { type: 'SKIP_WAITING' }, source: { url: 'malformed' } });
  w.events.get('message')({ data: { type: 'SKIP_WAITING' }, source: {} });
  assert.equal(w.counts().skipped, 0);
  w.events.get('message')({ data: { type: 'SKIP_WAITING' }, source: { url: origin + '/SIGCP/' } });
  assert.equal(w.counts().skipped, 1);
});

function pngHeader(width, height) {
  const bytes = Buffer.alloc(24);
  Buffer.from('89504e470d0a1a0a', 'hex').copy(bytes);
  bytes.writeUInt32BE(width, 16); bytes.writeUInt32BE(height, 20);
  return bytes;
}

test('builder hashes exact shell contents, excludes data and rejects incorrect icon dimensions', async () => {
  const outDir = await mkdtemp(path.join(tmpdir(), 'sigcp-pwa-'));
  try {
    await mkdir(path.join(outDir, 'assets')); await mkdir(path.join(outDir, 'brand')); await mkdir(path.join(outDir, 'exports')); await mkdir(path.join(outDir, 'documents'));
    const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
    await writeFile(path.join(outDir, 'manifest.webmanifest'), JSON.stringify(manifest));
    await writeFile(path.join(outDir, 'index.html'), '<html>test shell</html>');
    await writeFile(path.join(outDir, 'assets/app-test.js'), 'console.log("shell");');
    await writeFile(path.join(outDir, 'exports/data.csv'), 'sensitive test');
    await writeFile(path.join(outDir, 'assets/records.json'), '{"records":[]}');
    await writeFile(path.join(outDir, 'documents/IMPERIUM_RDC_Presentation.pdf'), '%PDF-1.7\nFictitious public presentation fixture');
    for (const icon of manifest.icons) { const size = Number(icon.sizes.split('x')[0]); await writeFile(path.join(outDir, icon.src.slice(PWA_SCOPE.length)), pngHeader(size, size)); }
    const first = await buildPwa({ outDir });
    const second = await buildPwa({ outDir });
    assert.equal(first.revision, second.revision);
    assert.ok(!first.assets.some(url => /exports|records/.test(url)));
    assert.ok((await readFile(path.join(outDir, 'sw.js'), 'utf8')).includes(first.revision));
    await writeFile(path.join(outDir, 'assets/app-test.js'), 'console.log("new shell");');
    assert.notEqual((await buildPwa({ outDir })).revision, first.revision);
    await writeFile(path.join(outDir, 'brand/icon-round-192.png'), pngHeader(128, 128));
    await assert.rejects(buildPwa({ outDir }), /dimensions/);
  } finally {
    assert.equal(path.dirname(path.resolve(outDir)), path.resolve(tmpdir()));
    assert.ok(path.basename(outDir).startsWith('sigcp-pwa-'));
    await rm(outDir, { recursive: true, force: true });
  }
});

test('a worker-only policy update uses a new cache and its failed installation preserves the active offline shell', async () => {
  const taskDir = await mkdtemp(path.join(tmpdir(), 'sigcp-worker-policy-'));
  const outDir = path.join(taskDir, 'site');
  try {
    await mkdir(outDir);
    await Promise.all(['assets', 'brand', 'documents'].map(folder => mkdir(path.join(outDir, folder))));
    const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
    await writeFile(path.join(outDir, 'manifest.webmanifest'), JSON.stringify(manifest));
    await writeFile(path.join(outDir, 'index.html'), '<html>unchanged old shell</html>');
    await writeFile(path.join(outDir, 'assets/app-policy-test.js'), 'console.log("unchanged asset");');
    await writeFile(path.join(outDir, 'documents/IMPERIUM_RDC_Presentation.pdf'), '%PDF-1.7\nUnchanged public presentation');
    for (const icon of manifest.icons) {
      const size = Number(icon.sizes.split('x')[0]);
      await writeFile(path.join(outDir, icon.src.slice(PWA_SCOPE.length)), pngHeader(size, size));
    }
    const source = await readFile(new URL('../scripts/build-pwa.mjs', import.meta.url), 'utf8');
    const oldGuard = "if (!request || request.method !== 'GET') return false;";
    assert.equal(source.split(oldGuard).length, 2, 'the synthetic change targets only the worker request policy');
    const changedSource = source.replace(oldGuard, "if (!request || request.method !== 'GET' || request.headers.has('X-SIGCP-Synthetic-Block')) return false;");
    const originalPath = path.join(taskDir, 'builder-original.mjs'), changedPath = path.join(taskDir, 'builder-policy-only.mjs');
    await writeFile(originalPath, source); await writeFile(changedPath, changedSource);
    const originalBuilder = await import(pathToFileURL(originalPath).href);
    const changedBuilder = await import(pathToFileURL(changedPath).href);
    const first = await originalBuilder.buildPwa({ outDir });
    const firstScript = await readFile(path.join(outDir, 'sw.js'), 'utf8');
    const assetDigests = async assets => Promise.all(assets.map(async asset => createHash('sha256').update(await readFile(path.join(outDir, asset.slice(PWA_SCOPE.length)))).digest('hex')));
    const originalDigests = await assetDigests(first.assets);
    const second = await changedBuilder.buildPwa({ outDir });
    const secondScript = await readFile(path.join(outDir, 'sw.js'), 'utf8');
    assert.deepEqual(second.assets, first.assets);
    assert.deepEqual(await assetDigests(second.assets), originalDigests, 'every precached file is byte-identical');
    assert.notEqual(second.cacheName, first.cacheName, 'a worker-only change must have an isolated cache');

    const stored = new Map([[first.cacheName, new Map([['/SIGCP/index.html', new Response('old shell still available')]])]]);
    const deleted = [];
    const caches = {
      open: async name => {
        if (!stored.has(name)) stored.set(name, new Map());
        return {
          addAll: async () => { if (name === second.cacheName) throw new TypeError('Synthetic new installation failure'); },
          match: async key => stored.get(name)?.get(typeof key === 'string' ? key : new URL(key.url).pathname)?.clone(),
        };
      },
      delete: async name => { deleted.push(name); return stored.delete(name); },
    };
    function runtime(script) {
      const events = new Map();
      class BrowserRequest extends Request {
        constructor(input, init) { super(typeof input === 'string' ? new URL(input, origin).href : input, init); }
      }
      const context = vm.createContext({ URL, Request: BrowserRequest, Response, Headers, Set, Promise, caches,
        fetch: async () => { throw new TypeError('Network offline'); },
        self: { location: new URL(origin + '/SIGCP/sw.js'), addEventListener: (name, fn) => events.set(name, fn) },
      });
      vm.runInContext(script, context);
      return { context, events };
    }
    const active = runtime(firstScript), incoming = runtime(secondScript);
    const synthetic = request('/SIGCP/', { headers: new Headers({ 'X-SIGCP-Synthetic-Block': '1' }) });
    assert.equal(active.context.isEligible(synthetic), true);
    assert.equal(incoming.context.isEligible(synthetic), false, 'the generated worker policy really changed');
    let installing;
    incoming.events.get('install')({ waitUntil: promise => { installing = promise; } });
    await assert.rejects(installing, /Synthetic new installation failure/);
    assert.deepEqual(deleted, [second.cacheName]);
    assert.equal(stored.has(first.cacheName), true);
    let offlineResponse;
    active.events.get('fetch')({ request: request('/SIGCP/', { mode: 'navigate' }), respondWith: value => { offlineResponse = value; } });
    assert.equal(await (await offlineResponse).text(), 'old shell still available');
  } finally {
    assert.equal(path.dirname(path.resolve(taskDir)), path.resolve(tmpdir()));
    assert.ok(path.basename(taskDir).startsWith('sigcp-worker-policy-'));
    await rm(taskDir, { recursive: true, force: true });
  }
});
