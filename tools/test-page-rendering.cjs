// Runs each page's own script list in page order against a minimal document and
// checks that the shared runtime renders every upcoming record the data holds.
// It guards data wiring only; layout and interaction still need a real browser.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const NOW = '2026-12-22T12:00:00';

async function open(page) {
  const html = read(page);
  const nodes = new Map();
  const node = () => ({ innerHTML: '', textContent: '', value: '', dataset: {}, style: {}, options: [], tagName: 'DIV', handlers: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null; },
    addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, appendChild() {}, insertBefore() {}, dispatchEvent() {}, focus() {} });
  const get = sel => {
    const id = /^#([\w-]+)$/.exec(sel);
    if (!id || !new RegExp(`id="${id[1]}"`).test(html)) return null;
    if (!nodes.has(sel)) nodes.set(sel, node());
    return nodes.get(sel);
  };
  const ready = [];
  const store = new Map();
  class FixedDate extends Date { constructor(...a) { super(...(a.length ? a : [NOW])); } }
  const ctx = { console, URLSearchParams, Date: FixedDate, Event: class {}, setTimeout() {}, clearTimeout() {},
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, v) }, location: { search: '' } };
  ctx.window = ctx;
  ctx.document = { readyState: 'loading', body: { dataset: { page: /<body[^>]*data-page="([^"]+)"/.exec(html)[1] } }, activeElement: null,
    querySelector: get, querySelectorAll: () => [], getElementById: id => get('#' + id), addEventListener(n, fn) { if (n === 'DOMContentLoaded') ready.push(fn); },
    createElement: node, head: { appendChild(el) { if (el.src) { vm.runInContext(read(el.src.split('?')[0]), ctx); el.onload(); } } } };
  vm.createContext(ctx);
  for (const m of html.matchAll(/<script[^>]*\ssrc="([^"?]+)/g)) {
    if (m[1].startsWith('data/') || m[1] === 'assets/atlas-core-v2.js') vm.runInContext(read(m[1]), ctx);
  }
  ready.forEach(fn => fn());
  await new Promise(resolve => setTimeout(resolve, 20));
  return { ctx, app: () => nodes.get('#app') ? nodes.get('#app').innerHTML : '', modal: () => nodes.get('#modalContent').innerHTML };
}
const isPublic = o => o.publishSafety !== 'do_not_publish' && o.visibility !== 'do_not_publish';
const upcoming = ctx => ctx.RESOURCE_OPPORTUNITIES.filter(o => isPublic(o) && (o.endDate || o.startDate || '') >= NOW.slice(0, 10));
const count = (text, needle) => text.split(needle).length - 1;

for (const page of ['opportunities', 'iatse', 'matrix', 'schedule', 'analytics', 'sources']) {
  test(`${page}.html renders its content region`, async () => assert.ok((await open(`${page}.html`)).app().length > 300));
}
for (const page of ['opportunities', 'schedule', 'analytics', 'sources', 'calendar', 'map']) {
  test(`${page}.html exposes every upcoming record`, async () => {
    const { ctx } = await open(`${page}.html`);
    const scoped = new Set(ctx.scopedOpportunities.map(o => o.id));
    assert.equal(upcoming(ctx).filter(o => !scoped.has(o.id)).map(o => o.id).join(), '');
  });
}
test('schedule browse list and analytics total match the data', async () => {
  const s = await open('schedule.html');
  assert.equal(count(s.app(), '+ Add to schedule'), upcoming(s.ctx).length);
  const a = await open('analytics.html');
  assert.match(a.app(), new RegExp(`<b>${upcoming(a.ctx).length}</b><span>upcoming festivals`));
});
test('Sources keeps each public record\'s own status source beside added route sources', async () => {
  const { ctx, app } = await open('sources.html');
  const missing = ctx.scopedOpportunities.filter(o => o.active2026SourceUrl && !app().includes(o.active2026SourceUrl.replace(/&/g, '&amp;')));
  assert.equal(missing.map(o => o.id).join(), '');
});
test('department detail lists each event once and resolves older company slugs', async () => {
  const { ctx, modal } = await open('matrix.html');
  for (const branch of ctx.RESOURCE_BRANCHES) {
    ctx.openBranch(branch.id);
    await new Promise(resolve => setTimeout(resolve, 5));
    const names = [...modal().matchAll(/<b>([^<]+)<\/b><\/p><div class="branch">/g)].map(m => m[1]);
    assert.equal(new Set(names).size, names.length, branch.id);
    if (branch.id === 'audio') assert.ok(count(modal(), '<b>Clair Global U.S.</b>') > 20);
  }
});
test('filters stay outside the nav list that site-footer.js rebuilds', () => {
  for (const page of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
    assert.doesNotMatch(read(page), /<div class="navInner">(?:(?!<\/div>)[\s\S])*id="filters"/, page);
  }
});
test('each data package has one cache version across pages', () => {
  const versions = {};
  for (const page of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
    for (const m of read(page).matchAll(/src="(data\/[^"?]+)\?v=([^"]+)"/g)) (versions[m[1]] ||= new Set()).add(m[2]);
  }
  assert.deepEqual(Object.entries(versions).filter(([, v]) => v.size > 1).map(([k]) => k), []);
});
