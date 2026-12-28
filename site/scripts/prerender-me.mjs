/**
 * Writes the text that /me/ builds with JavaScript into its HTML as well.
 *
 * ChatGPT, Claude, Perplexity and most AI readers don't run scripts, so the
 * projects, the smaller experiments and "The short version" were empty for them.
 * The page's own script replaces these lines with the same lines, so nothing
 * looks different to a visitor.
 *
 *   node scripts/prerender-me.mjs          # write site/public/me/index.html
 *   node scripts/prerender-me.mjs --check  # fail if it is out of date
 *
 * Run it after any change to the page. Part pages (/me/cordis/ and so on) are
 * filled too, when they exist; their titles and canonicals are left alone.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const check = args.includes('--check');
const root = resolve(args.find((a) => !a.startsWith('--')) ?? join(dirname(fileURLToPath(import.meta.url)), '../public/me'));

/** The JSON array assigned to NAME in the page's script. */
function readArray(html, name) {
  const at = html.search(new RegExp(`\\b${name}=\\[`));
  if (at < 0) throw new Error(`prerender-me: ${name} not found`);
  const start = html.indexOf('[', at);
  let depth = 0;
  let quoted = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (quoted) {
      if (c === '\\') i++;
      else if (c === '"') quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) return JSON.parse(html.slice(start, i + 1));
  }
  throw new Error(`prerender-me: ${name} never ends`);
}

/** A project or experiment with an empty url is shown without a link. */
/** The small experiments: name and link, read from the E array's own source. */
function readSmall(html) {
  const at = html.indexOf('E=[[()=>pic("scissors")');
  const end = html.indexOf('],bx=$("deckbox")', at);
  if (at < 0 || end < 0) throw new Error('prerender-me: the small experiments moved');
  const rows = [...html.slice(at, end + 1).matchAll(/,"([^"]+)","([^"]+)","([^"]*)"\]/g)];
  return rows.map(([, name, , url]) => ({ name, url }));
}

function fill(html, open, close, inner) {
  const at = html.indexOf(open);
  if (at < 0) throw new Error(`prerender-me: no ${open}`);
  const from = at + open.length;
  return html.slice(0, from) + inner + html.slice(html.indexOf(close, from));
}

function schema(projects) {
  const person = {
    '@type': 'Person',
    '@id': 'https://janmejai.in/#person',
    name: 'Janmejai Singh Minhas',
    alternateName: ['Janmejai Singh', 'Janmejai Minhas'],
    url: 'https://janmejai.in/about/',
    affiliation: { '@type': 'CollegeOrUniversity', name: 'XLRI' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Panjab University' },
    sameAs: ['https://linkedin.com/in/janmejai', 'https://github.com/janmejai2002', 'https://orcid.org/0000-0003-2341-7872'],
  };
  const page = {
    '@type': 'ProfilePage',
    '@id': 'https://janmejai.in/me/',
    url: 'https://janmejai.in/me/',
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: 'en',
    isPartOf: { '@id': 'https://janmejai.in/#website' },
    mainEntity: { '@id': person['@id'] },
    hasPart: projects.map((p) => ({ '@type': 'CreativeWork', name: p.link.replace(/^(Open|Read) /, ''), ...(p.url ? { url: p.url } : {}), creator: { '@id': person['@id'] } }))
      .map((w) => (w.name === 'its old site' ? { ...w, name: 'Runbay' } : w.name === 'the auction' ? { ...w, name: 'XLRI × CII Yi Silent Auction 2026' } : w)),
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [person, page] }).replace(/</g, '\\u003c');
}

const TITLE = 'Janmejai Singh Minhas: things I’ve built with AI';
const DESCRIPTION =
  'What Janmejai Singh Minhas has built with AI since 2020: Cordis, Runbay, DeckPilot, the free book INFERENCE, and a laptop that learned to see a hand.';

function build(html, isTop) {
  const projects = readArray(html, 'PROJECTS');
  const path = readArray(html, 'PATH');
  const small = readSmall(html);
  if (small.length !== 7) throw new Error(`prerender-me: read ${small.length} small experiments, expected 7`);

  // Same templates as the page's own script.
  html = fill(html, 'data-title="Things I built to find out.">', '</section>',
    projects.map((p) => `<div class="cap" id="${p.id}"><div><h3>${p.ask}</h3><p>${p.say}</p>${p.url ? `<a href="${p.url}">${p.link}</a>` : ''}</div></div>`).join(''));
  html = fill(html, '<ul id="small">', '</ul>', small.map((x) => `<li>${x.url ? `<a href="${x.url}">${x.name}</a>` : `<span>${x.name}</span>`}<small></small></li>`).join(''));
  html = fill(html, '<ul id="path">', '</ul>',
    path.map(([y, t, s]) => `<li><time>${y}</time><div>${t}${s ? `<small>${s}</small>` : ''}</div></li>`).join(''));
  if (!isTop) return html;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${DESCRIPTION}">`)
    .replace(/<!-- found:start -->[\s\S]*?<!-- found:end -->\n/, '');
  const found = [
    '<!-- found:start -->',
    '<meta name="author" content="Janmejai Singh Minhas">',
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
    `<meta property="og:description" content="${DESCRIPTION}">`,
    '<meta property="og:site_name" content="janmejai.in">',
    '<meta property="og:image:alt" content="A hand on black, one half drawn in white dots and the other half in big pixels.">',
    `<script type="application/ld+json">${schema(projects)}</script>`,
    '<!-- found:end -->',
    '',
  ].join('\n');
  return html.replace('<meta name="twitter:card"', () => `${found}<meta name="twitter:card"`);
}

const files = [join(root, 'index.html'), ...readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory()).map((d) => join(root, d.name, 'index.html')).filter(existsSync)];
let stale = 0;
for (const file of files) {
  const before = readFileSync(file, 'utf8');
  if (!before.includes('PROJECTS=[')) continue;
  const after = build(before, file === files[0]);
  if (after === before) continue;
  stale++;
  if (!check) writeFileSync(file, after);
}
if (check && stale) {
  console.error(`prerender-me: ${stale} page(s) out of date. Run node scripts/prerender-me.mjs`);
  process.exit(1);
}
console.log(`prerender-me: ${files.length} pages read, ${stale} ${check ? 'out of date' : 'updated'}`);
