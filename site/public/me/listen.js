// Asks the visitor a question, takes the answer, and notices when something on the page breaks.
// Put <div data-ask="intelligence"></div> (or left, answered, broken) where a question belongs, then load this file with
//   <script defer src="/me/listen.js" data-to="https://hear.janmejai.in"></script>
// Without data-to it does nothing at all, so the page is safe before the switch-on and after a switch-off.
// No cookies. Nothing is sent from a text box until the visitor presses Send.
(() => {
  const me = document.currentScript, to = (me?.dataset.to || "").replace(/\/$/, ""); if (!to) return;
  const boxes = [...document.querySelectorAll("[data-ask]")];
  const ua = navigator.userAgent, has = r => r.test(ua);
  const browser = has(/Instagram/) ? "instagram" : has(/FBAN|FBAV/) ? "facebook" : has(/LinkedInApp/) ? "linkedin" : has(/WhatsApp/) ? "whatsapp" : has(/SamsungBrowser/) ? "samsung" : has(/Firefox|FxiOS/) ? "firefox" : has(/Edg/) ? "edge" : has(/Chrome|CriOS/) ? "chrome" : has(/Safari/) ? "safari" : "other";
  const least = Math.min(screen.width, screen.height), size = least < 600 ? "phone" : least < 1000 && matchMedia("(pointer:coarse)").matches ? "tablet" : "computer";
  // Which part of the page is in front of the visitor.
  const where = () => {
    const fixed = me.dataset.at; if (fixed) return fixed;
    const path = location.pathname.toLowerCase().replace(/^\/|\/$|index\.html$/g, "").replace(/[^a-z0-9/-]/g, "").slice(0, 80);
    const mid = innerHeight / 2, part = [...document.querySelectorAll("[data-title][id]")].find(p => { const r = p.getBoundingClientRect(); return r.top <= mid && r.bottom > mid });
    return part ? "me/" + part.id : path || "home";
  };
  const post = (path, body) => fetch(to + path, { method: "POST", credentials: "omit", referrerPolicy: "origin", headers: { "content-type": "text/plain" }, body });

  /* ---------- the questions ---------- */
  const ASK = {
    intelligence: { q: "What is intelligence?", hint: "Tell me one thing you saw someone do that made you think: that’s intelligent. Leave names out.", send: "Send my answer", thanks: "Thank you. It’s with me now.", then: "left" },
    left: { q: "Where did you nearly leave?", hint: "The part that was slow, confusing or dull. It’s the first thing I’ll fix.", send: "Tell me", thanks: "Thank you. That helps me fix it." },
    answered: { q: "Did this answer your question?", hint: "What were you still looking for?", send: "Send", thanks: "Thank you. What’s missing helps me choose what to write next.", yes: "Good. Thank you for telling me." },
    broken: { q: "Something broken?", hint: "What did you tap, and what happened?", send: "Report it", thanks: "Thank you. I’ll look at it." }
  };
  const SMALL = { broken: "This also sends the part you choose, your browser’s name, and whether you’re on a phone or a computer." };
  const css = document.createElement("style");
  css.textContent = `.ln{display:grid;gap:14px;margin-block:24px;max-width:560px;color:inherit;text-align:start}
.ln [hidden]{display:none!important}
.ln h3{font:400 clamp(28px,4vw,40px)/1.1 Fraunces,"Fraunces Variable",Georgia,serif;letter-spacing:-.015em;margin:0;text-wrap:balance}
.ln p{margin:0;font-size:16px;line-height:1.5}
.ln textarea{display:block;width:100%;min-height:112px;padding:14px 16px;border:2px solid currentColor;border-radius:18px;background:var(--ln-ground,#000);color:inherit;font:400 17px/1.45 Inter,system-ui,sans-serif;resize:vertical}
.ln select{display:block;width:100%;min-height:48px;padding:0 14px;border:2px solid currentColor;border-radius:14px;background:var(--ln-ground,#000);color:inherit;font:400 17px/1.3 Inter,system-ui,sans-serif}
.ln .ln-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ln button{font:600 16px/1.2 Inter,system-ui,sans-serif;min-height:48px;padding:0 22px;border:2px solid currentColor;border-radius:26px;background:var(--ln-ground,#000);color:inherit;cursor:pointer}
.ln button.ln-go{background:var(--ln-ink,#fff);border-color:var(--ln-ink,#fff);color:var(--ln-ground,#000)}
.ln button.ln-text{border:0;padding:0 4px;background:none;text-decoration:underline;text-underline-offset:4px;font-weight:400}
.ln button[aria-pressed=true]{background:var(--ln-ink,#fff);color:var(--ln-ground,#000)}
.ln button:disabled{opacity:.55;cursor:default}
.ln label.ln-ok{display:flex;gap:12px;align-items:center;min-height:44px;font-size:16px;line-height:1.4;cursor:pointer}
.ln input[type=checkbox]{width:22px;height:22px;flex:none;margin:0;accent-color:var(--ln-ink,#fff)}
.ln small,.ln summary{font-size:15px;line-height:1.5}.ln details p{font-size:15px;margin-top:8px}.ln summary{min-height:44px;display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.ln .ln-web{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.ln :focus-visible{outline:3px solid currentColor;outline-offset:3px}`;
  if (boxes.length) document.head.append(css);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e };
  const btn = (cls, text, f) => { const b = el("button", cls, text); b.type = "button"; b.onclick = f; return b };
  let count = 0;

  function draw(box, ask) {
    const A = ASK[ask]; if (!A) return;
    const n = ++count, id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""), root = el("div", "ln");
    // "Left" and "broken" are about a part they passed earlier, so they can say which. Otherwise it's the part the box sits in.
    const parts = ask === "left" || ask === "broken" ? [...document.querySelectorAll("[data-title][id]")].filter(p => !p.contains(box)) : [], home = box.closest("[data-title][id]"), here = box.dataset.at || (home ? "me/" + home.id : where());
    const which = el("select"); if (parts.length) { which.id = "ln-p" + n; which.name = "part" + n; which.append(new Option("I’m not sure", ""), ...parts.map(p => new Option(p.dataset.title, p.id))) }
    const at = () => !parts.length ? here : which.value ? "me/" + which.value : "me";
    let opened = 0, pick = "", busy = false;
    const open = () => { opened ||= Date.now() };
    const head = el("h3", "", A.q); head.id = "ln-q" + n;
    const form = el("form"); form.noValidate = true; form.style.cssText = "display:grid;gap:14px"; form.setAttribute("aria-labelledby", head.id);
    const hint = el("label", "", A.hint); hint.htmlFor = "ln-t" + n; hint.style.lineHeight = "1.5";
    const text = el("textarea"); text.id = "ln-t" + n; text.name = "answer" + n; text.maxLength = 600; text.onfocus = open;
    const web = el("div", "ln-web"); web.setAttribute("aria-hidden", "true"); const trap = el("input"); trap.name = "website"; trap.id = "ln-website" + n; trap.tabIndex = -1; trap.autocomplete = "off"; web.append(trap);
    const okl = el("label", "ln-ok"), ok = el("input"); ok.type = "checkbox"; ok.id = "ln-ok" + n; okl.append(ok, el("span", "", "You can quote this on the site, without my name"));
    const go = el("button", "ln-go", A.send); go.type = "submit"; const row = el("div", "ln-row"); row.append(go);
    const note = el("p"); note.setAttribute("role", "status");
    const more = el("details"); more.append(el("summary", "", "What happens to this"), el("p", "", `I keep your words, the page or part they’re about, and whether you’re on a phone or a computer, for 180 days. Your name, address and location aren’t kept, and emails, links and phone numbers are taken out. Claude, an AI, sorts the answers for me. ${ask === "broken" ? "It isn’t shown to anyone else." : "Nothing is shown to anyone else unless you tick the box and I choose it."} ${SMALL[ask] || ""}`));

    const send = () => post("/note", JSON.stringify({ v: 1, id, ask, pick, text: text.value.slice(0, 600), quote: ok.checked ? 1 : 0, at: at(), size, browser: ask === "broken" ? browser : "", took: opened ? Math.min(7200, Math.round((Date.now() - opened) / 1000)) : 0, website: trap.value.slice(0, 200) }));
    const trouble = s => s === 429 ? "That’s a lot in one minute. Try again in a moment." : s === 507 ? "The box is full for today. Please email me instead." : "That didn’t reach me. Your words are still here, so you can try again.";
    const undo = () => btn("ln-text", "Take it back", async e => { e.target.disabled = true; const r = await post("/undo", id).catch(() => null); if (r?.ok) { root.replaceChildren(el("p", "", "It’s gone. I don’t have it any more.")) } else { e.target.disabled = false; note.textContent = "That didn’t work. Try once more." } });
    const done = words => {
      const t = el("p", "", words); t.setAttribute("role", "status"); t.tabIndex = -1; const r = el("div", "ln-row"); r.append(undo());
      if (A.then) r.append(btn("", "One more question", () => { const next = el("div"); next.style.marginTop = "36px"; if (box.dataset.at) next.dataset.at = box.dataset.at; box.append(next); r.lastChild.remove(); draw(next, A.then); next.querySelector("select,textarea")?.focus() }));
      root.replaceChildren(head, t, r, note); note.textContent = ""; t.focus({ preventScroll: true });
    };
    form.onsubmit = async e => {
      e.preventDefault(); if (busy) return;
      if (!text.value.trim()) { note.textContent = "Write a few words first."; return text.focus() }
      busy = go.disabled = true; note.textContent = "Sending…";
      const r = await send().catch(() => null); busy = go.disabled = false;
      if (r?.ok) { text.value = ""; done(A.thanks) } else note.textContent = trouble(r?.status);
    };
    if (parts.length) { const l = el("label", "", "Which part?"); l.htmlFor = which.id; const w = el("div"); w.style.cssText = "display:grid;gap:8px"; w.append(l, which); form.append(w) }
    form.append(hint, text, web, ...(ask === "broken" ? [] : [okl]), row, note, more);

    if (ask === "answered") {
      const picks = el("div", "ln-row"); picks.setAttribute("role", "group"); picks.setAttribute("aria-labelledby", head.id);
      const say = el("p"); say.setAttribute("role", "status");
      for (const [k, t] of [["yes", "Yes"], ["partly", "Partly"], ["no", "No"]]) picks.append(btn("", t, async e => {
        if (busy || pick) return; busy = true; open(); pick = k; e.target.setAttribute("aria-pressed", "true");
        const r = await post("/note", JSON.stringify({ v: 1, id, ask, pick, text: "", quote: 0, at: at(), size, browser: "", took: 0, website: "" })).catch(() => null); busy = false;
        if (!r?.ok) { pick = ""; e.target.removeAttribute("aria-pressed"); return void (say.textContent = trouble(r?.status)) }
        for (const b of picks.children) b.disabled = true;
        if (k === "yes") done(A.yes); else { say.textContent = ""; opened = Date.now() - 2000; form.hidden = false; text.focus() }
      }));
      form.hidden = true; root.append(head, picks, say, form);
    } else if (ask === "broken") {
      const b = btn("ln-text", A.q, () => { b.replaceWith(head, form); open(); text.focus() }); root.append(b);
    } else root.append(head, form);
    box.append(root);
  }
  for (const b of boxes) if (!b.dataset.drawn) { b.dataset.drawn = "1"; draw(b, b.dataset.ask) }

  /* ---------- the bug catcher ---------- */
  // Runs by itself, so it stays out where the visitor asked not to be counted, and in Europe, where the law wants a yes first.
  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "" } catch { return "" } })();
  const off = (() => { try { return !!localStorage.nosteps } catch { return false } })();
  const europe = /^(Europe|Arctic)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|^Asia\/(Nicosia|Famagusta)|^Indian\/(Reunion|Mayotte)|^America\/(Martinique|Guadeloupe|Cayenne|Marigot)/;
  if (!me.dataset.test && (off || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || europe.test(zone))) return;
  const told = new Set();
  const own = u => { try { const x = new URL(u, document.baseURI); return x.origin === location.origin || x.hostname === "janmejai.in" ? x.pathname.replace(/^\//, "").slice(-110) : "" } catch { return "" } };
  const tell = (kind, what, place = "") => {
    try { if (localStorage.nosteps && !me.dataset.test) return } catch {}   // they may press "Don't count my steps" halfway through
    const m = { v: 1, kind, at: where(), what: String(what).slice(0, 200), where: String(place).slice(0, 160), size, browser }, key = kind + m.what + m.where;
    if (told.has(key) || told.size >= 6) return; told.add(key);      // six different faults a visit is plenty
    post("/bug", JSON.stringify(m)).catch(() => {});                   // the catcher must never break or worry the page
  };
  addEventListener("error", e => {
    const t = e.target;
    if (t && t !== window) { const f = own(t.currentSrc || t.src || t.href || ""); if (f) tell("missing", "A file didn’t load", f); return }
    // Apps like Instagram put their own scripts into the page. Faults that aren't in this site's files aren't mine to fix.
    const f = own(e.filename || ""); if (f || e.filename === location.href) tell("error", e.message || "Unknown fault", `${f || "page"} line ${e.lineno || 0}`);
  }, true);
  addEventListener("unhandledrejection", e => { const r = e.reason; if (/^(AbortError|NotAllowedError)$/.test(r?.name || "")) return; if (own((String(r?.stack || "").match(/https?:\/\/[^\s)]+/) || [""])[0].replace(/:\d+:\d+$/, ""))) tell("error", r?.message || r, "in the background") });
  // A film that is on screen and still hasn't started after eight seconds.
  addEventListener("waiting", e => { const v = e.target; if (v?.tagName !== "VIDEO") return; setTimeout(() => { const r = v.getBoundingClientRect(); if (v.readyState < 3 && !document.hidden && r.bottom > 0 && r.top < innerHeight) tell("stuck", "A film didn’t start", own(v.currentSrc)) }, 8000) }, true);
  // The first view took more than four seconds.
  try { let last = 0; const o = new PerformanceObserver(l => { for (const x of l.getEntries()) last = x.startTime }); o.observe({ type: "largest-contentful-paint", buffered: true }); setTimeout(() => { o.disconnect(); if (last > 4000) tell("slow", last > 8000 ? "First view took over 8 seconds" : "First view took 4 to 8 seconds") }, 12000) } catch {}
  // Three quick taps on something that does nothing: the visitor thought it was a button.
  let taps = [];
  addEventListener("click", e => {
    const t = e.target; if (!t?.closest || t.closest("a,button,input,textarea,select,label,summary,video,canvas,[role=button],[onclick],.ln")) return void (taps = []);
    const now = Date.now(); taps = taps.filter(x => now - x.t < 1200 && Math.hypot(x.x - e.clientX, x.y - e.clientY) < 30); taps.push({ t: now, x: e.clientX, y: e.clientY });
    if (taps.length === 3) tell("taps", "Tapped three times and nothing happened", t.closest("[id]")?.id || t.tagName.toLowerCase());
  }, true);
})();
