import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { scanSource, scanPaths, score } from '../src/scan.mjs';
import { allRules, parseColor, contrast } from '../src/rules.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin', 'slopless.mjs');
const ids = (src, ext = '.html') => scanSource(src, ext).map((f) => f.rule);

// [rule, slop sample, clean sample]
const cases = [
  ['UI01', '<style>.a{background:linear-gradient(90deg,#7c3aed,#db2777)}</style>', '<style>.a{background:linear-gradient(#2b2b2b,#1f1f1f)}</style>'],
  ['UI02', '<style>h1{-webkit-background-clip:text;color:transparent}</style>', '<style>h1{color:#111}</style>'],
  ['UI03', '<style>.a{box-shadow:0 0 30px rgba(168,85,247,.8)}</style>', '<style>.a{box-shadow:0 1px 2px rgba(0,0,0,.08)}</style>'],
  ['UI04', '<style>.a{filter:blur(90px)}</style>', '<style>.a{filter:blur(4px)}</style>'],
  ['UI05', '<button>🚀 Launch</button>', '<button>Launch</button>'],
  ['UI06', '<style>.l{text-transform:uppercase;letter-spacing:0.14em}</style>', '<style>.l{letter-spacing:0.01em}</style>'],
  ['UI07', '<style>h1{font-weight:900}</style>', '<style>h1{font-weight:500}</style>'],
  ['UI08', '<style>.a{margin:13px 0}</style>', '<style>.a{margin:12px 0}</style>'],
  ['UI09', '<div class="animate-pulse">x</div>', '<div>x</div>'],
  ['UI10', '<span>Introducing Acme 2.0</span><h1>Acme</h1>', '<h1>Introducing the new invoice view</h1>'],
  ['UI11', '<style>.a{border-radius:9999px}.b{border-radius:9999px}.c{border-radius:9999px}.d{border-radius:9999px}</style>', '<style>.a{border-radius:9999px}</style>'],
  ['UI12', '<style>body{background:#fff}p{color:#999}</style>', '<style>body{background:#fff}p{color:#555}</style>'],
  ['UI13', '<style>.n{font-size:9px}</style>', '<style>.n{font-size:12px}</style>'],
  ['UI14', '<style>a{font-family:Inter}b{font-family:Lora}c{font-family:Poppins}</style>', '<style>a{font-family:Inter,sans-serif}b{font-family:Lora,serif}</style>'],
  ['UI15', '<style>a{border-radius:3px}b{border-radius:5px}c{border-radius:7px}d{border-radius:9px}e{border-radius:11px}</style>', '<style>a{border-radius:8px}b{border-radius:16px}</style>'],
  ['UI16', '<style>' + Array.from({ length: 14 }, (_, i) => `.c${i}{color:#${(i * 17 + 16).toString(16).padStart(2, '0')}2030}`).join('') + '</style>', '<style>.a{color:#222}.b{color:#555}</style>'],
  ['UI17', '<style>@keyframes spin{to{transform:rotate(1turn)}}.a{animation:spin 1s}</style>', '<style>@keyframes spin{to{transform:rotate(1turn)}}.a{animation:spin 1s}@media (prefers-reduced-motion: reduce){.a{animation:none}}</style>'],
  ['UI18', '<style>a{outline:none}</style>', '<style>a{outline:none}a:focus-visible{outline:2px solid #1f1b16}</style>'],
  ['CP01', '<p>Supercharge your workflow</p>', '<p>Send invoices on day 7</p>'],
  ['CP02', '<p>It is worth noting that prices rose</p>', '<p>Prices rose</p>'],
  ['CP03', '<p>Here is what nobody tells you</p>', '<p>Prices rose</p>'],
  ['CP04', '<p>Studies show prices rose</p>', '<p>The 2025 Eurostat report shows prices rose</p>'],
  ['CP05', '<p>It stands as a testament to the team</p>', '<p>The team shipped it in March</p>'],
  ['CP06', '<h1>Get started!</h1>', '<h1>Get started</h1>'],
  ['CP07', '<h1>Welcome back, Sam</h1>', '<h1>November</h1>'],
  ['CP08', '<p>Trusted by 10,000+ teams</p>', '<p>Used by our own 4 stores</p>'],
  ['CP09', '<p>Revenue $123,456</p>', '<p>Revenue $48,210</p>'],
  ['CP10', '<p>One thing \u2014 another</p>', '<p>One thing, another</p>'],
  ['CP11', '<p>It is not just a tool, it is a platform</p>', '<p>It is a platform</p>'],
  ['CP12', '<p>It adds search, highlighting the importance of speed</p>', '<p>It adds search, so people find files faster</p>'],
  ['CP13', '<p>In conclusion, it works</p>', '<p>It works. Try it on one route.</p>'],
  ['CP14', '<h2>Our plans.</h2>', '<h2>Our plans</h2>'],
  ['CP15', '<p>The best part: it learns</p>', '<p>It learns from each run</p>'],
];

