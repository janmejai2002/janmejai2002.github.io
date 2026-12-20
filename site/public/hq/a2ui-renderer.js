/* SoloHQ native A2UI v0.9 declarative renderer.
 * Supports createSurface, updateComponents, updateDataModel, deleteSurface,
 * JSON Pointer bindings, catalog validation, and bidirectional action events.
 * Zero innerHTML, zero eval, zero arbitrary HTML/JS execution.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.A2UIRenderer = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const PROTOCOL_VERSION = 'v0.9';
  const DEFAULT_CATALOG_ID = 'https://janmejai.in/hq/catalog.json';
  const ALLOWED_COMPONENTS = new Set([
    'SurfaceCard',
    'MetricRow',
    'LedgerTable',
    'ApprovalSwitch',
    'RunwayGauge'
  ]);
  const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function decodePointerSegment(seg) {
    return seg.replace(/~1/g, '/').replace(/~0/g, '~');
  }

  function splitPointer(pointer) {
    if (!pointer || pointer === '/') return [];
    const clean = pointer.startsWith('/') ? pointer.slice(1) : pointer;
    if (!clean) return [];
    return clean.split('/').map(decodePointerSegment);
  }

  function resolvePointer(model, pointer) {
    if (pointer == null || pointer === '' || pointer === '/') return model;
    const parts = splitPointer(String(pointer));
    let cur = model;
    for (let i = 0; i < parts.length; i += 1) {
      const key = parts[i];
      if (UNSAFE_KEYS.has(key) || cur == null || typeof cur !== 'object') return undefined;
      cur = Array.isArray(cur) ? cur[Number(key)] : cur[key];
    }
    return cur;
  }

  function cloneValue(v) {
    if (v === undefined) return undefined;
    return JSON.parse(JSON.stringify(v));
  }

  function setPointer(model, pointer, value) {
    if (!pointer || pointer === '/') {
      return isPlainObject(value) ? cloneValue(value) : {};
    }
    const base = isPlainObject(model) ? model : {};
    const parts = splitPointer(String(pointer));
    if (!parts.length) return base;
    let cur = base;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const key = parts[i];
      if (UNSAFE_KEYS.has(key)) return base;
      const nextKey = parts[i + 1];
      const nextIsIndex = /^\d+$/.test(nextKey);
      if (!isPlainObject(cur[key]) && !Array.isArray(cur[key])) {
        cur[key] = nextIsIndex ? [] : {};
      }
      cur = cur[key];
    }
    const leaf = parts[parts.length - 1];
    if (UNSAFE_KEYS.has(leaf)) return base;
    if (value === undefined) {
      if (Array.isArray(cur)) cur.splice(Number(leaf), 1);
      else delete cur[leaf];
    } else {
      cur[leaf] = cloneValue(value);
    }
    return base;
  }

  function resolveBinding(value, dataModel) {
    if (isPlainObject(value) && typeof value.path === 'string' && Object.keys(value).length === 1) {
      const resolved = resolvePointer(dataModel, value.path);
      return resolved !== undefined ? resolved : '';
    }
    if (typeof value === 'string' && value.includes('${')) {
      return value.replace(/\$\{([^}]+)\}/g, function (_, ptr) {
        const resolved = resolvePointer(dataModel, ptr.trim());
        return resolved == null ? '' : String(resolved);
      });
    }
    if (Array.isArray(value)) {
      return value.map(function (item) { return resolveBinding(item, dataModel); });
    }
    if (isPlainObject(value)) {
      const out = {};
      const keys = Object.keys(value);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (!UNSAFE_KEYS.has(k)) {
          out[k] = resolveBinding(value[k], dataModel);
        }
      }
      return out;
    }
    return value;
  }

  function parseMessages(input) {
    if (Array.isArray(input)) return input;
    if (isPlainObject(input)) return [input];
    if (typeof input !== 'string') {
      throw new Error('A2UI payload must be JSON text, an object, or an array of messages.');
    }
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [parsed];
    }
    // Support NDJSON / JSONL stream format
    return trimmed
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean)
      .map(function (line) { return JSON.parse(line); });
  }

  function validateMessage(msg, allowedComponents) {
    const errors = [];
    const allowed = allowedComponents || ALLOWED_COMPONENTS;
    if (!isPlainObject(msg)) {
      return ['Message must be a JSON object.'];
    }
    if (msg.version && msg.version !== PROTOCOL_VERSION) {
      errors.push('Unsupported A2UI version "' + String(msg.version) + '"; expected "' + PROTOCOL_VERSION + '".');
    }
    const ops = ['createSurface', 'updateComponents', 'updateDataModel', 'deleteSurface'].filter(function (k) {
      return k in msg;
    });
    if (ops.length !== 1) {
      errors.push('Each A2UI v0.9 message must contain exactly one operation (createSurface, updateComponents, updateDataModel, or deleteSurface).');
      return errors;
    }
    const op = ops[0];
    const body = msg[op];
    if (!isPlainObject(body) || typeof body.surfaceId !== 'string' || !body.surfaceId.trim()) {
      errors.push(op + ' requires a non-empty string surfaceId.');
      return errors;
    }
    if (op === 'createSurface') {
      if (body.catalogId && body.catalogId !== DEFAULT_CATALOG_ID && !String(body.catalogId).endsWith('/catalog.json')) {
        errors.push('Unsupported catalogId "' + String(body.catalogId) + '".');
      }
    } else if (op === 'updateComponents') {
      if (!Array.isArray(body.components) || body.components.length === 0) {
        errors.push('updateComponents requires a non-empty components array.');
      } else {
        for (let i = 0; i < body.components.length; i += 1) {
          const comp = body.components[i];
          if (!isPlainObject(comp) || typeof comp.id !== 'string' || !comp.id.trim()) {
            errors.push('Component at index ' + i + ' requires a non-empty string id.');
            continue;
          }
          if (typeof comp.component !== 'string' || !allowed.has(comp.component)) {
            errors.push('Disallowed or unknown component "' + String(comp.component) + '" on id "' + comp.id + '".');
          }
        }
      }
    } else if (op === 'updateDataModel') {
      if (body.path != null && typeof body.path !== 'string') {
        errors.push('updateDataModel.path must be a string JSON Pointer.');
      }
    }
    return errors;
  }

  function validateMessages(input, catalog) {
    const allowed = catalog && isPlainObject(catalog.components)
      ? new Set(Object.keys(catalog.components))
      : ALLOWED_COMPONENTS;
    let msgs;
    try {
      msgs = parseMessages(input);
    } catch (err) {
      return { valid: false, errors: [err.message], messages: [] };
    }
    const errors = [];
    for (let i = 0; i < msgs.length; i += 1) {
      const msgErrors = validateMessage(msgs[i], allowed);
      for (let j = 0; j < msgErrors.length; j += 1) {
        errors.push('[' + i + '] ' + msgErrors[j]);
      }
    }
    return { valid: errors.length === 0, errors: errors, messages: msgs };
  }

  function clampPct(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Math.max(0, Math.min(100, num));
  }

  function el(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createRenderer(options) {
    const opts = options || {};
    const doc = opts.document || (typeof document !== 'undefined' ? document : null);
    const catalog = opts.catalog || null;
    const allowedComponents = catalog && isPlainObject(catalog.components)
      ? new Set(Object.keys(catalog.components))
      : new Set(ALLOWED_COMPONENTS);
    const onAction = typeof opts.onAction === 'function' ? opts.onAction : function () {};
    const surfaces = new Map();
    const mounts = new Map();

    function getSurface(surfaceId) {
      return surfaces.get(surfaceId) || null;
    }

    function emitAction(surfaceId, sourceComponentId, name, rawContext) {
      const surface = surfaces.get(surfaceId);
      const dataModel = surface ? surface.dataModel : {};
      const resolvedContext = rawContext ? resolveBinding(rawContext, dataModel) : {};
      const payload = {
        version: PROTOCOL_VERSION,
        action: {
          name: String(name || 'interaction'),
          surfaceId: String(surfaceId),
          sourceComponentId: String(sourceComponentId),
          timestamp: new Date().toISOString(),
          context: isPlainObject(resolvedContext) ? resolvedContext : {}
        }
      };
      onAction(payload);
      return payload;
    }

    function applyMessage(msg) {
      const errs = validateMessage(msg, allowedComponents);
      if (errs.length) {
        throw new Error(errs.join(' '));
      }
      if (msg.createSurface) {
        const s = msg.createSurface;
        surfaces.set(s.surfaceId, {
          surfaceId: s.surfaceId,
          catalogId: s.catalogId || DEFAULT_CATALOG_ID,
          rootId: s.rootId || 'root',
          components: new Map(),
          order: [],
          dataModel: isPlainObject(s.initialData) ? cloneValue(s.initialData) : {}
        });
        return s.surfaceId;
      }
      if (msg.updateComponents) {
        const u = msg.updateComponents;
        let surface = surfaces.get(u.surfaceId);
        if (!surface) {
          surface = {
            surfaceId: u.surfaceId,
            catalogId: DEFAULT_CATALOG_ID,
            rootId: 'root',
            components: new Map(),
            order: [],
            dataModel: {}
          };
          surfaces.set(u.surfaceId, surface);
        }
        for (let i = 0; i < u.components.length; i += 1) {
          const comp = cloneValue(u.components[i]);
          if (!surface.components.has(comp.id)) {
            surface.order.push(comp.id);
          }
          surface.components.set(comp.id, comp);
        }
        return u.surfaceId;
      }
      if (msg.updateDataModel) {
        const d = msg.updateDataModel;
        let surface = surfaces.get(d.surfaceId);
        if (!surface) {
          surface = {
            surfaceId: d.surfaceId,
            catalogId: DEFAULT_CATALOG_ID,
            rootId: 'root',
            components: new Map(),
            order: [],
            dataModel: {}
          };
          surfaces.set(d.surfaceId, surface);
        }
        const path = d.path || '/';
        if (d.op === 'remove') {
          surface.dataModel = setPointer(surface.dataModel, path, undefined);
        } else {
          surface.dataModel = setPointer(surface.dataModel, path, d.value);
        }
        return d.surfaceId;
      }
      if (msg.deleteSurface) {
        const id = msg.deleteSurface.surfaceId;
        surfaces.delete(id);
        const container = mounts.get(id);
        if (container) {
          while (container.firstChild) container.removeChild(container.firstChild);
        }
        return id;
      }
      return null;
    }

    function processMessages(input) {
      const msgs = parseMessages(input);
      const touched = new Set();
      for (let i = 0; i < msgs.length; i += 1) {
        const sid = applyMessage(msgs[i]);
        if (sid) touched.add(sid);
      }
      touched.forEach(function (sid) {
        const container = mounts.get(sid);
        if (container && surfaces.has(sid)) {
          renderSurface(sid, container);
        }
      });
      return Array.from(touched);
    }

    function renderComponentNode(surface, compId, visited) {
      if (!doc) throw new Error('DOM Document is required to render A2UI components.');
      if (visited.has(compId)) {
        return el(doc, 'div', 'a2ui-error', 'Cycle detected at component "' + compId + '".');
      }
      const rawComp = surface.components.get(compId);
      if (!rawComp) {
        return el(doc, 'div', 'a2ui-error', 'Missing component "' + compId + '".');
      }
      if (!allowedComponents.has(rawComp.component)) {
        return el(doc, 'div', 'a2ui-error', 'Blocked component "' + rawComp.component + '".');
      }

      const nextVisited = new Set(visited);
      nextVisited.add(compId);
      const props = resolveBinding(rawComp, surface.dataModel);
      const type = rawComp.component;

      if (type === 'SurfaceCard') {
        const card = el(doc, 'section', 'card a2ui-card');
        card.setAttribute('data-a2ui-id', rawComp.id);
        if (props.tone) card.setAttribute('data-tone', String(props.tone));

        if (props.eyebrow || props.badge || props.title || props.subtitle) {
          const head = el(doc, 'div', 'a2ui-card__head');
          const titles = el(doc, 'div', 'a2ui-card__titles');
          if (props.eyebrow) titles.appendChild(el(doc, 'p', 'eyebrow', props.eyebrow));
          if (props.title) titles.appendChild(el(doc, 'h3', 'a2ui-card__title', props.title));
          if (props.subtitle) titles.appendChild(el(doc, 'p', 'note a2ui-card__sub', props.subtitle));
          head.appendChild(titles);
          if (props.badge) {
            head.appendChild(el(doc, 'span', 'pill a2ui-pill', props.badge));
          }
          card.appendChild(head);
        }

        if (Array.isArray(props.children) && props.children.length) {
          const body = el(doc, 'div', 'a2ui-card__body');
          for (let i = 0; i < props.children.length; i += 1) {
            body.appendChild(renderComponentNode(surface, String(props.children[i]), nextVisited));
          }
          card.appendChild(body);
        }

        if (Array.isArray(props.actions) && props.actions.length) {
          const bar = el(doc, 'div', 'btnrow a2ui-actions');
          for (let i = 0; i < props.actions.length; i += 1) {
            const act = props.actions[i];
            if (!isPlainObject(act) || !act.name) continue;
            const styleClass = act.style === 'primary'
              ? 'btn btn--accent'
              : (act.style === 'ghost' ? 'btn btn--ghost' : 'btn');
            const btn = el(doc, 'button', styleClass, act.label || act.name);
            btn.type = 'button';
            btn.addEventListener('click', function () {
              emitAction(surface.surfaceId, rawComp.id, act.name, act.context || {});
            });
            bar.appendChild(btn);
          }
          card.appendChild(bar);
        }
        return card;
      }

      if (type === 'MetricRow') {
        const row = el(doc, 'div', 'row row--stack a2ui-metric');
        row.setAttribute('data-a2ui-id', rawComp.id);
        const head = el(doc, 'div', 'row__head');
        const left = el(doc, 'div', 'row__text');
        left.appendChild(el(doc, 'strong', null, props.label || ''));
        if (props.detail) left.appendChild(el(doc, 'span', 'num', props.detail));
        head.appendChild(left);

        const right = el(doc, 'div', 'a2ui-metric__right');
        if (props.badge) {
          const badge = el(doc, 'span', 'pill a2ui-pill', props.badge);
          if (props.status) badge.setAttribute('data-status', String(props.status));
          right.appendChild(badge);
        }
        const valClass = props.status === 'ok'
          ? 'row__val row__val--ok num'
          : (props.status === 'capped' ? 'row__val row__val--warn num' : 'row__val num');
        right.appendChild(el(doc, 'span', valClass, props.value != null ? props.value : ''));
        head.appendChild(right);
        row.appendChild(head);

        if (props.meterPct !== undefined && props.meterPct !== null && props.meterPct !== '') {
          const meter = el(doc, 'div', 'meter row__bar');
          meter.setAttribute('aria-hidden', 'true');
          const pct = clampPct(props.meterPct);
          const fillClass = props.status === 'ok' ? 'meter__fill meter__fill--ok' : 'meter__fill';
          const fill = el(doc, 'div', fillClass);
          fill.style.width = pct.toFixed(1) + '%';
          meter.appendChild(fill);
          row.appendChild(meter);
        }

        if (isPlainObject(rawComp.action) && isPlainObject(rawComp.action.event) && rawComp.action.event.name) {
          const actBtn = el(doc, 'button', 'btn btn--ghost btn--sm a2ui-rowbtn', props.action && props.action.label ? props.action.label : 'Trigger');
          actBtn.type = 'button';
          actBtn.addEventListener('click', function () {
            emitAction(
              surface.surfaceId,
              rawComp.id,
              rawComp.action.event.name,
              rawComp.action.event.context || {}
            );
          });
          row.appendChild(actBtn);
        }
        return row;
      }

      if (type === 'LedgerTable') {
        const wrap = el(doc, 'div', 'card ledgerwrap a2ui-ledger');
        wrap.setAttribute('data-a2ui-id', rawComp.id);
        const table = el(doc, 'table', 'ledger');
        if (props.caption) {
          table.appendChild(el(doc, 'caption', 'a2ui-ledger__cap', props.caption));
        }
        const cols = Array.isArray(props.columns) ? props.columns : [];
        const rows = Array.isArray(props.rows) ? props.rows : [];
        const thead = doc.createElement('thead');
        const headTr = doc.createElement('tr');
        for (let i = 0; i < cols.length; i += 1) {
          const th = el(doc, 'th', null, cols[i].label || cols[i].key);
          th.scope = 'col';
          if (cols[i].align === 'left') th.style.textAlign = 'left';
          headTr.appendChild(th);
        }
        thead.appendChild(headTr);
        table.appendChild(thead);

        const tbody = doc.createElement('tbody');
        if (!rows.length) {
          const emptyTr = doc.createElement('tr');
          const emptyTd = el(doc, 'td', 'empty', props.emptyText || 'No telemetry rows.');
          emptyTd.colSpan = Math.max(1, cols.length);
          emptyTr.appendChild(emptyTd);
          tbody.appendChild(emptyTr);
        } else {
          for (let r = 0; r < rows.length; r += 1) {
            const rowObj = rows[r] || {};
            const tr = doc.createElement('tr');
            for (let c = 0; c < cols.length; c += 1) {
              const col = cols[c];
              const cellVal = rowObj[col.key];
              const td = el(doc, 'td', c === 0 ? null : 'num', cellVal != null ? cellVal : '—');
              if (col.align === 'left') td.style.textAlign = 'left';
              if (props.highlightColumn && col.key === props.highlightColumn) {
                if (rowObj.status === 'capped') td.classList.add('warn');
                else if (rowObj.status === 'active' || rowObj.status === 'ok') td.classList.add('ok');
              }
              tr.appendChild(td);
            }
            tbody.appendChild(tr);
          }
        }
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
      }

      if (type === 'ApprovalSwitch') {
        const row = el(doc, 'div', 'row row--switch a2ui-switch');
        row.setAttribute('data-a2ui-id', rawComp.id);
        const textWrap = el(doc, 'div', 'row__text');
        textWrap.appendChild(el(doc, 'strong', null, props.label || 'Approval'));
        if (props.description) textWrap.appendChild(el(doc, 'span', null, props.description));
        row.appendChild(textWrap);

        let checked = Boolean(props.checked);
        const sw = el(doc, 'button', 'switch');
        sw.type = 'button';
        sw.setAttribute('role', 'switch');
        sw.setAttribute('aria-checked', String(checked));
        sw.setAttribute('aria-label', String(props.label || 'Toggle approval'));
        if (props.disabled) sw.disabled = true;
        sw.appendChild(el(doc, 'span', 'switch__knob'));

        sw.addEventListener('click', function () {
          if (sw.disabled) return;
          checked = sw.getAttribute('aria-checked') !== 'true';
          sw.setAttribute('aria-checked', String(checked));
          const checkedPath = rawComp.checkedPath || (isPlainObject(rawComp.checked) ? rawComp.checked.path : null);
          if (checkedPath) {
            surface.dataModel = setPointer(surface.dataModel, checkedPath, checked);
          }
          const ev = isPlainObject(rawComp.action) && isPlainObject(rawComp.action.event)
            ? rawComp.action.event
            : { name: 'toggle_approval', context: {} };
          const baseCtx = isPlainObject(ev.context) ? ev.context : {};
          emitAction(surface.surfaceId, rawComp.id, ev.name, Object.assign({}, baseCtx, { checked: checked }));
        });
        row.appendChild(sw);
        return row;
      }

      if (type === 'RunwayGauge') {
        const box = el(doc, 'div', 'card a2ui-gauge');
        box.setAttribute('data-a2ui-id', rawComp.id);
        const top = el(doc, 'div', 'a2ui-gauge__top');
        top.appendChild(el(doc, 'span', 'eyebrow', props.label || 'Runway'));
        const stat = el(doc, 'p', 'bigstat a2ui-gauge__stat');
        stat.appendChild(el(doc, 'span', 'num', props.value != null ? props.value : '—'));
        if (props.unit) stat.appendChild(el(doc, 'span', 'bigstat__unit', ' ' + props.unit));
        box.appendChild(top);
        box.appendChild(stat);

        const pct = clampPct(props.pct);
        const gauge = el(doc, 'div', 'gauge');
        gauge.setAttribute('role', 'img');
        gauge.setAttribute('aria-label', String(props.label || 'Gauge') + ': ' + String(props.value || '') + ' (' + pct.toFixed(0) + '%)');
        const fill = el(doc, 'div', 'gauge__fill');
        fill.style.width = pct.toFixed(1) + '%';
        if (props.status === 'ok') fill.classList.add('gauge__fill--ok');
        gauge.appendChild(fill);
        gauge.appendChild(el(doc, 'div', 'gauge__ticks'));
        box.appendChild(gauge);

        if (Array.isArray(props.scaleLabels) && props.scaleLabels.length) {
          const scale = el(doc, 'div', 'gauge__scale num');
          for (let i = 0; i < props.scaleLabels.length; i += 1) {
            scale.appendChild(el(doc, 'span', null, props.scaleLabels[i]));
          }
          box.appendChild(scale);
        }
        if (props.note) {
          box.appendChild(el(doc, 'p', 'note', props.note));
        }
        return box;
      }

      return el(doc, 'div', 'a2ui-error', 'Unsupported component "' + type + '".');
    }

    function renderSurface(surfaceId, container) {
      if (!doc) throw new Error('DOM Document is required to render A2UI surface.');
      const surface = surfaces.get(surfaceId);
      if (!surface) {
        throw new Error('Unknown surface "' + surfaceId + '".');
      }
      mounts.set(surfaceId, container);
      while (container.firstChild) container.removeChild(container.firstChild);

      const rootId = surface.components.has(surface.rootId)
        ? surface.rootId
        : (surface.order[0] || null);

      if (!rootId) {
        container.appendChild(el(doc, 'p', 'note', 'Surface "' + surfaceId + '" has no components yet.'));
        return;
      }
      container.appendChild(renderComponentNode(surface, rootId, new Set()));
    }

    return {
      PROTOCOL_VERSION: PROTOCOL_VERSION,
      ALLOWED_COMPONENTS: Array.from(allowedComponents),
      parseMessages: parseMessages,
      validateMessages: function (input) { return validateMessages(input, catalog); },
      processMessages: processMessages,
      renderSurface: renderSurface,
      getSurface: getSurface,
      listSurfaces: function () { return Array.from(surfaces.keys()); },
      emitAction: emitAction
    };
  }

  return {
    PROTOCOL_VERSION: PROTOCOL_VERSION,
    DEFAULT_CATALOG_ID: DEFAULT_CATALOG_ID,
    ALLOWED_COMPONENTS: Array.from(ALLOWED_COMPONENTS),
    resolvePointer: resolvePointer,
    setPointer: setPointer,
    resolveBinding: resolveBinding,
    parseMessages: parseMessages,
    validateMessages: validateMessages,
    createRenderer: createRenderer
  };
});
