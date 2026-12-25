// Counts one visit to this page: where it came from, how far it got, what was pressed.
// No cookies. Nothing typed is ever read. The visit's random number lives in memory and is gone when the page closes.
(() => {
  const me = document.currentScript, to = me?.dataset.to;
  const OFF = "nosteps", store = (f) => { try { return f(localStorage) } catch { return null } };
  const leave = document.querySelector("[data-nosteps]");
  const mark = () => { if (leave) leave.textContent = store(s => s[OFF]) ? "Your steps aren’t counted" : "Don’t count my steps" };
  let off = !!store(s => s[OFF]);
  if (location.hash === "#nosteps") { store(s => s[OFF] = "1"); off = true }
  if (leave) { mark(); leave.addEventListener("click", () => { if (off) { store(s => s.removeItem(OFF)); off = false } else { store(s => s[OFF] = "1"); off = true } mark() }) }

  // Stay out where the visitor's browser asks for it, for robots, and for clocks set to Europe, where the law asks for consent first.
  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "" } catch { return "" } })();
  const europe = /^(Europe|Arctic)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|^Asia\/(Nicosia|Famagusta)|^Indian\/(Reunion|Mayotte)|^America\/(Martinique|Guadeloupe|Cayenne|Marigot)/;
  if (!to || off || navigator.webdriver && !me.dataset.test || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || europe.test(zone)) return;

  const parts = [...document.querySelectorAll("[data-title][id]")]; if (!parts.length) return;
  const TAGS = { "ig-reel": "instagram", "ig-bio": "instagram", "ig-story": "instagram", "li-post": "linkedin", "li-profile": "linkedin", "x-post": "x", "bsky-post": "other", "nudge-me": "other", friends: "friends" };
  const tag = (() => { const t = new URLSearchParams(location.search).get("from") || ""; return Object.hasOwn(TAGS, t) ? t : "" })();
  const src = (() => {
    if (tag) return TAGS[tag];
    let h = ""; try { h = document.referrer ? new URL(document.referrer).hostname : "" } catch {}
    const ua = navigator.userAgent, is = d => h === d || h.endsWith("." + d);
    if (is("instagram.com") || /Instagram/.test(ua)) return "instagram";
    if (is("linkedin.com") || is("lnkd.in") || h === "com.linkedin.android" || /LinkedInApp/.test(ua)) return "linkedin";
    if (is("t.co") || is("x.com") || is("twitter.com")) return "x";
    if (is("whatsapp.com") || h === "com.whatsapp") return "whatsapp";
    if (/(^|\.)(google|bing|duckduckgo|ecosia|yahoo|brave)\./.test(h)) return "search";
    return !h || is("janmejai.in") ? "direct" : "other";
  })();
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
  const least = Math.min(screen.width, screen.height), size = least < 600 ? "phone" : least < 1000 && matchMedia("(pointer:coarse)").matches ? "tablet" : "computer";
  const own = document.documentElement.dataset.part, first = parts.find(p => p.id === own) || parts[0];
  const held = {}, did = { idle: 0, ended: 0, ig: 0, mail: 0, talk: 0, share: 0 };
  let part = first.id, last = first.id, on = 0, secs = 0, quiet = 0, still = 0, idlesecs = 0, idling = false, throws = 0, sent = 0, wait = 3, lastSay = "";

  const say = () => {
    if (off || sent > 70) return;
    const m = JSON.stringify({ v: 1, id, src, tag, size, start: first.id, last, secs: Math.min(7200, Math.round(secs)), still: Math.min(120, Math.round(still)), idlesecs: Math.min(3600, Math.round(idlesecs)), throws: Math.min(99, throws), ...did, parts: Object.fromEntries(Object.entries(held).map(([k, s]) => [k, Math.min(7200, Math.round(s))])) });
    if (m === lastSay) return; lastSay = m; sent++; wait = 20;
    // The visit must never slow, break or worry the page, so every failure is swallowed.
    try { fetch(to, { method: "POST", mode: "no-cors", credentials: "omit", referrerPolicy: "origin", keepalive: true, headers: { "content-type": "text/plain" }, body: m }).catch(() => {}) } catch {}
  };
  const soon = () => { wait = Math.min(wait, 1) };
  const eye = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && e.target.id !== part) { part = e.target.id; on = 0 } }, { rootMargin: "-50% 0px -50% 0px" });
  parts.forEach(p => eye.observe(p));

  let then = performance.now();
  setInterval(() => {
    const now = performance.now(), d = Math.min(2, (now - then) / 1000); then = now;
    if (document.hidden || quiet > 120) return;         // a page left open is not a visit
    secs += d; quiet += d; on += d; still = Math.max(still, quiet); if (idling) idlesecs += d;
    if (on > 1) { last = part; held[part] = (held[part] || 0) + d }   // flying past is not reading
    if ((wait -= d) <= 0) say();
  }, 1000);
  const moved = () => { quiet = 0 };
  for (const e of ["scroll", "pointerdown", "pointermove", "touchmove", "keydown", "wheel"]) addEventListener(e, moved, { passive: true, capture: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) say(); else { quiet = 0; then = performance.now() } });
  addEventListener("pagehide", say);

  document.addEventListener("click", e => {
    const a = e.target.closest?.("a[href],button"); if (!a) return;
    const h = a.getAttribute("href") || "";
    if (/^https:\/\/(www\.)?instagram\.com\/heynudgeme\b/i.test(h)) did.ig = 1;
    else if (/^mailto:/i.test(h) || a.id === "copymail") did.mail = 1;
    else if (a.matches("[data-talk]")) did.talk = 1;
    else if (a.id === "share" || a.id === "brag") did.share = 1;
    else if (a.closest(".throws")) { throws++; return soon() }
    else return;
    say();
  }, true);
  const brag = document.getElementById("brag");
  if (brag) new MutationObserver(() => { if (!brag.hidden) { did.ended = 1; soon() } }).observe(brag, { attributes: true, attributeFilter: ["hidden"] });
  // The page says when its still-screen animation starts and stops.
  document.addEventListener("jm:idle", e => { idling = e.detail === "start"; if (idling) { did.idle = 1; soon() } });
})();