for (const [id, bad, good] of cases) {
  test(`${id} flags slop`, () => assert.ok(ids(bad).includes(id), `${id} should fire`));
  test(`${id} passes clean input`, () => assert.ok(!ids(good).includes(id), `${id} should not fire`));
}

test('every rule has a fixture pair', () => {
  const covered = new Set(cases.map((c) => c[0]));
  for (const r of allRules) assert.ok(covered.has(r.id), `${r.id} has no test case`);
});

test('abbreviation a.m. is not a label period', () => assert.ok(!ids('<h3>Changes at 3 a.m.</h3>').includes('CP14')));
test('slopless-ignore silences one line', () => assert.equal(ids('<p>Supercharge it</p> <!-- slopless-ignore -->').includes('CP01'), false));
test('markdown files get copy rules but no UI rules', () => {
  const r = scanSource('Seamless. Studies show it works!', '.md').map((f) => f.rule);
  assert.ok(r.includes('CP01') && r.includes('CP04'));
  assert.ok(r.every((x) => x.startsWith('CP')));
});
test('text in script and style tags is ignored by copy rules', () => {
  assert.ok(!ids('<script>var s="seamless!"</script><style>/* seamless */</style>').some((x) => x.startsWith('CP')));
});

test('example: before page is heavy slop, after page is clean', () => {
  const b = score(scanPaths([path.join(root, 'examples/before.html')]));
  const a = score(scanPaths([path.join(root, 'examples/after.html')]));
  assert.ok(b.counts.high >= 8, `before high=${b.counts.high}`);
  assert.equal(a.findings, 0);
});
test('example: before post is flagged, after post is clean', () => {
  assert.ok(score(scanPaths([path.join(root, 'examples/before.md')])).findings >= 10);
  assert.equal(score(scanPaths([path.join(root, 'examples/after.md')])).findings, 0);
});

test('cli: --fail-on exits 1 on slop and 0 on clean', () => {
  const bad = spawnSync('node', [bin, 'scan', path.join(root, 'examples/before.html'), '--fail-on', 'high']);
  const ok = spawnSync('node', [bin, 'scan', path.join(root, 'examples/after.html'), '--fail-on', 'low']);
  assert.equal(bad.status, 1);
  assert.equal(ok.status, 0);
});
test('cli: json output parses and carries score', () => {
  const out = JSON.parse(execFileSync('node', [bin, 'scan', path.join(root, 'examples/before.html'), '--json']).toString());
  assert.ok(out.score > 50 && Array.isArray(out.results));
});
test('cli: --ignore and --only work', () => {
  const out = JSON.parse(execFileSync('node', [bin, 'scan', path.join(root, 'examples/before.html'), '--json', '--only', 'ui', '--ignore', 'UI08']).toString());
  const all = out.results.flatMap((r) => r.findings);
  assert.ok(all.length && all.every((f) => f.rule.startsWith('UI') && f.rule !== 'UI08'));
});

test('quotes, reviews, code and data-slopless=skip are not judged', () => {
  assert.ok(!ids('<blockquote><p>Seamless! Studies show it \u2014 great.</p></blockquote>').some((x) => x.startsWith('CP')));
  assert.ok(!ids('<div class="review-card"><p>Unlock magic! \u2b50</p></div>').length);
  assert.ok(!ids('<p data-slopless="skip">Supercharge</p>').includes('CP01'));
  assert.ok(ids('<div><p>Supercharge</p></div><blockquote>x</blockquote>').includes('CP01'));
});
test('arrows and typographic symbols are not emoji icons', () => assert.ok(!ids('<a>Source \u2197</a>').includes('UI05')));

