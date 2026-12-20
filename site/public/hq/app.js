/* SoloHQ — pocket founder console powered by A2UI v0.9. No external dependencies. */
(() => {
  'use strict';

  const KEY_MODE = 'solohq.mode.v2';
  const KEY_NOTES = 'solohq.redline.v2';
  const KEY_SCHED = 'solohq.schedules.v1';
  const KEY_ACTIONS = 'solohq.a2ui.actions.v1';

  /* Embedded verified fallback telemetry (updated by /hq/surfaces.json when online). */
  const FALLBACK_SURFACES = {
    version: 'v0.9',
    catalogId: 'https://janmejai.in/hq/catalog.json',
    telemetry: {
      window: '7d',
      jobs: 502,
      verify_passed: 226,
      verify_total: 271,
      verify_pass_pct: 83.4,
      cache_ratio_pct: 83.3,
      tokens_offloaded_m: 288.3,
      active_desks: 4,
      total_desks: 6,
      desks: [
        { name: 'agy-a', avg_label: '344k/job', avg_k: 344, status: 'active', status_label: 'Active', reset_note: 'Rolling quota' },
        { name: 'agy-b', avg_label: '350k-490k/job', avg_k: 420, range_k: [350, 490], status: 'active', status_label: 'Active', reset_note: 'Rolling quota' },
        { name: 'agy-c', avg_label: '350k-490k/job', avg_k: 420, range_k: [350, 490], status: 'active', status_label: 'Active', reset_note: 'Rolling quota' },
        { name: 'agy-d', avg_label: '350k-490k/job', avg_k: 420, range_k: [350, 490], status: 'active', status_label: 'Active', reset_note: 'Rolling quota' },
        { name: 'claude-a', avg_label: '2.79M/job', avg_k: 2790, status: 'limited', status_label: 'Resets Dec 22', reset_note: 'Resets Dec 22' },
        { name: 'codex-a', avg_label: '4.66M/job', avg_k: 4660, status: 'capped', status_label: 'Cap reached', reset_note: 'Cap reached' }
      ]
    },
    bharat: {
      title: 'Brand Bharat 2035',
      read_only: true,
      registrations: 1062,
      unstop_views: 18040,
      conversion_pct: 5.89,
      brand_emails_sent: 61,
      brand_emails_total: 61,
      wave1_sent: 40,
      wave2_sent: 21,
      failed_emails: 0,
      r1_cutoff: '2026-12-20T23:59:00+05:30',
      r2_cutoff: '2026-12-24T23:59:00+05:30',
      checklist: [
        { label: 'Registrations verified on Unstop', detail: '1,062 regs from 18,040 views (5.89% conv)', state: 'ok' },
        { label: 'Brand outreach freeze verified', detail: '61/61 emails sent (40 Wave 1 + 21 Wave 2, 0 failed)', state: 'ok' },
        { label: 'Reg & R1 Quiz cutoff window', detail: 'Closes 2026-12-20 23:59 IST', state: 'watch' },
        { label: 'R2 submission cutoff window', detail: 'Closes 2026-12-24 23:59 IST', state: 'queued' }
      ],
      links: [
        { label: 'Unstop Competition Hub', url: 'https://unstop.com/', note: 'Read-only funnel source' },
        { label: 'wAIbi-sabi Journal', url: 'https://janmejai.in/', note: 'Public site root' },
        { label: 'UndoRun Production', url: 'https://undorun.com/', note: 'Wave 2C HTTP 200' }
      ]
    },
    undorun: {
      live_wave: 'Wave 2C (2da07c3)',
      url: 'https://undorun.com/',
      http_status: 200,
      queued_wave: 'Wave 3A /personal/ zero-scroll WebGPU',
      queued_status: 'queued'
    },
    schedules: [
      { id: 'sched-undorun-3a', title: 'UndoRun Wave 3A /personal/ WebGPU', cadence: 'Queued', desk: 'agy-a', state: 'live', detail: 'Zero-scroll WebGPU build · follows Wave 2C (2da07c3)' },
      { id: 'sched-waibi-publish', title: 'wAIbi-sabi Daily Notion Publish', cadence: 'Daily IST', desk: 'agy-b', state: 'live', detail: 'publish-from-notion -> janmejai.in' },
      { id: 'sched-harness-sweep', title: '3harness 6-Desk Verify Sweep', cadence: '7d · 502 jobs', desk: 'agy-c', state: 'live', detail: '83.4% verify (226/271) · 83.3% cache' },
      { id: 'sched-bharat-watch', title: 'Brand Bharat R1 Cutoff Watch', cadence: '23:59 IST today', desk: 'read-only', state: 'held', detail: 'Read-only monitor · 1,062 regs · 61/61 sent' }
    ],
    presets: {
      pulse: {
        label: '3harness 7d Pulse',
        messages: [
          { version: 'v0.9', createSurface: { surfaceId: 'solohq-pulse', catalogId: 'https://janmejai.in/hq/catalog.json' } },
          {
            version: 'v0.9',
            updateComponents: {
              surfaceId: 'solohq-pulse',
              components: [
                {
                  id: 'root',
                  component: 'SurfaceCard',
                  eyebrow: '3HARNESS 7-DAY TELEMETRY',
                  title: '502 jobs · 288.3M offloaded',
                  subtitle: 'Real verified fleet metrics across 6 desks',
                  badge: 'LIVE',
                  tone: 'ok',
                  children: ['m-verify', 'm-cache', 'm-undorun', 'sw-wave3a'],
                  actions: [
                    { label: 'Refresh Telemetry', name: 'refresh_pulse', style: 'primary', context: { window: '7d', jobs: { path: '/jobs' } } },
                    { label: 'Export Brief', name: 'export_brief', style: 'ghost', context: { source: 'solohq-pulse' } }
                  ]
                },
                { id: 'm-verify', component: 'MetricRow', label: 'Verify pass rate', value: '${/verify_pct}%', detail: '226 / 271 verified runs', meterPct: { path: '/verify_pct' }, status: 'ok' },
                { id: 'm-cache', component: 'MetricRow', label: 'Prompt cache ratio', value: '${/cache_pct}%', detail: '288.3M tokens offloaded over 7d', meterPct: { path: '/cache_pct' }, status: 'ok' },
                {
                  id: 'm-undorun',
                  component: 'MetricRow',
                  label: 'UndoRun Wave 2C (2da07c3)',
                  value: 'HTTP 200',
                  detail: 'https://undorun.com/ · Wave 3A /personal/ WebGPU queued',
                  badge: 'LIVE',
                  status: 'ok',
                  action: { label: 'Inspect Wave 3A', event: { name: 'inspect_undorun', context: { liveWave: '2da07c3', nextWave: 'Wave 3A /personal/' } } }
                },
                {
                  id: 'sw-wave3a',
                  component: 'ApprovalSwitch',
                  label: 'Queue UndoRun Wave 3A /personal/',
                  description: 'Zero-scroll WebGPU release gate',
                  checked: { path: '/approvals/wave3a' },
                  checkedPath: '/approvals/wave3a',
                  action: { event: { name: 'toggle_wave3a_gate', context: { target: 'undorun.com/personal/' } } }
                }
              ]
            }
          },
          { version: 'v0.9', updateDataModel: { surfaceId: 'solohq-pulse', path: '/', value: { jobs: 502, verify_pct: 83.4, cache_pct: 83.3, approvals: { wave3a: true } } } }
        ]
      },
      runway: {
        label: 'Runway · 6 Real Desks',
        messages: [
          { version: 'v0.9', createSurface: { surfaceId: 'solohq-runway', catalogId: 'https://janmejai.in/hq/catalog.json' } },
          {
            version: 'v0.9',
            updateComponents: {
              surfaceId: 'solohq-runway',
              components: [
                {
                  id: 'root',
                  component: 'SurfaceCard',
                  eyebrow: 'MULTI-DESK QUOTA FLIGHT DECK',
                  title: '4 active · 1 resets Dec 22 · 1 capped',
                  subtitle: 'Real per-job token averages (7d / 502 jobs)',
                  badge: '288.3M',
                  children: ['g-runway', 't-desks'],
                  actions: [{ label: 'Route 5 Jobs to agy-a', name: 'route_batch', style: 'primary', context: { desk: 'agy-a', jobs: 5, estTokens: '1.72M' } }]
                },
                {
                  id: 'g-runway',
                  component: 'RunwayGauge',
                  label: 'Active Agy Pool Share',
                  value: '4 / 6',
                  unit: 'desks clear',
                  pct: { path: '/pool_pct' },
                  scaleLabels: ['0', '25%', '50%', '75%', '100%'],
                  note: 'agy-a..d handle 344k-490k/job; codex-a cap reached; claude-a resets Dec 22.',
                  status: 'ok'
                },
                {
                  id: 't-desks',
                  component: 'LedgerTable',
                  columns: [
                    { key: 'desk', label: 'Desk', align: 'left' },
                    { key: 'avg', label: 'Avg/job', align: 'right' },
                    { key: 'state', label: 'State', align: 'right' }
                  ],
                  rows: { path: '/desks' },
                  highlightColumn: 'state'
                }
              ]
            }
          },
          {
            version: 'v0.9',
            updateDataModel: {
              surfaceId: 'solohq-runway',
              path: '/',
              value: {
                pool_pct: 66.7,
                desks: [
                  { desk: 'agy-a', avg: '344k/job', state: 'Active', status: 'ok' },
                  { desk: 'agy-b', avg: '350k-490k', state: 'Active', status: 'ok' },
                  { desk: 'agy-c', avg: '350k-490k', state: 'Active', status: 'ok' },
                  { desk: 'agy-d', avg: '350k-490k', state: 'Active', status: 'ok' },
                  { desk: 'claude-a', avg: '2.79M/job', state: 'Resets Dec 22', status: 'warn' },
                  { desk: 'codex-a', avg: '4.66M/job', state: 'Cap reached', status: 'capped' }
                ]
              }
            }
          }
        ]
      }
    }
  };

  let surfacesData = JSON.parse(JSON.stringify(FALLBACK_SURFACES));
  let catalogData = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const body = document.body;

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* private mode */ }
    }
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Toast & Clipboard ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2300);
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

  /* ---------- IST Clock & Bharat Countdowns ---------- */
  const clockEl = $('#clock');
  const istTimeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  const istStampFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false
  });

  function formatCountdown(targetIso, nowMs) {
    const diff = new Date(targetIso).getTime() - nowMs;
    if (!Number.isFinite(diff)) return '--:--:--';
    if (diff <= 0) return 'CLOSED';
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (days > 0) return `${days}d ${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function tickClocks() {
    const now = new Date();
    const nowMs = now.getTime();
    clockEl.textContent = istTimeFmt.format(now);
    clockEl.setAttribute('datetime', now.toISOString());
    const b = surfacesData.bharat || FALLBACK_SURFACES.bharat;
    const cd1 = $('#cd-r1');
    const cd2 = $('#cd-r2');
    if (cd1) cd1.textContent = formatCountdown(b.r1_cutoff, nowMs);
    if (cd2) cd2.textContent = formatCountdown(b.r2_cutoff, nowMs);
  }
  tickClocks();
  setInterval(tickClocks, 1000);

  /* ---------- Mode & Tab Switching ---------- */
  function setMode(mode) {
    const normalized = mode === 'founder' ? 'founder' : 'personal';
    body.dataset.mode = normalized;
    $$('[data-set-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setMode === normalized));
    });
    store.set(KEY_MODE, normalized);
  }
  $$('[data-set-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.setMode));
  });

  function setTab(tab) {
    body.dataset.tab = tab;
    $$('.tab').forEach((btn) => {
      const on = btn.dataset.tab === tab;
      btn.setAttribute('aria-selected', String(on));
      btn.tabIndex = on ? 0 : -1;
    });
    $$('.panel').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== tab;
    });
    $('#stage').scrollTop = 0;
    if (tab === 'redline') {
      requestAnimationFrame(evaluateProofSheetFocus);
    }
  }
  const tabButtons = $$('.tab');
  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabButtons[(idx + (e.key === 'ArrowRight' ? 1 : tabButtons.length - 1)) % tabButtons.length];
      next.focus();
      setTab(next.dataset.tab);
    });
  });

  /* ---------- A2UI v0.9 Renderer & Action Stream ---------- */
  let actionEvents = store.get(KEY_ACTIONS, []);
  if (!Array.isArray(actionEvents)) actionEvents = [];

  function renderActionLog() {
    const countEl = $('#action-count');
    const logEl = $('#a2ui-action-log');
    if (countEl) countEl.textContent = String(actionEvents.length);
    if (!logEl) return;
    if (!actionEvents.length) {
      logEl.innerHTML = '<li class="empty">No A2UI client actions recorded yet. Toggle a switch, route a batch, or tap an action button.</li>';
      return;
    }
    logEl.innerHTML = actionEvents.map((ev) => `
      <li class="row row--stack">
        <div class="row__head">
          <strong>${esc(ev.action.name)}</strong>
          <span class="pill num">${esc(ev.action.surfaceId)}</span>
        </div>
        <pre>${esc(JSON.stringify(ev, null, 2))}</pre>
      </li>
    `).join('');
  }

  function recordA2UIAction(payload) {
    actionEvents.unshift(payload);
    if (actionEvents.length > 25) actionEvents = actionEvents.slice(0, 25);
    store.set(KEY_ACTIONS, actionEvents);
    renderActionLog();

    const name = payload && payload.action ? payload.action.name : 'action';
    if (name === 'export_brief') {
      copyBrief();
      return;
    }
    toast(`A2UI action -> ${name}`);
  }

  const renderer = window.A2UIRenderer
    ? window.A2UIRenderer.createRenderer({ onAction: recordA2UIAction })
    : null;

  $('#action-clear').addEventListener('click', () => {
    actionEvents = [];
    store.set(KEY_ACTIONS, actionEvents);
    renderActionLog();
    toast('Action log cleared.');
  });

  /* ---------- Pulse: Telemetry + Live Schedules (Run/Hold/Snooze + Filter) ---------- */
  let schedFilter = 'all';
  let schedOverrides = store.get(KEY_SCHED, {});
  if (!schedOverrides || typeof schedOverrides !== 'object') schedOverrides = {};

  function getSchedules() {
    const base = Array.isArray(surfacesData.schedules) ? surfacesData.schedules : FALLBACK_SURFACES.schedules;
    return base.map((item) => ({
      ...item,
      state: schedOverrides[item.id] || item.state || 'live'
    }));
  }

  function renderSchedules() {
    const all = getSchedules();
    const liveCount = all.filter((s) => s.state === 'live').length;
    $('#schedule-summary').textContent = `${liveCount} live / ${all.length} total`;
    const filtered = schedFilter === 'all' ? all : all.filter((s) => s.state === schedFilter);
    const list = $('#schedules-list');
    if (!filtered.length) {
      list.innerHTML = `<li class="empty">No schedules in "${esc(schedFilter)}" state.</li>`;
      return;
    }
    list.innerHTML = filtered.map((s) => {
      const badgeClass = s.state === 'live' ? 'pill--ok' : (s.state === 'held' ? 'pill--warn' : '');
      return `
        <li class="sched-item" data-sched-id="${esc(s.id)}">
          <div class="sched-item__head">
            <div>
              <strong>${esc(s.title)}</strong>
              <div class="sched-item__meta num">${esc(s.cadence)} · ${esc(s.desk)} · ${esc(s.detail)}</div>
            </div>
            <span class="pill ${badgeClass}">${esc(s.state.toUpperCase())}</span>
          </div>
          <div class="sched-actions">
            <button type="button" class="sched-btn ${s.state === 'live' ? 'is-current' : ''}" data-sched-act="live" data-id="${esc(s.id)}">Run</button>
            <button type="button" class="sched-btn ${s.state === 'held' ? 'is-current' : ''}" data-sched-act="held" data-id="${esc(s.id)}">Hold</button>
            <button type="button" class="sched-btn ${s.state === 'snoozed' ? 'is-current' : ''}" data-sched-act="snoozed" data-id="${esc(s.id)}">Snooze</button>
          </div>
        </li>
      `;
    }).join('');
  }

  $$('[data-sched-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      schedFilter = btn.dataset.schedFilter;
      $$('[data-sched-filter]').forEach((b) => {
        const on = b.dataset.schedFilter === schedFilter;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderSchedules();
    });
  });

  $('#schedules-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sched-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    const nextState = btn.dataset.schedAct;
    schedOverrides[id] = nextState;
    store.set(KEY_SCHED, schedOverrides);
    renderSchedules();
    if (renderer) {
      renderer.emitAction('solohq-schedules', id, `schedule_${nextState}`, { scheduleId: id, state: nextState });
    }
  });

  function renderPulseSurface() {
    const t = surfacesData.telemetry || FALLBACK_SURFACES.telemetry;
    const binds = {
      jobs_7d: t.jobs,
      verify_rate_pct: Number(t.verify_pass_pct).toFixed(1),
      cache_hit_pct: Number(t.cache_ratio_pct).toFixed(1),
      tokens_offloaded_m: Number(t.tokens_offloaded_m).toFixed(1)
    };
    $$('[data-bind]').forEach((el) => {
      if (binds[el.dataset.bind] != null) el.textContent = String(binds[el.dataset.bind]);
    });

    const mount = $('#pulse-a2ui-mount');
    const pulsePreset = surfacesData.presets && surfacesData.presets.pulse;
    if (renderer && mount && pulsePreset) {
      renderer.processMessages(pulsePreset.messages);
      renderer.renderSurface('solohq-pulse', mount);
    }
  }

  /* ---------- Bharat Read-Only Panel ---------- */
  function renderBharat() {
    const b = surfacesData.bharat || FALLBACK_SURFACES.bharat;
    $('#bharat-checklist').innerHTML = (b.checklist || []).map((item) => {
      const cls = item.state === 'ok' ? 'pill--ok' : (item.state === 'watch' ? 'pill--warn' : '');
      return `
        <li class="row">
          <div class="row__text">
            <strong>${esc(item.label)}</strong>
            <span>${esc(item.detail)}</span>
          </div>
          <span class="pill ${cls}">${esc(String(item.state).toUpperCase())}</span>
        </li>
      `;
    }).join('');

    $('#bharat-links').innerHTML = (b.links || []).map((lnk) => `
      <li class="row">
        <div class="row__text">
          <strong><a class="inline-link" href="${esc(lnk.url)}" target="_blank" rel="noopener noreferrer">${esc(lnk.label)}</a></strong>
          <span>${esc(lnk.note)}</span>
        </div>
        <span class="pill">OPEN</span>
      </li>
    `).join('');
  }

  /* ---------- Runway & 5-Job Real-Average Token Router ---------- */
  let routerJobs = 5;

  function populateRouterSelect() {
    const desks = (surfacesData.telemetry && surfacesData.telemetry.desks) || FALLBACK_SURFACES.telemetry.desks;
    const sel = $('#router-desk');
    const prev = sel.value;
    sel.innerHTML = desks.map((d) => `<option value="${esc(d.name)}">${esc(d.name)} (${esc(d.avg_label)} · ${esc(d.status_label)})</option>`).join('');
    if (prev && desks.some((d) => d.name === prev)) sel.value = prev;
    else sel.value = 'agy-a';
  }

  function formatTokensK(k) {
    if (k >= 1000) return `${(k / 1000).toFixed(2)}M`;
    return `${Math.round(k)}k`;
  }

  function renderRouter() {
    const desks = (surfacesData.telemetry && surfacesData.telemetry.desks) || FALLBACK_SURFACES.telemetry.desks;
    const sel = $('#router-desk');
    const desk = desks.find((d) => d.name === sel.value) || desks[0];
    if (!desk) return;

    let estText;
    if (Array.isArray(desk.range_k) && desk.range_k.length === 2) {
      estText = `${formatTokensK(desk.range_k[0] * routerJobs)} - ${formatTokensK(desk.range_k[1] * routerJobs)}`;
    } else {
      estText = formatTokensK(desk.avg_k * routerJobs);
    }

    let verdict = 'RECOMMENDED · Active pool capacity';
    let toneClass = 'ok';
    if (desk.status === 'capped') {
      verdict = 'BLOCKED · Cap reached — reroute to agy-a (1.72M for 5 jobs)';
      toneClass = 'warn';
    } else if (desk.status === 'limited') {
      verdict = `CAUTION · High burn (${desk.avg_label}), resets Dec 22 — prefer agy-a..d`;
      toneClass = 'warn';
    }

    $('#router-result').innerHTML = `
      <strong class="num">${esc(String(routerJobs))} jobs on ${esc(desk.name)} ≈ ${esc(estText)} tokens</strong>
      <span class="${toneClass}">${esc(verdict)}</span>
    `;
  }

  $$('[data-router-jobs]').forEach((btn) => {
    btn.addEventListener('click', () => {
      routerJobs = Number(btn.dataset.routerJobs) || 5;
      $$('[data-router-jobs]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderRouter();
    });
  });
  $('#router-desk').addEventListener('change', renderRouter);
  $('#router-dispatch').addEventListener('click', () => {
    const desks = (surfacesData.telemetry && surfacesData.telemetry.desks) || FALLBACK_SURFACES.telemetry.desks;
    const desk = desks.find((d) => d.name === $('#router-desk').value) || desks[0];
    const est = formatTokensK(desk.avg_k * routerJobs);
    if (renderer) {
      renderer.emitAction('solohq-runway', 'router-dispatch', 'route_token_batch', {
        desk: desk.name,
        jobs: routerJobs,
        avgPerJob: desk.avg_label,
        estimatedTokens: est,
        deskStatus: desk.status_label
      });
    }
  });

  function renderRunwaySurface() {
    const mount = $('#runway-a2ui-mount');
    const runwayPreset = surfacesData.presets && surfacesData.presets.runway;
    if (renderer && mount && runwayPreset) {
      renderer.processMessages(runwayPreset.messages);
      renderer.renderSurface('solohq-runway', mount);
    }
    populateRouterSelect();
    renderRouter();
  }

  /* ---------- Redline: Scroll + Talk Viewport Dwell Demo & Notes ---------- */
  let dwellEnabled = true;
  let focusedSection = { id: 'hero-personal', label: 'Hero · Wave 3A /personal/', scrollPct: 0 };
  let dwellTimer = null;
  let dwellLocked = false;

  const viewport = $('#redline-viewport');
  const dwellMeter = $('#dwell-meter');
  const dwellSectionName = $('#dwell-section-name');
  const dwellMeta = $('#dwell-meta');
  const dwellToggle = $('#dwell-toggle');

  function evaluateProofSheetFocus() {
    if (!viewport) return;
    const sections = $$('.proofsheet__sec', viewport);
    if (!sections.length) return;
    const vpRect = viewport.getBoundingClientRect();
    const vpCenter = vpRect.top + vpRect.height / 2;

    let best = sections[0];
    let bestDist = Infinity;
    for (let i = 0; i < sections.length; i += 1) {
      const r = sections[i].getBoundingClientRect();
      const center = r.top + r.height / 2;
      const dist = Math.abs(center - vpCenter);
      if (dist < bestDist) {
        bestDist = dist;
        best = sections[i];
      }
    }

    const maxScroll = Math.max(1, viewport.scrollHeight - viewport.clientHeight);
    const scrollPct = Math.round((viewport.scrollTop / maxScroll) * 100);
    const nextId = best.dataset.proofId || 'section';
    const nextLabel = best.dataset.proofLabel || nextId;
    const changed = nextId !== focusedSection.id;

    focusedSection = { id: nextId, label: nextLabel, scrollPct };
    sections.forEach((s) => {
      s.classList.toggle('is-focused', s === best);
      if (changed) s.classList.remove('is-dwelled');
    });
    dwellSectionName.textContent = nextLabel;

    if (!dwellEnabled) {
      dwellMeter.style.width = '0%';
      dwellMeta.textContent = `Dwell paused · ${scrollPct}% scroll`;
      return;
    }

    if (changed || !dwellLocked) {
      clearTimeout(dwellTimer);
      dwellLocked = false;
      dwellMeter.style.width = '30%';
      dwellMeta.textContent = `Dwelling on #${nextId} (${scrollPct}%)…`;
      dwellTimer = setTimeout(() => {
        dwellLocked = true;
        best.classList.add('is-dwelled');
        dwellMeter.style.width = '100%';
        dwellMeta.textContent = `Locked #${nextId} (${scrollPct}% scroll) · ready for voice/note`;
      }, 900);
    }
  }

  if (viewport) {
    viewport.addEventListener('scroll', () => {
      dwellLocked = false;
      evaluateProofSheetFocus();
    }, { passive: true });
  }

  dwellToggle.addEventListener('click', () => {
    dwellEnabled = !dwellEnabled;
    dwellToggle.setAttribute('aria-pressed', String(dwellEnabled));
    dwellToggle.textContent = dwellEnabled ? 'Dwell: ON' : 'Dwell: OFF';
    clearTimeout(dwellTimer);
    dwellLocked = false;
    evaluateProofSheetFocus();
  });

  /* ---------- Tagged Capture Dock + Redline Notes + Copy Brief ---------- */
  let activeTag = 'ux';
  let notes = store.get(KEY_NOTES, []);
  if (!Array.isArray(notes)) notes = [];

  $$('.tagchip').forEach((chip) => {
    chip.addEventListener('click', () => {
      activeTag = chip.dataset.tag;
      $$('.tagchip').forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
    });
  });

  function renderNotes() {
    $('#notes-count').textContent = String(notes.length);
    const list = $('#notes-list');
    if (!notes.length) {
      list.innerHTML = '<li class="empty">No notes saved yet. Use the bottom capture dock or pin a focused proof-sheet section.</li>';
      return;
    }
    list.innerHTML = notes.map((n, i) => `
      <li class="row note-item">
        <div class="note-item__body">
          <span class="note-item__time num">#${esc(n.tag || 'ux')} · ${esc(n.at)} IST · ${esc(n.source)}${n.section ? ' · ' + esc(n.section) : ''}</span>
          ${esc(n.text)}
        </div>
        <button type="button" class="note-item__x" data-del="${i}" aria-label="Delete note ${i + 1}">×</button>
      </li>
    `).join('');
  }

  function addNote(text, source, sectionCtx) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    notes.unshift({
      text: clean,
      tag: activeTag,
      source: source || 'typed',
      section: sectionCtx || null,
      at: istStampFmt.format(new Date())
    });
    store.set(KEY_NOTES, notes);
    renderNotes();
    if (renderer) {
      renderer.emitAction('solohq-redline', 'capture-dock', 'capture_redline', {
        tag: activeTag,
        source: source || 'typed',
        section: sectionCtx || null,
        text: clean
      });
    }
    return true;
  }

  $('#notes-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    notes.splice(Number(btn.dataset.del), 1);
    store.set(KEY_NOTES, notes);
    renderNotes();
  });

  $('#notes-clear').addEventListener('click', () => {
    if (!notes.length) return;
    notes = [];
    store.set(KEY_NOTES, notes);
    renderNotes();
    toast('Redline notes cleared.');
  });

  const dockInput = $('#dock-input');
  $('#dock-save').addEventListener('click', () => {
    const ctx = body.dataset.tab === 'redline' ? `#${focusedSection.id} (${focusedSection.scrollPct}%)` : null;
    if (addNote(dockInput.value, 'dock', ctx)) {
      dockInput.value = '';
      toast(`Saved #${activeTag} note.`);
    } else {
      toast('Type a note or hold mic first.');
    }
  });
  dockInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('#dock-save').click();
    }
  });

  $('#dwell-pin-btn').addEventListener('click', () => {
    const draft = dockInput.value.trim();
    const noteText = draft || `Review ${focusedSection.label} at ${focusedSection.scrollPct}% scroll`;
    addNote(noteText, 'dwell', `#${focusedSection.id}`);
    if (draft) dockInput.value = '';
    $('#redline-status').textContent = `Pinned note to #${focusedSection.id} (${focusedSection.scrollPct}% scroll).`;
    toast(`Pinned to #${focusedSection.id}`);
  });

  async function copyBrief() {
    const t = surfacesData.telemetry || FALLBACK_SURFACES.telemetry;
    const b = surfacesData.bharat || FALLBACK_SURFACES.bharat;
    const u = surfacesData.undorun || FALLBACK_SURFACES.undorun;
    const liveScheds = getSchedules().filter((s) => s.state === 'live').map((s) => s.title);
    const pendingDraft = dockInput.value.trim();
    const noteItems = pendingDraft
      ? [{ tag: activeTag, text: pendingDraft, section: null }, ...notes]
      : notes;

    const briefLines = [
      '# SoloHQ Founder Handoff Brief',
      `Mode: ${body.dataset.mode === 'founder' ? 'Founder' : 'Personal'} | Stamp: ${istStampFmt.format(new Date())} IST`,
      '',
      '## Verified State',
      `- 3harness (7d): ${t.jobs} jobs, ${t.verify_pass_pct}% verify (${t.verify_passed}/${t.verify_total}), ${t.cache_ratio_pct}% cache, ${t.tokens_offloaded_m}M offloaded`,
      `- Desks: agy-a (344k/job), agy-b/c/d (350k-490k/job), claude-a (2.79M/job, resets Dec 22), codex-a (4.66M/job, cap reached)`,
      `- UndoRun: ${u.live_wave} LIVE on ${u.url} (HTTP ${u.http_status}); ${u.queued_wave} queued`,
      `- Brand Bharat 2035 (RO): ${b.registrations} regs / ${b.unstop_views} views (${b.conversion_pct}%), ${b.brand_emails_sent}/${b.brand_emails_total} emails sent`,
      `- Live schedules: ${liveScheds.length ? liveScheds.join('; ') : 'none'}`,
      '',
      '## Redline Notes'
    ];
    if (noteItems.length) {
      noteItems.slice().reverse().forEach((n, i) => {
        briefLines.push(`${i + 1}. [#${n.tag || 'ux'}${n.section ? ' @ ' + n.section : ''}] ${n.text}`);
      });
    } else {
      briefLines.push('1. (none captured)');
    }
    const ok = await copyText(briefLines.join('\n'));
    toast(ok ? 'Brief copied to clipboard.' : 'Copy blocked by browser.');
  }

  $('#dock-copy-brief').addEventListener('click', copyBrief);
  $('#copy-prompt').addEventListener('click', copyBrief);

  /* ---------- Voice (Web Speech API) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let heard = '';
  let voiceLive = false;

  function startVoice(onState) {
    if (!SR) return false;
    if (voiceLive) return true;
    heard = '';
    rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = (e) => {
      let text = '';
      for (let i = 0; i < e.results.length; i += 1) text += e.results[i][0].transcript;
      heard = text;
      if (onState) onState('result', text);
    };
    rec.onerror = (e) => { if (onState) onState('error', e.error); };
    rec.onend = () => { voiceLive = false; if (onState) onState('end', heard); };
    try { rec.start(); voiceLive = true; } catch { return false; }
    return true;
  }

  function stopVoice() {
    if (rec && voiceLive) {
      try { rec.stop(); } catch { /* ignore */ }
    }
  }

  const holdBtn = $('#hold-talk');
  const holdLabel = $('#hold-label');
  let holding = false;

  function beginHold(e) {
    e.preventDefault();
    if (holding) return;
    if (!SR) {
      toast('Mic speech API unavailable; type in dock or pin section in Redline.');
      dockInput.focus();
      return;
    }
    holding = true;
    holdBtn.classList.add('is-live');
    holdLabel.textContent = 'LIVE';
    const started = startVoice((kind, val) => {
      if (kind === 'end') {
        holdBtn.classList.remove('is-live');
        holdLabel.textContent = 'HOLD';
        const ctx = body.dataset.tab === 'redline' ? `#${focusedSection.id}` : null;
        if (addNote(val || '', 'voice', ctx)) toast(`Voice note saved (#${activeTag}).`);
        else toast('Heard nothing. Hold longer or type.');
      } else if (kind === 'error' && val === 'not-allowed') {
        toast('Mic blocked in site settings.');
      }
    });
    if (!started) {
      holding = false;
      holdBtn.classList.remove('is-live');
      holdLabel.textContent = 'HOLD';
    }
  }

  function endHold() {
    if (!holding) return;
    holding = false;
    stopVoice();
  }

  holdBtn.addEventListener('pointerdown', (e) => {
    try { holdBtn.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    beginHold(e);
  });
  holdBtn.addEventListener('pointerup', endHold);
  holdBtn.addEventListener('pointercancel', endHold);
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  const redlineMic = $('#redline-mic');
  if (!SR) {
    redlineMic.textContent = 'Mic Unavailable (Use Pin)';
    redlineMic.disabled = true;
  } else {
    redlineMic.addEventListener('click', () => {
      if (voiceLive) { stopVoice(); return; }
      const ok = startVoice((kind, val) => {
        if (kind === 'result') $('#redline-status').textContent = `Hearing (#${focusedSection.id}): ${val}`;
        if (kind === 'error') $('#redline-status').textContent = `Voice error: ${val}`;
        if (kind === 'end') {
          redlineMic.setAttribute('aria-pressed', 'false');
          redlineMic.textContent = 'Speak to Focused';
          if (addNote(val || '', 'dwell-voice', `#${focusedSection.id} (${focusedSection.scrollPct}%)`)) {
            $('#redline-status').textContent = `Saved voice note to #${focusedSection.id}.`;
          }
        }
      });
      if (ok) {
        redlineMic.setAttribute('aria-pressed', 'true');
        redlineMic.textContent = 'Stop Listening';
        $('#redline-status').textContent = `Listening for #${focusedSection.id}…`;
      }
    });
  }

  /* ---------- A2UI Live Sandbox Tab ---------- */
  let activePresetKey = 'pulse';

  function renderPresetButtons() {
    const presets = surfacesData.presets || FALLBACK_SURFACES.presets;
    const container = $('#a2ui-presets');
    container.innerHTML = Object.keys(presets).map((key) => `
      <button type="button" class="chip ${key === activePresetKey ? 'is-active' : ''}" data-preset="${esc(key)}">${esc(presets[key].label || key)}</button>
    `).join('');
  }

  function loadPresetIntoEditor(key) {
    const presets = surfacesData.presets || FALLBACK_SURFACES.presets;
    const chosen = presets[key] || presets[Object.keys(presets)[0]];
    if (!chosen) return;
    activePresetKey = key;
    renderPresetButtons();
    $('#a2ui-editor').value = JSON.stringify(chosen.messages, null, 2);
    applyEditorJSON();
  }

  function applyEditorJSON() {
    const editor = $('#a2ui-editor');
    const pill = $('#a2ui-valid-pill');
    const diag = $('#a2ui-diag');
    const mount = $('#a2ui-sandbox-mount');
    if (!window.A2UIRenderer) {
      pill.textContent = 'ERROR';
      diag.textContent = 'A2UIRenderer not loaded.';
      return;
    }

    const validation = window.A2UIRenderer.validateMessages(editor.value, catalogData);
    if (!validation.valid) {
      pill.textContent = 'INVALID';
      pill.className = 'pill pill--warn num';
      diag.className = 'note a2ui-diag a2ui-diag--err';
      diag.textContent = validation.errors.join(' | ');
      return;
    }

    try {
      const sandboxRenderer = window.A2UIRenderer.createRenderer({
        catalog: catalogData,
        onAction: recordA2UIAction
      });
      const touched = sandboxRenderer.processMessages(validation.messages);
      const targetId = touched[touched.length - 1];
      if (targetId) {
        sandboxRenderer.renderSurface(targetId, mount);
      }
      pill.textContent = 'VALID v0.9';
      pill.className = 'pill pill--ok num';
      diag.className = 'note a2ui-diag';
      diag.textContent = `Rendered surface "${targetId}" (${validation.messages.length} messages).`;
    } catch (err) {
      pill.textContent = 'ERROR';
      pill.className = 'pill pill--warn num';
      diag.className = 'note a2ui-diag a2ui-diag--err';
      diag.textContent = err.message;
    }
  }

  $('#a2ui-presets').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    loadPresetIntoEditor(btn.dataset.preset);
  });
  $('#a2ui-apply').addEventListener('click', applyEditorJSON);
  $('#a2ui-reset').addEventListener('click', () => loadPresetIntoEditor(activePresetKey));

  /* ---------- Boot & Remote Hydration ---------- */
  function renderAll() {
    renderPulseSurface();
    renderSchedules();
    renderBharat();
    renderRunwaySurface();
    renderNotes();
    renderActionLog();
    renderPresetButtons();
    loadPresetIntoEditor(activePresetKey);
    tickClocks();
  }

  async function hydrateFromNetwork() {
    try {
      const [surfRes, catRes] = await Promise.all([
        fetch('/hq/surfaces.json', { cache: 'no-cache' }),
        fetch('/hq/catalog.json', { cache: 'no-cache' })
      ]);
      if (catRes.ok) {
        catalogData = await catRes.json();
      }
      if (surfRes.ok) {
        surfacesData = await surfRes.json();
        renderAll();
      }
    } catch {
      /* Offline or local preview: keep embedded verified fallback telemetry */
    }
  }

  setMode(store.get(KEY_MODE, 'personal'));
  setTab('pulse');
  renderAll();
  hydrateFromNetwork();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/hq/sw.js', { scope: '/hq/' }).catch(() => { /* non-fatal */ });
    });
  }
})();
