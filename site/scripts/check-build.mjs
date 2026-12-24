/**
 * Post-build assertions against the emitted HTML.
 *
 * These exist because of a real failure: a blank line inside a raw <svg> block
 * in markdown terminates the CommonMark HTML block, so the rest of the SVG gets
 * re-parsed as an indented code block. The page still had a <figure class="diagram">
 * containing a valid <svg> with the right viewBox, so every structural check
 * passed while three quarters of each drawing was rendering as visible source.
 *
 * The lesson generalised: assert on content, not on containers.
 *
 *   node scripts/check-build.mjs
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unsafeHtml } from './lib/html-safety.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const failures = [];
// Structured copy of every failure, keyed to the article it belongs to, so the
// publish workflow can quarantine just that article (scripts/quarantine-build.mjs).
// Codes are the failure codes in site/harness/registry.mjs.
const report = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) check(p, readFileSync(p, 'utf8'));
  }
}

function check(path, html) {
  const rel = relative(dist, path);
  const slug = rel.match(/^blog[\\/]([^\\/]+)[\\/]index\.html$/)?.[1] ?? null;
  const fail = (msg, code = 'G-BUILD') => {
    failures.push(`${rel}: [${code}] ${msg}`);
    report.push({ rel, slug, code, message: msg });
  };

  // Redirect stubs are not pages; none of the content assertions apply.
  if (/http-equiv="refresh"/i.test(html.slice(0, 500))) return;

  // 0. The gate checks a draft before it is written; this checks the file that
  // was built, so nothing added after the gate can bring in scripts or forms.
  if (slug) {
    let source = null;
    try { source = readFileSync(join(dist, '..', 'src', 'content', 'blog', `${slug}.md`), 'utf8'); } catch {} // a redirect or index, not an article
    const unsafe = source ? unsafeHtml(source.replace(/^---\r?\n[\s\S]*?\n---\r?\n/, '')) : [];
    if (unsafe.length) fail(`HTML that articles may not contain: ${[...new Set(unsafe.map((u) => u.what))].join(', ')}`, 'G-HTML');
  }

  const body = html.slice(html.search(/<div class="body[ "]/));

  // 1. Escaped markup leaking into prose means a raw HTML block was broken.
  for (const tag of ['svg', 'g>', 'rect', 'figure', 'div']) {
    if (body.includes(`&#x3C;${tag}`) || body.includes(`&lt;${tag}`)) {
      fail(`escaped <${tag} in rendered prose — a raw HTML block was split (check for blank lines inside it)`, 'G-HTML');
    }
  }

  // 2. A diagram that lost its body still parses; count what is actually drawn.
  const figures = html.match(/<figure class="diagram">[\s\S]*?<\/figure>/g) ?? [];
  figures.forEach((fig, i) => {
    const texts = (fig.match(/<text/g) ?? []).length;
    if (texts < 6) fail(`diagram ${i + 1} has only ${texts} <text> elements — looks truncated`, 'G-HTML');
    if (!/<\/svg>/.test(fig)) fail(`diagram ${i + 1} has no closing </svg>`, 'G-HTML');
  });

  // 3. Diagrams must not hardcode colour; the site has a real dark mode.
  for (const fig of figures) {
    const hard = fig.match(/(?:fill|stroke)="(#[0-9a-f]{3,8}|white|black|rgb\()/gi);
    if (hard) fail(`diagram hardcodes colour: ${[...new Set(hard)].join(', ')}`, 'G-HTML');
  }

  // 4. Social cards were declared but missing once already.
  if (html.includes('twitter:card" content="summary_large_image') && !html.includes('property="og:image"')) {
    fail('declares summary_large_image with no og:image');
  }

  // 4b. ...and the card must be a file this build actually emitted, small
  // enough that WhatsApp (which silently drops previews over ~300 KB) shows it.
  const og = html.match(/property="og:image" content="https:\/\/[^/]+(\/[^"]+)"/)?.[1];
  if (og) {
    const file = join(dist, decodeURI(og));
    let size = -1;
    try { size = statSync(file).size; } catch {}
    if (size < 0) fail(`og:image ${og} was not emitted by the build`);
    else if (size > 300 * 1024) fail(`og:image ${og} is ${Math.round(size / 1024)} KB; WhatsApp drops previews over ~300 KB`);
  }

  // 5. Every content image needs alt text.
  for (const img of html.match(/<img[^>]*>/g) ?? []) {
    if (!/\balt="[^"]+"/.test(img)) fail(`img without alt text: ${img.slice(0, 90)}`, 'G-IMAGE');
  }

  // 6. Exactly one <h1> per page. The pipeline's first run shipped two articles
  // whose body opened with a `# Title` duplicating the frontmatter title the
  // layout already renders — two h1 elements, one a copy of the other. The
  // search-engine verification tokens at the dist root are HTML but not pages.
  const isPage = /(?:^|[\\/])(?:index|404)\.html$/.test(rel);
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (isPage && h1s !== 1) fail(`${h1s} <h1> elements — every page renders exactly one`, 'G-HEADING');

  // 7. Every article opens with the Executive TL;DR plate. The writer prompt
  // requires it, the generator now blocks without it, and this is the backstop
  // that keeps both honest. (rel is dist-relative, e.g. blog/<slug>/index.html.)
  // 7. Every article opens with the Executive TL;DR plate. The writer prompt
  // requires it, the generator now blocks without it, and this is the backstop
  // that keeps both honest. (rel is dist-relative, e.g. blog/<slug>/index.html.)
  if (/^blog[\\/].+[\\/]index\.html$/.test(rel)) {
    if (!html.includes('class="tldr"')) {
      fail('article has no Executive TL;DR plate (<div class="tldr">)', 'G-TLDR');
    }
    // 7b. Every article must have hero artwork
    if (!html.includes('class="plateart"')) {
      fail('article has no hero artwork (<figure class="plateart">)', 'G-ART');
    }
  }

  // 8. No multi-column ASCII tables inside code blocks in article prose.
  // Tables must be authored as standard GFM markdown tables so Astro renders them
  // into styled <table> elements.
  if (/^blog[\\/].+[\\/]index\.html$/.test(rel)) {
    for (const code of body.match(/<pre[^>]*>[\s\S]*?<\/pre>/g) ?? []) {
      if (/\+[-=]{3,}(\+[-=]{3,})+\+/.test(code) && /\|[^|\n]+\|[^|\n]+\|/.test(code)) {
        fail('contains a multi-column ASCII table inside a code block — convert to a standard GFM Markdown table', 'G-ASCII');
      }
    }
  }

  // 8b. Rendered <table> elements must not contain corrupted ASCII flowchart or box artifacts
  if (/^blog[\\/].+[\\/]index\.html$/.test(rel)) {
    for (const tbl of body.match(/<table[^>]*>[\s\S]*?<\/table>/g) ?? []) {
      if (/\+[-=]{5,}|\b[vV]\b.*?\+[-=]+|<td>\s*\+\s*<\/td>/.test(tbl)) {
        fail('contains corrupted ASCII diagram/box artifacts inside a <table> — convert flowcharts to <figure class="diagram"><svg>', 'G-ASCII');
      }
    }
  }

  // 9. Markdown tables must be authored as continuous rows without blank lines,
  // so Astro renders them into <table> rather than raw paragraph text.
  if (/^blog[\\/].+[\\/]index\.html$/.test(rel)) {
    if (/<p>\s*\|(?:[^|\n]+\|){2,}\s*<\/p>/.test(body)) {
      fail('contains unrendered markdown table syntax inside <p> — ensure table rows have no blank lines in between', 'G-TABLE');
    }
  }

  // 10. Visual flows and architectures must be authored as semantic <figure class="diagram"><svg>
  // rather than raw ASCII art flowcharts inside code blocks.
  if (/^blog[\\/].+[\\/]index\.html$/.test(rel)) {
    for (const code of body.match(/<pre[^>]*>[\s\S]*?<\/pre>/g) ?? []) {
      if (
        /[┌├┬┴┐┘┼]/.test(code) ||
        /\[.+\]\s*(?:──+|-->)\s*\[.+\]/.test(code) ||
        /\+[-=]{8,}\+[\s\S]*?\|\s*\n\s+[vV]/.test(code) ||
        /\d+\.\s+[A-Z\s]+:[\s\S]*?\|\s*\n\s+[vV]/.test(code)
      ) {
        fail('contains an ASCII diagram inside a code block — convert to a semantic <figure class="diagram"><svg> element', 'G-ASCII');
      }
    }
  }

  // 11. No uncompiled LaTeX math commands leaking into article body prose.
  // Formulas should be written in clean Unicode/HTML or dedicated formula cards.
  if (/^blog[\\/].+[\\/]index\.html$/.test(rel)) {
    // The last alternative also catches inline math with subscripts/symbols
    // ($N_{max}≤ 6$, $z ∈ R^|V|$), which the old \w-only pattern let through.
    if (/(?:\\sqrt|\\frac|\\approx|\\sum|\\cdot|\$\$(?!\s*\$)|(?<![\$\w])\$[a-zA-Z_\\][^$\n<]{0,40}\$(?![\$\w]))/.test(body)) {
      fail('contains uncompiled LaTeX math syntax in prose — write in clean Unicode/code blocks instead', 'G-LATEX');
    }
  }

  // 11b. Library chapters: no TeX command or {,} separator may reach the reader.
  if (/^inference[\\/]read[\\/].+[\\/]index\.html$/.test(rel)) {
    const words = body.replace(/<(script|style|pre)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    const tex = words.match(/\\[a-zA-Z]{2,}|\{,\}/);
    if (tex) fail(`shows raw maths code ("${tex[0]}") in a Library chapter`, 'G-LATEX');
  }
}

walk(dist);
writeFileSync(join(dist, '..', 'check-build-report.json'), JSON.stringify(report, null, 2) + '\n');

if (failures.length) {
  console.error(`\ncheck-build: ${failures.length} problem(s)\n`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log('check-build: all assertions passed');
