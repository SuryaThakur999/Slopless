#!/usr/bin/env node
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { scanPaths, score, formatText, formatMarkdown, SEVERITY_ORDER, UsageError, EXTENSIONS } from '../src/scan.mjs';
import { allRules } from '../src/rules.mjs';

const args = process.argv.slice(2);
const cmd = args[0];
const VALUE_FLAGS = new Set(['--fail-on', '--only', '--ignore']);
const die = (msg) => { console.error(`slopless: ${msg}`); process.exit(2); };

// Flags may be written "--flag value" or "--flag=value". A missing value is an error, never a silent default.
const flag = (n) => {
  const eq = args.find((a) => a.startsWith(`${n}=`));
  if (eq) { const v = eq.slice(n.length + 1); if (!v) die(`${n} needs a value`); return v; }
  const i = args.indexOf(n);
  if (i === -1) return undefined;
  if (i + 1 >= args.length || args[i + 1].startsWith('--')) die(`${n} needs a value`);
  return args[i + 1];
};
const has = (n) => args.includes(n);
const known = new Set(['--json', '--md', '--help', '-h', ...VALUE_FLAGS]);
const paths = [];
for (let i = 1; i < args.length; i++) {
  const a = args[i];
  if (a.startsWith('--')) {
    const name = a.split('=')[0];
    if (!known.has(name)) die(`unknown option ${name}`);
    if (VALUE_FLAGS.has(name) && !a.includes('=')) i++;
  } else paths.push(a);
}

const help = `slopless: find and remove the usual tells of AI-generated UI and copy.

  slopless scan <path...> [--json|--md] [--fail-on high|medium|low] [--only ui|copy] [--ignore UI08,CP10]
  slopless compare <before> <after>       score two versions and show the drop
  slopless rules                          list every rule
  slopless snapshot <url> [out.html]      save the rendered DOM (needs Chrome or Chromium) for JS-built pages

Scans ${EXTENSIONS.join(' ')}. JSX and TSX are best effort.
Exit codes: 0 ok, 1 a finding at or above --fail-on, 2 usage error (bad flag, missing path, nothing to scan).
Silence a line with "slopless-ignore" (optionally followed by rule ids) in a comment on that line, the next line
with "slopless-ignore-next-line", or a whole file with "slopless-ignore-file".`;

if (!cmd || cmd === '--help' || cmd === '-h') { console.log(help); process.exit(0); }

if (cmd === 'rules') {
  for (const r of allRules) console.log(`${r.id}  ${r.severity.padEnd(6)} ${r.area.padEnd(10)} ${r.name}: ${r.message}`);
  process.exit(0);
}

if (cmd === 'snapshot') {
  const [url, out = 'snapshot.html'] = paths;
  if (!url) die('snapshot needs a url');
  const bins = [process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser'].filter(Boolean);
  let tried = 0;
  for (const b of bins) {
    const r = spawnSync(b, ['--headless=new', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=10000', '--window-size=1280,900', '--dump-dom', url], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (r.error) continue;
    tried++;
    if (r.status === 0 && r.stdout) { fs.writeFileSync(out, r.stdout); console.log(`saved ${out} (${r.stdout.length} bytes) from ${url}`); process.exit(0); }
  }
  die(tried ? `snapshot of ${url} failed: the browser ran but the page did not load. Check the URL and your network.` : 'snapshot needs Chrome or Chromium and none was found. Set CHROME=/path/to/chrome.');
}

const only = flag('--only');
if (only && !['ui', 'copy'].includes(only)) die('--only takes ui or copy');
const ignore = (flag('--ignore') || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
for (const id of ignore) if (!allRules.some((r) => r.id === id)) die(`--ignore: unknown rule ${id} (run "slopless rules")`);
const opts = { only, ignore };
const failOnRaw = flag('--fail-on');
const failOn = failOnRaw?.toLowerCase();
if (failOnRaw && !SEVERITY_ORDER[failOn]) die('--fail-on takes high, medium or low');

try {
  if (cmd === 'scan') {
    if (!paths.length) die('scan needs a path');
    const results = scanPaths(paths, opts);
    if (has('--json')) console.log(JSON.stringify({ ...score(results), results }, null, 2));
    else if (has('--md')) console.log(formatMarkdown(results));
    else console.log(formatText(results));
    if (failOn) {
      const min = SEVERITY_ORDER[failOn];
      process.exit(results.some((r) => r.findings.some((f) => SEVERITY_ORDER[f.severity] >= min)) ? 1 : 0);
    }
    process.exit(0);
  }

  if (cmd === 'compare') {
    const [a, b] = paths;
    if (!a || !b) die('compare needs two paths');
    const sa = score(scanPaths([a], opts)), sb = score(scanPaths([b], opts));
    const drop = sa.score ? Math.round(((sa.score - sb.score) / sa.score) * 100) : 0;
    console.log(`before: ${sa.findings} findings, score ${sa.score}\nafter:  ${sb.findings} findings, score ${sb.score}\ndrop:   ${drop}%`);
    process.exit(0);
  }
} catch (e) {
  if (e instanceof UsageError) die(e.message);
  die(`unexpected error: ${e.message}`);
}

console.error(help); process.exit(2);