// ---------- regression and near-miss cases from the audits: [label, source, ext, rule, shouldFire] ----------
const extra = [
  ['entity mdash', '<p>One &mdash; two</p>', '.html', 'CP10', true],
  ['numeric mdash', '<p>One &#8212; two</p>', '.html', 'CP10', true],
  ['hex mdash', '<p>One &#x2014; two</p>', '.html', 'CP10', true],
  ['curly throat-clearing', '<p>It\u2019s worth noting that</p>', '.html', 'CP02', true],
  ['curly faux insight', '<p>Here\u2019s what nobody tells you</p>', '.html', 'CP03', true],
  ['curly binary contrast', '<p>It\u2019s not just a tool, it\u2019s a shift</p>', '.html', 'CP11', true],
  ['entity apostrophe', '<p>It&rsquo;s worth noting that</p>', '.html', 'CP02', true],
  ['inflected hype: leveraging', '<p>Leveraging data to cut costs</p>', '.html', 'CP01', true],
  ['inflected hype: streamlines', '<p>It streamlines work</p>', '.html', 'CP01', true],
  ['inflected hype: unlocked', '<p>We unlocked savings</p>', '.html', 'CP01', true],
  ['new word: crucial', '<p>This is crucial</p>', '.html', 'CP01', true],
  ['new word: vibrant', '<p>A vibrant community</p>', '.html', 'CP01', true],
  ['new word: boasts', '<p>The app boasts a dashboard</p>', '.html', 'CP01', true],
  ['new word: showcasing', '<p>Showcasing our work</p>', '.html', 'CP01', true],
  ['harness is not hype', '<p>Horse harness for sale</p>', '.html', 'CP01', false],
  ['realm is not hype', '<p>The realm of Eldoria</p>', '.html', 'CP01', false],
  ['plain magic is not hype', '<p>The magic number is 7</p>', '.html', 'CP01', false],
  ['lighthouse is not hype', '<p>Visit the lighthouse</p>', '.html', 'CP01', false],
  ['css !important is not an exclamation', 'a{color:red !important}', '.css', 'CP06', false],
  ['css selector magic is not copy', '.magic-button{color:red}', '.css', 'CP01', false],
  ['tsx !x is not an exclamation', 'const A=()=>{ if(!ok) return null; return <p>Hi</p> }', '.tsx', 'CP06', false],
  ['jsx expression is not copy', 'const A=()=><p>{seamless ? "x" : "y"} Hello</p>', '.jsx', 'CP01', false],
  ['md bullet exclamation', '* Wow, it works!', '.md', 'CP06', true],
  ['md heading exclamation', '# Hello!', '.md', 'CP06', true],
  ['md heading greeting', '# Welcome back, Sam', '.md', 'CP07', true],
  ['md list greeting', '- Welcome back, Sam', '.md', 'CP07', true],
  ['md image syntax is not an exclamation', '![before](a.png)', '.md', 'CP06', false],
  ['md fenced code is skipped', '```\nSupercharge! seamless\n```', '.md', 'CP01', false],
  ['md blockquote is skipped', '> Supercharge your workflow', '.md', 'CP01', false],
  ['md inline code is skipped', 'Use the `unlock` flag', '.md', 'CP01', false],
  ['md task list is not placeholder', '- [x] done', '.md', 'CP09', false],
  ['emoji in markdown post', 'Launch day \u2705', '.md', 'UI05', true],
  ['no UI rules but UI05 on md', 'font-weight: 900', '.md', 'UI07', false],
  ['not about X but Y', '<p>This is not about speed but about trust</p>', '.html', 'CP11', true],
  ['isnt a X, its Y', "<p>It isn't a tool, it's a platform</p>", '.html', 'CP11', true],
  ['more than a X, its Y', "<p>More than a planner, it's a co-pilot</p>", '.html', 'CP11', true],
  ['join 3 friends is not a claim', '<p>Join 3 friends for dinner</p>', '.html', 'CP08', false],
  ['join 12,000 founders', '<p>Join 12,000 founders</p>', '.html', 'CP08', true],
  ['trusted by thousands', '<p>Trusted by thousands of teams</p>', '.html', 'CP08', true],
  ['li period is not flagged', '<ul><li>Free wifi.</li></ul>', '.html', 'CP14', false],
  ['nav New arrivals is not a hero pill', '<a>New arrivals</a>', '.html', 'UI10', false],
  ['New York is not a hero pill', '<p>New York bagels</p>', '.html', 'UI10', false],
  ['pill New', '<span>New</span><h1>X</h1>', '.html', 'UI10', true],
  ['tailwind tracking before uppercase', '<div class="tracking-widest uppercase">', '.html', 'UI06', true],
  ['inline style tracked uppercase', '<div style="text-transform:uppercase;letter-spacing:.2em">', '.html', 'UI06', true],
  ['oklch purple gradient', '<style>.a{background:linear-gradient(90deg,oklch(60% 0.25 300),oklch(70% 0.2 350))}</style>', '.html', 'UI01', true],
  ['named colour gradient', '<style>.a{background:linear-gradient(90deg,rebeccapurple,deeppink)}</style>', '.html', 'UI01', true],
  ['single-hue radial wash', '<style>.a{background:radial-gradient(circle,rgba(168,85,247,.4),transparent)}</style>', '.html', 'UI04', true],
  ['neutral radial is fine', '<style>.a{background:radial-gradient(circle,#f5f5f5,#e5e5e5)}</style>', '.html', 'UI04', false],
  ['hero-quote class is our copy', '<section class="hero-quote"><p>Unlock growth</p></section>', '.html', 'CP01', true],
  ['review-banner class is our copy', '<div class="review-banner"><p>Unlock growth</p></div>', '.html', 'CP01', true],
  ['review-card class is skipped', '<div class="review-card"><p>Unlock growth</p></div>', '.html', 'CP01', false],
  ['css file gets no copy rules', 'a{content:"Seamless!"}', '.css', 'CP06', false],
  ['contrast on a gradient page is not judged', '<style>body{background:linear-gradient(#000,#222)}p{color:#eee}</style>', '.html', 'UI12', false],
  ['contrast resolves custom properties', '<style>:root{--bg:#fff;--mut:#aaa}body{background:var(--bg)}p{color:var(--mut)}</style>', '.html', 'UI12', true],
  ['large text may be 3:1', '<style>body{background:#fff}h1{color:#808080;font-size:40px}</style>', '.html', 'UI12', false],
  ['rgba text composites on the page', '<style>body{background:#fff}p{color:rgba(0,0,0,.25)}</style>', '.html', 'UI12', true],
  ['tailwind tiny text', '<span class="text-[9px]">x</span>', '.html', 'UI13', true],
  ['reduced motion via tailwind', '<div class="animate-spin motion-reduce:animate-none"></div>', '.html', 'UI17', false],
  ['focus style via :focus box-shadow', '<style>a{outline:none}a:focus{box-shadow:0 0 0 2px #333}</style>', '.html', 'UI18', false],
];
for (const [label, src, ext, id, fire] of extra)
  test(`audit: ${label}`, () => assert.equal(ids(src, ext).includes(id), fire, `${id} ${fire ? 'should' : 'should not'} fire`));

