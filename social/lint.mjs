#!/usr/bin/env node
// Lint queued social copy. Usage: node social/lint.mjs [--write] [files...]
// Exit 1 if any file has hard errors. With --write, records the result in each file's frontmatter:
//   status: blocked (errors) | needs-review (flags) | ready (clean), unless already sent.
import fs from "node:fs";
import { listQueueFiles, parseQueueFile, serializeQueueFile, lintCopy } from "./lib.mjs";

const args = process.argv.slice(2);
const write = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
const targets = files.length ? files : listQueueFiles();
let failed = 0;

for (const f of targets) {
  let file;
  try { file = parseQueueFile(fs.readFileSync(f, "utf8")); }
  catch (e) { console.log(`FAIL ${f}: ${e.message}`); failed++; continue; }
  if (file.meta.status === "sent") continue;
  const { errors, review } = lintCopy(file);
  const tag = errors.length ? "FAIL" : review.length ? "REVIEW" : "OK";
  console.log(`${tag.padEnd(6)} ${f}`);
  for (const e of errors) console.log(`   error  ${e}`);
  for (const r of review) console.log(`   review ${r}`);
  if (errors.length) failed++;
  if (write) {
    file.meta.status = errors.length ? "blocked" : review.length ? "needs-review" : "ready";
    file.meta.lint = [...errors.map((e) => `error: ${e}`), ...review.map((r) => `review: ${r}`)];
    fs.writeFileSync(f, serializeQueueFile(file));
  }
}
process.exit(failed ? 1 : 0);
