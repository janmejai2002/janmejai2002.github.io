/**
 * Normalizes markdown table semantics for HTML5 and WCAG H63 compliance:
 * - Converts deprecated `align` attributes on <th>/<td> (emitted by remark-gfm
 *   for column alignments like |:---:|) into inline `style="text-align: ..."`.
 * - Ensures every <th> carries a `scope` attribute: `scope="col"` inside <thead>
 *   (or a sectionless table), `scope="row"` inside <tbody> / <tfoot>.
 */
export function rehypeTableSemantics() {
  return (tree) => {
    visit(tree, null);
  };

  function visit(node, tableSection) {
    if (!node || !Array.isArray(node.children)) return;

    for (const child of node.children) {
      if (child.type !== 'element') continue;

      let nextSection = tableSection;
      if (child.tagName === 'table') {
        nextSection = null;
      } else if (child.tagName === 'thead') {
        nextSection = 'thead';
      } else if (child.tagName === 'tbody' || child.tagName === 'tfoot') {
        nextSection = 'tbody';
      } else if (child.tagName === 'th' || child.tagName === 'td') {
        const props = (child.properties ??= {});
        if ('align' in props) {
          const align = props.align;
          delete props.align;
          if (typeof align === 'string' && align.trim()) {
            const value = align.trim().toLowerCase();
            const existing = typeof props.style === 'string' ? props.style.trim() : '';
            if (!existing) {
              props.style = `text-align: ${value}`;
            } else if (!/(?:^|;)\s*text-align\s*:/i.test(existing)) {
              props.style = existing.endsWith(';')
                ? `${existing} text-align: ${value}`
                : `${existing}; text-align: ${value}`;
            }
          }
        }
        if (child.tagName === 'th' && !props.scope) {
          props.scope = tableSection === 'tbody' ? 'row' : 'col';
        }
      }

      visit(child, nextSection);
    }
  }
}