test('contrast math matches WCAG reference values', () => {
  assert.equal(contrast(parseColor('#000'), parseColor('#fff')).toFixed(1), '21.0');
  assert.equal(contrast(parseColor('#767676'), parseColor('#fff')).toFixed(2), '4.54');
});

test('ignore comments: same line, with ids, next line, whole file', () => {
  assert.ok(!ids('<p>Seamless</p><!-- slopless-ignore -->').includes('CP01'));
  assert.ok(!ids('<p>Seamless</p><!-- slopless-ignore CP01 -->').includes('CP01'));
  assert.ok(ids('<p>Seamless!</p><!-- slopless-ignore CP01 -->').includes('CP06'), 'only the listed rule is silenced');
  assert.ok(!ids('<!-- slopless-ignore-next-line -->\n<p>Seamless</p>').includes('CP01'));
  assert.ok(ids('<!-- slopless-ignore-next-line -->\n<p>ok</p>\n<p>Seamless</p>').includes('CP01'), 'next line only');
  assert.ok(!ids('<!-- slopless-ignore-file CP01 -->\n<p>Seamless</p>').includes('CP01'));
  assert.ok(ids('<!-- slopless-ignore-file CP01 -->\n<p>Seamless!</p>').includes('CP06'));
});

// ---------- CLI exit codes: a CI gate must never pass by accident ----------
const run = (...a) => spawnSync('node', [bin, ...a], { encoding: 'utf8' });
const bakery = path.join(root, 'examples', 'before.html');
test('cli: --fail-on without a value, with =, bogus, and unknown --only', () => {
  assert.equal(run('scan', bakery, '--fail-on').status, 2);
  assert.equal(run('scan', bakery, '--fail-on=high').status, 1);
  assert.equal(run('scan', bakery, '--fail-on', 'HIGH').status, 1);
  assert.equal(run('scan', bakery, '--fail-on=nonsense').status, 2);
  assert.equal(run('scan', bakery, '--only', 'sparkle').status, 2);
  assert.equal(run('scan', bakery, '--only').status, 2);
  assert.equal(run('scan', bakery, '--ignore', 'XX99').status, 2);
  assert.equal(run('scan', bakery, '--bogus').status, 2);
});
test('cli: missing path, empty folder and unsupported files exit 2 with a message and no stack trace', () => {
  const missing = run('scan', '/no/such/path', '--fail-on', 'high');
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /path not found/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slopless-'));
  fs.writeFileSync(path.join(dir, 'a.png'), 'x');
  const empty = run('scan', dir, '--fail-on', 'high');
  assert.equal(empty.status, 2);
  assert.match(empty.stderr, /no scannable files/);
  assert.doesNotMatch(empty.stderr + missing.stderr, /\n\s+at /);
  assert.equal(run('compare', bakery, '/no/such/path').status, 2);
  fs.rmSync(dir, { recursive: true });
});
test('cli: snapshot with no browser or a bad url says so', () => {
  const r = spawnSync(process.execPath, [bin, 'snapshot', 'http://127.0.0.1:1/', path.join(os.tmpdir(), 'x.html')], { encoding: 'utf8', env: { ...process.env, CHROME: '/no/chrome', PATH: '/nonexistent' } });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /snapshot/);
});

