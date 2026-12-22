#!/usr/bin/env node
/*
  Read-only query tool for the merged Atlas dataset.

  It runs the same scripts, in the same order, that opportunities.html loads
  (packages, taxonomy, route updates, 2027 rollover, cycle scope, core), so its
  answers match the public site. It writes nothing and makes no network request.

    node tools/query-atlas.js events --state TX --upcoming
    node tools/query-atlas.js events --from 2027-03-01 --to 2027-05-31 --branch audio
    node tools/query-atlas.js events --employer dwp --json
    node tools/query-atlas.js event coachella-2027 --json
    node tools/query-atlas.js employers --state NV --branch rigging
    node tools/query-atlas.js locals --state DC
    node tools/query-atlas.js branches

  From another script: const { loadAtlas } = require('./tools/query-atlas.js');
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const USAGE = `Usage: node tools/query-atlas.js <events|event ID|employers|locals|branches> [options]
  --state XX        two-letter state code
  --branch ID       department id (see: branches)
  --employer ID     events only: the recorded producer matches this employer
  --from, --to      events only: shows running on or after / on or before YYYY-MM-DD
  --upcoming        events only: not finished as of --today (default: the system date)
  --today DATE      date used by --upcoming
  --json            JSON instead of text`;

async function loadAtlas() {
  const element = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, appendChild() {}, addEventListener() {} });
  const ready = [];
  const ctx = { console, URLSearchParams, setTimeout() {}, clearTimeout() {}, addEventListener() {}, location: { search: '' }, localStorage: { getItem: () => null, setItem() {} } };
  ctx.window = ctx;
  ctx.document = { readyState: 'loading', body: { dataset: { page: 'query' } }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: element, head: { appendChild() {} },
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready.push(fn); } };
  vm.createContext(ctx);
  const run = rel => vm.runInContext(read(rel), ctx, { filename: rel });
  const scripts = [...read('opportunities.html').matchAll(/<script[^>]*\ssrc="([^"?]+)/g)].map(m => m[1]);
  scripts.filter(rel => rel.startsWith('data/') || rel === 'assets/atlas-core-v2.js').forEach(run);
  ready.forEach(fn => fn());
  run('data/packages/opportunity-coords.js');
  run('data/packages/branch-research-manifest.js');
  ctx.BRANCH_RESEARCH_MANIFEST.forEach(name => run('data/packages/' + name));
  const research = {};
  Object.keys(ctx).filter(key => /^OPPORTUNITY_BRANCH_RESEARCH_BATCH_/.test(key)).forEach(key => ctx[key].targets.forEach(t => {
    (research[t.opportunityId] ||= []).push({ branch: ctx[key].branchId.replace(/-/g, '_'), status: t.status, confidence: t.confidence, confirmedVendors: t.confirmedVendors, unconfirmedLeads: t.publicLeads });
  }));
  return { events: ctx.scopedOpportunities, employers: ctx.RESOURCE_EMPLOYERS, locals: ctx.IATSE_US_LOCAL_DIRECTORY.locals, branches: ctx.RESOURCE_BRANCHES,
    coords: ctx.RESOURCE_OPP_COORDS, research, links: ctx.AtlasLinks };
}

function queryEvents(atlas, f = {}) {
  const last = o => o.endDate || o.startDate || '';
  return atlas.events.filter(o => (!f.state || o.state === f.state) && (!f.branch || (o.departments || []).includes(f.branch)) &&
    (!f.from || last(o) >= f.from) && (!f.to || (o.startDate && o.startDate <= f.to)) &&
    (!f.upcoming || last(o) >= f.today) && (!f.employer || atlas.links.producerEmployers(o).some(e => e.id === f.employer)))
    .sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999') || a.name.localeCompare(b.name));
}
const queryEmployers = (atlas, f = {}) => atlas.employers.filter(e => (!f.state || e.national || (e.states || []).includes(f.state)) && (!f.branch || (e.departments || []).includes(f.branch)));
const queryLocals = (atlas, f = {}) => f.state ? atlas.links.localsForState(f.state) : atlas.locals;

// Exactly one event with everything the records connect it to. Area matches are not staffing claims.
function describeEvent(atlas, id) {
  const o = atlas.events.find(x => x.id === id);
  if (!o) return null;
  return { event: o, coords: atlas.coords[id] || null, producerEmployers: atlas.links.producerEmployers(o).map(e => e.id), branchResearch: atlas.research[id] || [],
    sameStateOnly: { note: 'Same state only. Not evidence that any of these work this event.', employers: queryEmployers(atlas, { state: o.state }).map(e => e.id), iatseLocals: atlas.links.localsForState(o.state).map(l => l.local) } };
}

function parse(argv) {
  const f = { args: [] };
  const flags = new Set(['upcoming', 'json', 'help']);
  const values = new Set(['state', 'branch', 'employer', 'from', 'to', 'today']);
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].replace(/^--/, '');
    if (!argv[i].startsWith('--')) f.args.push(argv[i]);
    else if (flags.has(name)) f[name] = true;
    else if (values.has(name) && argv[i + 1] && !argv[i + 1].startsWith('--')) f[name] = argv[++i];
    else throw Error(`Unknown option or missing value: ${argv[i]}`);
  }
  if (f.state) f.state = f.state.toUpperCase();
  for (const d of ['from', 'to', 'today']) if (f[d] && !/^\d{4}-\d{2}-\d{2}$/.test(f[d])) throw Error(`--${d} must be YYYY-MM-DD`);
  const now = new Date();
  f.today ||= [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  return f;
}

async function main(argv) {
  const f = parse(argv);
  const [kind, id] = f.args;
  if (f.help || !kind) return console.log(USAGE);
  const eventOnly = ['employer', 'from', 'to', 'upcoming'].filter(k => f[k]);
  if (kind !== 'events' && eventOnly.length) throw Error(`--${eventOnly[0]} works only with "events"`);
  const atlas = await loadAtlas();
  if (f.branch && !atlas.branches.some(b => b.id === f.branch)) throw Error(`Unknown branch "${f.branch}". Run: node tools/query-atlas.js branches`);
  if (f.employer && !atlas.employers.some(e => e.id === f.employer)) throw Error(`Unknown employer "${f.employer}". Run: node tools/query-atlas.js employers`);
  if (f.state && atlas.links.stateName(f.state) === f.state) throw Error(`Unknown state code "${f.state}"`);
  if (kind === 'event') {
    const found = describeEvent(atlas, id);
    if (!found) throw Error(`No event with id "${id}"`);
    return console.log(JSON.stringify(found, null, 2));
  }
  const kinds = {
    events: [queryEvents, o => [o.id, o.startDate || 'no date', o.endDate || '', `${o.city}, ${o.state}`, o.name].join('\t')],
    employers: [queryEmployers, e => [e.id, e.national ? 'national' : (e.states || []).join(','), e.name].join('\t')],
    locals: [queryLocals, l => [l.local, l.jurisdiction, l.craft].join('\t')],
    branches: [a => a.branches, b => [b.id, b.name].join('\t')]
  };
  if (!kinds[kind]) throw Error(`Unknown query "${kind}"\n${USAGE}`);
  const rows = kinds[kind][0](atlas, f);
  if (f.json) return console.log(JSON.stringify(rows, null, 2));
  rows.forEach(row => console.log(kinds[kind][1](row)));
  console.error(`${rows.length} result(s)`);
}

module.exports = { loadAtlas, queryEvents, queryEmployers, queryLocals, describeEvent };
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exit(1); });
