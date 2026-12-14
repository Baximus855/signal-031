'use strict';
// A fixed 20 Hz simulation. The only persistent state is the mission and its
// orders. Terrain, display effects and camera state can all be rebuilt.
const BEACHHEAD = (() => {
  const {width, height, terrain, sectors} = BEACHHEAD_MAP;
  const DT = 1 / 20;
  const sectorsById = Object.fromEntries(sectors.map(site => [site.id, site]));
  const HQ = {x: 13.5, y: 26.5};
  const builds = {
    relay: {name: 'Command relay', cost: 0, capacity: 2, draw: 0, hp: 340, ticks: 0},
    generator: {name: 'Generator', cost: 45, capacity: 7, draw: 0, hp: 125, ticks: 72},
    extractor: {name: 'Extractor', cost: 40, capacity: 0, draw: 2, hp: 117, ticks: 64},
    yard: {name: 'Assembly yard', cost: 65, capacity: 0, draw: 4, hp: 180, ticks: 100}
  };
  const troops = {
    line: {name: 'Line squad', cost: 45, hp: 100, rate: 12, damage: 13, speed: 2.42, range: 4.1, ticks: 108, sight: 7.2},
    scout: {name: 'Scout', cost: 30, hp: 67, rate: 10, damage: 8, speed: 3.6, range: 3.8, ticks: 80, sight: 9.3},
    support: {name: 'Support', cost: 40, hp: 84, rate: 16, damage: 5, speed: 2.24, range: 3.9, ticks: 120, sight: 7.5},
    guard: {name: 'Resistance guard', hp: 85, rate: 17, damage: 8, speed: 2.08, range: 3.7, sight: 6},
    rover: {name: 'Resistance rover', hp: 117, rate: 21, damage: 11, speed: 2.45, range: 4.2, sight: 7}
  };
  const buildable = ['generator', 'extractor', 'yard'];
  const trainable = ['scout', 'line', 'support'];
  const SAVE_KEY = 'onyx.signal031.beachhead.v1';
  const HANDOFF_KEY = 'onyx.signal031.part5.handoff.v1';
  const MAX_UNITS = 15;
  const MAX_QUEUE = 5;
  const HOLD_TICKS = 240;
  const sq = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const tileIndex = (x, y) => x + y * width;
  const inBounds = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  const tile = (x, y) => terrain[tileIndex(Math.floor(x), Math.floor(y))];
  const land = (x, y) => inBounds(x, y) && !['sea', 'rock'].includes(tile(x, y));
  const allies = s => s.units.filter(unit => unit.team === 1);
  const active = (s, kind) => s.structures.find(b => b.kind === kind && !b.left);
  const buildingAt = (s, x, y) => s.structures.some(b => Math.floor(b.x) === x && Math.floor(b.y) === y);
  const passable = (s, x, y) => land(x, y) && !buildingAt(s, x, y);
  const radians = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const entity = (s, point, spec, hp) => ({...point, kind: spec, hp, id: s.nextId++});
  function makeStructure(s, kind, point, complete = false) {
    const building = {...entity(s, point, kind, builds[kind].hp), left: complete ? 0 : builds[kind].ticks};
    s.structures.push(building);
    return building;
  }
  function addTroop(s, kind, team, point) {
    const unit = {...entity(s, point, kind, troops[kind].hp), team, angle: -Math.PI / 2, cool: 0,
      order: null, path: [], nextRoute: 0, targetCell: -1};
    s.units.push(unit);
    return unit;
  }
  function createMission(transfer = false) {
    const s = {schema: 1, clock: 0, supply: 179, nextId: 1, transfer, status: 'active',
      structures: [], units: [], sites: {pier: {owner: 0, team: 0, work: 0}, ridge: {owner: 0, team: 0, work: 0}},
      queue: [], reports: [], built: 0, trained: 0, raidDue: 0, raidStarted: false, hold: 0, shots: []};
    makeStructure(s, 'relay', HQ, true);
    addTroop(s, 'line', 1, {x: 12.5, y: 24.5});
    addTroop(s, 'guard', 2, {x: 24.5, y: 8.5});
    addTroop(s, 'guard', 2, {x: 27.5, y: 5.5});
    report(s, transfer ? 'Transfer accepted. Line One is awaiting orders.' : 'Line One is awaiting orders at the shore.');
    return s;
  }
  function report(s, text) {
    s.reports.push({tick: s.clock, text});
    if (s.reports.length > 12) s.reports.shift();
  }
  function power(s) {
    let capacity = 0, demand = 0;
    for (const b of s.structures) {
      if (b.left) continue;
      capacity += builds[b.kind].capacity;
      demand += builds[b.kind].draw;
    }
    return {capacity, demand, brownout: demand > capacity};
  }
  function nearestFree(s, x, y) {
    const candidates = [{x: Math.floor(x), y: Math.floor(y)}];
    for (let i = 1; i <= 3; i++) for (let dy = -i; dy <= i; dy++) for (let dx = -i; dx <= i; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) === i) candidates.push({x: Math.floor(x) + dx, y: Math.floor(y) + dy});
    }
    return candidates.find(p => passable(s, p.x, p.y));
  }
  function hasSight(from, to) {
    const steps = Math.ceil(Math.sqrt(sq(from, to)) * 2);
    for (let i = 1; i < steps; i++) {
      const x = from.x + (to.x - from.x) * i / steps, y = from.y + (to.y - from.y) * i / steps;
      if (tile(x, y) === 'rock') return false;
    }
    return true;
  }
  function visible(s, spot) {
    return s.structures.some(b => sq(b, spot) <= 36 && hasSight(b, spot)) ||
      s.units.some(unit => unit.team === 1 && sq(unit, spot) < troops[unit.kind].sight ** 2 && hasSight(unit, spot)) ||
      sectors.some(site => s.sites[site.id].owner === 1 && sq(site, spot) < 25 && hasSight(site, spot));
  }
  function findPath(s, start, end) {
    const target = nearestFree(s, end.x, end.y), startX = Math.floor(start.x), startY = Math.floor(start.y);
    if (!target || !inBounds(startX, startY)) return [];
    const from = tileIndex(startX, startY), to = tileIndex(target.x, target.y);
    if (from === to) return [{x: target.x + .5, y: target.y + .5}];
    const prev = new Int16Array(width * height).fill(-1), open = [from];
    prev[from] = from;
    for (let it = 0; it < open.length && prev[to] < 0; it++) {
      const i = open[it], x = i % width, y = Math.floor(i / width);
      const neighbours = [[x+1,y],[x,y-1],[x-1,y],[x,y+1]];
      for (const [xx, yy] of neighbours) {
        if (!passable(s, xx, yy)) continue;
        const j = tileIndex(xx, yy);
        if (prev[j] !== -1) continue;
        prev[j] = i;
        open.push(j);
      }
    }
    if (prev[to] === -1) return [];
    const path = [];
    for (let i = to; i !== from; i = prev[i]) path.push({x: i % width + .5, y: Math.floor(i / width) + .5});
    return path.reverse();
  }
  function setupOrder(unit, order) {
    unit.order = order;
    unit.path = [];
    unit.nextRoute = 0;
    unit.targetCell = -1;
  }
  function moveOrder(s, ids, point) {
    const target = nearestFree(s, point.x, point.y);
    if (!target || !inBounds(point.x, point.y)) return 'Choose a point on the map.';
    const selected = allies(s).filter(u => ids.includes(u.id));
    if (!selected.length) return 'Select a squad first.';
    selected.forEach((u, i) => {
      const offset = [[0,0],[-1,1],[1,1],[0,2],[-2,0],[2,0]][i % 6];
      const p = nearestFree(s, target.x + offset[0], target.y + offset[1]) || target;
      setupOrder(u, {kind: 'move', x: p.x + .5, y: p.y + .5});
    });
    return selected.length > 1 ? 'Group moving.' : troops[selected[0].kind].name + ' moving.';
  }
  function captureOrder(s, ids, id) {
    const point = sectorsById[id];
    if (!point) return 'Choose a relay.';
    const chosen = allies(s).filter(u => ids.includes(u.id));
    if (!chosen.length) return 'Select a squad first.';
    chosen.forEach(u => setupOrder(u, {kind: 'capture', site: id}));
    return (s.sites[id].owner === 1 ? 'Defend ' : 'Advance to ') + point.label + '.';
  }
  function attackOrder(s, ids, id) {
    const enemy = s.units.find(u => u.team === 2 && u.id === id);
    if (!enemy || !visible(s, enemy)) return 'Target is out of sight.';
    const chosen = allies(s).filter(u => ids.includes(u.id));
    if (!chosen.length) return 'Select a squad first.';
    chosen.forEach(u => setupOrder(u, {kind: 'attack', target: enemy.id}));
    return 'Engage ' + troops[enemy.kind].name.toLowerCase() + '.';
  }
  function placement(s, kind, point) {
    if (!buildable.includes(kind)) return {error: 'Choose a structure.'};
    const depot = sectorsById.pier;
    const p = kind === 'extractor' && sq(point, depot) < 5 ? {x: depot.x, y: depot.y}
      : {x: Math.floor(point.x) + .5, y: Math.floor(point.y) + .5};
    if (s.supply < builds[kind].cost) return {point: p, error: 'Need ' + builds[kind].cost + ' supply.'};
    if (!land(p.x, p.y) || buildingAt(s, Math.floor(p.x), Math.floor(p.y))) return {point: p, error: 'Choose a clear land tile.'};
    if (s.units.some(u => sq(p, u) < .35)) return {point: p, error: 'Move the squad clear.'};
    if (kind === 'extractor') {
      if (sq(p, depot) > .01 || s.sites.pier.owner !== 1) return {point: p, error: 'Place it on the captured Pier Relay.'};
    } else {
      if (sectors.some(site => sq(site, p) < 1.8)) return {point: p, error: 'Keep the relay pad open.'};
      const anchors = [s.structures.find(b => b.kind === 'relay'), ...sectors.filter(p => s.sites[p.id].owner === 1)].filter(Boolean);
      if (!anchors.some(anchor => sq(anchor, p) <= 36)) return {point: p, error: 'Build near your command relay or a captured pad.'};
    }
    return {point: p};
  }
  function place(s, kind, point) {
    const check = placement(s, kind, point);
    if (check.error) return {message: check.error};
    const b = makeStructure(s, kind, check.point);
    s.supply -= builds[kind].cost;
    for (const unit of s.units) unit.nextRoute = 0;
    return {id: b.id, message: builds[kind].name + ' under construction.'};
  }
  function enqueue(s, kind) {
    if (!trainable.includes(kind)) return 'Choose a unit type.';
    if (!active(s, 'yard')) return 'Build an assembly yard first.';
    if (s.queue.length >= MAX_QUEUE) return 'The production queue is full.';
    if (allies(s).length + s.queue.length >= MAX_UNITS) return 'The field unit limit is reached.';
    if (s.supply < troops[kind].cost) return 'Need ' + troops[kind].cost + ' supply.';
    s.supply -= troops[kind].cost;
    s.queue.push({kind, left: troops[kind].ticks});
    return 'Queued ' + troops[kind].name.toLowerCase() + '.';
  }
  function cancelQueue(s, index) {
    if (!Number.isInteger(index) || index < 0 || index >= s.queue.length) return 'Queue position unavailable.';
    const [slot] = s.queue.splice(index, 1);
    s.supply += troops[slot.kind].cost;
    return troops[slot.kind].name + ' cancelled. Supply returned.';
  }
  function reinforce(s) {
    if (allies(s).length || !active(s, 'relay')) return 'Reserve is available once you lose your last squad.';
    const point = spawnNear(s, HQ);
    if (!point) return 'Clear a tile near the command relay.';
    addTroop(s, 'line', 1, point);
    report(s, 'A reserve line squad has reached the relay.');
    return 'Reserve deployed.';
  }
  function spawnNear(s, anchor) {
    for (const [dx,dy] of [[-1,-1],[1,-1],[0,-2],[-2,0],[2,0],[0,2],[-1,1],[1,1]]) {
      const p = {x: anchor.x + dx, y: anchor.y + dy};
      if (passable(s, Math.floor(p.x), Math.floor(p.y)) && !s.units.some(u => sq(u,p) < .56)) return p;
    }
    return null;
  }
  const onSite = (unit, site) => sq(unit, site) < 2.1;
  function control(s) {
    for (const site of sectors) {
      const flag = s.sites[site.id];
      const blue = s.units.some(u => u.hp > 0 && u.team === 1 && onSite(u, site));
      const red = s.units.some(u => u.hp > 0 && u.team === 2 && onSite(u, site));
      const team = blue === red ? 0 : (blue ? 1 : 2);
      if (!team || team === flag.owner) {
        if (!blue || !red) flag.work = Math.max(0, flag.work - 1);
        if (!flag.work) flag.team = 0;
        continue;
      }
      if (flag.team !== team) { flag.team = team; flag.work = 0 }
      if (++flag.work >= 66) {
        flag.owner = team;
        flag.work = 0;
        flag.team = 0;
        report(s, (team === 1 ? 'Secured ' : 'Resistance seized ') + site.label + '.');
      }
    }
  }
  function walk(s, unit, destination) {
    if (!destination || sq(unit, destination) < .045) {
      unit.path = [];
      if (unit.order?.kind === 'move') unit.order = null;
      return;
    }
    const target = tileIndex(Math.floor(destination.x), Math.floor(destination.y));
    if (s.clock >= unit.nextRoute && (unit.targetCell !== target || !unit.path.length || unit.nextRoute === 0)) {
      unit.targetCell = target;
      unit.path = findPath(s, unit, destination);
      unit.nextRoute = s.clock + 11 + unit.id % 5;
    }
    const waypoint = unit.path[0];
    if (!waypoint) return;
    const dx = waypoint.x - unit.x, dy = waypoint.y - unit.y;
    const distance = Math.hypot(dx, dy), step = troops[unit.kind].speed * DT;
    if (distance < .0001) { unit.path.shift(); return }
    unit.angle = radians(unit, waypoint);
    if (distance <= step) {
      unit.x = waypoint.x; unit.y = waypoint.y; unit.path.shift();
    } else {
      unit.x += dx * step / distance; unit.y += dy * step / distance;
    }
  }
  function nearest(from, candidates, range) {
    let best = null, bestD = range ** 2;
    for (const p of candidates) {
      if (p.hp <= 0) continue;
      const d = sq(from, p);
      if (d < bestD && hasSight(from, p)) { best = p; bestD = d }
    }
    return best;
  }
  function pulse(s, from, to, heal = false) {
    from.angle = radians(from, to);
    if (s.shots.length < 45) s.shots.push({x: from.x, y: from.y, toX: to.x, toY: to.y, life: 5, team: from.team, heal});
    from.cool = troops[from.kind].rate;
  }
  function unitTick(s, u) {
    if (u.hp <= 0) return;
    if (u.cool > 0) u.cool--;
    const type = troops[u.kind], order = u.order;
    const enemies = s.units.filter(other => other.team !== u.team);
    if (u.team === 2) enemies.push(...s.structures);
    let target = nearest(u, enemies, type.range);
    const ordered = order?.kind === 'attack' && s.units.find(other => other.id === order.target && other.hp > 0);
    if (ordered && sq(u, ordered) < type.range ** 2 && hasSight(u, ordered)) target = ordered;
    if (u.kind === 'support' && !u.cool) {
      const injured = nearest(u, s.units.filter(p => p.id !== u.id && p.team === 1 && p.hp < troops[p.kind].hp - 9), 3.7);
      if (injured) {
        injured.hp = Math.min(troops[injured.kind].hp, injured.hp + 13);
        pulse(s, u, injured, true);
      }
    }
    if (target && !u.cool) {
      target.hp -= type.damage;
      pulse(s, u, target);
    }
    if (order?.kind === 'attack' && !ordered) { u.order = null; u.path = []; return }
    if (order?.kind === 'attack') {
      if (target !== ordered) walk(s, u, ordered);
      return;
    }
    if (order?.kind === 'guard') {
      const foe = nearest(u, s.units.filter(v => v.team === 1), 6.2);
      if (foe && !target) walk(s, u, foe);
      else if (!foe) walk(s, u, order);
      return;
    }
    if (order?.kind === 'capture') {
      const site = sectorsById[order.site];
      if (!onSite(u, site)) walk(s, u, site);
      else u.path = [];
      return;
    }
    if (order?.kind === 'move') walk(s, u, order);
  }
  function raid(s) {
    s.raidStarted = true;
    for (const [kind,x,y] of [['rover',22.5,12.5],['guard',23.5,13.5],['guard',22.5,14.5]]) {
      const unit = addTroop(s, kind, 2, {x,y});
      unit.raider = true;
      setupOrder(unit, {kind: 'capture', site: 'pier'});
    }
    report(s, 'Resistance convoy inbound from the north. Protect Pier Relay.');
  }
  function production(s, grid) {
    const yard = active(s, 'yard'), item = s.queue[0];
    if (!yard || !item || grid.brownout) return;
    if (item.left > 0) item.left--;
    if (item.left) return;
    const spot = spawnNear(s, yard);
    if (!spot) return;
    const unit = addTroop(s, item.kind, 1, spot);
    s.queue.shift();
    s.trained++;
    if (!s.raidDue) {
      s.raidDue = s.clock + 20 * 19;
      report(s, 'Northern patrol has changed course. Defend Pier Relay.');
    }
    report(s, troops[unit.kind].name + ' ready at the assembly yard.');
  }
  function tick(s) {
    if (s.status !== 'active') return;
    s.clock++;
    for (const b of s.structures) if (b.left > 0 && --b.left === 0) {
      s.built++;
      report(s, builds[b.kind].name + ' online.');
    }
    if (s.raidDue && !s.raidStarted && s.clock >= s.raidDue) raid(s);
    if (s.clock % 30 === 0) {
      const b = s.units.filter(u => u.team === 2);
      for (const unit of b) {
        if (unit.order === null) setupOrder(unit, {kind:'guard', x: unit.x, y: unit.y});
        if (unit.order.kind === 'capture' && s.sites.pier.owner === 2) {
          setupOrder(unit, {kind: 'move', x: HQ.x, y: HQ.y - 1.8});
        }
      }
    }
    for (const u of s.units) unitTick(s, u);
    s.units = s.units.filter(u => u.hp > 0);
    s.structures = s.structures.filter(b => b.hp > 0);
    for (const shot of s.shots) shot.life--;
    s.shots = s.shots.filter(shot => shot.life > 0);
    if (!s.structures.some(b => b.kind === 'relay')) {
      s.status = 'lost';
      report(s, 'Command relay down.');
      return;
    }
    const grid = power(s);
    if (s.clock % 20 === 0) {
      s.supply = Math.min(2500, s.supply + 1 + (!grid.brownout && s.sites.pier.owner === 1 && active(s, 'extractor') ? 5 : 0));
    }
    control(s);
    production(s, grid);
    if (s.raidStarted && controlledRelays(s) && !convoyActive(s) && !contested(s)) {
      if (++s.hold >= HOLD_TICKS) {
        s.status = 'won';
        report(s, 'Both relays secured. The coast is yours.');
      }
    } else s.hold = 0;
  }
  function objective(s) {
    if (s.status === 'won') return {title: 'Beachhead secured', detail: 'Both relays are under command.'};
    if (s.status === 'lost') return {title: 'Command relay lost', detail: 'Restart the mission to try a new approach.'};
    if (!s.trained && s.sites.pier.owner !== 1) return {title: 'Secure Pier Relay', detail: 'Select Line One. Tap the relay on the map.'};
    if (!s.trained && !active(s, 'extractor')) return {title: 'Activate the extractor', detail: 'Build an extractor on the Pier Relay pad.'};
    if (!s.trained && !active(s, 'generator')) return {title: 'Power the beachhead', detail: 'Build a generator near controlled territory.'};
    if (!s.trained && !active(s, 'yard')) return {title: 'Build an assembly yard', detail: 'Place the yard on a clear tile close to your base.'};
    if (!s.trained) return {title: 'Field a reinforcement', detail: 'Queue a scout, line squad or support unit.'};
    if (!s.raidStarted) return {title: 'Prepare for the counterattack', detail: 'Station a squad at Pier Relay. Send another north.'};
    if (convoyActive(s)) return {title: 'Repel the convoy', detail: 'Protect Pier Relay from the incoming resistance.'};
    if (!controlledRelays(s) || contested(s)) return {title: 'Control both relays', detail: 'Clear the relay pads and take North Relay.'};
    return {title: 'Hold both relays', detail: Math.max(0, Math.ceil((HOLD_TICKS - s.hold) / 20)) + ' seconds to secure the coast.'};
  }
  function convoyActive(s) {
    return s.units.some(u => u.team === 2 && u.raider);
  }
  function contested(s) {
    return s.units.some(u => u.team === 2 && sectors.some(site => onSite(u, site)));
  }
  function controlledRelays(s) {
    return s.sites.pier.owner === 1 && s.sites.ridge.owner === 1;
  }
  function snapshot(s) {
    return JSON.stringify({...s, shots: []});
  }
  function readSave(serial) {
    try {
      const s = JSON.parse(serial);
      if (!s || s.schema !== 1 || !Array.isArray(s.units) || s.units.length > MAX_UNITS + 5 ||
          !Array.isArray(s.structures) || s.structures.length > width * height ||
          !Array.isArray(s.queue) || s.queue.length > MAX_QUEUE ||
          !Array.isArray(s.reports) || s.reports.length > 12 ||
          !['active','won','lost'].includes(s.status)) return null;
      for (const key of ['nextId','clock','supply','built','trained','raidDue','hold']) {
        if (!Number.isSafeInteger(s[key]) || s[key] < 0) return null;
      }
      if (s.supply > 2500 || s.hold > HOLD_TICKS || typeof s.raidStarted !== 'boolean' || typeof s.transfer !== 'boolean') return null;
      const ids = new Set();
      const position = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && inBounds(p.x,p.y);
      for (const item of [...s.units,...s.structures]) {
        if (!position(item) || !Number.isSafeInteger(item.id) || item.id < 1 || item.id >= s.nextId ||
            ids.has(item.id) || !Number.isFinite(item.hp) || item.hp <= 0) return null;
        ids.add(item.id);
      }
      for (const b of s.structures) {
        if (!Object.hasOwn(builds,b.kind) || !land(b.x,b.y) || !Number.isInteger(b.left) ||
            b.left < 0 || b.left > builds[b.kind].ticks || b.hp > builds[b.kind].hp) return null;
      }
      for (const u of s.units) {
        if (!Object.hasOwn(troops,u.kind) || ![1,2].includes(u.team) || !land(u.x,u.y) ||
            u.hp > troops[u.kind].hp || !Number.isFinite(u.angle) || !Number.isInteger(u.cool) ||
            !Array.isArray(u.path) || u.path.length > width * height || !u.path.every(position)) return null;
        const o = u.order;
        if (o && !(o.kind === 'capture' && Object.hasOwn(sectorsById,o.site)) &&
            !(o.kind === 'attack' && Number.isInteger(o.target)) &&
            !(['move','guard'].includes(o.kind) && position(o))) return null;
        u.nextRoute = 0;
      }
      for (const id of Object.keys(sectorsById)) {
        const flag = s.sites?.[id];
        if (!flag || ![0,1,2].includes(flag.owner) || ![0,1,2].includes(flag.team) ||
            !Number.isInteger(flag.work) || flag.work < 0 || flag.work > 65) return null;
      }
      if (!s.queue.every(q => trainable.includes(q?.kind) && Number.isInteger(q.left) && q.left >= 0 && q.left <= troops[q.kind].ticks)) return null;
      if (!s.reports.every(r => r && typeof r.text === 'string' && r.text.length < 200 && Number.isSafeInteger(r.tick))) return null;
      s.shots = [];
      return s;
    } catch {
      return null;
    }
  }
  function validTransfer(serial) {
    try {
      const data = JSON.parse(serial);
      return data?.schema === 1 && data.chapter === 5 && data.relay === 'authorised';
    } catch {
      return false;
    }
  }
  return {DT, HQ, sectors, builds, troops, buildable, trainable, SAVE_KEY, HANDOFF_KEY, HOLD_TICKS,
    createMission, tick, objective, power, allies, active, findPath, placement, place, enqueue, cancelQueue, reinforce,
    moveOrder, captureOrder, attackOrder, visible, snapshot, readSave, validTransfer, report};
})();
