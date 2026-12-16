(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  const MAP_W = 760;
  const MAP_H = 920;

  const ROLE_SPECS = {
    vanguard: { label: 'VANGUARD', maxHp: 130, speed: 102, dmg: 22, range: 100, capRate: 0.16, color: '#62f0c8' },
    signal:   { label: 'SIGNAL',   maxHp: 95,  speed: 114, dmg: 12, range: 115, capRate: 0.36, color: '#69c8ff' },
    breach:   { label: 'BREACH',   maxHp: 145, speed: 94,  dmg: 30, range: 90,  capRate: 0.20, color: '#ffd073' }
  };

  const CALLSIGNS = [
    'KESTREL-4', 'WARDEN-2', 'ASH-7', 'CINDER-1', 'VIGIL-3', 'RELIC-6', 'MARROW-5', 'FLINT-8'
  ];

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function createSim(mode) {
    const isNarrative = mode === 'narrative';
    let nextId = 1;
    let callIdx = 0;

    const nodes = [
      {
        id: 'uplink', x: 380, y: 830, r: 34, owner: 'player', capture: 1,
        rawLabel: 'NEURAL UPLINK', humanLabel: 'HIJACKED UPLINK', isBase: true
      },
      {
        id: 'alpha', x: 175, y: 600, r: 30, owner: 'resistance', capture: 0,
        rawLabel: 'ROGUE NODE A', humanLabel: 'RELAY ALPHA · MED-POST', intercept: 'alpha'
      },
      {
        id: 'beta', x: 585, y: 475, r: 30, owner: 'resistance', capture: 0,
        rawLabel: 'HOSTILE NODE B', humanLabel: 'RELAY BETA · MEMORIAL', intercept: 'beta'
      },
      {
        id: 'gamma', x: 225, y: 310, r: 30, owner: 'resistance', capture: 0,
        rawLabel: 'HOSTILE NODE C', humanLabel: 'RELAY GAMMA · FOUNDRY', intercept: 'gamma'
      },
      {
        id: 'spire', x: 455, y: 135, r: 36, owner: 'locked', capture: 0,
        rawLabel: 'SECTOR 04 ANCHOR', humanLabel: 'THE ANCHOR SPIRE', isSpire: true
      }
    ];

    const links = [
      ['uplink', 'alpha'],
      ['uplink', 'beta'],
      ['alpha', 'beta'],
      ['alpha', 'gamma'],
      ['beta', 'gamma'],
      ['beta', 'spire'],
      ['gamma', 'spire']
    ];

    const units = [];
    const beams = [];
    const pulses = [];
    const moveMarkers = [];

    function spawnPlayer(role, x, y) {
      const spec = ROLE_SPECS[role] || ROLE_SPECS.vanguard;
      const u = {
        id: nextId++,
        team: 'player',
        role: role,
        x: x,
        y: y,
        tx: x,
        ty: y,
        hp: spec.maxHp,
        maxHp: spec.maxHp,
        speed: spec.speed,
        dmg: spec.dmg,
        range: spec.range,
        capRate: spec.capRate,
        cd: 0
      };
      units.push(u);
      return u;
    }

    function spawnDefender(nodeId, offsetX, offsetY, isJammer) {
      const node = nodes.find(n => n.id === nodeId);
      const baseHp = isJammer ? (isNarrative ? 65 : 105) : (isNarrative ? 55 : 85);
      const baseDmg = isJammer ? (isNarrative ? 7 : 13) : (isNarrative ? 8 : 15);
      const u = {
        id: nextId++,
        team: 'resistance',
        role: isJammer ? 'jammer' : 'picket',
        homeId: nodeId,
        rawCallsign: isJammer ? 'JAMMER UNIT' : 'HOSTILE CELL',
        humanCallsign: CALLSIGNS[(callIdx++) % CALLSIGNS.length],
        x: node.x + offsetX,
        y: node.y + offsetY,
        tx: node.x + offsetX,
        ty: node.y + offsetY,
        hp: baseHp,
        maxHp: baseHp,
        speed: isJammer ? 46 : 64,
        dmg: baseDmg,
        range: isJammer ? 120 : 105,
        cd: 0,
        stun: 0
      };
      units.push(u);
      return u;
    }

    spawnPlayer('vanguard', 325, 780);
    spawnPlayer('signal', 380, 765);
    spawnPlayer('breach', 435, 780);

    spawnDefender('alpha', -44, 34, false);
    spawnDefender('alpha', 46, -24, true);

    spawnDefender('beta', -48, 36, false);
    spawnDefender('beta', 44, -28, true);

    spawnDefender('gamma', -46, 36, false);
    spawnDefender('gamma', 48, 22, true);
    if (!isNarrative) {
      spawnDefender('gamma', 6, -48, false);
    }

    spawnDefender('spire', -58, 32, false);
    spawnDefender('spire', 58, 32, false);

    const state = {
      mode: isNarrative ? 'narrative' : 'tactical',
      width: MAP_W,
      height: MAP_H,
      bandwidth: isNarrative ? 80 : 60,
      maxBandwidth: 140,
      selected: 'all',
      nodes: nodes,
      links: links,
      units: units,
      beams: beams,
      pulses: pulses,
      moveMarkers: moveMarkers,
      truthLevel: 0,
      capturedCount: 0,
      weaponsCold: false,
      spireReached: false,
      endingPhase: null,
      paused: false,
      elapsed: 0,
      counterTimer: isNarrative ? 34 : 20,
      reinforceCount: 0,
      lastComms: 'Needle-Point.wav carrier locked across regional implant relays.',
      lastCommsTone: 'normal'
    };

    function getNode(id) {
      return state.nodes.find(n => n.id === id);
    }

    function selectGroup(group) {
      if (['all', 'vanguard', 'signal', 'breach'].includes(group)) {
        state.selected = group;
      }
      return state.selected;
    }

    function getSelectedUnits() {
      return state.units.filter(u =>
        u.team === 'player' && u.hp > 0 &&
        (state.selected === 'all' || u.role === state.selected)
      );
    }

    function commandMove(x, y) {
      const tx = clamp(x, 36, MAP_W - 36);
      const ty = clamp(y, 36, MAP_H - 36);
      let snapX = tx;
      let snapY = ty;
      for (const n of state.nodes) {
        if (dist(tx, ty, n.x, n.y) <= n.r + 24) {
          snapX = n.x;
          snapY = n.y;
          break;
        }
      }
      const list = getSelectedUnits();
      if (!list.length) return false;
      const spread = list.length > 1 ? 26 : 0;
      list.forEach((u, i) => {
        const ang = (Math.PI * 2 * i) / Math.max(1, list.length);
        u.tx = clamp(snapX + Math.cos(ang) * spread, 34, MAP_W - 34);
        u.ty = clamp(snapY + Math.sin(ang) * spread, 34, MAP_H - 34);
      });
      state.moveMarkers.push({ x: snapX, y: snapY, ttl: 0.75, maxTtl: 0.75 });
      return true;
    }

    function triggerPulse() {
      if (state.bandwidth < 40 || state.spireReached) return false;
      const list = getSelectedUnits();
      if (!list.length) return false;
      state.bandwidth -= 40;
      let cx = 0;
      let cy = 0;
      for (const u of list) { cx += u.x; cy += u.y; }
      cx /= list.length;
      cy /= list.length;
      state.pulses.push({ x: cx, y: cy, r: 16, maxR: 210, ttl: 0.65, maxTtl: 0.65 });
      for (const e of state.units) {
        if (e.team === 'resistance' && e.hp > 0 && dist(cx, cy, e.x, e.y) <= 210) {
          e.hp -= (e.role === 'jammer' ? 58 : 34);
          e.stun = 3.2;
        }
      }
      for (const n of state.nodes) {
        if (n.owner === 'resistance' && dist(cx, cy, n.x, n.y) <= 170) {
          n.capture = clamp(n.capture + 0.35, 0, 1);
        }
      }
      state.lastComms = 'SIGNAL PULSE DISCHARGED · RESISTANCE JAMMERS DISRUPTED';
      state.lastCommsTone = 'normal';
      return true;
    }

    function triggerReinforce() {
      const alivePlayers = state.units.filter(u => u.team === 'player' && u.hp > 0);
      if (state.bandwidth < 50 || alivePlayers.length >= 6 || state.spireReached) return false;
      state.bandwidth -= 50;
      const counts = { vanguard: 0, signal: 0, breach: 0 };
      for (const u of alivePlayers) counts[u.role] = (counts[u.role] || 0) + 1;
      const roles = ['signal', 'vanguard', 'breach'];
      let pick = roles[state.reinforceCount % roles.length];
      for (const r of roles) {
        if (counts[r] === 0) { pick = r; break; }
      }
      state.reinforceCount++;
      const base = getNode('uplink');
      const ox = (state.reinforceCount % 3 - 1) * 44;
      const u = spawnPlayer(pick, base.x + ox, base.y - 54);
      u.tx = u.x;
      u.ty = u.y - 40;
      state.lastComms = 'REINFORCEMENT ONLINE · ' + ROLE_SPECS[pick].label + ' SQUAD LINKED';
      state.lastCommsTone = 'normal';
      return true;
    }

    function step(dt) {
      const events = [];
      if (state.paused || state.spireReached) return events;
      const d = clamp(dt, 0, 0.1);
      state.elapsed += d;

      const bwRate = (isNarrative ? 7.5 : 5.5) + state.capturedCount * 3.8;
      state.bandwidth = clamp(state.bandwidth + bwRate * d, 0, state.maxBandwidth);

      // Update visual transient arrays
      for (let i = state.beams.length - 1; i >= 0; i--) {
        state.beams[i].ttl -= d;
        if (state.beams[i].ttl <= 0) state.beams.splice(i, 1);
      }
      for (let i = state.pulses.length - 1; i >= 0; i--) {
        const p = state.pulses[i];
        p.ttl -= d;
        p.r = p.maxR * (1 - p.ttl / p.maxTtl);
        if (p.ttl <= 0) state.pulses.splice(i, 1);
      }
      for (let i = state.moveMarkers.length - 1; i >= 0; i--) {
        state.moveMarkers[i].ttl -= d;
        if (state.moveMarkers[i].ttl <= 0) state.moveMarkers.splice(i, 1);
      }

      // Passive defense probe from remaining resistance nodes in Tactical mode
      if (!state.weaponsCold) {
        state.counterTimer -= d;
        if (state.counterTimer <= 0) {
          state.counterTimer = isNarrative ? 38 : 22;
          const activeRelays = state.nodes.filter(n => n.owner === 'resistance');
          const resCount = state.units.filter(u => u.team === 'resistance' && u.hp > 0).length;
          if (activeRelays.length > 0 && resCount < (isNarrative ? 5 : 8)) {
            const src = activeRelays[activeRelays.length - 1];
            const probe = spawnDefender(src.id, (Math.random() - 0.5) * 60, 42, false);
            const targetOwned = state.nodes.find(n => n.owner === 'player' && !n.isBase);
            if (targetOwned) {
              probe.tx = targetOwned.x;
              probe.ty = targetOwned.y;
              state.lastComms = (state.truthLevel >= 1
                ? 'RESISTANCE SQUAD MOVING TO RECLAIM ' + targetOwned.humanLabel
                : 'ALERT: HOSTILE COUNTER-PUSH DETECTED');
              state.lastCommsTone = 'warn';
            }
          }
        }
      }

      // Move units & handle combat
      for (const u of state.units) {
        if (u.hp <= 0) continue;
        if (u.stun && u.stun > 0) {
          u.stun = Math.max(0, u.stun - d);
          continue;
        }
        if (u.cd > 0) u.cd = Math.max(0, u.cd - d);

        const dMove = dist(u.x, u.y, u.tx, u.ty);
        if (dMove > 4) {
          const stepDist = Math.min(dMove, u.speed * d);
          u.x += ((u.tx - u.x) / dMove) * stepDist;
          u.y += ((u.ty - u.y) / dMove) * stepDist;
        }

        // Player healing near owned nodes
        if (u.team === 'player' && u.hp < u.maxHp) {
          for (const n of state.nodes) {
            if (n.owner === 'player' && dist(u.x, u.y, n.x, n.y) <= 95) {
              u.hp = Math.min(u.maxHp, u.hp + 10 * d);
              break;
            }
          }
        }

        // Combat (halts completely once weaponsCold is true)
        if (!state.weaponsCold && u.cd <= 0) {
          let best = null;
          let bestD = u.range;
          for (const other of state.units) {
            if (other.hp <= 0 || other.team === u.team) continue;
            // Spire defenders do not engage until Spire is near
            if (other.team === 'resistance' && other.homeId === 'spire' && state.capturedCount < 3) continue;
            if (u.team === 'resistance' && u.homeId === 'spire') continue;
            const dd = dist(u.x, u.y, other.x, other.y);
            if (dd <= bestD) {
              bestD = dd;
              best = other;
            }
          }
          if (best) {
            let dmg = u.dmg;
            if (u.team === 'player' && u.role === 'breach' && best.role === 'jammer') dmg *= 1.5;
            best.hp -= dmg;
            u.cd = u.team === 'player' ? 0.65 : (isNarrative ? 1.15 : 0.85);
            state.beams.push({
              x1: u.x, y1: u.y, x2: best.x, y2: best.y,
              color: u.team === 'player' ? '#62f0c8' : '#ff8a5c',
              ttl: 0.16
            });
          }
        }
      }

      // Prune defeated units
      for (let i = state.units.length - 1; i >= 0; i--) {
        if (state.units[i].hp <= 0) {
          state.units.splice(i, 1);
        }
      }

      // Emergency uplink backup if all player squads are lost (prevents soft-lock)
      const remainingPlayers = state.units.filter(u => u.team === 'player');
      if (remainingPlayers.length === 0) {
        const base = getNode('uplink');
        spawnPlayer('vanguard', base.x - 24, base.y - 54);
        spawnPlayer('signal', base.x + 24, base.y - 54);
        state.lastComms = 'SQUAD LOST · EMERGENCY NEURAL RESERVE DEPLOYED AT UPLINK';
        state.lastCommsTone = 'alert';
      }

      // Relay capture logic
      for (const n of state.nodes) {
        if (n.isBase) continue;
        if (n.owner === 'resistance') {
          const nearbyPlayers = state.units.filter(u => u.team === 'player' && dist(u.x, u.y, n.x, n.y) <= 84);
          const nearbyRes = state.units.filter(u => u.team === 'resistance' && dist(u.x, u.y, n.x, n.y) <= 92);
          if (nearbyPlayers.length > 0 && nearbyRes.length === 0) {
            let rate = 0;
            for (const p of nearbyPlayers) rate += p.capRate;
            n.capture = clamp(n.capture + rate * d, 0, 1);
            if (n.capture >= 1) {
              n.owner = 'player';
              state.capturedCount++;
              state.truthLevel = state.capturedCount;
              state.bandwidth = clamp(state.bandwidth + 25, 0, state.maxBandwidth);
              events.push({ type: 'capture', nodeId: n.id, intercept: n.intercept });
              if (state.capturedCount >= 3) {
                const spire = getNode('spire');
                spire.owner = 'open';
                state.weaponsCold = true;
                state.lastComms = 'ALL RELAYS LOCKED · RESISTANCE WEAPONS COLD · ADVANCE TO ANCHOR SPIRE';
                state.lastCommsTone = 'warn';
                events.push({ type: 'spire_unlocked' });
              }
            }
          }
        } else if (n.isSpire && n.owner === 'open') {
          const atSpire = state.units.some(u => u.team === 'player' && dist(u.x, u.y, n.x, n.y) <= 92);
          if (atSpire) {
            state.spireReached = true;
            state.paused = true;
            events.push({ type: 'spire_reached' });
          }
        }
      }

      return events;
    }

    function getCounts() {
      const counts = { all: 0, vanguard: 0, signal: 0, breach: 0 };
      for (const u of state.units) {
        if (u.team === 'player' && u.hp > 0) {
          counts.all++;
          counts[u.role] = (counts[u.role] || 0) + 1;
        }
      }
      return counts;
    }

    return {
      state,
      selectGroup,
      commandMove,
      triggerPulse,
      triggerReinforce,
      step,
      getCounts,
      getNode
    };
  }

  S.createSim = createSim;
})(typeof window !== 'undefined' ? window : globalThis);
