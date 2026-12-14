// Shared helpers for the blog-to-social queue: parse/serialize queue files and lint copy.
// No dependencies, so it runs anywhere Node 20+ runs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SOCIAL_DIR = path.dirname(fileURLToPath(import.meta.url));
export const QUEUE_DIR = path.join(SOCIAL_DIR, "queue");
export const config = JSON.parse(fs.readFileSync(path.join(SOCIAL_DIR, "config.json"), "utf8"));
export const PLATFORMS = ["linkedin", "x", "threads", "bluesky", "substack"];
// A line holding only this separates posts in a thread.
export const POST_SEP = "+++";

// ---------- queue file format ----------
// ---
// key: value            (values are JSON when they parse as JSON, else plain strings)
// ---
// ## linkedin
// text...
// ## x
// post 1
// +++
// post 2
export function parseQueueFile(src) {
  const m = src.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error("missing frontmatter");
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    const k = line.slice(0, i).trim();
    const raw = line.slice(i + 1).trim();
    try { meta[k] = JSON.parse(raw); } catch { meta[k] = raw; }
  }
  const platforms = {};
  let current = null;
  let buf = [];
  const flush = () => {
    if (!current) return;
    const posts = buf.join("\n").split(/^\s*\+\+\+\s*$/m)
      .map((p) => p.trim()).filter(Boolean);
    platforms[current] = posts;
  };
  for (const line of m[2].split("\n")) {
    const h = line.match(/^##\s+([a-z_]+)\s*$/);
    if (h) { flush(); current = h[1]; buf = []; continue; }
    buf.push(line);
  }
  flush();
  return { meta, platforms };
}

export function serializeQueueFile({ meta, platforms }) {
  const fm = Object.entries(meta)
    .map(([k, v]) => `${k}: ${typeof v === "string" && !/^[\[{"]|^(true|false|null|-?\d)/.test(v) ? v : JSON.stringify(v)}`)
    .join("\n");
  const body = PLATFORMS.filter((p) => platforms[p]?.length)
    .map((p) => `## ${p}\n\n${platforms[p].join(`\n\n${POST_SEP}\n\n`)}\n`)
    .join("\n");
  return `---\n${fm}\n---\n\n${body}`;
}

export function listQueueFiles() {
  if (!fs.existsSync(QUEUE_DIR)) return [];
  return fs.readdirSync(QUEUE_DIR).filter((f) => f.endsWith(".md")).sort()
    .map((f) => path.join(QUEUE_DIR, f));
}

// ---------- lint ----------
// Hard fails block the file. Review flags let it through but force a human to approve it.
const SLOP = [
  "delve", "game-changer", "game changer", "unlock", "unleash", "revolutionis", "revolutioniz",
  "landscape", "tapestry", "testament to", "navigate the", "navigating the", "fast-paced",
  "here's the thing", "let that sink in", "buckle up", "secret sauce", "supercharge",
  "seamless", "robust", "leverage", "in today's", "ever-evolving", "elevate", "harness the power",
  "dive into", "deep dive into", "it's important to note", "in conclusion", "a must-read",
  "thrilled to", "excited to share", "humbled", "i'm proud to announce",
];
const BAIT = [
  /\bagree\?/i, /comment\s+["']?yes/i, /repost if/i, /follow (me )?for more/i, /drop a .{1,12} below/i,
  /\bthoughts\?\s*$/i, /like if you/i, /tag someone/i, /link in (the )?(first )?comment/i,
];
const NOT_JUST = /\bit'?s not (just|only) [^.]{1,60}[,;]? it'?s\b/i;
const EMOJI_SPAM = /[\u{1F680}\u{1F447}\u{2705}\u{1F525}\u{1F4A1}\u{1F449}\u{2728}]/u;
const FIRM = "(visa|mastercard|amex|american express|discover|jpmorgan|chase|citi|hsbc|hdfc|icici|sbi|axis bank|paypal|stripe|razorpay)";
const NAMED_FIRM = new RegExp(`\\b${FIRM}\\b`, "i");
const SPEAKS_FOR = new RegExp(`\\b(at ${FIRM},? (we|our)|${FIRM} (uses|is using|built|told|internally)|our team at|at my (employer|company|firm)|where i work)\\b`, "i");
const FINANCE = /\b(visa|mastercard|card issuer|credit card|payments? network|lender|lending|nbfc|bank(s|ing)?|fintech|rbi|credit risk|underwriting)\b/i;
const SECRET = /\b(confidential|internal (doc|deck|memo|tool|data)|under nda|not public yet)\b/i;

export function lintCopy(file) {
  const { meta, platforms } = file;
  const errors = [];
  const review = [];
  for (const p of PLATFORMS) {
    const posts = platforms[p];
    const cfg = config.platforms[p];
    if (!cfg?.enabled) continue;
    if (!posts?.length) { errors.push(`${p}: missing section`); continue; }
    const [minPosts, maxPosts] = cfg.threadPosts ?? [1, 1];
    if (posts.length < minPosts || posts.length > maxPosts) errors.push(`${p}: ${posts.length} posts (allowed ${minPosts}-${maxPosts})`);
    const all = posts.join("\n");
    posts.forEach((t, i) => {
      if ([...t].length > cfg.maxChars) errors.push(`${p}[${i + 1}]: ${[...t].length} chars > ${cfg.maxChars}`);
    });
    if (cfg.targetChars) {
      const n = [...all].length;
      if (n < cfg.targetChars[0] * 0.7 || n > cfg.targetChars[1] * 1.4) review.push(`${p}: ${n} chars, outside target ${cfg.targetChars.join("-")}`);
    }
    const lower = all.toLowerCase();
    for (const w of SLOP) if (lower.includes(w)) errors.push(`${p}: slop word "${w}"`);
    for (const r of BAIT) if (r.test(all)) errors.push(`${p}: engagement bait ${r}`);
    if (NOT_JUST.test(all)) errors.push(`${p}: "it's not just X, it's Y" construction`);
    if (/[—]/.test(all)) errors.push(`${p}: em dash`);
    if (EMOJI_SPAM.test(all)) errors.push(`${p}: emoji from the slop set`);
    const tags = all.match(/(^|\s)#[A-Za-z]\w+/g) ?? [];
    if ((p === "x" || p === "threads") && tags.length) errors.push(`${p}: hashtags are not used on ${p}`);
    if (tags.length > 3) errors.push(`${p}: ${tags.length} hashtags (max 3)`);
    const lines = all.split("\n").filter((l) => l.trim());
    let run = 0, worst = 0;
    for (const l of lines) { run = l.trim().length < 70 && !/^[-*\d]/.test(l.trim()) ? run + 1 : 0; worst = Math.max(worst, run); }
    if (p === "linkedin" && worst > 5) review.push(`${p}: ${worst} short one-liners in a row (broetry)`);
    if (SPEAKS_FOR.test(all)) errors.push(`${p}: implies speaking for or about a company's internals`);
    else if (NAMED_FIRM.test(all)) review.push(`${p}: names a financial firm`);
    if (SECRET.test(all)) errors.push(`${p}: mentions confidential or internal material`);
    if (FINANCE.test(all)) review.push(`${p}: financial-services topic (employer guardrail)`);
  }
  if (meta.url && !Object.values(platforms).flat().some((t) => t.includes(meta.url))) {
    review.push("no platform links the post");
  }
  return { errors, review: [...new Set(review)] };
}
