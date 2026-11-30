/**
 * Rewrites HAST text nodes containing `&` or `>` into `raw` HTML nodes with
 * `&`, `<`, and `>` entity-escaped (`&amp;`, `&lt;`, `&gt;`), so the HTML
 * serializer cannot emit raw `&` or `>` characters that fail `no-raw-characters`.
 *
 * Astro's markdown pipeline appends `rehype-raw` after user `rehypePlugins`,
 * which would re-parse `raw` nodes back into `text` nodes before serialization.
 * When attached to a unified processor with a compiler (`rehype-stringify`),
 * we wrap `processor.compiler` once so escaping runs on the final HAST tree
 * immediately before serialization (after `rehype-raw`), while still working
 * as a standard transformer when no compiler is present.
 *
 * Skips `<script>` and `<style>` elements whose contents are raw text in HTML5
 * and must not have character references encoded.
 */
const RAW_TEXT_TAGS = new Set(['script', 'style']);
const WRAPPED_COMPILER = Symbol('rehypeEscapeTextCompilerWrapped');

function visit(node) {
  if (!node || !Array.isArray(node.children)) return;
  if (node.type === 'element' && RAW_TEXT_TAGS.has(node.tagName)) return;

  node.children = node.children.map((child) => {
    if (child.type === 'text') {
      if (!child.value.includes('&') && !child.value.includes('>')) {
        return child;
      }
      return {
        type: 'raw',
        value: child.value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;'),
      };
    }
    if (child.type === 'element') {
      visit(child);
    }
    return child;
  });
}

export function rehypeEscapeText() {
  const processor = this;
  return (tree) => {
    if (processor && typeof processor.compiler === 'function') {
      if (!processor.compiler[WRAPPED_COMPILER]) {
        const origCompiler = processor.compiler;
        const wrappedCompiler = function (finalTree, file) {
          visit(finalTree);
          return origCompiler.call(this, finalTree, file);
        };
        wrappedCompiler[WRAPPED_COMPILER] = true;
        processor.compiler = wrappedCompiler;
      }
      return;
    }
    visit(tree);
  };
}
