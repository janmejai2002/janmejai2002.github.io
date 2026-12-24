// A made-up person for the example card. No real history was used.
export function sample() {
  let seed = 2026; const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const grid = new Uint32Array(366 * 24); let prompts = 0, night = 0, days = 0, last = 0;
  const FIRST = 40, END = 356, away = (d) => (d > 128 && d < 139) || (d > 226 && d < 232) || (d > 300 && d < 304);
  for (let d = FIRST; d <= END; d++) {
    const wd = (d + 4) % 7, grow = 0.35 + 0.65 * (d - FIRST) / 316, on = !away(d) && rnd() < (wd === 0 || wd === 6 ? 0.36 : 0.74) || d === FIRST || d === END;
    if (!on) continue;
    let any = 0; const late = rnd() < 0.5 + 0.2 * grow;
    for (let h = 0; h < 24; h++) {
      const day = Math.exp(-((h - 15) ** 2) / 9) * 0.42, eve = late ? Math.exp(-(((h + 20) % 24 - 19.4) ** 2) / 5) * 0.95 : 0;
      if (rnd() < (day + eve) * grow) { const n = 1 + Math.floor(rnd() ** 2 * 11 * (day + eve + 0.3)); grid[d * 24 + h] = n; any += n; if (h >= 22 || h < 5) night += n; }
    }
    if (any) { days++; prompts += any; last = d; }
  }
  return { year: 2026, prompts, days, first: grid.findIndex(Boolean) / 24 | 0, last, tools: [true, true, false], grid, choices: [{ label: 'night', a: Math.round(100 * night / prompts), b: 0 }] };
}
