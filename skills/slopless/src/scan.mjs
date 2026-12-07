import fs from 'node:fs';
import path from 'node:path';
import { allRules, extractText, lineOf, snip, parseCss } from './rules.mjs';

const UI_EXT = new Set(['.html', '.htm', '.css', '.scss', '.jsx', '.tsx', '.vue', '.svelte']);
const TEXT_EXT = new Set(['.md', '.txt', '.mdx']);
const SKIP_DIR = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);
const WEIGHT = { high: 3, medium: 2, low: 1 };

export const EXTENSIONS = [...UI_EXT, ...TEXT_EXT].map((e) => e.slice(1));

export function walk(target, out = []) {
  const st = fs.statSync(target);
  if (st.isFile()) { out.push(target); return out; }
  for (const name of fs.readdirSync(target)) {
    if (SKIP_DIR.has(name)) continue;
    walk(path.join(target, name), out);
  }
  return out;
}

// slopless-ignore            silences every rule on that line
// slopless-ignore UI08,CP01  silences only the listed rules on that line
// slopless-ignore-next-line  (optionally with rule ids) silences the next line
// slopless-ignore-file       (optionally with rule ids) silences the whole file
// A finding belongs to the line shown in the report. For a CSS rule that is the line of its opening brace.
const IGNORE = /slopless-ignore(-next-line|-file)?(?:[:\s]+((?:UI|CP)\d{2}(?:[,\s]+(?:UI|CP)\d{2})*))?/g;
function ignoreMap(lines) {
  const byLine = new Map(); const file = { all: false, rules: new Set() };
  const add = (map, ln, ids) => { const cur = map.get(ln) || { all: false, rules: new Set() }; if (ids) ids.forEach((i) => cur.rules.add(i)); else cur.all = true; map.set(ln, cur); };
  lines.forEach((text, i) => {
    for (const m of text.matchAll(IGNORE)) {
      const ids = m[2] ? m[2].split(/[,\s]+/).filter(Boolean) : null;
      if (m[1] === '-file') { if (ids) ids.forEach((x) => file.rules.add(x)); else file.all = true; }
      else add(byLine, m[1] === '-next-line' ? i + 2 : i + 1, ids);
    }
  });
  return { byLine, file };
}

export function scanSource(source, ext, opts = {}) {
  const ignore = new Set((opts.ignore || []).map((s) => s.toUpperCase()));
  const only = opts.only; // 'ui' | 'copy' | undefined
  const text = extractText(source, ext);
  const isUi = UI_EXT.has(ext);
  const ctx = { text, css: isUi ? parseCss(source, ext) : null };
  const lines = source.split('\n');
  const ig = ignoreMap(lines);
  const findings = [];
  for (const rule of allRules) {
    if (ignore.has(rule.id)) continue;
    const isUiRule = rule.id.startsWith('UI');
    if (isUiRule && !isUi && rule.id !== 'UI05') continue; // emoji also counts in writing
    if (!isUiRule && ['.css', '.scss'].includes(ext)) continue; // selectors, !important and comments are not copy
    if (only === 'ui' && !isUiRule) continue;
    if (only === 'copy' && isUiRule) continue;
    if (ig.file.all || ig.file.rules.has(rule.id)) continue;
    for (const h of rule.check(source, ctx)) {
      const line = h.line ?? lineOf(source, h.idx ?? 0);
      const li = ig.byLine.get(line);
      if (li && (li.all || li.rules.has(rule.id))) continue;
      findings.push({
        rule: rule.id, name: rule.name, area: rule.area, severity: rule.severity,
        line, text: snip(h.text), message: rule.message, fix: rule.fix,
      });
    }
  }
  const seen = new Set();
  return findings.filter((f) => { const k = `${f.rule}|${f.line}|${f.text}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule));
}

export class UsageError extends Error {}

export function scanPaths(paths, opts = {}) {
  const files = [];
  for (const p of paths) {
    if (!fs.existsSync(p)) throw new UsageError(`path not found: ${p}`);
    walk(p, files);
  }
  const results = [];
  for (const f of files) {
    const ext = path.extname(f).toLowerCase();
    if (!UI_EXT.has(ext) && !TEXT_EXT.has(ext)) continue;
    let src;
    try { src = fs.readFileSync(f, 'utf8'); } catch (e) { throw new UsageError(`cannot read ${f}: ${e.code || e.message}`); }
    results.push({ file: f, findings: scanSource(src, ext, opts) });
  }
  if (!results.length) throw new UsageError(`no scannable files found under ${paths.join(', ')} (supported: ${EXTENSIONS.join(' ')})`);
  return results;
}

export function score(results) {
  let total = 0; const by = { high: 0, medium: 0, low: 0 };
  for (const r of results) for (const f of r.findings) { total += WEIGHT[f.severity]; by[f.severity]++; }
  return { score: total, counts: by, findings: by.high + by.medium + by.low };
}

export function formatText(results) {
  const lines = [];
  for (const r of results) {
    if (!r.findings.length) continue;
    lines.push(r.file);
    for (const f of r.findings) lines.push(`  ${String(f.line).padStart(4)}  ${f.severity.padEnd(6)} ${f.rule} ${f.name}: ${f.text}\n        fix: ${f.fix}`);
  }
  const s = score(results);
  lines.push('', `slopless: ${s.findings} findings (${s.counts.high} high, ${s.counts.medium} medium, ${s.counts.low} low), score ${s.score}`);
  return lines.join('\n');
}

export function formatMarkdown(results) {
  const s = score(results);
  const out = [`## Slopless report`, '', `**${s.findings} findings** (${s.counts.high} high, ${s.counts.medium} medium, ${s.counts.low} low). Score ${s.score}.`, ''];
  for (const r of results) {
    if (!r.findings.length) continue;
    out.push(`### \`${r.file}\``, '', '| Line | Severity | Rule | Found | Fix |', '|---|---|---|---|---|');
    for (const f of r.findings) out.push(`| ${f.line} | ${f.severity} | ${f.rule} ${f.name} | \`${f.text.replace(/\|/g, '\\|')}\` | ${f.fix} |`);
    out.push('');
  }
  return out.join('\n');
}

export const SEVERITY_ORDER = { low: 1, medium: 2, high: 3 };
