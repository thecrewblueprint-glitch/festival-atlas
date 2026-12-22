const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const origin = 'https://atlas.example.invalid';
const code = fs.readFileSync(process.env.ATLAS_SW || __dirname + '/../sw.js', 'utf8');
const key = req => new URL(typeof req === 'string' ? req : req.url, origin).href;
function setup({ failPut = false, networkStatus = 200, offline = false } = {}) {
  const handlers = {}, stores = new Map(), deleted = [], put = [], state = { networkStatus, offline, failPut, calls: 0 };
  function store(name) { if (!stores.has(name)) stores.set(name, new Map()); return stores.get(name); }
  function cache(name) { return { async match(req) { const v = store(name).get(key(req)); return v && v.clone(); }, async put(req, response) { if (state.failPut) throw Error('synthetic quota'); put.push(key(req)); store(name).set(key(req), response.clone()); }, async add(req) { store(name).set(key(req), new Response('precache')); } }; }
  const caches = { async keys() { return [...stores.keys()]; }, async open(name) { store(name); return cache(name); }, async delete(name) { deleted.push(name); return stores.delete(name); }, async match(req) { for (const s of stores.values()) { const v = s.get(key(req)); if (v) return v.clone(); } } };
  const self = { addEventListener(name, fn) { handlers[name] = fn; }, location: { origin }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const ctx = vm.createContext({ self, caches, URL, Response, Promise, fetch: async () => { state.calls++; if (state.offline) throw Error('synthetic offline'); return new Response('network', {status:state.networkStatus}); } });
  vm.runInContext(code, ctx, {filename:'sw.js'});
  const version = ctx.CACHE_VERSION;
  return { state, version, stores, deleted, put, seed(name, path, body, status = 200) { store(name).set(key(path), new Response(body,{status})); }, async lifecycle(name) { let p; handlers[name]({waitUntil(q) {p = q;}}); await p; }, async request(path, {mode='navigate', destination='document', method='GET'} = {}) { let p; handlers.fetch({request:{url:key(path),mode,destination,method},respondWith(q){p=q;}}); return p ? await p : undefined; }, async saved(name,path) { return cache(name).match(path); } };
}
test('activation preserves unrelated cache namespaces', async () => {const h=setup(); h.seed('another-app-v1','/','unrelated'); h.seed('atlas-shell-v1','/','old'); h.seed(h.version,'/','current'); await h.lifecycle('activate'); assert.deepEqual(h.deleted,['atlas-shell-v1']); assert(h.stores.has('another-app-v1')); assert(h.stores.has(h.version));});
test('navigation HTTP 500 never overwrites known-good page', async () => { const h=setup({networkStatus:500}); h.seed(h.version,'/calendar.html','good'); assert.equal((await h.request('/calendar.html')).status,500); assert.equal(await (await h.saved(h.version,'/calendar.html')).text(),'good'); assert.equal(h.put.length,0); });
test('offline navigation cannot leak other cache namespaces', async () => {const h=setup({offline:true});h.seed('other-app','/calendar.html','foreign'); const r=await h.request('/calendar.html'); assert.equal(r.status,503); assert.match(await r.text(),/You are offline/); assert.equal(r.headers.get('cache-control'),'no-store');});
test('uncached route never falls back to home', async () => {const h=setup({offline:true});h.seed(h.version,'/index.html','home');const r=await h.request('/calendar.html');assert.equal(r.status,503);assert.match(await r.text(),/You are offline/);});
test('home fallback remains scoped to current version',async()=>{const h=setup({offline:true});h.seed('unrelated','/index.html','foreign');h.seed(h.version,'/index.html','home');assert.equal(await (await h.request('/')).text(),'home');});
test('successful navigation persists response before returning',async()=>{const h=setup();assert.equal((await h.request('/calendar.html')).status,200);assert.equal(await (await h.saved(h.version,'/calendar.html')).text(),'network');h.state.offline=true;assert.equal(await (await h.request('/calendar.html')).text(),'network');});
test('cache quota error does not destroy successful response',async()=>{const h=setup({failPut:true});assert.equal((await h.request('/calendar.html')).status,200);assert.equal(h.put.length,0);});
test('versioned asset lookup never uses unrelated cache',async()=>{const h=setup();h.seed('unrelated','/assets/app.js?v=1','foreign');const r=await h.request('/assets/app.js?v=1',{mode:'same-origin',destination:'script'});assert.equal(await r.text(),'network');assert.equal(h.state.calls,1);});
test('uncached offline asset returns explicit network error',async()=>{const h=setup({offline:true});const r=await h.request('/assets/app.js?v=1',{mode:'same-origin',destination:'script'});assert.equal(r.type,'error');});
test('cross-origin and non-GET requests are not intercepted',async()=>{const h=setup();assert.equal(await h.request('https://foreign.example.invalid/test'),undefined);assert.equal(await h.request('/calendar.html',{method:'POST'}),undefined);assert.equal(h.state.calls,0);});
test('precache install retains required versioned shell',async()=>{const h=setup();await h.lifecycle('install');assert.equal(h.stores.get(h.version).size,22);assert(await h.saved(h.version,'/assets/atlas-core-v2.js?v=multi37'));});
