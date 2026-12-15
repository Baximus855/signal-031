(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};

  // 0:floor, 1:bunker wall, 2:thick hedge(drag+hide), 3:metal rail, 4:cargo crate, 5:ocean water, 6:stage exit, 7:locked blast gate
  const STAGE_GRIDS = [
    [
      '1111111111111111111111',
      '1000004000000004000061',
      '1002204000333004022001',
      '1000000000000000000001',
      '1044001110000011100401',
      '1000001000220000100001',
      '1220000000220000000021',
      '1000004000000004000001',
      '1003334000440004333001',
      '1000000000000000000001',
      '1022000040000400002201',
      '1000000000000000000001',
      '5555551000000000555555',
      '5555551111111111555555'
    ],
    [
      '1111111111111111111111',
      '1000010000000000100061',
      '1000010220440220100001',
      '1000000000000000000001',
      '1110110040000400110111',
      '1000000000000000000001',
      '1022003330000333002201',
      '1022000000440000002201',
      '1000000000440000000001',
      '1004001100000011004001',
      '1000001000220001000001',
      '1000000000220000000001',
      '100220000000000002201',
      '1111111111111111111111'
    ],
    [
      '1111111111111111111111',
      '1000001000000001000061',
      '1044001040000401004001',
      '1000001000000000000001',
      '1117111011101110111011',
      '1000000000000000000001',
      '1040011100330011100401',
      '1220010000000000100221',
      '1220000040000400000221',
      '1110110000000000110111',
      '1000000011001100000001',
      '1004000000000000004001',
      '1000000000000000000001',
      '1111111111111111111111'
    ],
    [
      '1111111111111111111111',
      '1000000000000000000001',
      '1044003330000333004401',
      '1000000000000000000001',
      '1001100400000400110001',
      '1001000000000000010001',
      '1220001100440011000221',
      '1220001000000001000221',
      '1040000000000000004001',
      '1000033300000333000001',
      '1000000004400000000001',
      '1004000000000000040001',
      '1000000000000000000001',
      '1111111111111111111111'
    ]
  ];
  // Fix row 12 width in Stage 2 (22 chars)
  STAGE_GRIDS[1][12] = '1002200000000000022001';

  const STAGES = [
    {
      name: 'STAGE 1 : SHORE BREAKWATER',
      outdoor: true,
      spawn: { x: 10, y: 12, face: -Math.PI * 0.5 },
      wrench: { x: 5, y: 9 },
      mags: [{ x: 16, y: 9 }],
      rations: [{ x: 2, y: 5 }],
      ammoPacks: [],
      weaponCache: null,
      sleeper: null,
      breaker: null,
      dossiers: [],
      neuralHub: null,
      terminal: null,
      exit: { x: 20, y: 1, req: 'wrench', label: 'SHORE BULKHEAD' },
      guards: [
        { x: 7, y: 7, face: 0, waypoints: [{ x: 7, y: 9 }, { x: 14, y: 9 }, { x: 14, y: 7 }, { x: 7, y: 7 }] },
        { x: 12, y: 3, face: 0, waypoints: [{ x: 8, y: 3 }, { x: 19, y: 3 }, { x: 19, y: 1 }, { x: 19, y: 3 }] },
        { x: 4, y: 3, face: Math.PI * 0.5, waypoints: [{ x: 4, y: 3 }, { x: 4, y: 7 }, { x: 5, y: 7 }, { x: 5, y: 3 }] }
      ],
      lights: [
        { x: 11, y: 6, yaw: Math.PI * 0.5, sweep: 0.82, speed: 1.0, range: 5.2, halfFov: 0.4 }
      ],
      hint: 'STAGE 1: Grab the wrench on the run, break necks behind distracted guards, hide bodies in hedges, and breach NE.'
    },
    {
      name: 'STAGE 2 : OUTER SECURITY YARD',
      outdoor: true,
      spawn: { x: 2, y: 11, face: 0 },
      wrench: null,
      mags: [{ x: 10, y: 5 }],
      rations: [{ x: 10, y: 1 }],
      ammoPacks: [],
      weaponCache: { x: 17, y: 11 },
      sleeper: { x: 18, y: 10, awake: false },
      breaker: null,
      dossiers: [
        { x: 2, y: 1, title: 'PROPAGANDA LOG: BORDER PACIFICATION DIRECTIVE' }
      ],
      neuralHub: null,
      terminal: null,
      exit: { x: 20, y: 1, req: 'doc', label: 'INNER BLAST DOOR' },
      guards: [
        { x: 8, y: 5, face: 0, waypoints: [{ x: 4, y: 5 }, { x: 17, y: 5 }, { x: 17, y: 8 }, { x: 13, y: 8 }, { x: 13, y: 5 }] },
        { x: 12, y: 3, face: Math.PI, waypoints: [{ x: 6, y: 3 }, { x: 15, y: 3 }, { x: 15, y: 1 }, { x: 6, y: 1 }] },
        { x: 5, y: 12, face: 0, waypoints: [{ x: 5, y: 12 }, { x: 14, y: 12 }, { x: 14, y: 11 }, { x: 5, y: 11 }] }
      ],
      lights: [
        { x: 10, y: 6, yaw: -Math.PI * 0.5, sweep: 0.75, speed: 1.15, range: 5.0, halfFov: 0.38 }
      ],
      hint: 'STAGE 2: Crouch past the SE sleeping sentry for the sidearm, raid the NW guardhouse for File 1, and exit NE.'
    },
    {
      name: 'STAGE 3 : BUNKER RECORDS WING',
      outdoor: false,
      spawn: { x: 2, y: 12, face: 0 },
      wrench: null,
      mags: [{ x: 11, y: 1 }],
      rations: [{ x: 10, y: 7 }],
      ammoPacks: [{ x: 19, y: 12 }],
      weaponCache: { x: 2, y: 10 },
      sleeper: null,
      breaker: { x: 4, y: 5, gateX: 3, gateY: 4, broken: false },
      dossiers: [
        { x: 2, y: 1, title: 'PROJECT ONYX FILE: IMPLANT RELAY & SIGNAL KEY' }
      ],
      neuralHub: null,
      terminal: null,
      exit: { x: 20, y: 1, req: 'doc', label: 'CORE SECURITY LIFT' },
      guards: [
        { x: 6, y: 11, face: 0, waypoints: [{ x: 6, y: 12 }, { x: 16, y: 12 }, { x: 16, y: 11 }, { x: 6, y: 11 }] },
        { x: 7, y: 7, face: 0, waypoints: [{ x: 7, y: 7 }, { x: 14, y: 7 }, { x: 14, y: 9 }, { x: 7, y: 9 }] },
        { x: 11, y: 5, face: Math.PI, waypoints: [{ x: 6, y: 5 }, { x: 19, y: 5 }, { x: 19, y: 3 }, { x: 8, y: 3 }] }
      ],
      lights: [
        { x: 11, y: 3, yaw: Math.PI * 0.5, sweep: 0.85, speed: 1.25, range: 4.8, halfFov: 0.38 }
      ],
      hint: 'STAGE 3: Shoot the red Vault Breaker to blow the NW gate open! Snatch File 2 fast and sprint to the west cover before the squad closes in.'
    },
    {
      name: 'STAGE 4 : NEURAL HUB & RELAY CORE',
      outdoor: false,
      spawn: { x: 11, y: 12, face: -Math.PI * 0.5 },
      wrench: null,
      mags: [{ x: 19, y: 11 }],
      rations: [{ x: 2, y: 5 }],
      ammoPacks: [{ x: 2, y: 11 }],
      weaponCache: null,
      sleeper: null,
      breaker: null,
      dossiers: [],
      neuralHub: { x: 19, y: 5 },
      terminal: { x: 11, y: 1 },
      exit: null,
      guards: [
        { x: 5, y: 8, face: 0, waypoints: [{ x: 4, y: 8 }, { x: 17, y: 8 }, { x: 17, y: 7 }, { x: 17, y: 8 }] },
        { x: 10, y: 5, face: 0, waypoints: [{ x: 5, y: 5 }, { x: 15, y: 5 }, { x: 15, y: 3 }, { x: 5, y: 3 }] },
        { x: 10, y: 1, face: Math.PI * 0.5, waypoints: [{ x: 10, y: 1 }, { x: 10, y: 3 }, { x: 12, y: 3 }, { x: 12, y: 1 }] }
      ],
      lights: [
        { x: 10, y: 7, yaw: 0, sweep: 1.0, speed: 1.1, range: 5.0, halfFov: 0.36 },
        { x: 11, y: 2, yaw: Math.PI * 0.5, sweep: 0.72, speed: 1.35, range: 4.6, halfFov: 0.36 }
      ],
      hint: 'STAGE 4: Link the East Neural Hub to drop the firewall, then inject Needle-Point.wav at the North Relay.'
    }
  ];

  function parseGrid(rows) {
    return { h: rows.length, w: rows[0].length, tiles: rows.map(r => r.split('').map(ch => Number(ch) || 0)) };
  }

  function getStage(index) {
    const idx = Math.max(0, Math.min(STAGE_GRIDS.length - 1, index | 0));
    const grid = parseGrid(STAGE_GRIDS[idx]);
    const spec = STAGES[idx];
    return {
      index: idx, totalStages: STAGE_GRIDS.length, name: spec.name, outdoor: spec.outdoor,
      w: grid.w, h: grid.h, tiles: grid.tiles,
      spawn: { ...spec.spawn },
      wrench: spec.wrench ? { ...spec.wrench, taken: false } : null,
      mags: spec.mags.map(m => ({ ...m })),
      rations: spec.rations.map((r, i) => ({ id: 'rat_' + idx + '_' + i, x: r.x + 0.5, y: r.y + 0.5, active: true })),
      ammoPacks: spec.ammoPacks.map((a, i) => ({ id: 'ammo_' + idx + '_' + i, x: a.x + 0.5, y: a.y + 0.5, active: true })),
      weaponCache: spec.weaponCache ? { ...spec.weaponCache, taken: false } : null,
      sleeper: spec.sleeper ? { ...spec.sleeper } : null,
      breaker: spec.breaker ? { ...spec.breaker } : null,
      dossiers: spec.dossiers.map((d, i) => ({ id: 'doc_' + idx + '_' + i, x: d.x, y: d.y, title: d.title, read: false })),
      neuralHub: spec.neuralHub ? { ...spec.neuralHub, linked: false } : null,
      terminal: spec.terminal ? { ...spec.terminal } : null,
      exit: spec.exit ? { ...spec.exit } : null,
      guards: spec.guards.map(g => ({ x: g.x, y: g.y, face: g.face, waypoints: g.waypoints.map(p => ({ ...p })) })),
      lights: spec.lights.map(l => ({ ...l })),
      hint: spec.hint
    };
  }

  function tileAt(stage, tx, ty) {
    if (ty < 0 || ty >= stage.h || tx < 0 || tx >= stage.w) return 1;
    return stage.tiles[ty][tx];
  }
  function isSolid(tile) { return tile === 1 || tile === 3 || tile === 4 || tile === 5 || tile === 7; }
  function blocksSight(tile) { return tile === 1 || tile === 4 || tile === 7; }
  function blocksBullet(tile) { return tile === 1 || tile === 4 || tile === 7; }
  function hasClearLos(stage, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 6));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (blocksSight(tileAt(stage, Math.floor(x0 + dx * t), Math.floor(y0 + dy * t)))) return false;
    }
    return true;
  }

  const api = { STAGE_GRIDS, STAGES, getStage, tileAt, isSolid, blocksSight, blocksBullet, hasClearLos };
  S.levels = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
