import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SITE_DIR = resolve(import.meta.dirname, '..');
const SOURCE_DIR = resolve(
  'C:/Users/Janmejai/.gemini/antigravity/brain/ee893a5b-74ea-46e0-8ac2-4674034d0dcb/scratch/inference-compendium'
);
const CHAPTERS_DIR = join(SOURCE_DIR, 'content', 'chapters');
const FIGURES_DIR = join(SOURCE_DIR, 'content', 'figures');
const OUT_DIR = join(SITE_DIR, 'src', 'content', 'inference');

const PRESERVE_SLUGS = new Set([
  'ai-in-one-sitting',
  'kinds-of-ai',
  'state-of-play',
  'india-briefing',
  'ai-casebook-preview',
]);

// Parse INFERENCE_UNITS from src/data/inference.ts without needing TS compilation
const dataSrc = readFileSync(join(SITE_DIR, 'src', 'data', 'inference.ts'), 'utf8');
const unitsMatch = dataSrc.match(/export const INFERENCE_UNITS:\s*InferenceUnit\[\]\s*=\s*(\[[\s\S]*?\n\]);/);
if (!unitsMatch) {
  throw new Error('Could not locate INFERENCE_UNITS in src/data/inference.ts');
}
const units = JSON.parse(unitsMatch[1]);

const WAVE_BY_TRACK = {
  foundations: 2,
  consulting: 3,
  product: 4,
  finance: 5,
  marketing: 5,
  operations: 6,
  hr: 6,
  inserts: 1,
};

function escYaml(str) {
  return JSON.stringify(String(str ?? '').trim());
}

function estimateReadingTime(md) {
  const words = md.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(6, Math.round(words / 220));
  return `${mins} min read`;
}

function replaceHexWithTokens(svg) {
  const HEX_MAP = new Map([
    ['#555', 'var(--ink-soft)'],
    ['#666', 'var(--ink-soft)'],
    ['#777', 'var(--ink-soft)'],
    ['#888', 'var(--ink-soft)'],
    ['#999', 'var(--ink-faint)'],
    ['#333', 'var(--ink)'],
    ['#222', 'var(--ink)'],
    ['#111', 'var(--ink)'],
    ['#000', 'var(--ink)'],
    ['#fff', 'var(--paper)'],
    ['#ffffff', 'var(--paper)'],
    ['#2337e6', 'var(--indigo)'],
    ['#0b7a5c', 'var(--moss)'],
    ['#27ae60', 'var(--moss)'],
    ['#b83a26', 'var(--hanko)'],
    ['#c0392b', 'var(--hanko)'],
    ['#d9720b', 'var(--ochre)'],
  ]);
  return svg.replace(/(?<!&)#[0-9a-fA-F]{3,8}\b/g, (hex) => {
    return HEX_MAP.get(hex.toLowerCase()) ?? 'var(--ochre)';
  });
}

