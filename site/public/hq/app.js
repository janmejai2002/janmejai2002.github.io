/* SoloHQ — founder console. No dependencies. */
(() => {
  'use strict';

  const WIDGET_URL = 'https://janmejai.in/hq/widget.json';
  const KEY_MODE = 'solohq.mode.v1';
  const KEY_NOTES = 'solohq.redline.v1';
  const KEY_APPROVALS = 'solohq.approvals.v1';

  /* Fallback telemetry; replaced by /hq/widget.json when it loads. */
  let data = {
    updated_at: '2026-12-20T04:00:00+05:30',
    mode: 'personal',
    shipped_overnight: 2,
    runway_hours: '34h 12m',
    runway_hours_value: 34.2,
    runway_capacity_hours: 48,
    battery: '6h 40m',
    battery_hours_value: 6.67,
    battery_capacity_hours: 24,
    cache_hit_pct: 83.1,
    verify_rate_pct: 83.3,
    pending_reviews: 1,
    shipped: [
      { title: 'Blog build verified and queued', when: '02:14' },
      { title: 'Inbox sorted: 31 mails, 4 need you', when: '05:40' }
    ],
    desks: [
      { name: 'agy-a', tokens_hr_k: 412, cache_pct: 86.4, verify_pct: 88.0, state: 'live' },
      { name: 'claude-a', tokens_hr_k: 268, cache_pct: 81.0, verify_pct: 80.0, state: 'live' },
      { name: 'codex-a', tokens_hr_k: 190, cache_pct: 79.9, verify_pct: 82.5, state: 'idle' }
    ],
    consumer_plans: [
      { name: 'ChatGPT', used_pct: 62, resets_in: '2h 10m' },
      { name: 'Claude', used_pct: 74, resets_in: '3h 25m' },
      { name: 'Gemini', used_pct: 38, resets_in: '9h 05m' },
      { name: 'Cursor', used_pct: 81, resets_in: '2d 4h' }
    ]
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const body = document.body;

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
    }
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtHours = (h) => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60)).padStart(2, '0')}m`;
  const parseHours = (s) => {
    const m = /(\d+)\s*h\s*(\d+)?/i.exec(String(s));
    return m ? Number(m[1]) + Number(m[2] || 0) / 60 : 0;
  };
  const tone = (pct) => (pct >= 85 ? '' : 'meter__fill--ok');

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2400);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }

  /* ---------- IST clock ---------- */
  const clockEl = $('#clock');
  const istFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  const istStamp = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false
  });
  function tickClock() {
    const now = new Date();
    clockEl.textContent = istFmt.format(now);
    clockEl.setAttribute('datetime', now.toISOString());
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- Mode ---------- */
  function setMode(mode) {
    if (mode !== 'personal' && mode !== 'enterprise') mode = 'personal';
    body.dataset.mode = mode;
    $$('[data-set-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setMode === mode)));
    store.set(KEY_MODE, mode);
    renderRunway();
    renderPreview();
  }
  $$('[data-set-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.setMode)));

  /* ---------- Tabs ---------- */
  function setTab(tab) {
    body.dataset.tab = tab;
    $$('.tab').forEach((t) => {
      const on = t.dataset.tab === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $$('.panel').forEach((p) => { p.hidden = p.dataset.panel !== tab; });
    $('#stage').scrollTop = 0;
  }
  const tabs = $$('.tab');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setTab(t.dataset.tab));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      setTab(next.dataset.tab);
    });
  });

  /* ---------- Renderers ---------- */
  function bindValues() {
    const values = {
      shipped_overnight: data.shipped_overnight,
      battery: data.battery,
      verify_rate_pct: data.verify_rate_pct.toFixed(1),
      cache_hit_pct: data.cache_hit_pct.toFixed(1),
      runway_hours: data.runway_hours,
      pending_reviews: pendingCount()
    };
    $$('[data-bind]').forEach((el) => {
      const v = values[el.dataset.bind];
      if (v != null) el.textContent = v;
    });
  }

  function renderShipped() {
    $('#shipped-list').innerHTML = (data.shipped || []).map((s) => `
      <li class="row">
        <svg class="tick-ok" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="row__text" style="flex:1"><strong>${esc(s.title)}</strong></div>
        <span class="row__val num">${esc(s.when)}</span>
      </li>`).join('');
  }

  function renderPlans() {
    $('#plans-pulse').innerHTML = (data.consumer_plans || []).map((p) => `
      <li class="row row--stack">
        <div class="row__head"><strong>${esc(p.name)}</strong><span class="row__val num">${esc(p.used_pct)}% used</span></div>
        <div class="meter row__bar" aria-hidden="true"><div class="meter__fill ${tone(p.used_pct)}" style="width:${Math.min(100, p.used_pct)}%"></div></div>
        <span class="note num" style="display:block;margin-top:6px">Resets in ${esc(p.resets_in)}</span>
      </li>`).join('');
    const bat = Math.round(100 * data.battery_hours_value / data.battery_capacity_hours);
    $('#battery-meter').style.width = `${bat}%`;
  }

  function renderDesks() {
    $('#desks-pulse').innerHTML = (data.desks || []).map((d) => `
      <li class="row">
        <div class="row__text"><strong>${esc(d.name)}</strong><span class="num">${esc(d.tokens_hr_k)}k tok/h · cache ${d.cache_pct.toFixed(1)}%</span></div>
        <span class="row__val num ${d.verify_pct >= 80 ? 'row__val--ok' : ''}">${d.verify_pct.toFixed(1)}% verify</span>
      </li>`).join('');
  }

  function renderRunway() {
    const ent = body.dataset.mode === 'enterprise';
    const hours = ent ? parseHours(data.runway_hours) : data.battery_hours_value;
    const cap = ent ? data.runway_capacity_hours : data.battery_capacity_hours;
    const pct = Math.max(0, Math.min(100, (hours / cap) * 100));
    $('#gauge-fill').style.width = `${pct.toFixed(1)}%`;
    $('#gauge').setAttribute('aria-label', `${ent ? 'Token runway' : 'AI battery'}: ${fmtHours(hours)} of ${cap} hours`);
    $('#gauge-scale').innerHTML = [0, 0.25, 0.5, 0.75, 1].map((f) => `<span>${Math.round(cap * f)}h</span>`).join('');
    $('#gauge-note').textContent = ent
      ? `${fmtHours(hours)} of ${cap}h at the current burn across three desks.`
      : `${fmtHours(hours)} of ${cap}h before your assistants run dry today.`;

    const head = $('#ledger-head');
    const rows = $('#ledger-body');
    if (ent) {
      head.innerHTML = '<tr><th>Desk</th><th>Tok/h</th><th>Cache</th><th>Verify</th></tr>';
      rows.innerHTML = (data.desks || []).map((d) => `<tr><td>${esc(d.name)}</td><td class="num">${esc(d.tokens_hr_k)}k</td><td class="num">${d.cache_pct.toFixed(1)}%</td><td class="num ${d.verify_pct >= 80 ? 'ok' : ''}">${d.verify_pct.toFixed(1)}%</td></tr>`).join('');
    } else {
      head.innerHTML = '<tr><th>Plan</th><th>Used</th><th>Left</th><th>Resets</th></tr>';
      rows.innerHTML = (data.consumer_plans || []).map((p) => `<tr><td>${esc(p.name)}</td><td class="num">${esc(p.used_pct)}%</td><td class="num">${100 - p.used_pct}%</td><td class="num">${esc(p.resets_in)}</td></tr>`).join('');
    }
  }

  function renderPreview() {
    const ent = body.dataset.mode === 'enterprise';
    $('#oneui-mode').textContent = ent ? 'Enterprise' : 'Personal';
    $('#oneui-big').textContent = ent ? data.runway_hours : data.battery;
    $('#oneui-label').textContent = ent ? 'Token Runway' : 'AI Battery left';
    const hours = ent ? parseHours(data.runway_hours) : data.battery_hours_value;
    const cap = ent ? data.runway_capacity_hours : data.battery_capacity_hours;
    $('#oneui-fill').style.width = `${Math.min(100, (hours / cap) * 100).toFixed(1)}%`;
    $('#oneui-foot').textContent = ent ? `${data.verify_rate_pct.toFixed(1)}% verify` : `${data.shipped_overnight} done overnight`;
  }

  /* ---------- Approvals ---------- */
  const approvals = store.get(KEY_APPROVALS, null);
  function pendingCount() {
    const sw = $$('[data-approval]');
    if (!sw.length) return data.pending_reviews;
    return sw.filter((b) => b.getAttribute('aria-checked') !== 'true').length;
  }
  function refreshPending() { $('#pending-count').textContent = pendingCount(); }
  $$('[data-approval]').forEach((b) => {
    if (approvals && b.dataset.approval in approvals) b.setAttribute('aria-checked', String(!!approvals[b.dataset.approval]));
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      store.set(KEY_APPROVALS, Object.fromEntries($$('[data-approval]').map((x) => [x.dataset.approval, x.getAttribute('aria-checked') === 'true'])));
      refreshPending();
      toast(on ? 'Approved. This is recorded on this phone only.' : 'Approval withdrawn.');
    });
  });

  /* ---------- Redline notes ---------- */
  let notes = store.get(KEY_NOTES, []);
  if (!Array.isArray(notes)) notes = [];
  const input = $('#redline-input');

  function renderNotes() {
    $('#notes-count').textContent = notes.length;
    $('#notes-list').innerHTML = notes.length
      ? notes.map((n, i) => `
        <li class="row note-item">
          <div class="note-item__body"><span class="note-item__time num">${esc(n.at)} IST · ${esc(n.source)}</span>${esc(n.text)}</div>
          <button type="button" class="note-item__x" data-del="${i}" aria-label="Delete note ${i + 1}">×</button>
        </li>`).join('')
      : '<li class="empty">Nothing saved yet. Notes stay on this phone.</li>';
  }
  function addNote(text, source) {
    text = text.trim();
    if (!text) return false;
    notes.unshift({ text, source, at: istStamp.format(new Date()) });
    store.set(KEY_NOTES, notes);
    renderNotes();
    return true;
  }
  $('#notes-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    notes.splice(Number(b.dataset.del), 1);
    store.set(KEY_NOTES, notes);
    renderNotes();
  });
  $('#redline-save').addEventListener('click', () => {
    if (addNote(input.value, 'typed')) { input.value = ''; toast('Note saved.'); }
    else toast('Write or say something first.');
  });
  $('#notes-clear').addEventListener('click', () => {
    if (!notes.length) return;
    notes = [];
    store.set(KEY_NOTES, notes);
    renderNotes();
    toast('Notes cleared.');
  });
  $('#copy-prompt').addEventListener('click', async () => {
    const pending = input.value.trim();
    const all = pending ? [{ text: pending, source: 'draft', at: istStamp.format(new Date()) }, ...notes] : notes;
    if (!all.length) { toast('Nothing to copy yet.'); return; }
    const ent = body.dataset.mode === 'enterprise';
    const prompt = [
      '# SoloHQ Redline',
      `Mode: ${ent ? 'Enterprise (founder console)' : 'Personal'}`,
      `Captured: ${istStamp.format(new Date())} IST`,
      '',
      '## Feedback',
      ...all.slice().reverse().map((n, i) => `${i + 1}. ${n.text}`),
      '',
      '## Ask',
      'Turn each item into a concrete fix. Keep changes minimal, list the files you touched, and say how you verified each one.'
    ].join('\n');
    toast((await copyText(prompt)) ? 'Prompt copied.' : 'Copy blocked. Select the note text instead.');
  });

  /* ---------- Voice (Web Speech API) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let heard = '';
  let live = false;

  function startVoice(onState) {
    if (!SR) return false;
    if (live) return true;
    heard = '';
    rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = (e) => {
      let t = '';
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      heard = t;
      if (onState) onState('result', t);
    };
    rec.onerror = (e) => { if (onState) onState('error', e.error); };
    rec.onend = () => { live = false; if (onState) onState('end', heard); };
    try { rec.start(); live = true; } catch { return false; }
    return true;
  }
  function stopVoice() { if (rec && live) { try { rec.stop(); } catch { /* already stopped */ } } }

  // Hold to talk (Pulse).
  const hold = $('#hold-talk');
  const holdLabel = $('#hold-label');
  let holding = false;
  function holdState(kind, v) {
    if (kind === 'end') {
      hold.classList.remove('is-live');
      holdLabel.textContent = 'HOLD TO TALK';
      if (addNote(v || '', 'voice')) toast('Saved to Redline.');
      else if (holding === false) toast('Heard nothing. Hold a little longer.');
    } else if (kind === 'error' && v === 'not-allowed') {
      toast('Mic blocked. Allow it in site settings, or type in Redline.');
    }
  }
  function beginHold(e) {
    e.preventDefault();
    if (holding) return;
    if (!SR) {
      toast('Voice is not available here. Use text capture.');
      setTab('redline');
      input.focus();
      return;
    }
    holding = true;
    hold.classList.add('is-live');
    holdLabel.textContent = 'LISTENING… RELEASE TO SAVE';
    if (!startVoice(holdState)) { holding = false; hold.classList.remove('is-live'); holdLabel.textContent = 'HOLD TO TALK'; }
  }
  function endHold() {
    if (!holding) return;
    holding = false;
    stopVoice();
  }
  hold.addEventListener('pointerdown', (e) => { try { hold.setPointerCapture(e.pointerId); } catch { /* ignore */ } beginHold(e); });
  hold.addEventListener('pointerup', endHold);
  hold.addEventListener('pointercancel', endHold);
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) beginHold(e); });
  hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') endHold(); });

  // Redline mic toggle.
  const mic = $('#redline-mic');
  const micLabel = $('#redline-mic-label');
  const status = $('#redline-status');
  let base = '';
  if (!SR) {
    mic.disabled = true;
    micLabel.textContent = 'Mic unavailable';
    status.textContent = 'This browser has no speech recognition. Type your note instead.';
  }
  mic.addEventListener('click', () => {
    if (live) { stopVoice(); return; }
    base = input.value ? input.value.trim() + ' ' : '';
    const ok = startVoice((kind, v) => {
      if (kind === 'result') input.value = base + v;
      if (kind === 'error') status.textContent = v === 'not-allowed' ? 'Mic blocked. Allow it in site settings.' : `Voice error: ${v}`;
      if (kind === 'end') {
        mic.setAttribute('aria-pressed', 'false');
        micLabel.textContent = 'Speak';
        if (!status.textContent.startsWith('Mic blocked') && !status.textContent.startsWith('Voice error')) status.textContent = 'Review the text, then save.';
      }
    });
    if (ok) {
      mic.setAttribute('aria-pressed', 'true');
      micLabel.textContent = 'Stop';
      status.textContent = 'Listening…';
    }
  });

  /* ---------- Widgets tab ---------- */
  $('#widget-url').textContent = WIDGET_URL;
  $('#copy-url').addEventListener('click', async () => {
    toast((await copyText(WIDGET_URL)) ? 'Widget URL copied.' : 'Copy blocked. Select the URL instead.');
  });

  let deferredInstall = null;
  const installBtn = $('#install-btn');
  const installNote = $('#install-note');
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function installIdle() {
    if (standalone()) {
      installBtn.textContent = 'Installed';
      installNote.textContent = 'You are running SoloHQ as an app.';
    } else {
      installBtn.textContent = 'Install SoloHQ';
      installNote.textContent = 'Install is not offered here. In Chrome, open the ⋮ menu and choose Add to Home screen.';
    }
  }
  installIdle();
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    installBtn.disabled = false;
    installBtn.textContent = 'Install SoloHQ';
    installNote.textContent = 'One tap. It opens full screen and works offline.';
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    const choice = await deferredInstall.userChoice;
    deferredInstall = null;
    installBtn.disabled = true;
    if (choice.outcome === 'accepted') toast('Installing…'); else installIdle();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstall = null;
    installBtn.disabled = true;
    installBtn.textContent = 'Installed';
    installNote.textContent = 'Added to your home screen.';
  });

  /* ---------- Boot ---------- */
  function renderAll() {
    bindValues();
    renderShipped();
    renderPlans();
    renderDesks();
    renderRunway();
    renderPreview();
    renderNotes();
  }

  async function loadFeed() {
    try {
      const res = await fetch('/hq/widget.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const feed = await res.json();
      data = { ...data, ...feed };
      if (!feed.battery && feed.ai_battery) data.battery = feed.ai_battery;
      renderAll();
    } catch { /* offline: keep the last good copy */ }
  }

  setTab('pulse');
  renderAll();
  setMode(store.get(KEY_MODE, 'personal'));
  refreshPending();
  loadFeed();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/hq/sw.js', { scope: '/hq/' }).catch(() => { /* non-fatal */ });
    });
  }
})();
