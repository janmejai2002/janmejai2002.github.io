#!/usr/bin/env node
// Send linted queue files to Typefully, one draft per platform.
//   status: ready     -> platforms with autopublish:true are scheduled ("next-free-slot");
//                        the rest (LinkedIn, Substack) land as drafts for you to approve in Typefully.
//   status: approved  -> same as ready (set this by hand after reviewing a needs-review file).
//   status: needs-review / blocked -> nothing is sent.
// Needs TYPEFULLY_API_KEY and a social set id (config.typefully.socialSetId or TYPEFULLY_SOCIAL_SET_ID).
// Without them it prints what it would do and exits 0. --dry-run forces that.
import fs from "node:fs";
import { config, listQueueFiles, parseQueueFile, serializeQueueFile, lintCopy, PLATFORMS } from "./lib.mjs";

const API = "https://api.typefully.com/v2";
const key = process.env.TYPEFULLY_API_KEY;
const setId = process.env.TYPEFULLY_SOCIAL_SET_ID || config.typefully.socialSetId;
const dry = process.argv.includes("--dry-run") || !key || !setId;
if (dry) console.log(`Dry run (${!key ? "no TYPEFULLY_API_KEY" : !setId ? "no social set id" : "--dry-run"}). Nothing is sent.`);

async function createDraft(platform, posts, title, schedule) {
  const body = {
    platforms: { [platform]: { enabled: true, posts: posts.map((text) => ({ text })) } },
    draft_title: `${title} (${platform})`,
    tags: ["blog-to-social"],
  };
  if (schedule) body.publish_at = schedule;
  if (dry) return { id: "dry-run", body };
  const res = await fetch(`${API}/social-sets/${setId}/drafts`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${platform}: HTTP ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

let changed = 0;
let failures = 0;
for (const f of listQueueFiles()) {
  const file = parseQueueFile(fs.readFileSync(f, "utf8"));
  const { meta, platforms } = file;
  if (!["ready", "approved"].includes(meta.status)) continue;
  const { errors } = lintCopy(file);
  if (errors.length) { console.log(`skip ${f}: lint errors`); continue; }
  const sent = meta.typefully ?? {};
  for (const p of PLATFORMS) {
    const cfg = config.platforms[p];
    if (!cfg?.enabled || !platforms[p]?.length || sent[p]) continue;
    const schedule = cfg.autopublish ? config.typefully.schedule : null;
    try {
      const d = await createDraft(p, platforms[p], meta.title ?? meta.slug, schedule);
      console.log(`${dry ? "would send" : "sent"} ${meta.slug} -> ${p} (${schedule ? "scheduled " + schedule : "draft for approval"})`);
      if (!dry) sent[p] = d.id ?? true;
    } catch (e) { console.log(`ERROR ${meta.slug}: ${e.message}`); failures++; }
  }
  if (!dry) {
    meta.typefully = sent;
    if (PLATFORMS.every((p) => !config.platforms[p]?.enabled || !platforms[p]?.length || sent[p])) meta.status = "sent";
    fs.writeFileSync(f, serializeQueueFile(file));
    changed++;
  }
}
console.log(`${changed} file(s) updated, ${failures} failure(s).`);
process.exit(failures ? 1 : 0);
