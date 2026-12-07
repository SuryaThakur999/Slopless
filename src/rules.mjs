// Slopless rule set. Each rule is a plain object: id, area, severity, message, fix, and a check function.
// Rules are deterministic (no network, no model calls) so a CI run gives the same answer every time.

export const HYPE = [
  'supercharge', 'seamless', 'unlock', 'magical', 'revolutionize', 'revolutionary',
  'game-changing', 'game changer', 'game-changer', 'cutting-edge', 'next-level', 'next level', 'effortless',
  'blazing fast', 'blazing-fast', 'world-class', 'best-in-class', 'turbocharge', 'reimagine',
  'elevate', 'empower', 'robust', 'streamline', 'leverage', 'utilize',
  'delve', 'tapestry', 'beacon of', 'multifaceted', 'meticulous', 'paramount', 'transformative',
  'embark', 'ever-evolving', 'paradigm shift', 'holistic', 'synergy',
  'crucial', 'pivotal', 'vibrant', 'groundbreaking', 'renowned', 'intricate', 'nuanced', 'profound',
  'garner', 'showcase', 'boast',
];

export const THROAT_CLEARING = [
  "here's the thing", "here's what i mean", 'let me be clear', "i'll be honest", 'the uncomfortable truth',
  'it is worth noting', "it's worth noting", "it's important to note", 'it is important to note',
  'at the end of the day', 'in today\'s world', 'in the age of', 'in the world of', "let's dive in",
  'let us dive in', 'in this article', 'going forward', 'the reality is', 'the truth is',
];

export const FAUX_INSIGHT = [
  'here is what nobody tells you',
  'this is the part most people skip', 'what most people get wrong', "here's what nobody tells you",
  'the part everyone misses', 'nobody talks about', 'most people miss', 'what if i told you', 'think about it:',
  'plot twist',
];

export const WEASEL = [
  'experts agree', 'studies show', 'industry reports suggest', 'many argue', 'widely regarded as',
  'research shows', 'it is widely known',
];

export const PUFFERY = [
  'stands as a testament', 'marks a pivotal moment', 'plays a vital role', 'plays a crucial role',
  'solidifies its position', 'underscores its significance', 'a testament to', 'rich tapestry',
];

export const RECAP = ['in conclusion', 'to sum up', 'in summary,', 'overall,', 'ultimately,'];

const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[\u2728\u2705\u2714\u2716\u2764\u2B50\u26A1])/u;

// ---------- colour helpers ----------
const NAMED_HUES = {
  rebeccapurple: 270, purple: 300, violet: 300, magenta: 300, fuchsia: 300, deeppink: 328, hotpink: 330,
  indigo: 275, blueviolet: 271, orchid: 302, mediumpurple: 260, pink: 350,
};
const NAMED_RGB = {
  white: [255, 255, 255], black: [0, 0, 0], red: [255, 0, 0], gray: [128, 128, 128], grey: [128, 128, 128],
  silver: [192, 192, 192], navy: [0, 0, 128], blue: [0, 0, 255], green: [0, 128, 0], yellow: [255, 255, 0],
  orange: [255, 165, 0], lightgray: [211, 211, 211], lightgrey: [211, 211, 211], darkgray: [169, 169, 169],
  darkgrey: [169, 169, 169], whitesmoke: [245, 245, 245], ivory: [255, 255, 240], beige: [245, 245, 220],
};

