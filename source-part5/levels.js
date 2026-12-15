(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};

  // 0: floor, 1: bunker wall, 2: cover/bush, 3: metal rail, 4: neural hub, 5: override terminal
  const STAGE_GRIDS = [[
    '111111111111111111111111',
    '100020000000000020004051',
    '100000111033301110000001',
    '100000000000000000000001',
    '100111020000002011100001',
    '100000000000000000000001',
    '102000111000001110002001',
    '100000000000000000000001',
    '100033300011100033300001',
    '100000000000000000000001',
    '111111111111111111111111'
  ]];

  const STAGES = [{
    name: 'SHORE APPROACH · NEURAL HUB',
    spawn: { x: 2, y: 8, face: -0.4 },
    wrench: { x: 5, y: 7 },
    mags: [{ x: 9, y: 5 }],
    weaponCache: { x: 14, y: 8 },
    sleeper: { x: 15, y: 7, awake: false },
    dossiers: [
      { x: 9, y: 1, title: 'PROPAGANDA LOG: BORDER PACIFICATION DIRECTIVE' },
      { x: 15, y: 1, title: 'PROJECT ONYX FILE: IMPLANT RELAY & SIGNAL KEY' }
    ],
    neuralHub: { x: 20, y: 1 },
    terminal: { x: 22, y: 1 },
    guards: [
      { x: 11, y: 5, face: Math.PI, waypoints: [{ x: 8, y: 5 }, { x: 15, y: 5 }, { x: 15, y: 3 }, { x: 8, y: 3 }] },
      { x: 18, y: 3, face: 0, waypoints: [{ x: 13, y: 3 }, { x: 19, y: 3 }, { x: 19, y: 1 }, { x: 13, y: 1 }] }
    ],
    lights: [
      { x: 11, y: 5, yaw: Math.PI * 0.5, sweep: 0.78, speed: 1.05, range: 5.0, halfFov: 0.42 }
    ],
    hint: 'Grab the wrench ahead, tap metal to pull guards, recover ONYX records, and run Needle-Point.wav at the terminal.'
  }];

  function parseGrid(rows) {
    return {
      h: rows.length,
      w: rows[0].length,
      tiles: rows.map(r => r.split('').map(ch => Number(ch) || 0))
    };
  }

  function getStage(index) {
    const idx = Math.max(0, Math.min(STAGE_GRIDS.length - 1, index | 0));
    const grid = parseGrid(STAGE_GRIDS[idx]);
    const spec = STAGES[idx];
    return {
      index: idx, name: spec.name, w: grid.w, h: grid.h, tiles: grid.tiles,
      spawn: { ...spec.spawn },
      wrench: { ...spec.wrench, taken: false },
      mags: spec.mags.map(m => ({ ...m })),
      weaponCache: { ...spec.weaponCache, taken: false },
      sleeper: { ...spec.sleeper },
      dossiers: spec.dossiers.map((d, i) => ({ id: 'doc_' + i, x: d.x, y: d.y, title: d.title, read: false })),
      neuralHub: { ...spec.neuralHub, linked: false },
      terminal: { ...spec.terminal },
      guards: spec.guards.map(g => ({ x: g.x, y: g.y, face: g.face, waypoints: g.waypoints.map(p => ({ ...p })) })),
      lights: spec.lights.map(l => ({ ...l })),
      hint: spec.hint
    };
  }

  function tileAt(stage, tx, ty) {
    if (ty < 0 || ty >= stage.h || tx < 0 || tx >= stage.w) return 1;
    return stage.tiles[ty][tx];
  }
  function isSolid(tile) { return tile === 1 || tile === 3; }
  function blocksSight(tile) { return tile === 1 || tile === 2; }
  function hasClearLos(stage, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 6));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (blocksSight(tileAt(stage, Math.floor(x0 + dx * t), Math.floor(y0 + dy * t)))) return false;
    }
    return true;
  }

  const api = { STAGE_GRIDS, STAGES, getStage, tileAt, isSolid, blocksSight, hasClearLos };
  S.levels = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
