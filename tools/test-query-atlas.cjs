// The query tool must agree with the site: same scripts, same scope, same links.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const tool = __dirname + '/query-atlas.js';
const { loadAtlas, queryEvents, queryEmployers, queryLocals, describeEvent } = require(tool);
const ids = rows => Array.from(rows, r => r.id); // rows come from another VM realm

test('state, date, department and producer filters combine', async () => {
  const atlas = await loadAtlas();
  const spring = queryEvents(atlas, { state: 'FL', from: '2027-03-01', to: '2027-05-31' });
  assert.deepEqual(ids(spring), ['suwannee-spring-reunion-2027', 'ultra-miami-2027', 'welcome-to-rockville-2027']);
  assert.ok(queryEvents(atlas, { branch: 'rigging' }).every(o => o.departments.includes('rigging')));
  const dwp = queryEvents(atlas, { employer: 'dwp', upcoming: true, today: '2026-12-22' });
  assert.deepEqual(ids(dwp), ['welcome-to-rockville-2027']);
  assert.ok(queryEmployers(atlas, { state: 'NM' }).some(e => e.national));
});
test('a run that spans the window start is included and month follows the first show day', async () => {
  const atlas = await loadAtlas();
  assert.ok(ids(queryEvents(atlas, { from: '2026-08-01', to: '2026-08-31' })).includes('lollapalooza-chicago-2026'));
  for (const o of atlas.events) if (o.startDate) assert.equal(o.month, Number(o.startDate.slice(5, 7)), o.id);
});
test('places whose names contain another state stay in their own state', async () => {
  const atlas = await loadAtlas();
  const at = state => queryLocals(atlas, { state }).map(l => l.jurisdiction).join('|');
  assert.doesNotMatch(at('WA'), /DC/); assert.match(at('DC'), /Washington, DC/);
  assert.doesNotMatch(at('VA'), /West Virginia/); assert.match(at('WV'), /Wheeling/);
  assert.doesNotMatch(at('KS'), /Missouri/); assert.match(at('MO'), /Kansas City, Missouri/);
});
test('producer matching is exact and never guesses', async () => {
  const { links, employers } = await loadAtlas();
  assert.deepEqual(ids(links.employersNamed('Insomniac / Live Nation ecosystem')), ['insomniac']);
  assert.deepEqual(ids(links.employersNamed('Insomniacs')), []);
  assert.deepEqual(ids(links.employersNamed('verify')), []);
  assert.ok(employers.length > 40);
});
test('event detail keeps area matches labelled and research attached', async () => {
  const atlas = await loadAtlas();
  const found = describeEvent(atlas, 'portola-2026');
  assert.equal(found.branchResearch.length >= 4, true);
  assert.match(found.sameStateOnly.note, /Not evidence/);
});
test('command line prints JSON and rejects bad input', () => {
  const rows = JSON.parse(execFileSync(process.execPath, [tool, 'events', '--state', 'tx', '--upcoming', '--today', '2026-12-22', '--json'], { encoding: 'utf8' }));
  assert.equal(rows.length, 3);
  for (const args of [['events', '--state', 'ZZ'], ['events', '--branch', 'nope'], ['events', '--from', 'June'], ['locals', '--upcoming'], ['event', 'nope'], ['nope']]) {
    assert.equal(spawnSync(process.execPath, [tool, ...args]).status, 1, args.join(' '));
  }
});