function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  let a = 1;
  if (h.length === 8) { a = parseInt(h.slice(6), 16) / 255; h = h.slice(0, 6); }
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s, l };
}
// Parse one CSS colour value to [r, g, b, a] or null. Handles hex, rgb(a), hsl(a) and a few named colours.
export function parseColor(v) {
  if (!v) return null;
  v = v.trim().toLowerCase();
  let m;
  if ((m = v.match(/^#[0-9a-f]{3,8}$/))) return hexToRgb(m[0]);
  if ((m = v.match(/^rgba?\(\s*([\d.]+)(%?)[\s,]+([\d.]+)(%?)[\s,]+([\d.]+)(%?)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/))) {
    const c = (n, p) => (p ? (+n / 100) * 255 : +n);
    const a = m[7] === undefined ? 1 : (m[8] ? +m[7] / 100 : +m[7]);
    return [c(m[1], m[2]), c(m[3], m[4]), c(m[5], m[6]), a];
  }
  if ((m = v.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/))) {
    const a = m[4] === undefined ? 1 : (m[5] ? +m[4] / 100 : +m[4]);
    return [...hslToRgb(+m[1], +m[2] / 100, +m[3] / 100), a];
  }
  if (NAMED_RGB[v]) return [...NAMED_RGB[v], 1];
  return null;
}
function colorsIn(str) {
  const out = [];
  for (const m of str.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const rgb = hexToRgb(m[0]);
    if (rgb) out.push(rgbToHsl(rgb));
  }
  for (const m of str.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g)) out.push(rgbToHsl([+m[1], +m[2], +m[3]]));
  for (const m of str.matchAll(/hsla?\(\s*(\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)%[\s,]+(\d+(?:\.\d+)?)%/g))
    out.push({ h: +m[1], s: +m[2] / 100, l: +m[3] / 100 });
  for (const m of str.matchAll(/oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/gi)) {
    const c = +m[2];
    if (c > 0.08) out.push({ h: +m[3], s: Math.min(1, c * 3), l: 0.5 });
  }
  for (const m of str.matchAll(/(?<![\w-])([a-z]+)(?![\w-])/gi)) {
    const h = NAMED_HUES[m[1].toLowerCase()];
    if (h !== undefined) out.push({ h, s: 0.8, l: 0.5 });
  }
  return out;
}
const saturated = (c) => c.s > 0.35 && c.l > 0.1 && c.l < 0.92;
const purpleBand = (c) => c.h >= 245 && c.h <= 335;

function luminance([r, g, b]) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));

// ---------- text extraction ----------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line', 'use']);
const SKIP_TAGS = new Set(['blockquote', 'q', 'cite', 'code', 'pre', 'kbd', 'svg', 'textarea']);
// Text inside these is other people's words or literal code. Class tokens must match exactly (hero-quote or
// review-banner do not skip: that is our own copy), plus a short list of card and text variants.
const SKIP_CLASS = /(?:^|\s)(?:review|reviews|testimonial|testimonials|quote|quotes|blockquote|pullquote|user-content|ugc|review-(?:card|item|body|text|content|list)|testimonial-(?:card|item|body|text|list))(?=\s|$)/i;
const SKIP_ATTR = /data-slopless\s*=\s*["']skip["']/i;
const classOf = (attrs) => (attrs.match(/\bclass(?:Name)?\s*=\s*["']([^"']*)["']/i) || [])[1] || '';

const ENT = { amp: '&', nbsp: ' ', mdash: '\u2014', ndash: '\u2013', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', apos: "'", quot: '"', lt: '<', gt: '>', hellip: '...' };
// Decode entities and normalise typographic quotes so phrase rules see one spelling.
export function normalise(t) {
  return t
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, '');
}

// Returns [{ text, line, tag }] for visible text. Text inside quotes, reviews, code, svg, markdown fences and
// elements marked data-slopless="skip" is other people's words or literal content and is not judged.
export function extractText(source, ext) {
  const items = [];
  if (['.css', '.scss'].includes(ext)) return items;
  if (['.html', '.htm', '.vue', '.svelte', '.jsx', '.tsx'].includes(ext)) {
    const blank = (m) => m.replace(/[^\n]/g, ' ');
    const cleaned = source
      .replace(/<script[\s\S]*?<\/script>/gi, blank)
      .replace(/<style[\s\S]*?<\/style>/gi, blank)
      .replace(/<!--[\s\S]*?-->/g, blank);
    const stack = [];
    let skipDepth = 0;
    const re = /<[!?][^>]*>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>|([^<]+)/g;
    let m;
    while ((m = re.exec(cleaned))) {
      if (m[2]) {
        const name = m[2].toLowerCase();
        if (m[1]) {
          const i = stack.map((x) => x.name).lastIndexOf(name);
          if (i !== -1) { while (stack.length > i) { const x = stack.pop(); if (x.skip) skipDepth--; } }
        } else {
          const attrs = m[3] || '';
          if (!skipDepth) {
            for (const am of attrs.matchAll(/\b(?:alt|title|placeholder|aria-label)="([^"]{2,})"/g))
              items.push({ text: normalise(am[1]), line: cleaned.slice(0, m.index).split('\n').length, tag: 'attr' });
          }
          if (!VOID.has(name) && !/\/\s*$/.test(attrs)) {
            const skip = SKIP_TAGS.has(name) || SKIP_ATTR.test(attrs) || SKIP_CLASS.test(classOf(attrs));
            stack.push({ name, skip }); if (skip) skipDepth++;
          }
        }
      } else if (m[4] && !skipDepth) {
        let raw = m[4];
        // JSX and template expressions are code, not copy (best effort)
        if (['.jsx', '.tsx'].includes(ext)) raw = raw.replace(/\{[^{}]*\}/g, ' ');
        if (ext === '.vue') raw = raw.replace(/\{\{[\s\S]*?\}\}/g, ' ');
        const text = normalise(raw).replace(/\s+/g, ' ').trim();
        if (!text) continue;
        const lead = (m[4].match(/^\s*/)[0].match(/\n/g) || []).length;
        items.push({ text, line: cleaned.slice(0, m.index).split('\n').length + lead, tag: stack.length ? stack[stack.length - 1].name : 'p' });
      }
    }
  } else {
    let fence = false;
    source.split('\n').forEach((raw, i) => {
      if (/^\s*(```|~~~)/.test(raw)) { fence = !fence; return; }
      if (fence || /^\s*>/.test(raw)) return;
      let t = normalise(raw)
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/`[^`]*`/g, ' ')
        .replace(/<\/?[a-zA-Z][^>]*>/g, ' ');
      const heading = /^\s*#{1,6}\s/.test(t);
      const li = /^\s*(?:[-*+]|\d+\.)\s/.test(t);
      t = t.replace(/^\s*(?:#{1,6}\s+|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+\.\s+)/, '').replace(/^\s*\|/, '').replace(/\|\s*$/, '');
      if (t.trim() && !/^[\s|:-]+$/.test(t)) items.push({ text: t, line: i + 1, tag: heading ? 'h2' : li ? 'li' : 'p' });
    });
  }
  return items;
}

const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;
const snip = (s, n = 90) => (s.length > n ? s.slice(0, n - 1) + '…' : s).replace(/\s+/g, ' ').trim();

// ---------- CSS model (for the design-quality rules) ----------
// Collects declaration blocks from <style> tags, style="" attributes and .css/.scss files, plus custom properties.
export function parseCss(source, ext) {
  const regions = [];
  if (['.css', '.scss'].includes(ext)) regions.push({ text: source, off: 0 });
  else {
    for (const m of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) regions.push({ text: m[1], off: m.index + m[0].indexOf(m[1]) });
  }
  const blocks = [];
  for (const r of regions) {
    const txt = r.text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    for (const m of txt.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      blocks.push({ sel: m[1].trim(), body: m[2], idx: r.off + m.index + m[0].indexOf(m[2]) - 1 });
    }
  }
  if (!['.css', '.scss'].includes(ext)) {
    for (const m of source.matchAll(/\bstyle\s*=\s*"([^"{}]*)"/gi)) blocks.push({ sel: '[style]', body: m[1], idx: m.index, inline: true });
  }
  const vars = {};
  for (const b of blocks) for (const m of b.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) vars[m[1]] = m[2].trim();
  const resolve = (val, depth = 0) => {
    if (!val || depth > 5) return val;
    return val.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g, (_, n, fb) => (vars[n] !== undefined ? resolve(vars[n], depth + 1) : (fb ?? '')));
  };
  for (const b of blocks) {
    b.decl = {};
    for (const d of b.body.split(';')) {
      const i = d.indexOf(':');
      if (i < 1) continue;
      const prop = d.slice(0, i).trim().toLowerCase();
      if (prop.startsWith('--')) continue;
      b.decl[prop] = resolve(d.slice(i + 1).trim());
    }
    b.line = lineOf(source, b.idx);
  }
  return { blocks, vars, resolve };
}

function firstColor(val) {
  if (!val || /gradient|url\(/i.test(val)) return null;
  const m = val.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b[a-z]+\b/i);
  return m ? parseColor(m[0]) : null;
}
function pxOf(val) {
  const m = (val || '').match(/^([\d.]+)(px|rem)$/i);
  if (!m) return null;
  return m[2].toLowerCase() === 'rem' ? +m[1] * 16 : +m[1];
}

// ---------- UI rules (operate on raw source) ----------
export const uiRules = [
  {
    id: 'UI01', area: 'color', severity: 'high', name: 'hue-gradient',
    message: 'Gradient that moves between hues or sits in the purple/violet/pink band',
    fix: 'One neutral surface. Accent only where it carries meaning.',
    check(src) {
      const hits = [];
      for (const m of src.matchAll(/(?:linear|radial|conic)-gradient\(([^;{}]*)\)/gi)) {
        const cs = colorsIn(m[1]).filter(saturated);
        const hues = cs.map((c) => c.h);
        const span = hues.length > 1 ? Math.max(...hues) - Math.min(...hues) : 0;
        if (cs.some(purpleBand) || (span > 40 && span < 320)) hits.push({ idx: m.index, text: m[0] });
      }
      for (const m of src.matchAll(/\b(?:from|via|to)-(?:purple|violet|indigo|fuchsia|pink|rose)-\d{2,3}\b/g))
        hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI02', area: 'color', severity: 'high', name: 'gradient-text',
    message: 'Gradient or clipped-background text',
    fix: 'Solid primary text colour. Hierarchy from size, not paint.',
    check(src) {
      const re = /(background-clip\s*:\s*text|-webkit-background-clip\s*:\s*text|\bbg-clip-text\b|\btext-transparent\b)/g;
      return [...src.matchAll(re)].map((m) => ({ idx: m.index, text: m[0] }));
    },
  },
  {
    id: 'UI03', area: 'color', severity: 'high', name: 'colored-glow',
    message: 'Coloured glow shadow',
    fix: 'Depth from surface steps and a hairline border. Neutral small shadows on light themes.',
    check(src) {
      const hits = [];
      for (const m of src.matchAll(/(?:box-shadow|text-shadow|filter)\s*:\s*([^;{}]+)/gi)) {
        for (const part of m[1].split(/,(?![^()]*\))/)) {
          const bare = part.replace(/(?:rgba?|hsla?)\([^)]*\)/gi, '').replace(/#[0-9a-f]{3,8}\b/gi, '');
          const nums = bare.match(/-?\d+(?:\.\d+)?(?:px)?(?![\w%])/g) || [];
          const blur = nums[2] ? parseFloat(nums[2]) : 0;
          const cs = colorsIn(part).filter(saturated);
          if (cs.length && blur >= 10) hits.push({ idx: m.index, text: m[0] });
          else if (/drop-shadow/i.test(part) && cs.length) hits.push({ idx: m.index, text: m[0] });
        }
      }
      for (const m of src.matchAll(/\bshadow-\[0_0_\d+px_[^\]]*\]/g)) hits.push({ idx: m.index, text: m[0] });
      for (const m of src.matchAll(/\bshadow-(?:purple|violet|indigo|pink|fuchsia|blue|cyan)-\d{2,3}(?:\/\d+)?\b/g))
        hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI04', area: 'color', severity: 'medium', name: 'blur-blob',
    message: 'Blurred colour blob or radial wash behind content',
    fix: 'Plain background, or one real product visual.',
    check(src) {
      const hits = [];
      for (const m of src.matchAll(/blur\(\s*(\d+)px\s*\)/g)) if (+m[1] >= 40) hits.push({ idx: m.index, text: m[0] });
      for (const m of src.matchAll(/\bblur-(?:2xl|3xl)\b/g)) hits.push({ idx: m.index, text: m[0] });
      // single-hue radial wash: one saturated colour fading to transparent
      for (const m of src.matchAll(/radial-gradient\(([^;{}]*)\)/gi)) {
        const body = m[1];
        const faint = /\btransparent\b/i.test(body) || [...body.matchAll(/rgba?\([^)]*[,/]\s*(0?\.\d+)\s*\)/gi)].some((a) => +a[1] <= 0.6);
        if (faint && colorsIn(body).some(saturated)) hits.push({ idx: m.index, text: m[0] });
      }
      return hits;
    },
  },
  {
    id: 'UI05', area: 'icons', severity: 'medium', name: 'emoji-as-icon',
    message: 'Emoji used as an icon, bullet or label decoration',
    fix: 'One line-icon set, or nothing. A small status dot for categories.',
    check(src, ctx) {
      return ctx.text.filter((t) => EMOJI.test(t.text) && t.tag !== 'title').map((t) => ({ line: t.line, text: t.text }));
    },
  },
  {
    id: 'UI06', area: 'type', severity: 'medium', name: 'uppercase-tracked-label',
    message: 'Uppercase label with wide tracking',
    fix: 'Sentence case at normal or slightly open tracking.',
    check(src) {
      const hits = [];
      const tracked = (b) => {
        const ls = b.match(/letter-spacing\s*:\s*([\d.]+)(em|px)/i);
        return /text-transform\s*:\s*uppercase/i.test(b) && ls && ((ls[2].toLowerCase() === 'em' && +ls[1] >= 0.05) || (ls[2].toLowerCase() === 'px' && +ls[1] >= 1));
      };
      for (const m of src.matchAll(/\{[^{}]*\}/g)) if (tracked(m[0])) hits.push({ idx: m.index, text: m[0] });
      for (const m of src.matchAll(/style\s*=\s*"([^"{}]*)"/gi)) if (tracked(m[1])) hits.push({ idx: m.index, text: m[0] });
      for (const m of src.matchAll(/class(?:Name)?="(?=[^"]*\buppercase\b)(?=[^"]*\btracking-(?:wide|wider|widest)\b)[^"]*"/g))
        hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI07', area: 'type', severity: 'medium', name: 'heavy-weight',
    message: 'Font weight 800 or 900',
    fix: '400 to 500 for most text, 600 at most for rare emphasis. Size makes the hierarchy.',
    check(src) {
      const hits = [];
      for (const m of src.matchAll(/font-weight\s*:\s*(800|900)\b/g)) hits.push({ idx: m.index, text: m[0] });
      for (const m of src.matchAll(/\bfont-(?:extrabold|black)\b/g)) hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI08', area: 'spacing', severity: 'low', name: 'off-grid-spacing',
    message: 'Spacing value off the 4px grid',
    fix: 'Use a multiple of 4 (a 2px nudge inside small controls is fine).',
    check(src) {
      const hits = [];
      const re = /\b(margin|padding|gap|row-gap|column-gap|top|left|right|bottom)(?:-(?:top|right|bottom|left|inline|block))?\s*:\s*([^;{}]+)/gi;
      for (const m of src.matchAll(re)) {
        for (const v of m[2].matchAll(/(?<![\w.-])(\d+(?:\.\d+)?)px\b/g)) {
          const n = parseFloat(v[1]);
          if (n > 2 && n % 4 !== 0) { hits.push({ idx: m.index, text: m[0].trim() }); break; }
        }
      }
      for (const m of src.matchAll(/\b-?(?:m|p|gap|mt|mb|ml|mr|mx|my|px|py|pt|pb|pl|pr|h|w)-\[(\d+)px\]/g))
        if (+m[1] > 2 && +m[1] % 4 !== 0) hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI09', area: 'motion', severity: 'low', name: 'decorative-pulse',
    message: 'Pulsing, pinging, bouncing or floating decoration',
    fix: 'Static. Motion only when it explains a change.',
    check(src) {
      const hits = [];
      for (const m of src.matchAll(/\banimate-(?:pulse|ping|bounce)\b/g)) hits.push({ idx: m.index, text: m[0] });
      for (const m of src.matchAll(/animation\s*:[^;{}]*\b(?:pulse|glow|float|shimmer|bounce)\b[^;{}]*infinite/gi))
        hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI10', area: 'layout', severity: 'medium', name: 'hero-pill-badge',
    message: 'Pill badge above the headline announcing the product',
    fix: 'Remove it, or make it a quiet text link if the news is real.',
    check(src, ctx) {
      return ctx.text.filter((t) => /^(?:(?:new|beta)(?:\s*[:·|-]|$)|introducing\b|✨|🚀)/i.test(t.text) && t.text.split(' ').length <= 8 && !/^(?:h[1-6]|a|button|li|nav|option|label|th|td)$/.test(t.tag))
        .map((t) => ({ line: t.line, text: t.text }));
    },
  },
  {
    id: 'UI11', area: 'components', severity: 'low', name: 'all-pills',
    message: 'Pill radius (9999px or rounded-full) on many controls',
    fix: 'Radius by size: controls 8 to 10, cards 12 to 16. Not everything is a pill.',
    check(src) {
      const hits = [...src.matchAll(/border-radius\s*:\s*(?:9999px|999px|100px|50rem)|\brounded-full\b/g)].map((m) => ({ idx: m.index, text: m[0] }));
      return hits.length >= 4 ? hits : [];
    },
  },
  // ----- design quality: the floor of a good page, not just the absence of tells -----
  {
    id: 'UI12', area: 'color', severity: 'medium', name: 'low-contrast',
    message: 'Text colour fails WCAG contrast (under 4.5:1, or 3:1 for large text)',
    fix: 'Darken the text colour or lighten the surface until it reaches 4.5:1.',
    check(src, ctx) {
      const css = ctx.css;
      if (!css) return [];
      // page background: body/html/:root declaring a solid colour; unknown if it declares a gradient or image
      let page = [255, 255, 255, 1], pageKnown = true;
      for (const b of css.blocks) {
        if (!/^(?:html|body|:root|html\s*,\s*body)$/i.test(b.sel)) continue;
        const raw = b.decl['background-color'] ?? b.decl.background;
        if (!raw) continue;
        const c = firstColor(raw);
        if (c) { page = c; pageKnown = true; } else pageKnown = false;
      }
      const hits = [], seen = new Set();
      for (const b of css.blocks) {
        if (/:disabled|:placeholder|::placeholder|\.sr-only|:root/i.test(b.sel)) continue;
        const fgRaw = b.decl.color;
        const fg = parseColor(fgRaw);
        if (!fg) continue;
        const bgRaw = b.decl['background-color'] ?? b.decl.background;
        let bg = firstColor(bgRaw);
        if (!bg) {
          if (bgRaw || !pageKnown) continue; // gradient or image behind the text: cannot judge
          bg = page;
        }
        if (bg[3] < 1) bg = [...over(bg, page), 1];
        const fgSolid = fg[3] < 1 ? over(fg, bg) : fg;
        const ratio = contrast(fgSolid, bg);
        const size = pxOf(b.decl['font-size']);
        const weight = parseInt(b.decl['font-weight'], 10) || (/bold/i.test(b.decl['font-weight'] || '') ? 700 : 400);
        const large = size !== null && (size >= 24 || (size >= 18.66 && weight >= 700));
        const need = large ? 3 : 4.5;
        if (ratio < need) {
          const key = `${b.sel}|${fgRaw}|${bgRaw ?? ''}`;
          if (seen.has(key)) continue;
          seen.add(key);
          hits.push({ line: b.line, text: `${b.sel.replace(/\s+/g, ' ')}: ${fgRaw} on ${bgRaw ?? 'page background'} is ${ratio.toFixed(1)}:1, needs ${need}:1` });
        }
      }
      return hits;
    },
  },
  {
    id: 'UI13', area: 'type', severity: 'medium', name: 'tiny-text',
    message: 'Font size under 11px',
    fix: 'Nothing under 11px; body text 14 to 18px.',
    check(src, ctx) {
      const hits = [];
      for (const b of ctx.css?.blocks || []) {
        const px = pxOf(b.decl['font-size']);
        if (px !== null && px < 11) hits.push({ line: b.line, text: `${b.sel.replace(/\s+/g, ' ')}: font-size ${b.decl['font-size']}` });
      }
      for (const m of src.matchAll(/\btext-\[(\d+(?:\.\d+)?)px\]/g)) if (+m[1] < 11) hits.push({ idx: m.index, text: m[0] });
      return hits;
    },
  },
  {
    id: 'UI14', area: 'type', severity: 'low', name: 'type-sprawl',
    message: 'More than two font families or more than eight font sizes',
    fix: 'One family plus at most one partner, and a named size ramp (see tokens.md).',
    check(src, ctx) {
      const blocks = ctx.css?.blocks || [];
      const generic = new Set(['serif', 'sans-serif', 'monospace', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'cursive', 'fantasy', 'inherit', 'initial', 'unset', '-apple-system', 'blinkmacsystemfont']);
      const fams = new Map(), sizes = new Map();
      for (const b of blocks) {
        const f = b.decl['font-family'];
        if (f) {
          const first = f.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
          if (first && !generic.has(first) && !/^var\(/.test(first) && !fams.has(first)) fams.set(first, b.line);
        }
        const px = pxOf(b.decl['font-size']);
        if (px !== null && !sizes.has(px)) sizes.set(px, b.line);
      }
      const hits = [];
      if (fams.size > 2) hits.push({ line: [...fams.values()][2], text: `${fams.size} font families: ${[...fams.keys()].join(', ')}` });
      if (sizes.size > 8) hits.push({ line: [...sizes.values()][8], text: `${sizes.size} font sizes: ${[...sizes.keys()].sort((a, b) => a - b).join(', ')}` });
      return hits;
    },
  },
  {
    id: 'UI15', area: 'components', severity: 'low', name: 'radius-sprawl',
    message: 'More than four different corner radii',
    fix: 'Radius by size: controls 8 to 10, cards 12 to 16, panels 14 to 20.',
    check(src, ctx) {
      const radii = new Map();
      for (const b of ctx.css?.blocks || []) {
        const r = b.decl['border-radius'];
        if (!r || /^(?:0|0px|50%|inherit|initial)$/i.test(r) || /^(?:9999|999|100)px$|^50rem$/i.test(r)) continue;
        const k = r.replace(/\s+/g, ' ');
        if (!radii.has(k)) radii.set(k, b.line);
      }
      return radii.size > 4 ? [{ line: [...radii.values()][4], text: `${radii.size} radii: ${[...radii.keys()].join(', ')}` }] : [];
    },
  },
  {
    id: 'UI16', area: 'color', severity: 'low', name: 'colour-sprawl',
    message: 'More than twelve distinct colours',
    fix: 'One neutral ramp (about six values), one accent, semantic colours only where they carry meaning.',
    check(src, ctx) {
      const seen = new Map();
      for (const b of ctx.css?.blocks || []) {
        for (const [prop, val] of Object.entries(b.decl)) {
          if (!/color|background|border|fill|stroke|shadow|outline/.test(prop) || /gradient|url\(/i.test(val)) continue;
          for (const m of val.matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi)) {
            const c = parseColor(m[0]);
            if (!c) continue;
            const k = c.slice(0, 3).map((n) => Math.round(n / 4)).join(',');
            if (!seen.has(k)) seen.set(k, { line: b.line, text: m[0] });
          }
        }
      }
      if (seen.size <= 12) return [];
      return [{ line: [...seen.values()][12].line, text: `${seen.size} distinct colours` }];
    },
  },
  {
    id: 'UI17', area: 'motion', severity: 'medium', name: 'no-reduced-motion',
    message: 'Animation without a prefers-reduced-motion rule',
    fix: 'Add @media (prefers-reduced-motion: reduce) that turns animations off, or use motion-reduce: classes.',
    check(src) {
      if (/prefers-reduced-motion|motion-reduce:|motion-safe:/i.test(src)) return [];
      const m = src.match(/@keyframes\b|animation(?:-name)?\s*:\s*(?!none\b)[^;{}]*\S|\banimate-(?!none\b)[a-z-]+|scroll-behavior\s*:\s*smooth/i);
      return m ? [{ idx: m.index, text: m[0] }] : [];
    },
  },
  {
    id: 'UI18', area: 'components', severity: 'medium', name: 'no-focus-style',
    message: 'Focus outline removed with no replacement',
    fix: 'Keep the default ring, or add a :focus-visible style (2px outline, 2px offset).',
    check(src, ctx) {
      const m = src.match(/outline\s*:\s*(?:none|0)\b|\boutline-none\b/i);
      if (!m) return [];
      if (/:focus-visible|focus-visible:|focus:ring|focus:outline|focus:border/i.test(src)) return [];
      for (const b of ctx.css?.blocks || []) {
        if (/:focus/i.test(b.sel) && Object.entries(b.decl).some(([p, v]) => /^(?:box-shadow|border(?:-color)?|background(?:-color)?)$/.test(p) || (p === 'outline' && !/^(?:none|0)/i.test(v)))) return [];
      }
      return [{ idx: m.index, text: m[0] }];
    },
  },
];

// ---------- Copy rules (operate on extracted visible text) ----------
const esc = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// With inflect on, "leverage" also matches leverages, leveraged and leveraging.
const phraseRule = (id, name, severity, message, fix, list, inflect = false) => {
  const res = list.map((p) => {
    let alt = esc(p) + (inflect ? '(?:s|es|d|ed|ing|ly)?' : '');
    if (inflect && p.endsWith('e')) alt = `(?:${alt}|${esc(p.slice(0, -1))}ing)`;
    return [p, new RegExp(`(?<![a-z])${alt}(?![a-z])`, 'i')];
  });
  return {
    id, area: 'copy', severity, name, message, fix,
    check(_src, ctx) {
      const hits = [];
      for (const t of ctx.text) {
        const low = t.text.toLowerCase();
        for (const [p, re] of res) if (re.test(low)) { hits.push({ line: t.line, text: `${snip(t.text, 70)}  [${p}]` }); break; }
      }
      return hits;
    },
  };
};

const NUM = String.raw`(?:over\s+|more than\s+)?(?:\d[\d,.]{2,}|\d+\+)`;
export const copyRules = [
  phraseRule('CP01', 'hype-words', 'high', 'Hype or inflated vocabulary', 'Say what the thing does, with a fact.', HYPE, true),
  phraseRule('CP02', 'throat-clearing', 'medium', 'Throat-clearing opener or empty phrase', 'Delete it and state the point.', THROAT_CLEARING),
  phraseRule('CP03', 'faux-insight', 'medium', 'Faux-insight or rhetorical setup', 'Make the claim stand without the setup.', FAUX_INSIGHT),
  phraseRule('CP04', 'weasel-attribution', 'medium', 'Unsourced attribution', 'Name the source or cut the claim.', WEASEL),
  phraseRule('CP05', 'importance-puffery', 'medium', 'Importance puffery', 'State the fact. Let the reader judge.', PUFFERY),
  {
    id: 'CP06', area: 'copy', severity: 'medium', name: 'exclamation',
    message: 'Exclamation mark in interface or post text', fix: 'Plain statement.',
    check(_s, ctx) {
      return ctx.text.filter((t) => /[\w)"'\u2026.,]!+(?=\s|$|["')])/.test(t.text) && !/!important/i.test(t.text) && !/^\s*\/\//.test(t.text))
        .map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP07', area: 'copy', severity: 'medium', name: 'greeting-headline',
    message: 'Greeting as a headline', fix: 'Name the page or the period instead.',
    check(_s, ctx) {
      return ctx.text.filter((t) => /^(?:welcome back|hey there|hi there|good (?:morning|evening)),?/i.test(t.text))
        .map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP08', area: 'copy', severity: 'high', name: 'unverifiable-claim',
    message: 'Claim nobody can check (counts, multipliers, "loved by")',
    fix: 'Ask if it is real. If yes make it specific and sourced. If not, remove it.',
    check(_s, ctx) {
      const re = new RegExp(String.raw`\b(?:trusted by|loved by|used by|join)\s+${NUM}|\b(?:trusted|loved) by (?:thousands|millions|hundreds)|\b\d+x\s+(?:faster|better|more)|\b(?:#1|number one|best)\s+(?:rated|in class|tool)`, 'i');
      return ctx.text.filter((t) => re.test(t.text)).map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP09', area: 'copy', severity: 'medium', name: 'placeholder-data',
    message: 'Placeholder or obviously fake data', fix: 'Plausible numbers and names, or the real ones.',
    check(_s, ctx) {
      const re = /lorem ipsum|\[x\]|\$?123,456|john doe|jane doe|foo bar|your (?:company|name) here|\bxx,xxx\b/i;
      return ctx.text.filter((t) => re.test(t.text)).map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP10', area: 'copy', severity: 'low', name: 'em-dash',
    message: 'Em dash', fix: 'Comma, period or parentheses.',
    check(_s, ctx) {
      return ctx.text.filter((t) => /\u2014/.test(t.text)).map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP11', area: 'copy', severity: 'medium', name: 'binary-contrast',
    message: 'Binary contrast ("not X, but Y")', fix: 'State Y directly.',
    check(_s, ctx) {
      const re = /\b(?:it'?s|it is|this is|that'?s)\s+not\s+(?:just\s+)?[^.!?]{1,60}[.,;]\s*(?:it'?s|it is|but|this is)\b|\bnot just\b[^.!?]{1,60}\bbut (?:also )?\b|\b(?:the question|the problem) isn'?t\b|\bnot (?:about )?[^.!?,]{1,40},? but (?:about |rather )?|\b(?:isn't|is not|aren't|are not) (?:a|an|just|only)\b[^.!?]{1,50}[.,;]\s*(?:it's|it is|they're|they are)\b|\bmore than (?:a|an) [^.!?,]{1,30}, (?:it's|it is)\b/i;
      return ctx.text.filter((t) => re.test(t.text)).map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP12', area: 'copy', severity: 'low', name: 'superficial-ing',
    message: 'Trailing "-ing" clause that pretends to explain meaning', fix: 'Say the concrete consequence.',
    check(_s, ctx) {
      const re = /,\s*(?:highlighting|underscoring|reflecting|showcasing|emphasizing|demonstrating|cementing)\s+(?:the|its|their|a)\b/i;
      return ctx.text.filter((t) => re.test(t.text)).map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP13', area: 'copy', severity: 'low', name: 'recap-ending',
    message: 'Summary or recap opener', fix: 'End on the last concrete point or a next action.',
    check(_s, ctx) {
      return ctx.text.filter((t) => RECAP.some((r) => t.text.toLowerCase().startsWith(r)))
        .map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP14', area: 'copy', severity: 'low', name: 'label-period',
    message: 'Trailing period on a heading, label or button', fix: 'Drop the period. Only multi-sentence paragraphs keep them.',
    check(_s, ctx) {
      return ctx.text.filter((t) => /^(?:h[1-6]|button|a|label|th|span)$/.test(t.tag) && /[^.]\.$/.test(t.text) && !/\b(?:[ap]\.m|etc|vs|inc|ltd|e\.g|i\.e)\.$/i.test(t.text) && t.text.split(/\s+/).length <= 7 && !/\.\s+\S/.test(t.text))
        .map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
  {
    id: 'CP15', area: 'copy', severity: 'low', name: 'colon-reveal',
    message: 'Colon used as a dramatic reveal', fix: 'Rewrite as a plain sentence. Colons are for lists, labels and quotes.',
    check(_s, ctx) {
      const re = /\b(?:the|one|a)\s(?:best|only|real|key|biggest|hardest|surprising)?\s?(?:part|thing|detail|trick|difference|secret|lesson)\b[^:.]{0,40}:\s+[a-z]/i;
      return ctx.text.filter((t) => t.tag !== 'li' && re.test(t.text)).map((t) => ({ line: t.line, text: snip(t.text) }));
    },
  },
];

export const allRules = [...uiRules, ...copyRules];
export { lineOf, snip };