function cleanLatexMath(expr) {
  let s = expr.trim();
  // Unwrap \text{...}, \mathrm{...}, \mathbf{...}
  for (let i = 0; i < 3; i++) {
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit)\{([^{}]*)\}/g, '$1');
  }
  // Convert \frac{a}{b} -> (a) / (b)
  for (let i = 0; i < 3; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) / ($2)');
  }
  s = s
    .replace(/\\times\b/g, '×')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\div\b/g, '÷')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\neq\b/g, '≠')
    .replace(/\\leq?\b/g, '≤')
    .replace(/\\geq?\b/g, '≥')
    .replace(/\\rightarrow\b|\\to\b/g, '→')
    .replace(/\\leftarrow\b/g, '←')
    .replace(/\\pm\b/g, '±')
    .replace(/\\sum\b/g, '∑')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\([%$&#_])/g, '$1')
    .replace(/\{([^{}]+)\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function convertBody(rawBody) {
  let out = rawBody.replace(/\r\n/g, '\n');

  // 1. Convert {{figure id | caption | source}} to inline SVG + figcaption
  out = out.replace(/\{\{figure\s+([^|}\n]+)(?:\s*\|\s*([^|}\n]*))?(?:\s*\|\s*([^}\n]*))?\}\}/g, (_m, id, caption, source) => {
    const figPath = join(FIGURES_DIR, `${id.trim()}.svg`);
    const capText = [caption?.trim(), source?.trim()].filter(Boolean).join(' · ');
    if (existsSync(figPath)) {
      let svg = readFileSync(figPath, 'utf8').trim();
      // Strip hardcoded XML declaration or fixed width/height if any, keep viewBox
      svg = svg.replace(/<\?xml[^>]*\?>\s*/g, '');
      svg = replaceHexWithTokens(svg);
      return `\n<figure class="diagram">\n${svg}\n${capText ? `<figcaption>${capText}</figcaption>` : ''}\n</figure>\n`;
    }
    return capText ? `\n<aside class="inf-box inf-box--note"><p class="inf-box__label">Diagram · ${id.trim()}</p><p>${capText}</p></aside>\n` : '';
  });

  // 1b. Convert {{watch key}} and {{read key}} into clean source references
  out = out.replace(/\{\{(watch|read)\s+([^}\n]+)\}\}/g, (_m, kind, key) => {
    const label = key.trim().replace(/-/g, ' ');
    return `${kind === 'watch' ? 'Watch' : 'Read'}: *${label}*`;
  });

  // 1c. Strip any remaining {{...}} directives safely
  out = out.replace(/\{\{[^}\n]+\}\}/g, '');

  // 2. Convert ::: type Title ... ::: blocks into <aside class="inf-box inf-box--type">
  out = out.replace(/^:::\s*([a-zA-Z0-9_-]+)(?:[ \t]+([^\n]*))?\n([\s\S]*?)^:::\s*$/gm, (_m, kind, title, inner) => {
    const cleanKind = kind.toLowerCase();
    const labelText = title?.trim()
      ? `${cleanKind === 'stat' ? title.trim() : `${cleanKind[0].toUpperCase() + cleanKind.slice(1)} · ${title.trim()}`}`
      : cleanKind[0].toUpperCase() + cleanKind.slice(1);
    const labelClass = cleanKind === 'stat' ? 'inf-box__stat' : 'inf-box__label';
    return `\n<aside class="inf-box inf-box--${cleanKind}">\n\n<p class="${labelClass}">${labelText}</p>\n\n${inner.trim()}\n\n</aside>\n`;
  });

  // 3. Convert ==highlight== to <mark class="inf-mark">highlight</mark>
  out = out.replace(/==([^=\n]+)==/g, '<mark class="inf-mark">$1</mark>');

  // 4. Convert [[slug|label]] and [[term]] into glossary links
  out = out.replace(/\[\[([^\]|\n]+)\|([^\]\n]+)\]\]/g, (_m, slug, label) => {
    return `[${label.trim()}](/inference/glossary/#term-${slug.trim().toLowerCase()})`;
  });
  out = out.replace(/\[\[([^\]\n]+)\]\]/g, (_m, term) => {
    const slug = term.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `[${term.trim()}](/inference/glossary/#term-${slug})`;
  });

  // 5. Convert academic [@cite-a; @cite-b] into clean readable parentheticals
  out = out.replace(/\[@([^\]]+)\]/g, (_m, cites) => {
    const clean = cites
      .split(';')
      .map((c) =>
        c
          .trim()
          .replace(/^@/, '')
          .split('-')
          .map((w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
          .join(' ')
      )
      .join('; ');
    return `(${clean})`;
  });

  // 6. Strip footnotes ^[note] into clean inline parentheticals
  out = out.replace(/\^\[([^\]]+)\]/g, ' ($1)');

  // 7. Convert display math $$...$$ into clean readable equation blocks
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_m, expr) => {
    const cleaned = cleanLatexMath(expr);
    return `\n<p class="inf-eq"><code>${cleaned}</code></p>\n`;
  });

  return out.trim() + '\n';
}

let written = 0;
let skipped = 0;

for (let i = 0; i < units.length; i++) {
  const u = units[i];
  if (PRESERVE_SLUGS.has(u.id)) {
    skipped++;
    continue;
  }
  const srcPath = join(CHAPTERS_DIR, `${u.id}.md`);
  if (!existsSync(srcPath)) {
    console.warn(`Missing chapter source for ${u.id}: ${srcPath}`);
    continue;
  }

  const raw = readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n');
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!fmMatch) {
    console.warn(`Skipping ${u.id}: invalid frontmatter`);
    continue;
  }
  const fm = fmMatch[1];
  const body = convertBody(fmMatch[2]);

  const hookMatch = fm.match(/^hook:\s*(?:"([\s\S]*?)"|([^\n]+))/m);
  const hook = (hookMatch?.[1] ?? hookMatch?.[2] ?? u.questions?.[0] ?? u.deck).replace(/\s+/g, ' ').trim();
  const wave = WAVE_BY_TRACK[u.trackId] ?? 5;
  const order = i + 1;
  const readingTime = estimateReadingTime(body);

  const outMd = `---
title: ${escYaml(u.title)}
unitNumber: ${escYaml(u.unitNumber)}
part: ${escYaml(`${u.partId.toUpperCase().replace(/^P/, 'Part ')} · ${u.partTitle}`)}
track: ${escYaml(u.trackLabel)}
accent: ${escYaml(u.accent)}
deck: ${escYaml(u.deck)}
hook: ${escYaml(hook)}
readingTime: ${escYaml(readingTime)}
order: ${order}
indexWave: ${wave}
---
${body}`;

  writeFileSync(join(OUT_DIR, `${u.id}.md`), outMd, 'utf8');
  written++;
}

console.log(`import-inference: preserved ${skipped} wave-1 units, wrote ${written} units.`);
