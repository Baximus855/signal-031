(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  const MAP_W = 1800;
  const MAP_H = 1800;

  const STRUCT_SPECS = {
    hq: {
      name: 'Command HQ', cost: 0, hp: 2400, r: 44, power: 12, income: 16, buildTime: 1,
      desc: 'Main theater uplink. Trains Builders and supplies base power.',
      produces: ['builder']
    },
    extractor: {
      name: 'Extractor', cost: 350, hp: 650, r: 26, power: -2, income: 12, buildTime: 6, needsPool: true,
      desc: 'Place on glowing resource pools to generate steady credits.'
    },
    power: {
      name: 'Power Plant', cost: 250, hp: 550, r: 26, power: 14, income: 0, buildTime: 5,
      desc: 'Supplies +14 power. Low power slows turrets and production.'
    },
    barracks: {
      name: 'Barracks', cost: 400, hp: 950, r: 34, power: -4, income: 0, buildTime: 7,
      desc: 'Trains Rifle Squads, Rocket Troopers, and Heavy Gunners.',
      produces: ['rifle', 'rocket_inf', 'heavy_inf']
    },
    factory: {
      name: 'War Factory', cost: 650, hp: 1350, r: 40, power: -6, income: 0, buildTime: 9,
      desc: 'Builds Buggies, Battle Tanks, Artillery, and Mammoth Tanks.',
      produces: ['buggy', 'tank', 'artillery', 'mammoth']
    },
    turret: {
      name: 'Gun Turret', cost: 300, hp: 780, r: 22, power: -3, income: 0, buildTime: 5,
      range: 270, dmg: 22, cd: 0.34, proj: 'bullet', projSpeed: 540,
      desc: 'Rapid autocannon defense. Shreds enemy infantry and buggies.'
    },
    rocket: {
      name: 'Rocket Tower', cost: 480, hp: 920, r: 24, power: -5, income: 0, buildTime: 7,
      range: 340, dmg: 64, splash: 36, cd: 1.35, proj: 'rocket', projSpeed: 360,
      desc: 'Heavy anti-armor missile tower with splash damage.'
    },
    relay: {
      name: 'Relay Core', cost: 0, hp: 1900, r: 38, power: 0, income: 0, buildTime: 1,
      desc: 'Fortified Resistance Relay Core. Destroy to decrypt black-box archive.'
    },
    spire: {
      name: 'Anchor Spire', cost: 0, hp: 9999, r: 46, power: 0, income: 0, buildTime: 1,
      desc: 'Sector 04 dimensional conduit. Opens weapons-cold once all 3 Relays fall.'
    }
  };

  const UNIT_SPECS = {
    builder: {
      name: 'Builder', cost: 250, hp: 280, r: 15, speed: 118, buildTime: 5,
      range: 125, dmg: 0, cd: 0.5, isBuilder: true, group: 1,
      desc: 'Constructs buildings with a green beam and auto-repairs base.'
    },
    rifle: {
      name: 'Rifle Squad', cost: 120, hp: 145, r: 10, speed: 98, buildTime: 3.5,
      range: 175, dmg: 14, cd: 0.40, proj: 'bullet', projSpeed: 520, group: 2,
      desc: 'Fast frontline infantry. Effective in packs.'
    },
    rocket_inf: {
      name: 'Rocket Trooper', cost: 220, hp: 170, r: 11, speed: 84, buildTime: 5,
      range: 235, dmg: 44, splash: 22, cd: 1.25, proj: 'rocket', projSpeed: 340, group: 2,
      desc: 'Anti-armor infantry. Punches through tanks and turrets.'
    },
    heavy_inf: {
      name: 'Heavy Gunner', cost: 320, hp: 290, r: 12, speed: 76, buildTime: 6.5,
      range: 205, dmg: 26, cd: 0.38, proj: 'bullet', projSpeed: 540, group: 2,
      desc: 'Armored suppression trooper with rapid heavy cannon.'
    },
    buggy: {
      name: 'Scout Buggy', cost: 240, hp: 260, r: 14, speed: 148, buildTime: 4.5,
      range: 195, dmg: 18, cd: 0.42, proj: 'bullet', projSpeed: 540, group: 2,
      desc: 'High-speed wheeled raider for flanking and interception.'
    },
    tank: {
      name: 'Battle Tank', cost: 450, hp: 560, r: 18, speed: 92, buildTime: 7.5,
      range: 250, dmg: 64, splash: 20, cd: 1.22, proj: 'shell', projSpeed: 430, group: 2,
      desc: 'Tracked main battle tank with rotating cannon turret.'
    },
    artillery: {
      name: 'Siege Artillery', cost: 650, hp: 380, r: 19, speed: 68, buildTime: 10,
      range: 410, dmg: 110, splash: 62, cd: 2.35, proj: 'artillery', projSpeed: 310, group: 3,
      desc: 'Long-range siege cannon. Outranges turrets and levels bunkers.'
    },
    mammoth: {
      name: 'Mammoth Tank', cost: 900, hp: 1180, r: 23, speed: 62, buildTime: 13,
      range: 275, dmg: 96, splash: 34, cd: 1.18, proj: 'shell', projSpeed: 440, group: 3,
      desc: 'Twin-cannon super-heavy war machine built to break bases.'
    }
  };

  const HUMAN_CALLSIGNS = [
    'KESTREL-4', 'WARDEN-2', 'ASH-7', 'CINDER-1', 'VIGIL-3',
    'RELIC-6', 'MARROW-5', 'FLINT-8', 'SABLE-3', 'ROOK-9'
  ];

  const RESOURCE_POOLS = [
    { id: 'p1', x: 640, y: 1520, r: 28 },
    { id: 'p2', x: 1160, y: 1520, r: 28 },
    { id: 'p3', x: 400, y: 1150, r: 28 },
    { id: 'p4', x: 1400, y: 1150, r: 28 },
    { id: 'p5', x: 340, y: 740, r: 28 },
    { id: 'p6', x: 1460, y: 720, r: 28 },
    { id: 'p7', x: 900, y: 545, r: 28 }
  ];

  const TREES = [
    { x: 160, y: 1550, r: 24 }, { x: 220, y: 1480, r: 20 }, { x: 280, y: 1620, r: 22 },
    { x: 1560, y: 1540, r: 25 }, { x: 1620, y: 1450, r: 21 }, { x: 1510, y: 1640, r: 20 },
    { x: 180, y: 1050, r: 24 }, { x: 650, y: 1080, r: 20 }, { x: 1150, y: 1090, r: 22 },
    { x: 1630, y: 1040, r: 24 }, { x: 610, y: 690, r: 22 }, { x: 1180, y: 680, r: 22 },
    { x: 160, y: 360, r: 25 }, { x: 1640, y: 350, r: 24 }, { x: 560, y: 260, r: 22 },
    { x: 1240, y: 260, r: 22 }
  ];

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function isPassable(x, y) {
    if (x < 32 || x > MAP_W - 32 || y < 32 || y > MAP_H - 32) return false;
    // River horizontal band y: 835..915 except 3 bridges
    if (y > 835 && y < 915) {
      const onBridge = (x >= 320 && x <= 480) || (x >= 820 && x <= 980) || (x >= 1320 && x <= 1480);
      if (!onBridge) return false;
    }
    return true;
  }

  function createSim(mode) {
    const isCommander = mode !== 'skirmish';
    let nextId = 1;
    let callIdx = 0;

    const state = {
      mode: isCommander ? 'commander' : 'skirmish',
      width: MAP_W,
      height: MAP_H,
      credits: isCommander ? 1250 : 1450,
      incomePerSec: 16,
      powerGen: 12,
      powerUse: 0,
      lowPower: false,
      pools: RESOURCE_POOLS.map(p => ({ ...p })),
      trees: TREES,
      buildings: [],
      units: [],
      projectiles: [],
      explosions: [],
      beams: [],
      markers: [],
      selectedIds: [],
      truthLevel: 0,
      relaysDestroyed: 0,
      weaponsCold: false,
      spireUnlocked: false,
      spireReached: false,
      defeated: false,
      endingPhase: null,
      paused: false,
      elapsed: 0,
      waveNumber: 0,
      waveTimer: isCommander ? 42 : 54,
      lastComms: 'Establish Extractors on resource pools, build defenses, and crush all 3 Relay Bases.',
      lastCommsTone: 'normal'
    };

    function addBuilding(team, type, x, y, opts) {
      const spec = STRUCT_SPECS[type];
      const o = opts || {};
      const hpScale = (team === 'enemy' && !isCommander) ? 0.8 : 1.0;
      const maxHp = Math.round(spec.hp * hpScale);
      const b = {
        id: nextId++,
        team,
        type,
        x,
        y,
        r: spec.r,
        hp: o.underConstruction ? Math.round(maxHp * 0.15) : maxHp,
        maxHp,
        built: !o.underConstruction,
        progress: o.underConstruction ? 0.05 : 1,
        buildTime: spec.buildTime || 5,
        cd: 0,
        turretAngle: team === 'player' ? -Math.PI / 2 : Math.PI / 2,
        queue: [],
        prodTimer: 0,
        rallyX: x,
        rallyY: y + (team === 'player' ? -90 : 90),
        intercept: o.intercept || null,
        sector: o.sector || null,
        rawName: o.rawName || spec.name,
        humanName: o.humanName || spec.name
      };
      state.buildings.push(b);
      return b;
    }

    function addUnit(team, type, x, y, opts) {
      const spec = UNIT_SPECS[type];
      const o = opts || {};
      const isEnemy = team === 'enemy';
      const hpScale = isEnemy ? (isCommander ? 0.95 : 0.82) : 1.0;
      const dmgScale = isEnemy ? (isCommander ? 0.86 : 0.74) : 1.0;
      const rangeScale = isEnemy ? 0.80 : 1.0;
      const cdScale = isEnemy ? (isCommander ? 1.10 : 1.22) : 1.0;
      const maxHp = Math.round(spec.hp * hpScale);
      const u = {
        id: nextId++,
        team,
        type,
        x,
        y,
        tx: o.tx !== undefined ? o.tx : x,
        ty: o.ty !== undefined ? o.ty : y,
        r: spec.r,
        hp: maxHp,
        maxHp,
        speed: isEnemy ? Math.round(spec.speed * 0.9) : spec.speed,
        range: Math.round(spec.range * rangeScale),
        dmg: Math.round(spec.dmg * dmgScale),
        splash: spec.splash || 0,
        cd: 0,
        fireRate: spec.cd * cdScale,
        proj: spec.proj || 'bullet',
        projSpeed: spec.projSpeed || 480,
        isBuilder: !!spec.isBuilder,
        group: spec.group || 2,
        angle: team === 'player' ? -Math.PI / 2 : Math.PI / 2,
        turretAngle: team === 'player' ? -Math.PI / 2 : Math.PI / 2,
        targetId: null,
        buildTargetId: null,
        attackMove: !!o.attackMove,
        homeX: x,
        homeY: y,
        sector: o.sector || null,
        rawCallsign: isEnemy ? (type === 'tank' || type === 'mammoth' || type === 'artillery' ? 'HOSTILE ARMOR' : 'HOSTILE CELL') : '',
        humanCallsign: isEnemy ? HUMAN_CALLSIGNS[(callIdx++) % HUMAN_CALLSIGNS.length] : ''
      };
      state.units.push(u);
      return u;
    }

    // --- PLAYER BASE (Southern Concrete Plateau) ---
    const hq = addBuilding('player', 'hq', 900, 1585);
    addUnit('player', 'builder', 820, 1525);
    addUnit('player', 'rifle', 860, 1445);
    addUnit('player', 'rifle', 940, 1445);
    addUnit('player', 'tank', 900, 1405);
    state.selectedIds = [hq.id];

    // --- ENEMY RELAY BASE ALPHA (West) ---
    addBuilding('enemy', 'relay', 320, 600, {
      intercept: 'alpha', sector: 'alpha',
      rawName: 'ROGUE RELAY ALPHA', humanName: 'RESISTANCE RELAY ALPHA'
    });
    addBuilding('enemy', 'barracks', 225, 670, { sector: 'alpha' });
    addBuilding('enemy', 'turret', 435, 695, { sector: 'alpha' });
    addBuilding('enemy', 'turret', 295, 750, { sector: 'alpha' });
    addBuilding('enemy', 'rocket', 445, 575, { sector: 'alpha' });
    addUnit('enemy', 'rifle', 370, 720, { sector: 'alpha' });
    addUnit('enemy', 'rocket_inf', 415, 735, { sector: 'alpha' });
    addUnit('enemy', 'buggy', 310, 795, { sector: 'alpha' });
    addUnit('enemy', 'tank', 470, 650, { sector: 'alpha' });

    // --- ENEMY RELAY BASE BETA (East) ---
    addBuilding('enemy', 'relay', 1480, 580, {
      intercept: 'beta', sector: 'beta',
      rawName: 'HOSTILE RELAY BETA', humanName: 'RESISTANCE RELAY BETA'
    });
    addBuilding('enemy', 'factory', 1585, 665, { sector: 'beta' });
    addBuilding('enemy', 'turret', 1355, 680, { sector: 'beta' });
    addBuilding('enemy', 'turret', 1490, 745, { sector: 'beta' });
    addBuilding('enemy', 'rocket', 1350, 555, { sector: 'beta' });
    if (isCommander) addBuilding('enemy', 'rocket', 1560, 520, { sector: 'beta' });
    addUnit('enemy', 'rocket_inf', 1410, 720, { sector: 'beta' });
    addUnit('enemy', 'tank', 1365, 630, { sector: 'beta' });
    addUnit('enemy', 'tank', 1465, 695, { sector: 'beta' });
    addUnit('enemy', 'buggy', 1395, 780, { sector: 'beta' });

    // --- ENEMY RELAY BASE GAMMA (North Center Fortress) ---
    addBuilding('enemy', 'relay', 900, 385, {
      intercept: 'gamma', sector: 'gamma',
      rawName: 'HOSTILE RELAY GAMMA', humanName: 'RESISTANCE RELAY GAMMA'
    });
    addBuilding('enemy', 'barracks', 765, 415, { sector: 'gamma' });
    addBuilding('enemy', 'factory', 1035, 415, { sector: 'gamma' });
    addBuilding('enemy', 'turret', 775, 515, { sector: 'gamma' });
    addBuilding('enemy', 'turret', 1025, 515, { sector: 'gamma' });
    addBuilding('enemy', 'rocket', 900, 505, { sector: 'gamma' });
    addBuilding('enemy', 'rocket', 725, 340, { sector: 'gamma' });
    if (isCommander) addBuilding('enemy', 'rocket', 1075, 340, { sector: 'gamma' });
    addUnit('enemy', 'heavy_inf', 845, 555, { sector: 'gamma' });
    addUnit('enemy', 'rocket_inf', 955, 555, { sector: 'gamma' });
    addUnit('enemy', 'tank', 835, 475, { sector: 'gamma' });
    addUnit('enemy', 'tank', 965, 475, { sector: 'gamma' });
    addUnit('enemy', 'artillery', 900, 310, { sector: 'gamma' });
    addUnit('enemy', isCommander ? 'mammoth' : 'tank', 900, 445, { sector: 'gamma' });

    // --- SECTOR 04 ANCHOR SPIRE (North Crown - No Boss Fight) ---
    addBuilding('enemy', 'spire', 900, 145, {
      sector: 'spire',
      rawName: 'SECTOR 04 ANCHOR', humanName: 'THE ANCHOR SPIRE'
    });
    addUnit('enemy', 'tank', 810, 185, { sector: 'spire' });
    addUnit('enemy', 'tank', 990, 185, { sector: 'spire' });

    function recalcEconomy() {
      let inc = 0;
      let pGen = 0;
      let pUse = 0;
      for (const b of state.buildings) {
        if (b.team !== 'player' || b.hp <= 0 || !b.built) continue;
        const spec = STRUCT_SPECS[b.type];
        if (!spec) continue;
        if (spec.income) inc += spec.income;
        if (spec.power > 0) pGen += spec.power;
        else if (spec.power < 0) pUse += Math.abs(spec.power);
      }
      state.incomePerSec = inc;
      state.powerGen = pGen;
      state.powerUse = pUse;
      state.lowPower = pUse > pGen;
    }
    recalcEconomy();

    function findEntity(id) {
      return state.units.find(u => u.id === id && u.hp > 0) ||
             state.buildings.find(b => b.id === id && b.hp > 0) || null;
    }

    function canPlaceBuilding(type, x, y) {
      const spec = STRUCT_SPECS[type];
      if (!spec) return { ok: false, reason: 'Invalid structure' };
      if (state.credits < spec.cost) return { ok: false, reason: 'Need $' + spec.cost };
      if (x < 70 || x > MAP_W - 70 || y < 70 || y > MAP_H - 70) return { ok: false, reason: 'Out of bounds' };
      if (y > 815 && y < 935) return { ok: false, reason: 'Cannot build in river' };

      let snapX = x;
      let snapY = y;
      if (spec.needsPool) {
        let bestPool = null;
        let bestD = 95;
        for (const p of state.pools) {
          const d = dist(x, y, p.x, p.y);
          if (d < bestD) { bestD = d; bestPool = p; }
        }
        if (!bestPool) return { ok: false, reason: 'Place on glowing resource pool' };
        snapX = bestPool.x;
        snapY = bestPool.y;
      }

      // Must be within 540px of an owned building or builder
      const nearOwned = state.buildings.some(b => b.team === 'player' && b.hp > 0 && dist(snapX, snapY, b.x, b.y) <= 560) ||
                        state.units.some(u => u.team === 'player' && u.isBuilder && u.hp > 0 && dist(snapX, snapY, u.x, u.y) <= 360);
      if (!nearOwned) return { ok: false, reason: 'Too far from base or Builder' };

      for (const b of state.buildings) {
        if (b.hp <= 0) continue;
        if (dist(snapX, snapY, b.x, b.y) < b.r + spec.r + 12) {
          return { ok: false, reason: 'Blocked by structure' };
        }
      }
      return { ok: true, x: snapX, y: snapY };
    }

    function placeBuilding(type, x, y) {
      const check = canPlaceBuilding(type, x, y);
      if (!check.ok) return { ok: false, reason: check.reason };
      const spec = STRUCT_SPECS[type];
      state.credits -= spec.cost;
      const b = addBuilding('player', type, check.x, check.y, { underConstruction: true });

      // Assign selected builders (or nearest builder) to construct it
      let builders = state.units.filter(u => u.team === 'player' && u.isBuilder && u.hp > 0 && state.selectedIds.includes(u.id));
      if (!builders.length) {
        const allB = state.units.filter(u => u.team === 'player' && u.isBuilder && u.hp > 0)
          .sort((a, c) => dist(a.x, a.y, b.x, b.y) - dist(c.x, c.y, b.x, b.y));
        if (allB.length) builders = [allB[0]];
      }
      builders.forEach(bu => {
        bu.buildTargetId = b.id;
        bu.tx = b.x;
        bu.ty = b.y + b.r + 22;
        bu.attackMove = false;
      });
      state.markers.push({ x: b.x, y: b.y, color: '#66ff7a', ttl: 0.9, maxTtl: 0.9 });
      state.lastComms = 'CONSTRUCTION STARTED: ' + spec.name.toUpperCase();
      state.lastCommsTone = 'normal';
      return { ok: true, building: b };
    }

    function queueUnit(buildingId, unitType) {
      const b = state.buildings.find(x => x.id === buildingId && x.team === 'player' && x.hp > 0 && x.built);
      if (!b) return { ok: false, reason: 'Structure not ready' };
      const bSpec = STRUCT_SPECS[b.type];
      const uSpec = UNIT_SPECS[unitType];
      if (!bSpec || !bSpec.produces || !bSpec.produces.includes(unitType) || !uSpec) {
        return { ok: false, reason: 'Cannot train here' };
      }
      if (state.credits < uSpec.cost) return { ok: false, reason: 'Need $' + uSpec.cost };
      if (b.queue.length >= 5) return { ok: false, reason: 'Queue full (max 5)' };
      const playerUnits = state.units.filter(u => u.team === 'player' && u.hp > 0).length;
      if (playerUnits + b.queue.length >= 36) return { ok: false, reason: 'Unit cap reached (36)' };
      state.credits -= uSpec.cost;
      b.queue.push(unitType);
      state.lastComms = 'TRAINING ' + uSpec.name.toUpperCase() + ' (' + b.queue.length + ' IN QUEUE)';
      state.lastCommsTone = 'normal';
      return { ok: true };
    }

    function selectGroup(groupNum) {
      let list = [];
      if (groupNum === 1) {
        list = state.units.filter(u => u.team === 'player' && u.hp > 0 && u.isBuilder).map(u => u.id);
        if (!list.length) {
          const baseHq = state.buildings.find(b => b.team === 'player' && b.type === 'hq' && b.hp > 0);
          if (baseHq) list = [baseHq.id];
        }
      } else if (groupNum === 2) {
        list = state.units.filter(u => u.team === 'player' && u.hp > 0 && !u.isBuilder).map(u => u.id);
      } else if (groupNum === 3) {
        list = state.units.filter(u => u.team === 'player' && u.hp > 0 && (u.type === 'tank' || u.type === 'artillery' || u.type === 'mammoth')).map(u => u.id);
        if (!list.length) {
          list = state.units.filter(u => u.team === 'player' && u.hp > 0 && !u.isBuilder).map(u => u.id);
        }
      }
      state.selectedIds = list;
      return list;
    }

    function selectByType(buildingType) {
      const b = state.buildings.find(x => x.team === 'player' && x.type === buildingType && x.hp > 0 && x.built);
      if (b) {
        state.selectedIds = [b.id];
        return b;
      }
      return null;
    }

    function selectAt(wx, wy) {
      // Try player unit first
      let best = null;
      let bestD = 34;
      for (const u of state.units) {
        if (u.team !== 'player' || u.hp <= 0) continue;
        const d = dist(wx, wy, u.x, u.y);
        if (d < Math.max(bestD, u.r + 14)) { bestD = d; best = u; }
      }
      if (best) {
        state.selectedIds = [best.id];
        return { kind: 'unit', entity: best };
      }
      for (const b of state.buildings) {
        if (b.team !== 'player' || b.hp <= 0) continue;
        if (dist(wx, wy, b.x, b.y) <= b.r + 14) {
          state.selectedIds = [b.id];
          return { kind: 'building', entity: b };
        }
      }
      return null;
    }

    function issueOrder(wx, wy) {
      const selUnits = state.units.filter(u => u.team === 'player' && u.hp > 0 && state.selectedIds.includes(u.id));
      if (!selUnits.length) {
        // If a production building is selected, set rally point
        const selB = state.buildings.find(b => b.team === 'player' && b.hp > 0 && state.selectedIds.includes(b.id) && STRUCT_SPECS[b.type].produces);
        if (selB) {
          selB.rallyX = clamp(wx, 50, MAP_W - 50);
          selB.rallyY = clamp(wy, 50, MAP_H - 50);
          state.markers.push({ x: selB.rallyX, y: selB.rallyY, color: '#69c8ff', ttl: 0.7, maxTtl: 0.7 });
          return { ok: true, kind: 'rally' };
        }
        return { ok: false };
      }

      // Check if tapped an unfinished or damaged friendly building with a builder selected
      const tappedFriendlyB = state.buildings.find(b => b.team === 'player' && b.hp > 0 && (!b.built || b.hp < b.maxHp) && dist(wx, wy, b.x, b.y) <= b.r + 22);
      if (tappedFriendlyB && selUnits.some(u => u.isBuilder)) {
        selUnits.forEach(u => {
          if (u.isBuilder) {
            u.buildTargetId = tappedFriendlyB.id;
            u.tx = tappedFriendlyB.x;
            u.ty = tappedFriendlyB.y + tappedFriendlyB.r + 22;
            u.targetId = null;
          }
        });
        state.markers.push({ x: tappedFriendlyB.x, y: tappedFriendlyB.y, color: '#66ff7a', ttl: 0.7, maxTtl: 0.7 });
        return { ok: true, kind: 'build' };
      }

      // Check if tapped an enemy unit or building
      let targetEnemy = null;
      if (!state.weaponsCold) {
        for (const e of state.units) {
          if (e.team === 'enemy' && e.hp > 0 && dist(wx, wy, e.x, e.y) <= e.r + 24) { targetEnemy = e; break; }
        }
        if (!targetEnemy) {
          for (const b of state.buildings) {
            if (b.team === 'enemy' && b.hp > 0 && b.type !== 'spire' && dist(wx, wy, b.x, b.y) <= b.r + 24) { targetEnemy = b; break; }
          }
        }
      }

      const tx = clamp(wx, 45, MAP_W - 45);
      const ty = clamp(wy, 45, MAP_H - 45);
      const cols = Math.ceil(Math.sqrt(selUnits.length));
      selUnits.forEach((u, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const ox = (col - (cols - 1) * 0.5) * 34;
        const oy = (row - Math.floor((selUnits.length - 1) / cols) * 0.5) * 34;
        u.tx = clamp(tx + ox, 45, MAP_W - 45);
        u.ty = clamp(ty + oy, 45, MAP_H - 45);
        u.buildTargetId = null;
        u.targetId = targetEnemy ? targetEnemy.id : null;
        u.attackMove = true;
      });
      state.markers.push({ x: tx, y: ty, color: targetEnemy ? '#ff5e63' : '#66ff7a', ttl: 0.75, maxTtl: 0.75 });
      return { ok: true, kind: targetEnemy ? 'attack' : 'move' };
    }

    function spawnAttackWave() {
      if (state.weaponsCold || state.defeated) return false;
      const spawners = state.buildings.filter(b => b.team === 'enemy' && b.hp > 0 && (b.type === 'barracks' || b.type === 'factory'));
      if (!spawners.length) return false;

      state.waveNumber++;
      const w = state.waveNumber;
      const playerHq = state.buildings.find(b => b.team === 'player' && b.type === 'hq' && b.hp > 0);
      const targetX = playerHq ? playerHq.x : 900;
      const targetY = playerHq ? playerHq.y : 1580;

      const src = spawners[(w - 1) % spawners.length];
      const roster = [];
      if (w === 1) {
        roster.push('rifle', 'rifle', 'buggy');
        if (isCommander) roster.push('rocket_inf');
      } else if (w === 2) {
        roster.push('rifle', 'rocket_inf', 'buggy', 'tank');
        if (isCommander) roster.push('buggy');
      } else if (w === 3) {
        roster.push('rifle', 'rocket_inf', 'heavy_inf', 'tank');
        if (isCommander) roster.push('tank');
      } else {
        roster.push('rocket_inf', 'heavy_inf', 'tank', 'tank');
        if (isCommander || w >= 5) roster.push('artillery');
        if (isCommander && w >= 5) roster.push('mammoth');
      }

      roster.forEach((ut, idx) => {
        const ox = (idx % 3 - 1) * 32;
        const oy = Math.floor(idx / 3) * 30 + 55;
        addUnit('enemy', ut, clamp(src.x + ox, 60, MAP_W - 60), clamp(src.y + oy, 60, MAP_H - 60), {
          tx: targetX + (Math.random() - 0.5) * 140,
          ty: targetY - 60,
          attackMove: true,
          sector: 'wave'
        });
      });

      state.lastComms = (state.truthLevel >= 1
        ? 'WARNING: RESISTANCE COUNTER-ATTACK WAVE ' + w + ' ADVANCING ON YOUR BASE!'
        : 'WARNING: HOSTILE ASSAULT WAVE ' + w + ' INBOUND TOWARD SOUTHERN PLATEAU!');
      state.lastCommsTone = 'alert';
      return true;
    }

    function applyDamage(target, dmg, events) {
      if (!target || target.hp <= 0) return;
      if (target.type === 'spire') return;
      target.hp -= dmg;
      if (target.hp <= 0) {
        target.hp = 0;
        state.explosions.push({ x: target.x, y: target.y, r: target.r * 1.9, ttl: 0.45, maxTtl: 0.45 });
        events.push({ type: 'sfx', kind: 'boom' });

        if (target.team === 'enemy' && target.type === 'relay') {
          state.relaysDestroyed++;
          state.truthLevel = state.relaysDestroyed;
          state.credits += 450;
          events.push({ type: 'relay_destroyed', intercept: state.relaysDestroyed });
          if (state.relaysDestroyed >= 3) {
            state.weaponsCold = true;
            state.spireUnlocked = true;
            state.lastComms = 'ALL 3 RELAYS DESTROYED · RESISTANCE WEAPONS COLD · ADVANCE TO ANCHOR SPIRE (NORTH)';
            state.lastCommsTone = 'warn';
            events.push({ type: 'spire_unlocked' });
          }
        } else if (target.team === 'player' && target.type === 'hq') {
          state.defeated = true;
          state.paused = true;
          events.push({ type: 'defeat' });
        }
      }
    }

    function fireWeapon(shooter, target, spec, events) {
      const ang = Math.atan2(target.y - shooter.y, target.x - shooter.x);
      shooter.turretAngle = ang;
      const sx = shooter.x + Math.cos(ang) * (shooter.r * 0.7);
      const sy = shooter.y + Math.sin(ang) * (shooter.r * 0.7);
      state.projectiles.push({
        team: shooter.team,
        kind: spec.proj || 'bullet',
        x: sx,
        y: sy,
        tx: target.x,
        ty: target.y,
        vx: Math.cos(ang) * (spec.projSpeed || 460),
        vy: Math.sin(ang) * (spec.projSpeed || 460),
        dmg: spec.dmg,
        splash: spec.splash || 0,
        targetId: target.id,
        ttl: 2.2
      });
      if (spec.proj === 'rocket') events.push({ type: 'sfx', kind: 'rocket' });
      else if (spec.proj === 'shell' || spec.proj === 'artillery') events.push({ type: 'sfx', kind: 'cannon' });
      else events.push({ type: 'sfx', kind: 'gun' });
    }

    function moveWithBridges(u, dx, dy, stepDist) {
      // Guide units over nearest river bridge if crossing y=875
      let goalX = u.tx;
      let goalY = u.ty;
      const crossingRiver = (u.y > 915 && u.ty < 835) || (u.y < 835 && u.ty > 915);
      if (crossingRiver) {
        const bridges = [400, 900, 1400];
        let bestBx = bridges[0];
        let bestBd = Math.abs(u.x - bestBx);
        for (const bx of bridges) {
          const bd = Math.abs(u.x - bx);
          if (bd < bestBd) { bestBd = bd; bestBx = bx; }
        }
        if (Math.abs(u.x - bestBx) > 55) {
          goalX = bestBx;
          goalY = u.y > 875 ? 935 : 815;
        }
      }
      const d = dist(u.x, u.y, goalX, goalY);
      if (d <= 3) return;
      const nx = u.x + ((goalX - u.x) / d) * Math.min(d, stepDist);
      const ny = u.y + ((goalY - u.y) / d) * Math.min(d, stepDist);
      u.angle = Math.atan2(goalY - u.y, goalX - u.x);
      if (isPassable(nx, ny)) {
        u.x = nx;
        u.y = ny;
      } else if (isPassable(nx, u.y)) {
        u.x = nx;
      } else if (isPassable(u.x, ny)) {
        u.y = ny;
      }
    }

    function step(dt) {
      const events = [];
      if (state.paused || state.spireReached || state.defeated) return events;
      const d = clamp(dt, 0, 0.1);
      state.elapsed += d;

      recalcEconomy();
      state.credits += state.incomePerSec * d;
      const powerMult = state.lowPower ? 0.55 : 1.0;

      // Clear per-frame construction beams
      state.beams.length = 0;

      // Update transient VFX
      for (let i = state.explosions.length - 1; i >= 0; i--) {
        state.explosions[i].ttl -= d;
        if (state.explosions[i].ttl <= 0) state.explosions.splice(i, 1);
      }
      for (let i = state.markers.length - 1; i >= 0; i--) {
        state.markers[i].ttl -= d;
        if (state.markers[i].ttl <= 0) state.markers.splice(i, 1);
      }

      // Enemy Attack Waves
      if (!state.weaponsCold) {
        state.waveTimer -= d;
        if (state.waveTimer <= 0) {
          state.waveTimer = isCommander ? Math.max(30, 44 - state.waveNumber * 2) : Math.max(40, 56 - state.waveNumber * 2);
          if (spawnAttackWave()) events.push({ type: 'sfx', kind: 'warn' });
        }
      }

      // Buildings: production & turret fire
      for (const b of state.buildings) {
        if (b.hp <= 0) continue;
        if (b.built && b.team === 'player' && b.queue.length > 0) {
          const nextType = b.queue[0];
          const uSpec = UNIT_SPECS[nextType];
          b.prodTimer += d * powerMult;
          if (b.prodTimer >= uSpec.buildTime) {
            b.prodTimer = 0;
            b.queue.shift();
            const spawnAng = Math.atan2(b.rallyY - b.y, b.rallyX - b.x);
            const sx = clamp(b.x + Math.cos(spawnAng) * (b.r + 24), 50, MAP_W - 50);
            const sy = clamp(b.y + Math.sin(spawnAng) * (b.r + 24), 50, MAP_H - 50);
            addUnit('player', nextType, sx, sy, { tx: b.rallyX, ty: b.rallyY, attackMove: true });
            events.push({ type: 'sfx', kind: 'build' });
          }
        }

        // Turret combat
        const spec = STRUCT_SPECS[b.type];
        if (b.built && spec && spec.range && !state.weaponsCold) {
          const isEnemyT = b.team === 'enemy';
          const mult = isEnemyT ? 1.0 : powerMult;
          if (b.cd > 0) b.cd = Math.max(0, b.cd - d * mult);
          if (b.cd <= 0) {
            let best = null;
            let bestD = isEnemyT ? Math.round(spec.range * 0.80) : spec.range;
            for (const u of state.units) {
              if (u.hp <= 0 || u.team === b.team) continue;
              const dd = dist(b.x, b.y, u.x, u.y);
              if (dd <= bestD) { bestD = dd; best = u; }
            }
            if (best) {
              const effSpec = isEnemyT
                ? { ...spec, dmg: Math.round(spec.dmg * (isCommander ? 0.86 : 0.74)) }
                : spec;
              fireWeapon(b, best, effSpec, events);
              b.cd = isEnemyT ? spec.cd * (isCommander ? 1.12 : 1.24) : spec.cd;
            }
          }
        }
      }

      // Units: builder beams, movement, separation, and active combat
      for (const u of state.units) {
        if (u.hp <= 0) continue;
        if (u.cd > 0) u.cd = Math.max(0, u.cd - d);

        // Builder logic (construct & auto-repair)
        if (u.isBuilder && u.team === 'player') {
          let bTarget = u.buildTargetId ? state.buildings.find(b => b.id === u.buildTargetId && b.team === 'player' && b.hp > 0) : null;
          if (bTarget && bTarget.built && bTarget.hp >= bTarget.maxHp) {
            u.buildTargetId = null;
            bTarget = null;
          }
          if (!bTarget) {
            // Auto-find nearby unfinished or damaged friendly building
            let near = null;
            let nearD = 260;
            for (const b of state.buildings) {
              if (b.team !== 'player' || b.hp <= 0) continue;
              if (!b.built || b.hp < b.maxHp) {
                const dd = dist(u.x, u.y, b.x, b.y);
                if (dd < nearD) { nearD = dd; near = b; }
              }
            }
            if (near) bTarget = near;
          }
          if (bTarget) {
            const dd = dist(u.x, u.y, bTarget.x, bTarget.y);
            if (dd <= u.range + bTarget.r) {
              state.beams.push({ x1: u.x, y1: u.y, x2: bTarget.x, y2: bTarget.y });
              u.turretAngle = Math.atan2(bTarget.y - u.y, bTarget.x - u.x);
              if (!bTarget.built) {
                const stepProg = (d * powerMult) / bTarget.buildTime;
                bTarget.progress = Math.min(1, bTarget.progress + stepProg);
                bTarget.hp = Math.min(bTarget.maxHp, bTarget.hp + bTarget.maxHp * stepProg);
                if (bTarget.progress >= 1) {
                  bTarget.built = true;
                  bTarget.hp = bTarget.maxHp;
                  u.buildTargetId = null;
                  events.push({ type: 'sfx', kind: 'build' });
                }
              } else if (bTarget.hp < bTarget.maxHp) {
                bTarget.hp = Math.min(bTarget.maxHp, bTarget.hp + 45 * d);
              }
              continue;
            } else {
              u.tx = bTarget.x;
              u.ty = bTarget.y + bTarget.r + 18;
            }
          }
          moveWithBridges(u, u.tx - u.x, u.ty - u.y, u.speed * d);
          continue;
        }

        // Combat target acquisition
        let target = null;
        if (!state.weaponsCold && u.dmg > 0) {
          if (u.targetId) {
            const explicit = findEntity(u.targetId);
            if (explicit && explicit.team !== u.team && explicit.type !== 'spire') {
              target = explicit;
            } else {
              u.targetId = null;
            }
          }

          if (!target && (u.attackMove || u.team === 'enemy')) {
            const aggroRange = u.team === 'enemy' ? (u.sector === 'spire' ? 0 : u.range + 75) : u.range + 95;
            let bestD = aggroRange;
            for (const other of state.units) {
              if (other.hp <= 0 || other.team === u.team) continue;
              if (other.team === 'enemy' && other.sector === 'spire') continue;
              const dd = dist(u.x, u.y, other.x, other.y);
              if (dd <= bestD) { bestD = dd; target = other; }
            }
            if (!target) {
              for (const b of state.buildings) {
                if (b.hp <= 0 || b.team === u.team || b.type === 'spire') continue;
                const dd = dist(u.x, u.y, b.x, b.y) - b.r;
                if (dd <= bestD) { bestD = dd; target = b; }
              }
            }
          }
        }

        const inRange = target && (dist(u.x, u.y, target.x, target.y) - (target.r || 0) <= u.range);
        if (inRange) {
          u.turretAngle = Math.atan2(target.y - u.y, target.x - u.x);
          if (u.cd <= 0) {
            fireWeapon(u, target, {
              proj: u.proj,
              projSpeed: u.projSpeed,
              dmg: u.dmg,
              splash: u.splash
            }, events);
            u.cd = u.fireRate;
          }
        } else if (target && (u.targetId || u.team === 'enemy')) {
          u.tx = target.x;
          u.ty = target.y;
          moveWithBridges(u, u.tx - u.x, u.ty - u.y, u.speed * d);
        } else {
          moveWithBridges(u, u.tx - u.x, u.ty - u.y, u.speed * d);
        }
      }

      // Soft unit separation to prevent stacking
      for (let i = 0; i < state.units.length; i++) {
        const a = state.units[i];
        if (a.hp <= 0) continue;
        for (let j = i + 1; j < state.units.length; j++) {
          const b = state.units[j];
          if (b.hp <= 0) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dd = Math.hypot(dx, dy);
          const minD = a.r + b.r + 3;
          if (dd > 0.1 && dd < minD) {
            const push = (minD - dd) * 0.35;
            const px = (dx / dd) * push;
            const py = (dy / dd) * push;
            if (isPassable(a.x - px, a.y - py)) { a.x -= px; a.y -= py; }
            if (isPassable(b.x + px, b.y + py)) { b.x += px; b.y += py; }
          }
        }
      }

      // Unit-to-building collision so tanks never stack on solid structures
      for (const u of state.units) {
        if (u.hp <= 0) continue;
        for (const b of state.buildings) {
          if (b.hp <= 0) continue;
          const dx = u.x - b.x;
          const dy = u.y - b.y;
          const dd = Math.hypot(dx, dy);
          const minD = u.r + b.r + 4;
          if (dd < minD) {
            const nx = dd > 0.1 ? dx / dd : 0;
            const ny = dd > 0.1 ? dy / dd : 1;
            const pushX = b.x + nx * minD;
            const pushY = b.y + ny * minD;
            if (isPassable(pushX, pushY)) {
              u.x = pushX;
              u.y = pushY;
            }
          }
        }
      }

      // Projectiles update & impact
      for (let i = state.projectiles.length - 1; i >= 0; i--) {
        const p = state.projectiles[i];
        p.ttl -= d;
        p.x += p.vx * d;
        p.y += p.vy * d;

        let hit = false;
        let hitTarget = null;
        for (const u of state.units) {
          if (u.hp <= 0 || u.team === p.team) continue;
          if (dist(p.x, p.y, u.x, u.y) <= u.r + 9) { hit = true; hitTarget = u; break; }
        }
        if (!hit) {
          for (const b of state.buildings) {
            if (b.hp <= 0 || b.team === p.team || b.type === 'spire') continue;
            if (dist(p.x, p.y, b.x, b.y) <= b.r + 7) { hit = true; hitTarget = b; break; }
          }
        }
        if (!hit && dist(p.x, p.y, p.tx, p.ty) <= 14) {
          hit = true;
        }

        if (hit || p.ttl <= 0) {
          if (hit) {
            if (p.splash > 0) {
              state.explosions.push({ x: p.x, y: p.y, r: p.splash * 0.9, ttl: 0.28, maxTtl: 0.28 });
              for (const u of state.units) {
                if (u.hp > 0 && u.team !== p.team && dist(p.x, p.y, u.x, u.y) <= p.splash + u.r) {
                  applyDamage(u, p.dmg, events);
                }
              }
              for (const b of state.buildings) {
                if (b.hp > 0 && b.team !== p.team && b.type !== 'spire' && dist(p.x, p.y, b.x, b.y) <= p.splash + b.r) {
                  applyDamage(b, p.dmg, events);
                }
              }
            } else if (hitTarget) {
              applyDamage(hitTarget, p.dmg, events);
            }
          }
          state.projectiles.splice(i, 1);
        }
      }

      // Prune dead entities
      state.units = state.units.filter(u => u.hp > 0);
      state.buildings = state.buildings.filter(b => b.hp > 0);
      state.selectedIds = state.selectedIds.filter(id => !!findEntity(id));

      // Anchor Spire arrival check (once all 3 Relays are destroyed)
      if (state.spireUnlocked && !state.spireReached) {
        const spire = state.buildings.find(b => b.type === 'spire');
        if (spire) {
          const arrived = state.units.some(u => u.team === 'player' && dist(u.x, u.y, spire.x, spire.y) <= 135);
          if (arrived) {
            state.spireReached = true;
            state.paused = true;
            events.push({ type: 'spire_reached' });
          }
        }
      }

      return events;
    }

    return {
      state,
      STRUCT_SPECS,
      UNIT_SPECS,
      canPlaceBuilding,
      placeBuilding,
      queueUnit,
      selectGroup,
      selectByType,
      selectAt,
      issueOrder,
      spawnAttackWave,
      step,
      findEntity
    };
  }

  S.STRUCT_SPECS = STRUCT_SPECS;
  S.UNIT_SPECS = UNIT_SPECS;
  S.createSim = createSim;
})(typeof window !== 'undefined' ? window : globalThis);
