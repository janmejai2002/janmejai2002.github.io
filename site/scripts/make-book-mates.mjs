/**
 * Which three answers go with each article, for the book offer at its end.
 * Made from the book page's own list, so the two can never disagree.
 *
 *   node scripts/make-book-mates.mjs <path to the book page's list.json>
 *
 * Run it again whenever that list is rebuilt. An article that isn't in the list
 * yet shows no offer, so a late run hides the offer and never breaks a page.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Free to read, and kept out of the offer for now. */
export const HOLD = ['prompt-caching-scheduled-agent-savings', 'how-this-blog-builds-itself', 'ai-latency-ttft-for-product-teams'];

export function matesFrom(list, hold = HOLD) {
  const out = {};
  for (const row of [...list].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const mates = [...row[10]].sort((a, b) => b[1] - a[1]).map(([i]) => list[i]?.[0]).filter((s) => s && s !== row[0] && !hold.includes(s)).slice(0, 3);
    const work = row[5] === 'decide' || row[5] === 'build' ? { work: 1 } : {};
    if (mates.length === 3 && !hold.includes(row[0])) out[row[0]] = { with: mates, ...work };
    else if (work.work) out[row[0]] = { with: [], ...work };
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = matesFrom(JSON.parse(readFileSync(process.argv[2], 'utf8')));
  const rows = Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  writeFileSync(new URL('../src/data/book-mates.json', import.meta.url), `{\n${rows.join(',\n')}\n}\n`);
  console.log(`${rows.length} articles, ${Object.values(out).filter((v) => v.work).length} of them for people at work`);
}
