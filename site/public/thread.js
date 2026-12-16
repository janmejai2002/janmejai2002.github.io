/*
 * The gold thread: what happens under a reader's hand, on every page.
 *
 *   tap anywhere    the surface cracks a little, and mends
 *   follow a link   the crack runs on from the fingertip while the next page
 *                   loads, and the next page opens out of that same crack
 *   go back         the page closes into the crack it came from
 *
 * A plain blocking script, not a module: `pagereveal` fires before the first
 * paint of the new page, and a deferred script would miss it. It is shared with
 * the About page, which is built separately. Nothing here delays a navigation,
 * and reduced motion switches all of it off.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var KEY = 'waibi:passage';
  var STEPS = 36; // points on each side of the fingertip
  var OPEN_MS = 760;
  var CLOSE_MS = 620;

  var store = {
    get: function () { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set: function (v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* private window */ } },
  };

  var rng = function (seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  var hash = function (s) {
    var h = 7;
    for (var i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
    return h >>> 0;
  };

  /* ---------- geometry ---------- */

  /** One crack across the whole screen, through (x, y), leaning by `tilt`. */
  function crackThrough(p) {
    var rand = rng(p.seed);
    var w = innerWidth;
    var h = innerHeight;
    var reach = Math.hypot(w, h) * 1.05;
    var dir = { x: Math.sin(p.tilt), y: Math.cos(p.tilt) };
    var nor = { x: dir.y, y: -dir.x };
    var sway = Math.min(w, h) * 0.05;
    var side = function (sign) {
      var pts = [];
      var drift = 0;
      for (var i = 1; i <= STEPS; i++) {
        var s = reach * Math.pow(i / STEPS, 1.18);
        drift += (rand() - 0.5) * sway * 0.72;
        drift *= 0.88;
        var facet = Math.sin(i * 0.55 + p.seed) * sway * 0.22;
        var jag = (rand() - 0.5) * sway * 0.28;
        var o = drift + facet + jag;
        pts.push({ x: p.x + dir.x * s * sign + nor.x * o, y: p.y + dir.y * s * sign + nor.y * o });
      }
      return pts;
    };
    var up = side(-1).reverse();
    var down = side(1);
    var pts = up.concat([{ x: p.x, y: p.y }], down);
    // Far enough for both lips to clear every corner.
    var far = 0;
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(function (c) {
      far = Math.max(far, Math.abs((c[0] - p.x) * nor.x + (c[1] - p.y) * nor.y));
    });
    // Hairlines that leave the main crack and stop.
    var twigs = [];
    for (var i = 6; i < pts.length - 6; i += 5) {
      if (rand() < 0.35) continue;
      var sgn = rand() < 0.5 ? -1 : 1;
      var len = 20 + rand() * 64;
      var lean = (rand() - 0.5) * 1.15;
      var tx = nor.x * sgn + dir.x * lean;
      var ty = nor.y * sgn + dir.y * lean;
      var a = pts[i];
      var tPts = [a];
      for (var k = 1; k <= 4; k++) {
        var f = k / 4;
        var bend = (rand() - 0.5) * 7 * (1 - f * 0.4);
        tPts.push({
          x: a.x + tx * len * f + dir.x * bend,
          y: a.y + ty * len * f + dir.y * bend,
        });
      }
      twigs.push({ at: i, side: sgn, pts: tPts });
    }
    return { pts: pts, nor: nor, far: far + sway * 2.4, twigs: twigs };
  }

  function strip(c, half) {
    var a = [];
    var b = [];
    c.pts.forEach(function (q) {
      a.push((q.x + c.nor.x * half).toFixed(1) + 'px ' + (q.y + c.nor.y * half).toFixed(1) + 'px');
      b.unshift((q.x - c.nor.x * half).toFixed(1) + 'px ' + (q.y - c.nor.y * half).toFixed(1) + 'px');
    });
    return 'polygon(' + a.concat(b).join(',') + ')';
  }

  /* ---------- drawing ---------- */
  var canvas = null;
  var ctx = null;
  var gold = null;

  function surface() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000';
      root.appendChild(canvas);
      ctx = canvas.getContext('2d');
    }
    var k = Math.min(devicePixelRatio || 1, 2);
    var w = Math.round(innerWidth * k);
    var h = Math.round(innerHeight * k);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
    }
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    gold = getComputedStyle(root).getPropertyValue('--gold').trim() || '#C2913A';
    return ctx;
  }
  function wipe() { if (ctx) ctx.clearRect(0, 0, innerWidth, innerHeight); }
  function dismiss() {
    if (canvas) canvas.remove();
    canvas = ctx = null;
  }

  function goldGrad(a, b) {
    if (Math.hypot(b.x - a.x, b.y - a.y) < 1) return gold;
    var g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    g.addColorStop(0, '#8E6320');
    g.addColorStop(0.26, '#DFB962');
    g.addColorStop(0.5, '#F7E3A3');
    g.addColorStop(0.76, '#C2913A');
    g.addColorStop(1, '#8B5E1E');
    return g;
  }

  function strokePolyline(pts, dx, dy) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x + dx, pts[0].y + dy);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + dx, pts[i].y + dy);
    ctx.stroke();
  }

  function strokeTapered(pts, baseW, baseAlpha, style, dx, dy, tipBias) {
    var segs = pts.length - 1;
    for (var i = 0; i < segs; i++) {
      var k = (i + 0.5) / segs;
      var taper = 1 - 0.78 * Math.pow(k, 1.35);
      ctx.strokeStyle = style;
      ctx.lineWidth = Math.max(0.35, baseW * taper);
      ctx.globalAlpha = tipBias ? baseAlpha * (0.28 + 0.72 * k) : baseAlpha;
      ctx.beginPath();
      ctx.moveTo(pts[i].x + dx, pts[i].y + dy);
      ctx.lineTo(pts[i + 1].x + dx, pts[i + 1].y + dy);
      ctx.stroke();
    }
  }

  /** 3-pass painterly lacquer stroke: warm dark crevice halo -> burnished molten gold core -> bright white-gold specular filament. */
  function bead(pts, width, alpha, opt) {
    if (pts.length < 2 || alpha <= 0) return;
    var taper = opt && opt.taper;
    var grad = goldGrad(pts[0], pts[pts.length - 1]);
    var crevice = 'rgba(22, 15, 8, 0.44)';

    if (taper) {
      // Soft outer aura + Pass 1: warm dark crevice halo
      strokeTapered(pts, width * 4.2, alpha * 0.1, gold, 0, 0, false);
      strokeTapered(pts, width * 2.45, alpha * 0.7, crevice, 0, 0, false);
      // Pass 2: burnished molten gold core
      strokeTapered(pts, width, alpha * 0.98, grad, 0, 0, false);
      // Pass 3: bright white-gold specular filament strongest at the growing tip
      strokeTapered(pts, width * 0.36, alpha * 0.92, '#FFF3CE', -0.25, -0.25, true);
      var tip = pts[pts.length - 1];
      ctx.fillStyle = '#FFF6DA';
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, Math.max(0.55, width * 0.28), 0, 6.2832);
      ctx.fill();
    } else {
      // Soft ambient aura + Pass 1: warm dark crevice halo
      ctx.strokeStyle = gold;
      ctx.lineWidth = width * 4.2;
      ctx.globalAlpha = alpha * 0.1;
      strokePolyline(pts, 0, 0);

      ctx.strokeStyle = crevice;
      ctx.lineWidth = width * 2.4;
      ctx.globalAlpha = alpha * 0.65;
      strokePolyline(pts, 0, 0);

      // Pass 2: burnished molten gold core
      ctx.strokeStyle = grad;
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha * 0.98;
      strokePolyline(pts, 0, 0);

      // Pass 3: bright white-gold specular filament + luminous growing ends
      ctx.strokeStyle = '#FFF3CE';
      ctx.lineWidth = Math.max(0.45, width * 0.34);
      ctx.globalAlpha = alpha * 0.72;
      strokePolyline(pts, -0.35, -0.35);

      if (pts.length >= 4) {
        var tipCount = Math.min(4, Math.floor(pts.length / 2));
        ctx.lineWidth = Math.max(0.55, width * 0.42);
        ctx.globalAlpha = alpha * 0.92;
        strokePolyline(pts.slice(0, tipCount), -0.2, -0.2);
        strokePolyline(pts.slice(pts.length - tipCount), -0.2, -0.2);
      }
    }
    ctx.globalAlpha = 1;
  }

  /** `grow` runs the crack out from the fingertip; `half` parts its two lips. */
  function drawCrack(c, grow, half, alpha) {
    wipe();
    var mid = STEPS;
    var span = Math.max(1, Math.round(grow * STEPS));
    var line = c.pts.slice(mid - span, mid + span + 1);
    var move = function (pts, d) {
      return d ? pts.map(function (q) { return { x: q.x + c.nor.x * d, y: q.y + c.nor.y * d }; }) : pts;
    };
    if (half < 1) bead(line, 2.35, alpha);
    else {
      bead(move(line, half), 2.35, alpha);
      bead(move(line, -half), 2.35, alpha);
    }
    c.twigs.forEach(function (t) {
      if (Math.abs(t.at - mid) > span) return;
      bead(half < 1 ? t.pts : move(t.pts, half * t.side), 1.15, alpha * 0.8, { taper: true });
    });
  }

  var ease = function (t) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3); };
  function run(ms, step, done) {
    var t0 = performance.now();
    var id = 0;
    var tick = function (now) {
      var t = Math.min(1, (now - t0) / ms);
      step(t);
      if (t < 1) id = requestAnimationFrame(tick);
      else if (done) done();
    };
    id = requestAnimationFrame(tick);
    return function () { cancelAnimationFrame(id); };
  }

  /* ---------- a tap: it cracks, it mends ---------- */
  var sparks = [];
  var sparkRaf = 0;
  function spark(x, y, size) {
    if (leaving) return;
    var rand = rng((x * 73 + y * 151 + performance.now()) | 0);
    var arms = [];
    var n = 4 + Math.floor(rand() * 2);
    var turn = rand() * 6.28;
    for (var i = 0; i < n; i++) {
      var a = turn + (i / n) * 6.28 + (rand() - 0.5) * 0.65;
      var len = (20 + rand() * 32) * (size || 1);
      var pts = [{ x: x, y: y }];
      var segs = 8;
      for (var s = 1; s <= segs; s++) {
        a += (rand() - 0.5) * 0.42;
        var last = pts[pts.length - 1];
        pts.push({ x: last.x + (Math.cos(a) * len) / segs, y: last.y + (Math.sin(a) * len) / segs });
      }
      arms.push(pts);
    }
    sparks.push({ t0: performance.now(), arms: arms });
    surface();
    if (!sparkRaf) sparkRaf = requestAnimationFrame(sparkFrame);
  }
  function sliceArm(arm, frac) {
    if (frac <= 0.02 || arm.length < 2) return null;
    if (frac >= 0.999) return arm;
    var segs = arm.length - 1;
    var pos = frac * segs;
    var whole = Math.floor(pos);
    var rem = pos - whole;
    var out = arm.slice(0, whole + 1);
    if (whole < segs && rem > 0.001) {
      var a = arm[whole];
      var b = arm[whole + 1];
      out.push({ x: a.x + (b.x - a.x) * rem, y: a.y + (b.y - a.y) * rem });
    }
    return out.length >= 2 ? out : null;
  }

  function sparkFrame(now) {
    sparkRaf = 0;
    if (leaving) {
      sparks = [];
      return;
    }
    wipe();
    sparks = sparks.filter(function (s) { return now - s.t0 < 900; });
    sparks.forEach(function (s) {
      var t = now - s.t0;
      var out = ease(t / 180);
      var back = t > 260 ? ease((t - 260) / 640) : 0; // the gold draws back in as the surface closes
      var reach = out * (1 - back);
      var alpha = 1 - back * 0.85;
      var width = 1.45 * (1 - back * 0.45);
      s.arms.forEach(function (arm) {
        var pts = sliceArm(arm, reach);
        if (pts) bead(pts, width, alpha, { taper: true });
      });
    });
    if (sparks.length) sparkRaf = requestAnimationFrame(sparkFrame);
    else dismiss();
  }

  // Surfaces that already answer a touch in their own way, places to type, and text controls/links.
  var OWN = 'input, textarea, select, dialog, .plate.gl, .plateart, [data-bowl], canvas, [data-no-thread]';
  var QUIET = OWN + ', a[href], button, summary, label, [popovertarget], [popover], [role="button"], [contenteditable]';
  var down = null;
  addEventListener('pointerdown', function (e) {
    down = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
  }, { passive: true });
  addEventListener('pointerup', function (e) {
    if (!down || !(e.target instanceof Element)) return;
    var still = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && e.timeStamp - down.t < 450;
    down = null;
    if (!still || e.detail > 1 || e.target.closest(QUIET)) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && sel.toString().trim()) return;
    spark(e.clientX, e.clientY, 1);
  }, { passive: true });

  /* ---------- following a link ---------- */
  var leaving = null;
  var stopGrow = null;

  function clearSparks() {
    sparks = [];
    if (sparkRaf) {
      cancelAnimationFrame(sparkRaf);
      sparkRaf = 0;
    }
  }

  function begin(x, y, href) {
    clearSparks();
    var deeper = href.pathname.split('/').length >= location.pathname.split('/').length;
    var seed = hash(href.pathname);
    leaving = {
      x: x, y: y, seed: seed, at: Date.now(), to: href.pathname,
      // Every destination has its own crack. Going deeper splits the page
      // upright; coming back up to a room splits it across.
      tilt: (deeper ? 0.12 : 1.25) + ((seed % 100) / 100 - 0.5) * 0.5,
      w: innerWidth, h: innerHeight,
    };
    store.set(leaving);
    var c = crackThrough(leaving);
    surface();
    if (stopGrow) stopGrow();
    var waitRaf = 0;
    var waitTimer = 0;
    var cancelRun = run(520, function (t) { drawCrack(c, ease(t), 0, 1); }, function () {
      // Still waiting on the network: the crack breathes until the page comes.
      var wait = function (now) {
        if (!leaving) return;
        drawCrack(c, 1, 0, 0.72 + 0.28 * Math.sin(now / 260));
        waitRaf = requestAnimationFrame(wait);
      };
      waitRaf = requestAnimationFrame(wait);
      // A download or a cancelled load never leaves the page: let go of it.
      waitTimer = setTimeout(function () { if (leaving) { leaving = null; dismiss(); } }, 9000);
    });
    stopGrow = function () {
      cancelRun();
      if (waitRaf) cancelAnimationFrame(waitRaf);
      if (waitTimer) clearTimeout(waitTimer);
      stopGrow = null;
    };
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target instanceof Element && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.closest('[data-no-thread]')) return;
    var rawHref = a.getAttribute('href');
    if (!rawHref || rawHref.charAt(0) === '#') return;
    var href;
    try { href = new URL(rawHref, location.href); } catch (err) { return; }
    if (href.protocol !== 'http:' && href.protocol !== 'https:') return;
    if (href.origin !== location.origin || /\.(xml|txt|md|json|pdf|zip)$/.test(href.pathname)) return;
    if (href.pathname === location.pathname && href.search === location.search) return;
    var x = e.clientX;
    var y = e.clientY;
    if (!x && !y) { // the keyboard
      var r = a.getBoundingClientRect();
      x = r.left + Math.min(r.width / 2, 120);
      y = r.top + r.height / 2;
    }
    // A piece's own drawing travels with the reader into the piece.
    var piece = a.closest('[data-piece]');
    var art = piece && piece.querySelector('svg[data-art].is-drawn');
    document.querySelectorAll('[data-carried]').forEach(function (el) {
      el.style.viewTransitionName = '';
      el.removeAttribute('data-carried');
    });
    if (art) {
      art.style.viewTransitionName = 'piece-art';
      art.setAttribute('data-carried', '');
    }
    begin(x, y, href);
    if (art) { leaving.art = true; store.set(leaving); }
  });

  addEventListener('pageswap', function () {
    if (!leaving) return;
    if (stopGrow) stopGrow();
    drawCrack(crackThrough(leaving), 1, 0, 1);
  });

  /* ---------- arriving ---------- */
  var css = document.createElement('style');
  css.textContent =
    'html[data-passage]::view-transition-group(root){animation:none}' +
    'html[data-passage]::view-transition-old(root),html[data-passage]::view-transition-new(root){animation:none;mix-blend-mode:normal;opacity:1}' +
    'html[data-passage=close]::view-transition-old(root){z-index:1}' +
    'html[data-passage]::view-transition-group(gold-thread){animation:none;z-index:9}' +
    'html[data-passage]::view-transition-new(gold-thread){animation:none;opacity:1}';
  document.head.appendChild(css);

  /** Where view transitions do not run, the crack is still there on arrival, and mends. */
  function mendOnly(p) {
    var c = crackThrough(p);
    surface();
    if (stopGrow) stopGrow();
    stopGrow = run(620, function (t) { drawCrack(c, 1 - ease(t) * 0.9, 0, 1 - t); }, function () {
      stopGrow = null;
      dismiss();
    });
  }

  function passage(vt, p, closing) {
    root.dataset.passage = closing ? 'close' : 'open';
    if (p.art && !closing) root.classList.add('carried');
    var c = crackThrough(p);
    surface();
    canvas.style.viewTransitionName = 'gold-thread';
    drawCrack(c, 1, closing ? c.far : 0, 1);
    var active = true;
    vt.ready.then(function () {
      if (!active) return;
      var wide = strip(c, c.far);
      var shut = strip(c, 0);
      var anim = root.animate(
        { clipPath: closing ? [wide, shut] : [shut, wide] },
        {
          duration: closing ? CLOSE_MS : OPEN_MS,
          easing: closing ? 'cubic-bezier(.5,0,.3,1)' : 'cubic-bezier(.62,.02,.18,1)',
          fill: 'both',
          pseudoElement: closing ? '::view-transition-old(root)' : '::view-transition-new(root)',
        }
      );
      var follow = function () {
        if (!active || !canvas) return;
        var t = anim.effect && anim.effect.getComputedTiming().progress;
        if (t !== null && t !== undefined) drawCrack(c, 1, c.far * (closing ? 1 - t : t), 1);
        if (anim.playState === 'running') requestAnimationFrame(follow);
      };
      requestAnimationFrame(follow);
    }).catch(function () { /* skipped: the finished handler below still tidies up */ });
    var tidy = function () {
      active = false;
      delete root.dataset.passage;
      if (!canvas) return;
      canvas.style.viewTransitionName = '';
      if (closing) {
        if (stopGrow) stopGrow();
        stopGrow = run(420, function (t) { drawCrack(c, 1, 0, 1 - ease(t)); }, function () {
          stopGrow = null;
          dismiss();
        });
      } else dismiss();
    };
    vt.finished.then(tidy, tidy);
  }

  function fresh(p) { return p && Date.now() - p.at < 15000 && p.to === location.pathname; }

  if ('onpagereveal' in window) {
    addEventListener('pagereveal', function (e) {
      leaving = null;
      if (stopGrow) stopGrow();
      clearSparks();
      var p = store.get();
      var act = window.navigation && navigation.activation;
      var back = act && act.navigationType === 'traverse';
      var reload = act && act.navigationType === 'reload';
      if (!e.viewTransition) {
        dismiss();
        if (!back && !reload && fresh(p)) mendOnly(p);
        return;
      }
      if (back) {
        var same = p && p.w === innerWidth;
        passage(e.viewTransition, {
          x: same ? p.x : innerWidth / 2, y: same ? p.y : innerHeight / 2,
          seed: p ? p.seed : 11, tilt: p ? p.tilt : 0.1,
        }, true);
      } else if (!reload && fresh(p)) passage(e.viewTransition, p, false);
    });
  } else {
    addEventListener('DOMContentLoaded', function () {
      var p = store.get();
      if (fresh(p)) mendOnly(p);
    });
  }
  addEventListener('pagehide', function () {
    clearSparks();
    if (!leaving && !root.dataset.passage) dismiss();
  });
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    leaving = null;
    if (stopGrow) stopGrow();
    clearSparks();
    root.classList.remove('carried');
    document.querySelectorAll('[data-carried]').forEach(function (el) {
      el.style.viewTransitionName = '';
      el.removeAttribute('data-carried');
    });
    if (!root.dataset.passage) dismiss();
  });

  window.goldThread = { spark: spark };
})();
