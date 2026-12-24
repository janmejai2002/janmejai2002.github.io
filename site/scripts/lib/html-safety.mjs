/**
 * What an article body may contain, as an allow-list.
 *
 * Drafts are written by a model that reads the open web, and they publish with
 * nobody looking. Markdown lets raw HTML through, so without this check a
 * <script>, a form or a javascript: link in a draft would go live as written.
 *
 * The markdown is parsed the way Astro parses it and the resulting tree is
 * checked. Do not replace this with patterns over the source: entities,
 * reference links, odd whitespace and unclosed code marks all get past those.
 */
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';

const words = (s) => new Set(s.split(/\s+/).filter(Boolean));

const TAGS = words(`
  p h1 h2 h3 h4 h5 h6 ul ol li a strong em b i del s sub sup small mark abbr br hr
  blockquote q cite code pre kbd table thead tbody tfoot tr th td caption
  div section figure figcaption input
  svg g title desc text tspan rect circle ellipse line path polygon polyline
  defs marker lineargradient radialgradient stop
`);

// Compared in lower case with the dashes removed, because the parser reports
// some names as written and some in camelCase.
const ATTRS = words(`
  id class classname href title lang dir align colspan rowspan scope start type checked disabled role
  viewbox xmlns width height x y x1 y1 x2 y2 dx dy cx cy r rx ry d points transform preserveaspectratio
  fill fillopacity fillrule stroke strokewidth strokeopacity strokedasharray strokelinecap strokelinejoin opacity
  fontfamily fontsize fontweight fontstyle textanchor texttransform letterspacing dominantbaseline
  offset stopcolor stopopacity gradientunits gradienttransform markerwidth markerheight markerunits
  markerstart markermid markerend refx refy orient
`);
const ATTR_PREFIXES = ['aria', 'datafootnote'];

// A class can hide text or imitate part of the site, so only the ones articles use.
const CLASSES = /^(?:tldr|diagram|language-[\w+#.-]+|contains-task-list|task-list-item|footnotes|sr-only|data-footnote-backref)$/;

const parser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw);

/** Only web and mail links, and links within the site. Browsers ignore control characters and spaces, so drop them first. */
export function isSafeUrl(url) {
  const u = String(url ?? '').replace(/[\u0000-\u0020\u007f-\u00a0]/g, '');
  const scheme = u.match(/^([^/?#:]*):/)?.[1];
  return scheme === undefined || /^(?:https?|mailto)$/i.test(scheme);
}

/**
 * @param {string} markdown  an article body, without frontmatter
 * @returns {{ what: string, offset: number }[]}  everything that is not allowed
 */
export function unsafeHtml(markdown) {
  const found = [];
  const visit = (node, offset) => {
    offset = node.position?.start?.offset ?? offset;
    if (node.type === 'element') {
      const tag = node.tagName.toLowerCase();
      const props = node.properties ?? {};
      const add = (what) => found.push({ what, offset });
      if (!TAGS.has(tag)) add(`<${tag}>`);
      if (tag === 'input' && props.type !== 'checkbox') add('<input>');
      for (const [name, value] of Object.entries(props)) {
        const key = name.toLowerCase().replace(/[-:]/g, '');
        if (!ATTRS.has(key) && !ATTR_PREFIXES.some((p) => key.startsWith(p))) add(`${name} on <${tag}>`);
        else if (key === 'href' && !isSafeUrl(value)) add(`a link that is not http, https or mailto`);
        else if (key === 'classname' || key === 'class')
          for (const c of [value].flat().join(' ').split(/\s+/)) if (c && !CLASSES.test(c)) add(`class "${c}" on <${tag}>`);
      }
    }
    for (const child of node.children ?? []) visit(child, offset);
  };
  visit(parser.runSync(parser.parse(markdown)), 0);
  return found;
}
