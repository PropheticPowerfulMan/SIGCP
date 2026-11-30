import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import path from 'node:path';
import { mkdtemp, mkdir, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { buildPwa, isShellAsset, PUBLIC_PRESENTATION_FILE, PWA_SCOPE, renderServiceWorker } from '../scripts/build-pwa.mjs';

const origin = 'https://example.test';
const url = PWA_SCOPE + PUBLIC_PRESENTATION_FILE;
const pdf = '%PDF-1.7\nPublic presentation only.\n%%EOF';
const request = (changes = {}) => ({ url: origin + url, method: 'GET', headers: new Headers(), mode: 'cors', ...changes });
function shell(includePresentation = true) {
  const events = new Map();
  const assets = ['/SIGCP/index.html', ...(includePresentation ? [url] : [])];
  const context = vm.createContext({ URL, Request, Response, Headers, Set, Promise,
    self: { location: new URL(origin + '/SIGCP/sw.js'), addEventListener: (name, fn) => events.set(name, fn) },
    caches: { open: async () => ({ match: async key => key === url ? new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } }) : undefined }) },
    fetch: async () => { throw new TypeError('Network is offline'); },
  });
  vm.runInContext(renderServiceWorker({ revision: 'public-pdf-test', assets }), context);
  return { context, respond: async req => {
    let response;
    events.get('fetch')({ request: req, respondWith: value => { response = value; } });
    return response;
  } };
}

test('only the named public presentation PDF joins the static allowlist', () => {
  assert.equal(isShellAsset(PUBLIC_PRESENTATION_FILE), true);
  for (const value of ['documents/note.pdf', 'documents/private.pdf', 'uploads/IMPERIUM_RDC_Presentation.pdf', 'documents/IMPERIUM_RDC_Presentation.pdf?token=test', '../' + PUBLIC_PRESENTATION_FILE]) assert.equal(isShellAsset(value), false, value);
  const { context } = shell();
  assert.equal(context.isEligible(request()), true);
  assert.equal(shell(false).context.isEligible(request()), false);
  for (const value of [request({ url: origin + url + '?token=test' }), request({ headers: new Headers({ Authorization: 'Bearer synthetic' }) }), request({ url: 'https://elsewhere.test' + url }), request({ method: 'POST' }), request({ url: origin + '/SIGCP/documents/private.pdf' })]) assert.equal(context.isEligible(value), false);
});

test('the exact public PDF downloads and opens offline without falling back to the HTML shell', async () => {
  const worker = shell();
  for (const mode of ['cors', 'navigate']) {
    const response = await worker.respond(request({ mode }));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'application/pdf');
    assert.equal(await response.text(), pdf);
  }
});

test('offline PDF viewers receive byte ranges and reject unsatisfiable ranges', async () => {
  const worker = shell();
  const range = value => request({ headers: new Headers({ Range: value }) });
  const first = await worker.respond(range('bytes=0-4'));
  assert.equal(first.status, 206);
  assert.equal(first.headers.get('Content-Range'), `bytes 0-4/${pdf.length}`);
  assert.equal(first.headers.get('Content-Length'), '5');
  assert.equal(await first.text(), '%PDF-');
  const suffix = await worker.respond(range('bytes=-5'));
  assert.equal(suffix.status, 206);
  assert.equal(await suffix.text(), pdf.slice(-5));
  for (const value of ['bytes=9999-', 'bytes=-0', 'bytes=5-2', 'bytes=-999999999999999999999999']) {
    const response = await worker.respond(range(value));
    assert.equal(response.status, 416, value);
    assert.equal(response.headers.get('Content-Range'), `bytes */${pdf.length}`);
  }
  assert.equal((await worker.respond(range('bytes=0-1,3-4'))).status, 200);
  assert.equal((await worker.respond(request({ headers: new Headers({ Range: 'bytes=0-4', 'If-Range': 'old-etag' }) }))).status, 200);
});

test('builder requires a PDF and versions its exact bytes along with the shell', async () => {
  const outDir = await mkdtemp(path.join(tmpdir(), 'sigcp-presentation-'));
  try {
    await Promise.all(['assets', 'brand', 'documents'].map(folder => mkdir(path.join(outDir, folder))));
    const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
    await writeFile(path.join(outDir, 'manifest.webmanifest'), JSON.stringify(manifest));
    await writeFile(path.join(outDir, 'index.html'), '<html>demo</html>');
    await writeFile(path.join(outDir, 'assets/app-test.js'), 'console.log("demo");');
    for (const icon of manifest.icons) {
      const size = Number(icon.sizes.split('x')[0]);
      const bytes = Buffer.alloc(24);
      Buffer.from('89504e470d0a1a0a', 'hex').copy(bytes);
      bytes.writeUInt32BE(size, 16); bytes.writeUInt32BE(size, 20);
      await writeFile(path.join(outDir, icon.src.slice(PWA_SCOPE.length)), bytes);
    }
    const file = path.join(outDir, PUBLIC_PRESENTATION_FILE);
    await assert.rejects(buildPwa({ outDir }), /présentation public est manquant/);
    await writeFile(file, '<html>Not a PDF</html>');
    await assert.rejects(buildPwa({ outDir }), /PDF valide/);
    await writeFile(file, pdf);
    const first = await buildPwa({ outDir });
    assert.ok(first.assets.includes(url));
    await writeFile(file, pdf + '\nA new edition');
    assert.notEqual((await buildPwa({ outDir })).revision, first.revision);
    await unlink(file);
    await assert.rejects(buildPwa({ outDir }), /présentation public est manquant/);
  } finally {
    assert.equal(path.dirname(path.resolve(outDir)), path.resolve(tmpdir()));
    assert.ok(path.basename(outDir).startsWith('sigcp-presentation-'));
    await rm(outDir, { recursive: true, force: true });
  }
});
