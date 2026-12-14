const TILE = 28;

// 0: floor, 1: wall/bunker, 2: bush/cover, 3: metal rail/pipe, 4: neural hub, 5: override terminal
const STAGE_GRIDS = [
  [
    '111111111111111111111111',
    '1...2...0...0...2...4.51',
    '1.0.0.111.333.111.0.0..1',
    '1.0...0...0...0...0...01',
    '1.0.111.2.0.0.2.111.0..1',
    '1.0...0...0...0...0...01',
    '1.2.0.111.0.0.111.0.2..1',
    '1.0...0...0...0...0...01',
    '1.0.333.0.111.0.333.0..1',
    '1.0...0...0...0...0...01',
    '111111111111111111111111'
  ]
];

const STAGES = [
  {
    name: 'SHORE APPROACH · NEURAL HUB',
    spawn: { x: 2, y: 8, face: 0 },
    wrench: { x: 6, y: 7 },
    mags: [{ x: 10, y: 5 }],
    weaponCache: { x: 15, y: 8 },
    dossiers: [
      { x: 9, y: 1, title: 'PROPAGANDA LOG: BORDER PACIFICATION DIRECTIVE' },
      { x: 15, y: 1, title: 'PROJECT ONYX FILE: IMPLANT RELAY & SIGNAL KEY' }
    ],
    neuralHub: { x: 20, y: 1 },
    terminal: { x: 21, y: 1 },
    sleeper: { x: 15, y: 7, awake: false, alertTimer: 0 },
    guards: [
      {
        x: 11, y: 5, face: Math.PI,
        waypoints: [{ x: 8, y: 5 }, { x: 15, y: 5 }, { x: 15, y: 3 }, { x: 8, y: 3 }]
      },
      {
        x: 17, y: 3, face: 0,
        waypoints: [{ x: 13, y: 3 }, { x: 19, y: 3 }, { x: 19, y: 1 }, { x: 13, y: 1 }]
      }
    ],
    lights: [
      { x: 12, y: 5, yaw: 0, sweep: 0.75, speed: 1.15, range: 5.2, halfFov: 0.44 }
    ],
    hint: 'Slip through cover, find the wrench to tap metal, recover ONYX records, and reach the neural terminal.'
  }
];

function parseGrid(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const tiles = rows.map(r => r.split('').map(ch => {
    const n = Number(ch);
    return Number.isFinite(n) ? n : 0;
  }));
  return { w, h, tiles };
}

function getStage(index) {
  const idx = Math.max(0, Math.min(STAGE_GRIDS.length - 1, index | 0));
  const grid = parseGrid(STAGE_GRIDS[idx]);
  const spec = STAGES[idx];
  return {
    index: idx,
    name: spec.name,
    w: grid.w,
    h: grid.h,
    tiles: grid.tiles,
    spawn: { ...spec.spawn },
    wrench: { ...spec.wrench, taken: false },
    mags: spec.mags.map(m => ({ ...m })),
    weaponCache: { ...spec.weaponCache, taken: false },
    dossiers: spec.dossiers.map((d, i) => ({ id: 'doc_' + i, x: d.x, y: d.y, title: d.title, read: false })),
    neuralHub: { ...spec.neuralHub, linked: false },
    terminal: { ...spec.terminal },
    sleeper: { ...spec.sleeper },
    guards: spec.guards.map(g => ({
      x: g.x,
      y: g.y,
      face: g.face,
      waypoints: g.waypoints.map(p => ({ ...p }))
    })),
    lights: spec.lights.map(l => ({ ...l })),
    hint: spec.hint
  };
}

function tileAt(stage, tx, ty) {
  if (ty < 0 || ty >= stage.h || tx < 0 || tx >= stage.w) return 1;
  return stage.tiles[ty][tx];
}

function isSolid(tile) {
  return tile === 1 || tile === 3;
}

function blocksSight(tile) {
  return tile === 1 || tile === 2;
}

function hasClearLos(stage, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 6));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const gx = Math.floor(x0 + dx * t);
    const gy = Math.floor(y0 + dy * t);
    if (blocksSight(tileAt(stage, gx, gy))) return false;
  }
  return true;
}

if (typeof module !== 'undefined') {
  module.exports = {
    TILE, STAGE_GRIDS, STAGES,
    getStage, tileAt, isSolid, blocksSight, hasClearLos
  };
}
