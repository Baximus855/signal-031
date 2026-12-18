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
      desc: 'Supplies +14 power. Low power shuts down Rocket Towers and slows production.'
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
      name: 'Gun Turret', cost: 300, hp: 780, r: 22, power: 0, income: 0, buildTime: 5,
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
      name: 'Builder', cost: 250, hp: 280, r: 15, speed: 124, buildTime: 5,
      range: 130, dmg: 0, cd: 0.5, isBuilder: true, group: 1,
      desc: 'Constructs buildings with a green beam and repairs damaged structures.'
    },
    rifle: {
      name: 'Rifle Squad', cost: 120, hp: 145, r: 10, speed: 102, buildTime: 3.5,
      range: 175, dmg: 14, cd: 0.40, proj: 'bullet', projSpeed: 520, group: 2,
      desc: 'Frontline infantry. Skill: Dug-In Cover (-30% infantry dmg when holding).'
    },
    rocket_inf: {
      name: 'Rocket Trooper', cost: 220, hp: 170, r: 11, speed: 88, buildTime: 5,
      range: 235, dmg: 44, splash: 22, cd: 1.25, proj: 'rocket', projSpeed: 340, group: 2,
      desc: 'Anti-armor infantry. Skill: AP Lock (+30% dmg vs armor and turrets).'
    },
    heavy_inf: {
      name: 'Heavy Gunner', cost: 320, hp: 290, r: 12, speed: 80, buildTime: 6.5,
      range: 205, dmg: 26, cd: 0.38, proj: 'bullet', projSpeed: 540, group: 2,
      desc: 'Armored suppressor. Skill: Spin-Up Ramp (+35% fire rate, slows targets).'
    },
    buggy: {
      name: 'Scout Buggy', cost: 240, hp: 290, r: 14, speed: 162, buildTime: 4.5,
      range: 205, dmg: 22, cd: 0.36, proj: 'bullet', projSpeed: 560, group: 2,
      desc: 'Fast .50-cal gun jeep. +25% tank crit evade, 60% infantry strafe-evade.'
    },
    tank: {
      name: 'Battle Tank', cost: 450, hp: 560, r: 18, speed: 98, buildTime: 7.5,
      range: 250, dmg: 64, splash: 20, cd: 1.22, proj: 'shell', projSpeed: 430, group: 3,
      desc: 'Main battle tank. Skill: Reactive Armor (halves a heavy hit every 6.5s).'
    },
    artillery: {
      name: 'Siege Artillery', cost: 650, hp: 380, r: 19, speed: 74, buildTime: 10,
      range: 410, dmg: 110, splash: 62, cd: 2.35, proj: 'artillery', projSpeed: 310, group: 3,
      desc: 'Long-range siege gun. Skill: Siege Barrage (+35% dmg vs structures).'
    },
    mammoth: {
      name: 'Mammoth Tank', cost: 900, hp: 1180, r: 23, speed: 68, buildTime: 13,
      range: 275, dmg: 96, splash: 34, cd: 1.18, proj: 'shell', projSpeed: 440, group: 3,
      desc: 'Super-heavy tank. Skill: Twin Rocket Salvo. Self-repairs at 3 chevrons.'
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
    if (y > 835 && y < 915) {
      const onBridge = (x >= 320 && x <= 480) || (x >= 820 && x <= 980) || (x >= 1320 && x <= 1480);
      if (!onBridge) return false;
    }
    return true;
  }

  function sanitizeGroundTarget(x, y) {
    let tx = clamp(x, 45, MAP_W - 45);
    let ty = clamp(y, 45, MAP_H - 45);
    if (ty > 830 && ty < 920 && !isPassable(tx, ty)) {
      const bridges = [400, 900, 1400];
      let best = bridges[0];
      for (const b of bridges) {
        if (Math.abs(tx - b) < Math.abs(tx - best)) best = b;
      }
      if (Math.abs(tx - best) < 110) tx = best;
      else ty = ty < 875 ? 815 : 935;
    }
    return { x: tx, y: ty };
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
      waveTimer: isCommander ? 37 : 48,
      lastComms: 'Select a Builder (1·BLD) to construct Extractors, Barracks, War Factory, and Turrets.',
      lastCommsTone: 'normal'
    };

    function addBuilding(team, type, x, y, opts) {
      const spec = STRUCT_SPECS[type];
      const o = opts || {};
      const hpScale = (team === 'enemy' && !isCommander) ? 0.85 : 1.0;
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
        rallyY: y + (team === 'player' ? -95 : 95),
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
      const hpScale = isEnemy ? (isCommander ? 1.05 : 0.90) : 1.0;
      const dmgScale = isEnemy ? (isCommander ? 0.95 : 0.82) : 1.0;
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
        buildQueue: [],
        attackMove: !!o.attackMove,
        forceMove: false,
        homeX: x,
        homeY: y,
        sector: o.sector || null,
        rawCallsign: isEnemy ? (type === 'tank' || type === 'mammoth' || type === 'artillery' ? 'HOSTILE ARMOR' : 'HOSTILE CELL') : '',
        humanCallsign: isEnemy ? HUMAN_CALLSIGNS[(callIdx++) % HUMAN_CALLSIGNS.length] : ''
      };
      u.vet = 0; u.xp = 0;
      u.baseDmg = u.dmg; u.baseFireRate = u.fireRate;
      u.baseSpeed = u.speed; u.baseMaxHp = u.maxHp;
      u.reactiveCd = 0; u.salvoCd = 0; u.rampStacks = 0; u.rampTargetId = null;
      u.slowTtl = 0; u.evadeFlash = 0; u.vetFlash = 0;
      u.strafeDir = (u.id % 2 === 0 ? 1 : -1); u.strafeTimer = 0; u.stillTime = 0;
      state.units.push(u);
      return u;
    }

    // --- PLAYER BASE (Southern Concrete Plateau) ---
    addBuilding('player', 'hq', 900, 1585);
    const startBuilder = addUnit('player', 'builder', 820, 1525);
    addUnit('player', 'rifle', 860, 1445);
    addUnit('player', 'rifle', 940, 1445);
    addUnit('player', 'tank', 900, 1405);
    // Start with Builder selected so player can build immediately
    state.selectedIds = [startBuilder.id];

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

    function isBuilderBusy(bu) {
      if (!bu || !bu.buildTargetId) return false;
      const bt = state.buildings.find(b => b.id === bu.buildTargetId && b.team === 'player' && b.hp > 0);
      return !!(bt && (!bt.built || bt.hp < bt.maxHp));
    }

    function assignBuilderToSite(building, preferSelected) {
      const allBuilders = state.units.filter(u => u.team === 'player' && u.isBuilder && u.hp > 0);
      if (!allBuilders.length) return { ok: false, reason: 'No Builder alive (train one at Command HQ)' };

      const selBuilders = preferSelected
        ? allBuilders.filter(u => state.selectedIds.includes(u.id))
        : [];
      const pool = selBuilders.length ? selBuilders : allBuilders;

      // 1. Prefer an IDLE builder in the pool (never yank a busy builder off another site!)
      const idle = pool
        .filter(u => !isBuilderBusy(u))
        .sort((a, c) => dist(a.x, a.y, building.x, building.y) - dist(c.x, c.y, building.x, building.y));
      if (idle.length) {
        const b = idle[0];
        b.buildTargetId = building.id;
        b.tx = building.x;
        b.ty = building.y + building.r + 22;
        b.forceMove = false;
        b.attackMove = false;
        return { ok: true, builder: b, queued: false };
      }

      // 2. If a selected builder was busy, check if ANY other builder on the map is idle
      if (selBuilders.length) {
        const anyIdle = allBuilders
          .filter(u => !isBuilderBusy(u))
          .sort((a, c) => dist(a.x, a.y, building.x, building.y) - dist(c.x, c.y, building.x, building.y));
        if (anyIdle.length) {
          const b = anyIdle[0];
          b.buildTargetId = building.id;
          b.tx = building.x;
          b.ty = building.y + building.r + 22;
          b.forceMove = false;
          b.attackMove = false;
          return { ok: true, builder: b, queued: false };
        }
      }

      // 3. All builders are actively constructing: queue onto the nearest builder so it finishes first!
      const nearest = pool.slice().sort((a, c) => dist(a.x, a.y, building.x, building.y) - dist(c.x, c.y, building.x, building.y))[0];
      if (!nearest.buildQueue.includes(building.id) && nearest.buildTargetId !== building.id) {
        nearest.buildQueue.push(building.id);
      }
      return { ok: true, builder: nearest, queued: true };
    }

    function canPlaceBuilding(type, x, y) {
      const spec = STRUCT_SPECS[type];
      if (!spec) return { ok: false, reason: 'Invalid structure' };
      const hasBuilder = state.units.some(u => u.team === 'player' && u.isBuilder && u.hp > 0);
      if (!hasBuilder) return { ok: false, reason: 'Train a Builder at Command HQ' };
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

      const nearOwned = state.buildings.some(b => b.team === 'player' && b.hp > 0 && dist(snapX, snapY, b.x, b.y) <= 580) ||
                        state.units.some(u => u.team === 'player' && u.isBuilder && u.hp > 0 && dist(snapX, snapY, u.x, u.y) <= 420);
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
      const disp = assignBuilderToSite(b, true);
      state.markers.push({ x: b.x, y: b.y, color: '#66ff7a', ttl: 0.9, maxTtl: 0.9 });
      state.lastComms = disp.queued
        ? ('QUEUED BUILD: ' + spec.name.toUpperCase() + ' (BUILDER WILL MOVE AFTER CURRENT JOB)')
        : ('CONSTRUCTION STARTED: ' + spec.name.toUpperCase());
      state.lastCommsTone = 'normal';
      return { ok: true, building: b, queued: !!disp.queued };
    }

    function dispatchBuilder(buildingId) {
      const b = state.buildings.find(x => x.id === buildingId && x.team === 'player' && x.hp > 0);
      if (!b) return { ok: false, reason: 'Structure not found' };
      if (b.built && b.hp >= b.maxHp) return { ok: false, reason: 'Already at full HP' };
      const disp = assignBuilderToSite(b, false);
      if (!disp.ok) return disp;
      state.markers.push({ x: b.x, y: b.y, color: '#66ff7a', ttl: 0.9, maxTtl: 0.9 });
      const label = b.built ? 'REPAIRING ' : 'RESUMING ';
      state.lastComms = disp.queued
        ? ('QUEUED ' + label + STRUCT_SPECS[b.type].name.toUpperCase())
        : ('BUILDER DISPATCHED: ' + label + STRUCT_SPECS[b.type].name.toUpperCase());
      state.lastCommsTone = 'normal';
      return disp;
    }

    function sendBuildersToRepair() {
      const needWork = state.buildings
        .filter(b => b.team === 'player' && b.hp > 0 && (!b.built || b.hp < b.maxHp));
      if (!needWork.length) {
        state.lastComms = 'ALL FRIENDLY STRUCTURES COMPLETE AND AT FULL HP';
        state.lastCommsTone = 'normal';
        return { ok: false };
      }
      // Prioritize unfinished structures first, then lowest HP
      needWork.sort((a, c) => (a.built ? 1 : 0) - (c.built ? 1 : 0) || (a.hp / a.maxHp) - (c.hp / c.maxHp));
      const builders = state.units.filter(u => u.team === 'player' && u.isBuilder && u.hp > 0 && state.selectedIds.includes(u.id));
      const list = builders.length ? builders : state.units.filter(u => u.team === 'player' && u.isBuilder && u.hp > 0);
      if (!list.length) return { ok: false };
      list.forEach((bu, idx) => {
        const tgt = needWork[idx % needWork.length];
        bu.buildTargetId = tgt.id;
        bu.tx = tgt.x;
        bu.ty = tgt.y + tgt.r + 22;
        bu.forceMove = false;
      });
      state.markers.push({ x: needWork[0].x, y: needWork[0].y, color: '#66ff7a', ttl: 0.9, maxTtl: 0.9 });
      state.lastComms = 'BUILDERS SENT TO FINISH / REPAIR STRUCTURES';
      state.lastCommsTone = 'normal';
      return { ok: true, target: needWork[0] };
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

    function selectAt(wx, wy, strict) {
      const uPad = strict ? 8 : 14;
      const bPad = strict ? 4 : 12;
      let best = null;
      let bestD = strict ? 22 : 34;
      for (const u of state.units) {
      if (u.flank && dist(u.x, u.y, u.tx, u.ty) < 110) {
        u.tx = u.flank.tx;
        u.ty = u.flank.ty;
        u.flank = null;
      }
        if (u.team !== 'player' || u.hp <= 0) continue;
        const d = dist(wx, wy, u.x, u.y);
        if (d < Math.max(bestD, u.r + uPad)) { bestD = d; best = u; }
      }
      if (best) {
        state.selectedIds = [best.id];
        return { kind: 'unit', entity: best };
      }
      for (const b of state.buildings) {
        if (b.team !== 'player' || b.hp <= 0) continue;
        if (dist(wx, wy, b.x, b.y) <= b.r + bPad) {
          state.selectedIds = [b.id];
          return { kind: 'building', entity: b };
        }
      }
      return null;
    }

    function issueOrder(wx, wy) {
      const selUnits = state.units.filter(u => u.team === 'player' && u.hp > 0 && state.selectedIds.includes(u.id));
      if (!selUnits.length) {
        const selB = state.buildings.find(b => b.team === 'player' && b.hp > 0 && state.selectedIds.includes(b.id) && STRUCT_SPECS[b.type].produces);
        if (selB) {
          const safe = sanitizeGroundTarget(wx, wy);
          selB.rallyX = safe.x;
          selB.rallyY = safe.y;
          state.markers.push({ x: selB.rallyX, y: selB.rallyY, color: '#69c8ff', ttl: 0.7, maxTtl: 0.7 });
          return { ok: true, kind: 'rally' };
        }
        return { ok: false };
      }

      // Check if tapped an unfinished or damaged friendly building with a builder selected
      const tappedFriendlyB = state.buildings.find(b => b.team === 'player' && b.hp > 0 && (!b.built || b.hp < b.maxHp) && dist(wx, wy, b.x, b.y) <= b.r + 24);
      if (tappedFriendlyB && selUnits.some(u => u.isBuilder)) {
        selUnits.forEach(u => {
          if (u.isBuilder) {
            u.buildTargetId = tappedFriendlyB.id;
            u.tx = tappedFriendlyB.x;
            u.ty = tappedFriendlyB.y + tappedFriendlyB.r + 22;
            u.targetId = null;
            u.forceMove = false;
          }
        });
        state.markers.push({ x: tappedFriendlyB.x, y: tappedFriendlyB.y, color: '#66ff7a', ttl: 0.7, maxTtl: 0.7 });
        return { ok: true, kind: 'build' };
      }

      // Check if tapped an enemy unit or building
      let targetEnemy = null;
      if (!state.weaponsCold) {
        for (const e of state.units) {
          if (e.team === 'enemy' && e.hp > 0 && dist(wx, wy, e.x, e.y) <= e.r + 26) { targetEnemy = e; break; }
        }
        if (!targetEnemy) {
          for (const b of state.buildings) {
            if (b.team === 'enemy' && b.hp > 0 && b.type !== 'spire' && dist(wx, wy, b.x, b.y) <= b.r + 26) { targetEnemy = b; break; }
          }
        }
      }

      const safe = sanitizeGroundTarget(wx, wy);
      const cols = Math.ceil(Math.sqrt(selUnits.length));
      selUnits.forEach((u, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const ox = (col - (cols - 1) * 0.5) * 34;
        const oy = (row - Math.floor((selUnits.length - 1) / cols) * 0.5) * 34;
        const slot = sanitizeGroundTarget(safe.x + ox, safe.y + oy);
        u.tx = slot.x;
        u.ty = slot.y;
        u.buildTargetId = null;
        u.buildQueue = [];
        u.targetId = targetEnemy ? targetEnemy.id : null;
        u.attackMove = true;
        // Direct ground tap ALWAYS moves units immediately (never frozen mid-fight!)
        u.forceMove = !targetEnemy;
      });
      state.markers.push({ x: safe.x, y: safe.y, color: targetEnemy ? '#ff5e63' : '#66ff7a', ttl: 0.75, maxTtl: 0.75 });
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

      const sortedSpawners = spawners.slice().sort((a, b) => a.x - b.x);
    const leftSrc = sortedSpawners[0];
    const rightSrc = sortedSpawners[sortedSpawners.length - 1];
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

    let routeMode = 'predictable';
    if (isCommander) {
      const modes = sortedSpawners.length >= 2
        ? ['left', 'right', 'pincer', 'cross_r2l', 'cross_l2r']
        : ['direct', 'cross_r2l', 'cross_l2r'];
      routeMode = modes[Math.floor(Math.random() * modes.length)];
    }

    let routeTag = 'NORTH';
    roster.forEach((ut, idx) => {
      const ox = (idx % 3 - 1) * 32;
      const oy = Math.floor(idx / 3) * 30 + 55;
      let spawnSrc = spawners[(w - 1) % spawners.length];
      let finalTx = targetX + (Math.random() - 0.5) * 140;
      let finalTy = targetY - 60;
      let initTx = finalTx;
      let initTy = finalTy;
      let flank = null;

      if (!isCommander) {
        spawnSrc = sortedSpawners[(w - 1) % sortedSpawners.length];
        routeTag = spawnSrc.x < MAP_W * 0.38 ? 'WEST FLANK' : (spawnSrc.x > MAP_W * 0.62 ? 'EAST FLANK' : 'CENTER');
      } else if (routeMode === 'left') {
        spawnSrc = leftSrc;
        routeTag = 'WEST FLANK';
      } else if (routeMode === 'right') {
        spawnSrc = rightSrc;
        routeTag = 'EAST FLANK';
      } else if (routeMode === 'pincer') {
        spawnSrc = (idx % 2 === 0) ? leftSrc : rightSrc;
        finalTx = (idx % 2 === 0) ? (targetX - 160 + (Math.random() - 0.5) * 80) : (targetX + 160 + (Math.random() - 0.5) * 80);
        initTx = finalTx;
        routeTag = 'TWO-SIDED PINCER';
      } else if (routeMode === 'cross_r2l') {
        spawnSrc = rightSrc;
        initTx = clamp(MAP_W * 0.22 + (Math.random() - 0.5) * 90, 120, MAP_W - 120);
        initTy = clamp(targetY - 460, 620, MAP_H - 260);
        flank = { tx: finalTx - 90, ty: finalTy };
        routeTag = 'CROSS-FLANK';
      } else if (routeMode === 'cross_l2r') {
        spawnSrc = leftSrc;
        initTx = clamp(MAP_W * 0.78 + (Math.random() - 0.5) * 90, 120, MAP_W - 120);
        initTy = clamp(targetY - 460, 620, MAP_H - 260);
        flank = { tx: finalTx + 90, ty: finalTy };
        routeTag = 'CROSS-FLANK';
      } else {
        spawnSrc = sortedSpawners[0];
        routeTag = 'DIRECT ASSAULT';
      }

      addUnit('enemy', ut, clamp(spawnSrc.x + ox, 60, MAP_W - 60), clamp(spawnSrc.y + oy, 60, MAP_H - 60), {
        tx: initTx,
        ty: initTy,
        flank: flank,
        attackMove: true,
        sector: 'wave'
      });
    });

    state.lastComms = (state.truthLevel >= 1
      ? 'COUNTER-ATTACK WAVE ' + w + ': ' + routeTag
      : 'WAVE ' + w + ' INBOUND: ' + routeTag);
    state.lastCommsTone = 'alert';
    return true;
    }

    function awardVeterancy(shooter, target, dmgDealt, killed, events) {
      if (!shooter || shooter.hp <= 0 || shooter.isBuilder || shooter.vet === undefined) return;
      const isTargetUnit = target.fireRate !== undefined || target.isBuilder !== undefined;
      let gain = dmgDealt * 0.28;
      if (killed) gain += isTargetUnit ? (target.maxHp >= 500 ? 140 : 85) : 130;
      shooter.xp = (shooter.xp || 0) + gain;
      const nextVet = shooter.xp >= 560 ? 3 : (shooter.xp >= 300 ? 2 : (shooter.xp >= 120 ? 1 : 0));
      if (nextVet > shooter.vet) {
        shooter.vet = nextVet;
        const dmgMul = nextVet === 1 ? 1.15 : (nextVet === 2 ? 1.30 : 1.50);
        const spdMul = nextVet === 1 ? 1.10 : (nextVet === 2 ? 1.16 : 1.22);
        const cdMul = nextVet === 1 ? 0.96 : (nextVet === 2 ? 0.85 : 0.75);
        const hpMul = nextVet === 1 ? 1.10 : (nextVet === 2 ? 1.22 : 1.35);
        const oldMax = shooter.maxHp;
        shooter.maxHp = Math.round(shooter.baseMaxHp * hpMul);
        shooter.hp = Math.min(shooter.maxHp, shooter.hp + (shooter.maxHp - oldMax) + Math.round(shooter.maxHp * 0.20));
        shooter.dmg = Math.round(shooter.baseDmg * dmgMul);
        shooter.speed = Math.round(shooter.baseSpeed * spdMul);
        shooter.fireRate = shooter.baseFireRate * cdMul;
        shooter.vetFlash = 1.3;
        if (shooter.team === 'player' && nextVet === 3) {
          const nm = (UNIT_SPECS[shooter.type] && UNIT_SPECS[shooter.type].name || shooter.type).toUpperCase();
          state.lastComms = 'HEROIC PROMOTION: ' + nm + ' (3 CHEVRONS - SELF-REPAIR ONLINE)';
          state.lastCommsTone = 'warn';
        }
        if (events) events.push({ type: 'vet_up', unitId: shooter.id, vet: nextVet });
      }
    }
    
    function applyDamage(target, dmg, events, meta) {
      if (!target || target.hp <= 0) return;
      if (target.type === 'spire') return;
      const isUnit = target.fireRate !== undefined || target.isBuilder !== undefined;
      const isArmor = target.type === 'tank' || target.type === 'mammoth' || target.type === 'artillery' || target.type === 'buggy';
      let adj = dmg;
    
      if (target.type === 'buggy' && meta) {
        if (meta.isInfantryShot && Math.random() < 0.60) {
          target.evadeFlash = 0.45;
          target.strafeDir = -(target.strafeDir || 1);
          return;
        }
        if ((meta.isHeavyShell || adj >= 45) && Math.random() < 0.25) {
          target.evadeFlash = 0.55;
          target.strafeDir = -(target.strafeDir || 1);
          return;
        }
        if (meta.isHeavyShell) {
          adj = Math.min(adj, Math.round(target.maxHp * 0.44));
        }
      }
    
      if (meta) {
        if (meta.antiArmor && (isArmor || !isUnit)) adj *= 1.30;
        if (meta.antiStruct && !isUnit) adj *= 1.35;
        if (meta.suppress && isUnit) target.slowTtl = Math.max(target.slowTtl || 0, 1.4);
      }
    
      if (isUnit) {
        if (target.type === 'rifle' && (target.stillTime || 0) >= 1.2 && meta && meta.isInfantryShot) {
          adj *= 0.70;
        }
        if (target.type === 'tank' && (target.reactiveCd || 0) <= 0 && adj >= 35) {
          adj *= 0.50;
          target.reactiveCd = 6.5;
          target.evadeFlash = 0.45;
        }
        if (target.vet >= 3) adj *= 0.72;
        else if (target.vet === 2) adj *= 0.82;
        else if (target.vet === 1) adj *= 0.92;
      }
    
      adj = Math.max(1, Math.round(adj));
      target.hp -= adj;
      if (meta && meta.shooterId) {
        const shooter = findEntity(meta.shooterId);
        if (shooter && shooter.team !== target.team) {
          awardVeterancy(shooter, target, adj, target.hp <= 0, events);
        }
      }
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
        shooterId: shooter.id,
        shooterType: shooter.type,
        isInfantryShot: shooter.type === 'rifle' || shooter.type === 'rocket_inf' || shooter.type === 'heavy_inf',
        isHeavyShell: shooter.type === 'tank' || shooter.type === 'mammoth' || shooter.type === 'artillery' || spec.proj === 'shell' || spec.proj === 'artillery',
        suppress: shooter.type === 'heavy_inf',
        antiArmor: shooter.type === 'rocket_inf' || !!spec.antiArmor,
        antiStruct: shooter.type === 'artillery',
        ttl: 2.2
      });
      if (spec.proj === 'rocket') events.push({ type: 'sfx', kind: 'rocket' });
      else if (spec.proj === 'shell' || spec.proj === 'artillery') events.push({ type: 'sfx', kind: 'cannon' });
      else events.push({ type: 'sfx', kind: 'gun' });
    }

    function moveWithBridges(u, stepDist) {
      let goalX = u.tx;
      let goalY = u.ty;
      const crossingRiver = (u.y >= 910 && u.ty <= 840) || (u.y <= 840 && u.ty >= 910);
      if (crossingRiver) {
        const bridges = [400, 900, 1400];
        let bestBx = bridges[0];
        let bestScore = Math.abs(u.x - bestBx) + Math.abs(u.tx - bestBx) * 0.5;
        for (const bx of bridges) {
          const sc = Math.abs(u.x - bx) + Math.abs(u.tx - bx) * 0.5;
          if (sc < bestScore) { bestScore = sc; bestBx = bx; }
        }
        if (Math.abs(u.x - bestBx) > 58) {
          goalX = bestBx;
          goalY = u.y > 875 ? 932 : 818;
        } else {
          goalX = bestBx;
          goalY = u.y > 875 ? 810 : 940;
        }
      }
      const d = dist(u.x, u.y, goalX, goalY);
      if (d <= 4) return;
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

      state.beams.length = 0;

      for (let i = state.explosions.length - 1; i >= 0; i--) {
        state.explosions[i].ttl -= d;
        if (state.explosions[i].ttl <= 0) state.explosions.splice(i, 1);
      }
      for (let i = state.markers.length - 1; i >= 0; i--) {
        state.markers[i].ttl -= d;
        if (state.markers[i].ttl <= 0) state.markers.splice(i, 1);
      }

      if (!state.weaponsCold) {
        state.waveTimer -= d;
        if (state.waveTimer <= 0) {
          state.waveTimer = isCommander ? Math.max(26, 38 - state.waveNumber * 2) : Math.max(35, 50 - state.waveNumber * 2);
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

        const spec = STRUCT_SPECS[b.type];
        if (b.built && spec && spec.range && !state.weaponsCold) {
          const isEnemyT = b.team === 'enemy';
          if (!isEnemyT && b.type === 'rocket' && state.lowPower) continue;
      const mult = (isEnemyT || b.type === 'turret') ? 1.0 : powerMult;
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

      // Units: builder queues/beams, direct movement, and combat
      for (const u of state.units) {
        if (u.hp <= 0) continue;
        if (u.cd > 0) u.cd = Math.max(0, u.cd - d);

        if (u.isBuilder && u.team === 'player') {
          if (u.forceMove) {
            moveWithBridges(u, u.speed * d);
            if (dist(u.x, u.y, u.tx, u.ty) <= 28) u.forceMove = false;
            continue;
          }

          let bTarget = u.buildTargetId
            ? state.buildings.find(b => b.id === u.buildTargetId && b.team === 'player' && b.hp > 0)
            : null;
          if (bTarget && bTarget.built && bTarget.hp >= bTarget.maxHp) {
            u.buildTargetId = null;
            bTarget = null;
          }

          // Pop next queued building if current build finished
          while (!bTarget && u.buildQueue.length > 0) {
            const nextBid = u.buildQueue.shift();
            const cand = state.buildings.find(b => b.id === nextBid && b.team === 'player' && b.hp > 0 && (!b.built || b.hp < b.maxHp));
            if (cand) {
              u.buildTargetId = cand.id;
              bTarget = cand;
            }
          }

          // Idle builder auto-assists nearest unfinished building anywhere or damaged building within 900px
          if (!bTarget) {
            let near = null;
            let nearScore = Infinity;
            for (const b of state.buildings) {
              if (b.team !== 'player' || b.hp <= 0) continue;
              if (!b.built) {
                const dd = dist(u.x, u.y, b.x, b.y);
                if (dd < nearScore) { nearScore = dd; near = b; }
              } else if (b.hp < b.maxHp) {
                const dd = dist(u.x, u.y, b.x, b.y);
                if (dd <= 900 && dd + 1200 < nearScore) { nearScore = dd + 1200; near = b; }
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
                bTarget.hp = Math.min(bTarget.maxHp, bTarget.hp + 55 * d);
              }
              continue;
            } else {
              u.tx = bTarget.x;
              u.ty = bTarget.y + bTarget.r + 18;
            }
          }
          moveWithBridges(u, u.speed * d);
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

        if (u.reactiveCd > 0) u.reactiveCd = Math.max(0, u.reactiveCd - d);
        if (u.salvoCd > 0) u.salvoCd = Math.max(0, u.salvoCd - d);
        if (u.slowTtl > 0) u.slowTtl = Math.max(0, u.slowTtl - d);
        if (u.evadeFlash > 0) u.evadeFlash = Math.max(0, u.evadeFlash - d);
        if (u.vetFlash > 0) u.vetFlash = Math.max(0, u.vetFlash - d);
        if (u.vet >= 3 && u.hp > 0 && u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.035 * d);
        }
        const moveSpd = u.speed * (u.slowTtl > 0 ? 0.62 : 1);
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
            if (u.type === 'heavy_inf') {
              if (u.rampTargetId === target.id) u.rampStacks = Math.min(5, (u.rampStacks || 0) + 1);
              else { u.rampTargetId = target.id; u.rampStacks = 0; }
              u.cd = u.fireRate * (1 - u.rampStacks * 0.07);
            } else {
              u.cd = u.fireRate;
            }
          }
          if (u.type === 'mammoth' && (u.salvoCd || 0) <= 0) {
            const salvoDmg = Math.round(u.dmg * 0.42);
            fireWeapon(u, { id: target.id, x: target.x - 10, y: target.y - 6 }, {
              proj: 'rocket', projSpeed: 360, dmg: salvoDmg, splash: 24, antiArmor: true
            }, events);
            fireWeapon(u, { id: target.id, x: target.x + 10, y: target.y + 6 }, {
              proj: 'rocket', projSpeed: 360, dmg: salvoDmg, splash: 24, antiArmor: true
            }, events);
            u.salvoCd = u.vet >= 2 ? 3.5 : 4.5;
          }
        } else if (u.type === 'heavy_inf') {
          u.rampStacks = 0;
        }
        
        // Explicit player move orders ALWAYS keep moving (fire-on-the-move, never stall!)
        let unitMoved = false;
        if (u.forceMove) {
          moveWithBridges(u, moveSpd * d);
          unitMoved = true;
          if (dist(u.x, u.y, u.tx, u.ty) <= 36) {
            u.forceMove = false;
          }
        } else if (!inRange) {
          if (target && (u.targetId || u.team === 'enemy')) {
            u.tx = target.x;
            u.ty = target.y;
          }
          if (dist(u.x, u.y, u.tx, u.ty) > 8) unitMoved = true;
          moveWithBridges(u, moveSpd * d);
        } else if (u.type === 'buggy' && target) {
          u.strafeTimer = (u.strafeTimer || 0) + d;
          if (u.strafeTimer > 1.15) {
            u.strafeTimer = 0;
            u.strafeDir = -(u.strafeDir || 1);
          }
          const sa = Math.atan2(target.y - u.y, target.x - u.x) + (Math.PI / 2) * (u.strafeDir || 1);
          const stepS = moveSpd * 0.62 * d;
          const nx = clamp(u.x + Math.cos(sa) * stepS, 36, MAP_W - 36);
          const ny = clamp(u.y + Math.sin(sa) * stepS, 36, MAP_H - 36);
          if (isPassable(nx, ny)) {
            u.x = nx;
            u.y = ny;
            u.angle = sa;
            unitMoved = true;
          } else {
            u.strafeDir = -(u.strafeDir || 1);
          }
        }
        u.stillTime = unitMoved ? 0 : Math.min(3, (u.stillTime || 0) + d);
      }

      // Soft unit separation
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

      // Unit-to-building solid collision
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
                  applyDamage(u, p.dmg, events, p);
                }
              }
              for (const b of state.buildings) {
                if (b.hp > 0 && b.team !== p.team && b.type !== 'spire' && dist(p.x, p.y, b.x, b.y) <= p.splash + b.r) {
                  applyDamage(b, p.dmg, events, p);
                }
              }
            } else if (hitTarget) {
              applyDamage(hitTarget, p.dmg, events, p);
            }
          }
          state.projectiles.splice(i, 1);
        }
      }

      state.units = state.units.filter(u => u.hp > 0);
      state.buildings = state.buildings.filter(b => b.hp > 0);
      state.selectedIds = state.selectedIds.filter(id => !!findEntity(id));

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
    exportSnapshot: function () {
      return {
        mode: state.mode,
        nextId: nextId,
        callIdx: callIdx,
        state: JSON.parse(JSON.stringify(state))
      };
    },
    importSnapshot: function (snap) {
      if (!snap || !snap.state) return false;
      Object.assign(state, snap.state);
      if (typeof snap.nextId === 'number') nextId = snap.nextId;
      if (typeof snap.callIdx === 'number') callIdx = snap.callIdx;
      return true;
    },
      state,
      STRUCT_SPECS,
      UNIT_SPECS,
      canPlaceBuilding,
      placeBuilding,
      dispatchBuilder,
      sendBuildersToRepair,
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
