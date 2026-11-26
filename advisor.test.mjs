// Run: node advisor.test.mjs
// Pulls the knowledge base and the pure guide core out of index.html and checks
// the KB's integrity, keyword detection, and that codes are never ranked.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const kb = JSON.parse(html.match(/id="pdr-kb">\n([\s\S]*?)\n<\/script>/)[1]);
const core = html.match(/\/\* advisor-core:start[\s\S]*?\*\/([\s\S]*?)\/\* advisor-core:end \*\//)[1];
const { detectNeeds, byNeed, findMentions } = new Function(core + 'return {detectNeeds, byNeed, findMentions};')();

// Integrity: every claim/fact cites a known source with a quote; caps and values are valid.
for (const c of kb.codes) {
  for (const x of c.claims) {
    assert.ok(kb.caps[x.cap], `${c.id}: unknown cap ${x.cap}`);
    assert.ok(['yes', 'partial', 'no'].includes(x.v), `${c.id}/${x.cap}: bad value ${x.v}`);
    assert.ok(kb.sources[x.s] && x.q && x.t, `${c.id}/${x.cap}: missing source, quote or text`);
    if (x.code) assert.ok(kb.sources[x.code.s]?.kind === 'code' && x.code.q, `${c.id}/${x.cap}: code evidence needs a code source and quote`);
  }
  assert.equal(new Set(c.claims.map(x => x.cap)).size, c.claims.length, `${c.id}: duplicate cap`);
  for (const [k, v, s, q] of c.facts) assert.ok(kb.sources[s] && q && v, `${c.id}/${k}: unsourced fact`);
}
assert.deepEqual(Object.keys(kb.vocab).sort(), Object.keys(kb.caps).sort(), 'vocab: one entry per capability');
for (const [cap, v] of Object.entries(kb.vocab)) assert.ok(v.group && v.chip && v.terms.length, `vocab ${cap}: group, chip and terms`);
// Capability table: same codes as the KB, each column either from the paper or from our own sourced entries.
const R = kb.captable;
const rowKeys = new Set(R.sections.flatMap(([n, rows]) => rows.map(([l]) => `${n}/${l}`)));
assert.ok(kb.sources[R.s] && R.q && R.sections.every(([, rows]) => rows.every(([l, c]) => l && c.split('|').length === R.paper.length)), 'captable: sourced, one paper cell per paper column');
assert.deepEqual([...R.paper, ...Object.keys(R.ev)].sort(), kb.codes.map(c => c.id).sort(), 'captable: every code has exactly one column');
for (const [id, rows] of Object.entries(R.ev)) for (const [k, e] of Object.entries(rows)) {
  assert.ok(rowKeys.has(k), `captable ${id}: unknown row ${k}`);
  assert.ok(['yes', 'partial', 'no'].includes(e.v) && kb.sources[e.s] && e.q && e.t, `captable ${id}/${k}: value, source, quote and text`);
}

// Detection from a free-text description.
const caps = t => detectNeeds(kb, t).map(x => x.cap);
assert.deepEqual(caps('an AGN torus lit by X-rays'), ['xray']);
assert.deepEqual(caps('CO freeze-out at a chemical age of 1e5 yr').sort(), ['ices', 'timedep']);
assert.deepEqual(caps('a clumpy 3D cloud from an MHD simulation').sort(), ['geom3d', 'hydro']);
assert.deepEqual(caps('H₂ ro-vibrational lines'), ['h2']);
assert.deepEqual(caps('X‑ray irradiated gas'), ['xray'], 'non-ASCII hyphen');
assert.deepEqual(caps('a device notice'), [], 'word boundaries: "ice" must not match inside words');
assert.deepEqual(caps(''), []);

// No ranking: every need lists all codes, alphabetically, with no score.
for (const n of byNeed(kb, Object.keys(kb.caps))) {
  const names = n.rows.map(r => r.code.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)), `${n.cap}: codes not alphabetical`);
  assert.equal(names.length, kb.codes.length);
  assert.ok(!('score' in n) && n.rows.every(r => !('score' in r)), 'no score anywhere');
}

// Extra keywords search facts, claims and quoted passages, code included.
const ids = term => findMentions(kb, term).map(r => r.code.id).sort();
assert.deepEqual(ids('Padovani'), ['3dpdr', 'meudon', 'uclchem']);
assert.ok(ids('choxray').includes('meudon'), 'code quotes are searched');
assert.deepEqual(findMentions(kb, 'x'), [], 'one-letter keywords are ignored');
console.log('advisor: all checks passed');