// ---------- docs, examples and the skill folder stay true ----------
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
test('docs mention exactly the implemented rule ids', () => {
  const doc = ['README.md', 'references/signs.md', 'references/copy-patterns.md'].map(read).join('\n');
  const documented = new Set(doc.match(/\b(?:UI|CP)\d{2}\b/g));
  for (const r of allRules) assert.ok(documented.has(r.id), `${r.id} is not documented`);
  for (const d of documented) assert.ok(allRules.some((r) => r.id === d), `${d} is documented but not implemented`);
});
test('README states the real rule count and the real demo numbers', () => {
  const n = allRules.length;
  assert.match(read('README.md'), new RegExp(`finds ${n} mechanical`));
  const out = run('compare', 'examples/before.html', 'examples/after.html').stdout.trim().split('\n').map((l) => l.trim());
  const readme = read('README.md');
  for (const line of out) assert.ok(readme.includes(line.replace(/\s+/g, ' ')) || readme.replace(/ +/g, ' ').includes(line.replace(/ +/g, ' ')), `README is missing "${line}"`);
  const md = JSON.parse(run('scan', 'examples/before.md', '--json').stdout);
  assert.match(readme, new RegExp(`before\\.md\` has ${md.findings} findings`));
});
test('the skill folder is a current copy of the sources', () => {
  const same = (a, b) => assert.equal(fs.readFileSync(path.join(root, a), 'utf8'), fs.readFileSync(path.join(root, b), 'utf8'), `${b} differs from ${a}`);
  same('skill/SKILL.md', 'skills/slopless/SKILL.md');
  for (const d of ['agents', 'references', 'src']) for (const f of fs.readdirSync(path.join(root, d))) same(`${d}/${f}`, `skills/slopless/${d}/${f}`);
  same('bin/slopless.mjs', 'skills/slopless/bin/slopless.mjs');
});
test('dogfood: the docs, roles and README pass their own scanner with zero findings', () => {
  const r = score(scanPaths(['skill', 'agents', 'references', 'README.md', 'examples/after.html', 'examples/after.md'].map((p) => path.join(root, p))));
  assert.equal(r.findings, 0, JSON.stringify(scanPaths(['skill', 'agents', 'references', 'README.md'].map((p) => path.join(root, p))).flatMap((x) => x.findings.map((f) => `${x.file}:${f.line} ${f.rule}`))));
});
test('handoff schema documents the fields the roles use', () => {
  const h = read('references/handoffs.md');
  for (const k of ['original', 'reference', 'suggestions', 'edited_by', 'checked_by', 'round', 'rubric', 'scanner_score_before', 'UI-M', 'CP-M'])
    assert.ok(h.includes(k), `handoffs.md lacks ${k}`);
  const json = h.match(/```json\n([\s\S]*?)```/)[1];
  assert.doesNotThrow(() => JSON.parse(json));
});
