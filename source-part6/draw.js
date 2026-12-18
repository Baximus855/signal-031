(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  // Red Alert 2 isometric dithered pixel textures
    // RA2_SPRITES_START
  const RA2_SPRITE_PATHS = {
    bldg_player: {
      hq: 'assets-part6/bldg-hq.webp',
      extractor: 'assets-part6/bldg-extractor.webp',
      power: 'assets-part6/bldg-power.webp',
      barracks: 'assets-part6/bldg-barracks.webp',
      factory: 'assets-part6/bldg-factory.webp',
      turret: 'assets-part6/bldg-turret.webp',
      rocket: 'assets-part6/bldg-rocket.webp',
      relay: 'assets-part6/bldg-relay.webp',
      spire: 'assets-part6/bldg-spire.webp'
    },
    bldg_enemy: {
      hq: 'assets-part6/bldg-hq-enemy.webp',
      extractor: 'assets-part6/bldg-extractor-enemy.webp',
      power: 'assets-part6/bldg-power-enemy.webp',
      barracks: 'assets-part6/bldg-barracks-enemy.webp',
      factory: 'assets-part6/bldg-factory-enemy.webp',
      turret: 'assets-part6/bldg-turret-enemy.webp',
      rocket: 'assets-part6/bldg-rocket-enemy.webp',
      relay: 'assets-part6/bldg-relay-enemy.webp',
      spire: 'assets-part6/bldg-spire-enemy.webp'
    },
    unit_player: {
      builder: 'assets-part6/unit-builder.webp',
      rifle: 'assets-part6/unit-rifle.webp',
      rocket_inf: 'assets-part6/unit-rocket_inf.webp',
      heavy_inf: 'assets-part6/unit-heavy_inf.webp',
      buggy: 'assets-part6/unit-buggy.webp',
      tank: 'assets-part6/unit-tank.webp',
      artillery: 'assets-part6/unit-artillery.webp',
      mammoth: 'assets-part6/unit-mammoth.webp'
    },
    unit_enemy: {
      builder: 'assets-part6/unit-builder-enemy.webp',
      rifle: 'assets-part6/unit-rifle-enemy.webp',
      rocket_inf: 'assets-part6/unit-rocket_inf-enemy.webp',
      heavy_inf: 'assets-part6/unit-heavy_inf-enemy.webp',
      buggy: 'assets-part6/unit-buggy-enemy.webp',
      tank: 'assets-part6/unit-tank-enemy.webp',
      artillery: 'assets-part6/unit-artillery-enemy.webp',
      mammoth: 'assets-part6/unit-mammoth-enemy.webp'
    }
  };
  const ra2ImgCache = {};

  function getRa2Sprite(group, key) {
    const map = RA2_SPRITE_PATHS[group];
    const url = map && map[key];
    if (!url || typeof Image === 'undefined') return null;
    if (!ra2ImgCache[url]) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      ra2ImgCache[url] = img;
    }
    const img = ra2ImgCache[url];
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }

  function warmRa2Sprites() {
    if (typeof Image === 'undefined') return;
    for (const grp in RA2_SPRITE_PATHS) {
      const m = RA2_SPRITE_PATHS[grp];
      for (const k in m) {
        const u = m[k];
        if (!ra2ImgCache[u]) {
          const im = new Image();
          im.decoding = 'async';
          im.src = u;
          ra2ImgCache[u] = im;
        }
      }
    }
  }
  warmRa2Sprites();
  // RA2_SPRITES_END

function renderBattlefield(ctx, w, h, st, cam, placement, timeSec) {
    warmRa2Sprites();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    // Deep military terrain base
    ctx.fillStyle = st.endingPhase === 'remain' ? '#1c1213' : '#2b3c22';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // RA2 dithered pixelated terrain grid
    const tile = 64;
    const x0 = Math.max(0, Math.floor(cam.x / tile) * tile);
    const y0 = Math.max(0, Math.floor(cam.y / tile) * tile);
    const x1 = Math.min(st.width, cam.x + w + tile);
    const y1 = Math.min(st.height, cam.y + h + tile);

    for (let gx = x0; gx < x1; gx += tile) {
      for (let gy = y0; gy < y1; gy += tile) {
        const hash = ((gx * 73856093) ^ (gy * 19349663)) & 7;
        if (hash === 1) {
          ctx.fillStyle = '#24341b'; // darker grass patches
        } else if (hash === 2) {
          ctx.fillStyle = '#324528'; // light dithered tuft
        } else if (hash === 3) {
          ctx.fillStyle = '#2f3d24'; // muddy grass
        } else {
          ctx.fillStyle = '#28381f';
        }
        ctx.fillRect(gx, gy, tile, tile);

        // Sub-pixel dither dots
        if (hash % 3 === 0) {
          ctx.fillStyle = 'rgba(15,25,10,0.22)';
          ctx.fillRect(gx + 12, gy + 14, 4, 3);
          ctx.fillRect(gx + 42, gy + 38, 3, 3);
        }
      }
    }

    // Dirt tank roads & treads
    ctx.strokeStyle = '#5a4f38';
    ctx.lineWidth = 46;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(900, 1460); ctx.lineTo(900, 385);
    ctx.moveTo(900, 1220); ctx.lineTo(400, 1140); ctx.lineTo(400, 620); ctx.lineTo(320, 600);
    ctx.moveTo(900, 1220); ctx.lineTo(1400, 1140); ctx.lineTo(1400, 600); ctx.lineTo(1480, 580);
    ctx.moveTo(320, 600); ctx.lineTo(900, 385); ctx.lineTo(1480, 580);
    ctx.moveTo(900, 385); ctx.lineTo(900, 145);
    ctx.stroke();

    // Tread marks on roads
    ctx.strokeStyle = 'rgba(42,32,18,0.36)';
    ctx.lineWidth = 14;
    ctx.setLineDash([6, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Southern Concrete Base Plateau
    ctx.fillStyle = '#48433a';
    ctx.fillRect(500, 1320, 800, 445);
    ctx.fillStyle = '#6b6456';
    ctx.fillRect(518, 1338, 764, 409);
    ctx.strokeStyle = 'rgba(32,36,32,0.45)';
    ctx.lineWidth = 2;
    for (let px = 518; px <= 1282; px += 48) {
      ctx.beginPath(); ctx.moveTo(px, 1338); ctx.lineTo(px, 1747); ctx.stroke();
    }
    for (let py = 1338; py <= 1747; py += 48) {
      ctx.beginPath(); ctx.moveTo(518, py); ctx.lineTo(1282, py); ctx.stroke();
    }
    // Hazard striping along edges
    ctx.fillStyle = '#9e812b';
    ctx.fillRect(675, 1312, 120, 26);
    ctx.fillRect(1005, 1312, 120, 26);
    ctx.fillStyle = '#222222';
    for (let hx = 680; hx < 790; hx += 16) {
      ctx.beginPath(); ctx.moveTo(hx, 1312); ctx.lineTo(hx + 8, 1338); ctx.lineTo(hx + 14, 1338); ctx.lineTo(hx + 6, 1312); ctx.fill();
    }
    for (let hx = 1010; hx < 1120; hx += 16) {
      ctx.beginPath(); ctx.moveTo(hx, 1312); ctx.lineTo(hx + 8, 1338); ctx.lineTo(hx + 14, 1338); ctx.lineTo(hx + 6, 1312); ctx.fill();
    }

    // Enemy Base Concrete Pads
    const pads = [
      { x: 185, y: 505, w: 300, h: 270 },
      { x: 1315, y: 490, w: 310, h: 280 },
      { x: 695, y: 285, w: 410, h: 255 },
      { x: 770, y: 75, w: 260, h: 155 }
    ];
    for (const p of pads) {
      ctx.fillStyle = '#3a3731';
      ctx.fillRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12);
      ctx.fillStyle = '#5c574c';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#282520';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // River Channel (y: 835..915)
    ctx.fillStyle = '#142c3b';
    ctx.fillRect(0, 835, st.width, 80);
    ctx.fillStyle = '#1b3f54';
    ctx.fillRect(0, 846, st.width, 58);
    ctx.strokeStyle = 'rgba(110,195,230,0.35)';
    ctx.lineWidth = 2;
    for (let rx = 15; rx < st.width; rx += 80) {
      const shift = (timeSec * 28) % 80;
      ctx.beginPath();
      ctx.moveTo(rx + shift, 868);
      ctx.lineTo(rx + shift + 28, 868);
      ctx.moveTo(rx + shift - 30, 882);
      ctx.lineTo(rx + shift + 5, 882);
      ctx.stroke();
    }

    // Steel Bridges with RA2 lattice texture
    const bridges = [400, 900, 1400];
    for (const bx of bridges) {
      ctx.fillStyle = '#3f4448';
      ctx.fillRect(bx - 76, 826, 152, 98);
      ctx.fillStyle = '#5c6368';
      ctx.fillRect(bx - 68, 830, 136, 90);
      ctx.strokeStyle = '#222528';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx - 68, 830, 136, 90);
      // Lattice girder truss lines
      ctx.strokeStyle = '#2a2e31';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 68, 830); ctx.lineTo(bx + 68, 920);
      ctx.moveTo(bx + 68, 830); ctx.lineTo(bx - 68, 920);
      ctx.stroke();
    }

    // Glowing Resource Pools
    for (const pool of st.pools) {
      const pulse = 0.75 + Math.sin(timeSec * 3.8 + pool.x) * 0.25;
      ctx.fillStyle = '#0f1e16';
      ctx.beginPath(); ctx.arc(pool.x, pool.y, pool.r + 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(50,230,120,' + (0.48 * pulse).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(pool.x, pool.y, pool.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#76ffa8';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(pool.x, pool.y, pool.r * 0.65, 0, Math.PI * 2); ctx.stroke();
    }

    // Trees
    for (const tr of st.trees) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath(); ctx.arc(tr.x + 4, tr.y + 6, tr.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#173615';
      ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#254e22';
      ctx.beginPath(); ctx.arc(tr.x - 3, tr.y - 3, tr.r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3c7a37';
      ctx.beginPath(); ctx.arc(tr.x - 5, tr.y - 5, tr.r * 0.45, 0, Math.PI * 2); ctx.fill();
    }

    // Order markers
    for (const m of st.markers) {
      const a = m.ttl / m.maxTtl;
      ctx.strokeStyle = m.color;
      ctx.globalAlpha = a;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(m.x, m.y, 8 + (1 - a) * 26, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Buildings with C&C / RA2 voxel-like industrial detail
    for (const b of st.buildings) {
      if (b.hp <= 0) continue;
      const isPlayer = b.team === 'player';
      const isSelected = st.selectedIds.includes(b.id);
      const coldEnemy = !isPlayer && st.weaponsCold && b.type !== 'spire';
      const baseCol = isPlayer
        ? '#25823a'
        : (b.type === 'spire'
          ? (st.spireUnlocked ? '#f0b535' : '#455b6c')
          : (coldEnemy ? '#546f82' : '#b22b2b'));
      const darkCol = isPlayer
        ? '#133a1b'
        : (b.type === 'spire'
          ? '#1b252e'
          : (coldEnemy ? '#222f38' : '#4d1414'));

      if (isPlayer && isSelected && b.built && S.STRUCT_SPECS[b.type] && S.STRUCT_SPECS[b.type].produces) {
        ctx.save();
        ctx.strokeStyle = 'rgba(105,200,255,0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.rallyX, b.rallyY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#69c8ff';
        ctx.beginPath();
        ctx.arc(b.rallyX, b.rallyY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RALLY', b.rallyX, b.rallyY - 10);
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(b.x - b.r + 6, b.y - b.r + 7, b.r * 2, b.r * 2);

      if (isSelected) {
        ctx.strokeStyle = '#66ff85';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(b.x - b.r - 5, b.y - b.r - 5, (b.r + 5) * 2, (b.r + 5) * 2);
      }

      // RA2_BLDG_BODY_SWAP
      const bSpr = getRa2Sprite(b.team === 'player' ? 'bldg_player' : 'bldg_enemy', b.type);
      if (bSpr) {
        const bwPx = Math.max(46, (b.r || 36) * 2.35);
        const bhPx = bwPx;
        ctx.save();
        ctx.globalAlpha = b.built ? 1 : 0.62;
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.ellipse(b.x, b.y + (b.r || 32) * 0.42, bwPx * 0.42, bhPx * 0.19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(bSpr, Math.round(b.x - bwPx * 0.5), Math.round(b.y - bhPx * 0.58), Math.round(bwPx), Math.round(bhPx));
        ctx.restore();
      } else {
        ctx.globalAlpha = b.built ? 1 : 0.62;
        ctx.fillStyle = '#323a3d';
        ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        ctx.strokeStyle = '#161a1c';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  
        ctx.fillStyle = darkCol;
        ctx.fillRect(b.x - b.r + 4, b.y - b.r + 4, b.r * 2 - 8, b.r * 2 - 8);
        ctx.fillStyle = baseCol;
  
        if (b.type === 'hq') {
          ctx.fillRect(b.x - 25, b.y - 25, 50, 50);
          ctx.fillStyle = '#1c2225';
          ctx.fillRect(b.x - 14, b.y - 14, 28, 28);
          ctx.fillStyle = '#8fffae';
          ctx.beginPath(); ctx.arc(b.x, b.y, 11, 0, Math.PI * 2); ctx.fill();
          // Radar dish
          ctx.fillStyle = '#cbd8de';
          ctx.beginPath(); ctx.arc(b.x - 12, b.y - 12, 6, 0, Math.PI * 2); ctx.fill();
        } else if (b.type === 'extractor') {
          ctx.beginPath(); ctx.arc(b.x, b.y, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#83ff9d';
          ctx.beginPath(); ctx.arc(b.x, b.y, 7 + Math.sin(timeSec * 6) * 2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#454f54';
          ctx.fillRect(b.x - 4, b.y - 15, 8, 30);
        } else if (b.type === 'power') {
          // Cooling towers
          ctx.fillStyle = '#5c6468';
          ctx.fillRect(b.x - 16, b.y - 15, 13, 30);
          ctx.fillRect(b.x + 3, b.y - 15, 13, 30);
          ctx.fillStyle = '#222628';
          ctx.fillRect(b.x - 14, b.y - 15, 9, 4);
          ctx.fillRect(b.x + 5, b.y - 15, 9, 4);
          ctx.fillStyle = '#ffd645';
          ctx.fillRect(b.x - 3, b.y - 3, 6, 6);
        } else if (b.type === 'barracks') {
          ctx.fillRect(b.x - 22, b.y - 17, 44, 34);
          ctx.fillStyle = '#414d43'; // camo net roof
          ctx.fillRect(b.x - 16, b.y - 12, 32, 24);
          ctx.fillStyle = '#c0d4dc';
          ctx.fillRect(b.x - 10, b.y - 4, 20, 8);
        } else if (b.type === 'factory') {
          ctx.fillRect(b.x - 28, b.y - 21, 56, 42);
          ctx.fillStyle = '#1e2326';
          ctx.fillRect(b.x - 16, b.y - 11, 32, 24);
          ctx.fillStyle = '#ffe159'; // hazard stripes
          ctx.fillRect(b.x - 15, b.y + 11, 30, 3);
        } else if (b.type === 'turret' || b.type === 'rocket') {
          ctx.beginPath(); ctx.arc(b.x, b.y, 13, 0, Math.PI * 2); ctx.fill();
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.turretAngle);
          ctx.fillStyle = '#d3dfe5';
          if (b.type === 'turret') {
            ctx.fillRect(0, -3.5, 24, 7);
          } else {
            ctx.fillRect(-3, -8, 20, 5);
            ctx.fillRect(-3, 3, 20, 5);
          }
          ctx.restore();
        
      if (b.type === 'rocket' && b.team === 'player' && st.lowPower) {
        const pulse = 0.55 + 0.45 * Math.sin((st.time || 0) * 9);
        ctx.save();
        ctx.fillStyle = 'rgba(12, 6, 8, 0.52)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 62, 78, ' + pulse.toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 76, 92, ' + (0.72 + 0.28 * pulse).toFixed(2) + ')';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('NO PWR', b.x, b.y - b.r - 4);
        ctx.restore();
      }
    } else if (b.type === 'relay') {
          ctx.beginPath(); ctx.arc(b.x, b.y, 24, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fcae38';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(b.x, b.y, 30 + Math.sin(timeSec * 4) * 3, 0, Math.PI * 2); ctx.stroke();
        } else if (b.type === 'spire') {
          ctx.beginPath(); ctx.arc(b.x, b.y, 30, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = st.spireUnlocked ? '#ffcb45' : '#7298ae';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(b.x, b.y, 40 + Math.sin(timeSec * 5) * 5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      const pct = b.built ? (b.hp / b.maxHp) : b.progress;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(b.x - b.r, b.y - b.r - 9, b.r * 2, 5);
      ctx.fillStyle = b.built ? (isPlayer ? '#66ff7a' : (coldEnemy ? '#86b2ca' : '#ff5e63')) : '#59d6ff';
      ctx.fillRect(b.x - b.r, b.y - b.r - 9, b.r * 2 * Math.max(0, Math.min(1, pct)), 5);

      if (isPlayer && !b.built) {
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#7ce0ff';
        ctx.fillText(Math.round(b.progress * 100) + '%', b.x, b.y + b.r + 14);
      }

      if (isPlayer && b.queue.length > 0) {
        ctx.fillStyle = '#091418';
        ctx.fillRect(b.x + b.r - 18, b.y + b.r - 14, 18, 14);
        ctx.fillStyle = '#7dff93';
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('x' + b.queue.length, b.x + b.r - 9, b.y + b.r - 3);
      }

      if (coldEnemy) {
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9ec4d9';
        ctx.fillText('OFFLINE', b.x, b.y + b.r + 14);
      } else if (b.type === 'relay' || b.type === 'spire') {
        ctx.font = 'bold 12px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        const lbl = st.truthLevel >= 1 ? b.humanName : b.rawName;
        ctx.fillText(lbl, b.x, b.y + b.r + 16);
        if (b.type === 'spire') {
          ctx.fillStyle = st.spireUnlocked ? '#ffd073' : '#9ab4c4';
          ctx.font = 'bold 10px ui-monospace, monospace';
          ctx.fillText(st.spireUnlocked ? 'WEAPONS COLD · MOVE UNIT HERE' : 'DESTROY 3 RELAY BASES FIRST', b.x, b.y + b.r + 30);
        }
      }
    }

    // Green construction beams
    for (const bm of st.beams) {
      ctx.strokeStyle = 'rgba(95,255,125,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
      ctx.strokeStyle = '#e5ffea';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
    }

    // Units with RA2 voxel details (treads, dual-cannons, exhaust smoke)
    // Draw active patrol loops for selected squads & Point A beacon while targeting
    const seenPatrol = new Set();
    for (const u of st.units) {
      if (u.hp <= 0 || !u.patrol || !(st.selectedIds && st.selectedIds.includes(u.id))) continue;
      const pk = Math.round(u.patrol.ax / 40) + ':' + Math.round(u.patrol.ay / 40) + ':' + Math.round(u.patrol.bx / 40) + ':' + Math.round(u.patrol.by / 40);
      if (seenPatrol.has(pk)) continue;
      seenPatrol.add(pk);
      ctx.save();
      ctx.strokeStyle = 'rgba(98, 240, 200, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(u.patrol.ax, u.patrol.ay);
      ctx.lineTo(u.patrol.bx, u.patrol.by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#62f0c8';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.beginPath(); ctx.arc(u.patrol.ax, u.patrol.ay, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(u.patrol.bx, u.patrol.by, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('PATROL A', u.patrol.ax, u.patrol.ay - 9);
      ctx.fillText('PATROL B', u.patrol.bx, u.patrol.by - 9);
      ctx.restore();
    }
    if (st._patrolPick && st._patrolPick.step === 2) {
      const pa = st._patrolPick;
      ctx.save();
      ctx.strokeStyle = '#62f0c8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pa.ax, pa.ay, 12 + Math.sin((st.time || 0) * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#62f0c8';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PT A (TAP PT B)', pa.ax, pa.ay - 16);
      ctx.restore();
    }
    for (const b of st.buildings) {
      if (b.hp <= 0 || !b.isBossRelay) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 77, 90, 0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 14 + Math.sin((st.time || 0) * 6) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ff787c';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FINAL STRONGHOLD', b.x, b.y - b.r - 18);
      ctx.restore();
    }
    for (const u of st.units) {
      if (u.hp <= 0) continue;
      const isPlayer = u.team === 'player';
      const isSelected = st.selectedIds.includes(u.id);
      const teamCol = isPlayer ? '#2ca841' : (st.weaponsCold ? '#7aa4bd' : '#cc2e2e');

      if (isSelected) {
        ctx.strokeStyle = '#66ff85';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(u.x, u.y, u.r + 6, 0, Math.PI * 2); ctx.stroke();
      }

      // RA2_UNIT_BODY_SWAP
      const uSpr = getRa2Sprite(u.team === 'player' ? 'unit_player' : 'unit_enemy', u.type);
      if (uSpr) {
        const usz = Math.max(28, (u.r || 14) * 2.55);
        const aimAngle = typeof u.aim === 'number' ? u.aim : (typeof u.angle === 'number' ? u.angle : 0);
        const faceLeft = Math.cos(aimAngle) < -0.35;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(Math.round(u.x), Math.round(u.y));
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.ellipse(0, Math.round((u.r || 12) * 0.45), Math.round(usz * 0.36), Math.round(usz * 0.16), 0, 0, Math.PI * 2);
        ctx.fill();
        if (faceLeft) ctx.scale(-1, 1);
        ctx.drawImage(uSpr, Math.round(-usz * 0.5), Math.round(-usz * 0.58), Math.round(usz), Math.round(usz));
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(u.x, u.y);
        ctx.rotate(u.angle);
  
        if (u.type === 'rifle' || u.type === 'rocket_inf' || u.type === 'heavy_inf') {
          ctx.fillStyle = '#161a1c';
          ctx.beginPath(); ctx.arc(0, 0, u.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = teamCol;
          ctx.beginPath(); ctx.arc(0, 0, u.r - 2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#dfe8ed';
          ctx.fillRect(2, -2, u.r + 4, 4);
        } else {
          // Tank dual treads & chassis
          ctx.fillStyle = '#131618';
          ctx.fillRect(-u.r, -u.r * 0.82, u.r * 2, u.r * 0.28);
          ctx.fillRect(-u.r, u.r * 0.54, u.r * 2, u.r * 0.28);
          ctx.fillStyle = '#1a2022';
          ctx.fillRect(-u.r, -u.r * 0.54, u.r * 2, u.r * 1.08);
          ctx.fillStyle = teamCol;
          ctx.fillRect(-u.r + 3, -u.r * 0.44, u.r * 2 - 6, u.r * 0.88);
        }
        ctx.restore();
  
        if (u.type === 'tank' || u.type === 'artillery' || u.type === 'mammoth' || u.type === 'buggy' || u.type === 'builder') {
          ctx.save();
          ctx.translate(u.x, u.y);
          ctx.rotate(u.turretAngle);
          ctx.fillStyle = isPlayer ? '#56e074' : (st.weaponsCold ? '#9ec4d9' : '#ff6161');
          ctx.beginPath(); ctx.arc(0, 0, u.r * 0.52, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e4edf2';
          if (u.type === 'mammoth') {
            ctx.fillRect(0, -6.5, u.r + 8, 4);
            ctx.fillRect(0, 2.5, u.r + 8, 4);
          } else if (u.type === 'artillery') {
            ctx.fillRect(-2, -3.5, u.r + 14, 7);
          } else if (u.type === 'builder') {
            ctx.fillStyle = '#76ffa8';
            ctx.fillRect(2, -3.5, u.r + 3, 7);
          } else {
            ctx.fillRect(0, -2.5, u.r + 7, 5);
          }
          ctx.restore();
        }
  
      }
      if (u.hp < u.maxHp || isSelected) {
        const bw = u.r * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(u.x - u.r, u.y - u.r - 8, bw, 4);
        ctx.fillStyle = isPlayer ? '#66ff7a' : (st.weaponsCold ? '#86b2ca' : '#ff5e63');
        ctx.fillRect(u.x - u.r, u.y - u.r - 8, bw * Math.max(0, u.hp / u.maxHp), 4);
      }
      if (u.evadeFlash > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(120, 235, 255, ' + Math.min(1, u.evadeFlash * 2).toFixed(2) + ')';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (u.vetFlash > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 216, 77, ' + Math.min(1, u.vetFlash).toFixed(2) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.r + 7 + (1.3 - u.vetFlash) * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (u.vet > 0) {
        const showBar = u.hp < u.maxHp || isSelected;
        const baseY = u.y - u.r - (showBar ? 11 : 6);
        const cx = u.x;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let k = 0; k < u.vet; k++) {
          const cy = baseY - k * 4.5;
          ctx.strokeStyle = '#1a1200';
          ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.moveTo(cx - 5.5, cy);
          ctx.lineTo(cx, cy - 3.8);
          ctx.lineTo(cx + 5.5, cy);
          ctx.stroke();
          ctx.strokeStyle = (u.vet === 3 && k === 2) ? '#fff4a8' : '#ffd84d';
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.moveTo(cx - 5.5, cy);
          ctx.lineTo(cx, cy - 3.8);
          ctx.lineTo(cx + 5.5, cy);
          ctx.stroke();
        }
        if (u.vet >= 3 && u.hp < u.maxHp) {
          const rx = cx + 10;
          const ry = baseY - 5;
          ctx.strokeStyle = '#66ff7a';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(rx - 3, ry); ctx.lineTo(rx + 3, ry);
          ctx.moveTo(rx, ry - 3); ctx.lineTo(rx, ry + 3);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (!isPlayer) {
        const tag = st.weaponsCold
          ? 'WEAPONS COLD'
          : (st.truthLevel >= 1 ? (u.humanCallsign || 'RESISTANCE') : (u.rawCallsign || 'HOSTILE'));
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = st.weaponsCold ? '#9ec4d9' : (st.truthLevel >= 1 ? '#ffd88a' : '#ffb8b0');
        ctx.fillText(tag, u.x, u.y + u.r + 13);
      }
    }

    // Projectiles
    for (const p of st.projectiles) {
      if (p.kind === 'rocket' || p.kind === 'artillery') {
        ctx.fillStyle = p.team === 'player' ? '#9dffb3' : '#ff9466';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 'artillery' ? 5 : 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,160,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
      } else {
        ctx.strokeStyle = p.team === 'player' ? '#b7ff9e' : '#ffbe73';
        ctx.lineWidth = p.kind === 'shell' ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
      }
    }

    // Explosions
    for (const ex of st.explosions) {
      const k = ex.ttl / ex.maxTtl;
      ctx.fillStyle = 'rgba(255,160,50,' + (0.75 * k).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * (1.2 - k * 0.5), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,245,180,' + (0.9 * k).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * 0.45 * k, 0, Math.PI * 2); ctx.fill();
    }

    // Placement Ghost Preview
    if (placement && placement.type) {
      const spec = S.STRUCT_SPECS[placement.type];
      if (spec) {
        const px = placement.x;
        const py = placement.y;
        ctx.fillStyle = placement.ok ? 'rgba(95,255,130,0.34)' : 'rgba(255,80,85,0.38)';
        ctx.strokeStyle = placement.ok ? '#7dff93' : '#ff6b70';
        ctx.lineWidth = 3;
        ctx.fillRect(px - spec.r, py - spec.r, spec.r * 2, spec.r * 2);
        ctx.strokeRect(px - spec.r, py - spec.r, spec.r * 2, spec.r * 2);
        if (spec.range) {
          ctx.strokeStyle = 'rgba(125,255,147,0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(px, py, spec.range, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function renderMinimap(ctx, w, h, st, cam, viewW, viewH) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#172413';
    ctx.fillRect(0, 0, w, h);

    const sx = w / st.width;
    const sy = h / st.height;

    ctx.fillStyle = '#15384a';
    ctx.fillRect(0, 835 * sy, w, 80 * sy);
    ctx.fillStyle = '#524e44';
    ctx.fillRect(522 * sx, 1340 * sy, 756 * sx, 405 * sy);

    ctx.fillStyle = '#4bff9e';
    for (const p of st.pools) {
      ctx.fillRect(p.x * sx - 1.5, p.y * sy - 1.5, 3, 3);
    }

    for (const b of st.buildings) {
      if (b.hp <= 0) continue;
      ctx.fillStyle = b.team === 'player'
        ? '#66ff7a'
        : (b.type === 'spire' ? '#ffd073' : (st.weaponsCold ? '#7aa4bd' : '#ff4d52'));
      const sz = b.type === 'hq' || b.type === 'relay' || b.type === 'spire' ? 5 : 3;
      ctx.fillRect(b.x * sx - sz * 0.5, b.y * sy - sz * 0.5, sz, sz);
    }

    for (const u of st.units) {
      if (u.hp <= 0) continue;
      ctx.fillStyle = u.team === 'player' ? '#b8ffc4' : (st.weaponsCold ? '#9ec4d9' : '#ff8c8f');
      ctx.fillRect(u.x * sx - 1, u.y * sy - 1, 2.2, 2.2);
    }

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cam.x * sx, cam.y * sy, viewW * sx, viewH * sy);
  }

  function drawPovArm(ctx, startX, startY, endX, endY, baseW, wristW, handR, isRight) {
    const ang = Math.atan2(endY - startY, endX - startX);
    const len = Math.hypot(endX - startX, endY - startY);
    ctx.save();
    ctx.translate(startX, startY);
    ctx.rotate(ang);

    const sleeveGrad = ctx.createLinearGradient(0, -baseW * 0.5, 0, baseW * 0.5);
    sleeveGrad.addColorStop(0, '#1e252c');
    sleeveGrad.addColorStop(0.5, '#13181e');
    sleeveGrad.addColorStop(1, '#0a0d11');
    ctx.fillStyle = sleeveGrad;
    ctx.beginPath();
    ctx.moveTo(0, -baseW * 0.5);
    ctx.lineTo(len - handR * 1.1, -wristW * 0.5);
    ctx.lineTo(len - handR * 1.1, wristW * 0.5);
    ctx.lineTo(0, baseW * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2d3740';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(len - handR * 1.25, -wristW * 0.48);
    ctx.lineTo(len - handR * 1.25, wristW * 0.48);
    ctx.stroke();

    ctx.fillStyle = '#6f5a4d';
    ctx.beginPath();
    ctx.ellipse(len - handR * 0.2, 0, handR * 1.05, handR * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a473c';
    ctx.beginPath();
    ctx.ellipse(len - handR * 0.55, isRight ? -handR * 0.52 : handR * 0.52, handR * 0.55, handR * 0.28, isRight ? -0.4 : 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawWallQuad(ctx, wallNearX, wallFarX, yTopNear, yTopFar, yBotNear, yBotFar, u0, u1, vTop, vBot, fill, stroke) {
    const x0 = wallNearX + (wallFarX - wallNearX) * u0;
    const x1 = wallNearX + (wallFarX - wallNearX) * u1;
    const yt0 = (yTopNear + (yTopFar - yTopNear) * u0);
    const yb0 = (yBotNear + (yBotFar - yBotNear) * u0);
    const yt1 = (yTopNear + (yTopFar - yTopNear) * u1);
    const yb1 = (yBotNear + (yBotFar - yBotNear) * u1);
    const p0y = yt0 + (yb0 - yt0) * vTop;
    const p3y = yt0 + (yb0 - yt0) * vBot;
    const p1y = yt1 + (yb1 - yt1) * vTop;
    const p2y = yt1 + (yb1 - yt1) * vBot;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x0, p0y);
    ctx.lineTo(x1, p1y);
    ctx.lineTo(x1, p2y);
    ctx.lineTo(x0, p3y);
    ctx.closePath();
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    return { x0, x1, p0y, p1y, p2y, p3y };
  }

  // MASSIVE MAKEOVER: Full adult human male (#3 orange tactical jacket) seated commandingly
  // ENDING_B_ASSETS_START
  const STINGER_ASSETS = {
    hallway: 'assets-part6/ending-hallway.webp',
    reveal: 'assets-part6/ending-reveal.webp'
  };
  const stingerImgs = {};

  function preloadStingerAssets() {
    if (typeof Image === 'undefined') return;
    for (const key in STINGER_ASSETS) {
      if (!stingerImgs[key]) {
        const img = new Image();
        img.decoding = 'async';
        img.src = STINGER_ASSETS[key];
        stingerImgs[key] = img;
      }
    }
  }
  preloadStingerAssets();

  function drawStingerFrameImg(ctx, img, w, h, zoom, focalX, focalY, ox, oy, alpha, vigAlpha) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const baseScale = Math.min(w / iw, h / ih);
    const frameW = iw * baseScale;
    const frameH = ih * baseScale;
    const fx = (w - frameW) * 0.5;
    const fy = (h - frameH) * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, frameW, frameH);
    ctx.clip();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    const dw = frameW * zoom;
    const dh = frameH * zoom;
    const dx = fx + frameW * 0.5 - dw * focalX + (ox || 0);
    const dy = fy + frameH * 0.5 - dh * focalY + (oy || 0);
    ctx.drawImage(img, dx, dy, dw, dh);

    const vig = ctx.createRadialGradient(
      fx + frameW * 0.5, fy + frameH * 0.48, frameW * 0.22,
      fx + frameW * 0.5, fy + frameH * 0.5, Math.max(frameW, frameH) * 0.68
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,4,7,' + (vigAlpha || 0.55).toFixed(2) + ')');
    ctx.fillStyle = vig;
    ctx.fillRect(fx, fy, frameW, frameH);
    ctx.restore();
    return true;
  }
  // ENDING_B_ASSETS_END

  function renderStinger(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020305';
    ctx.fillRect(0, 0, w, h);

    if (elapsed >= 23.8) return;
    preloadStingerAssets();

    const cx = w * 0.5;
    const cy = h * 0.49;

    // Scene 1 (0.0s - 4.3s): Front Door at Night
    if (elapsed < 4.3) {
      const fadeIn = Math.min(1, elapsed / 0.7);
      const fadeOut = elapsed > 3.7 ? Math.max(0, 1 - (elapsed - 3.7) / 0.6) : 1;
      const reach = Math.max(0, Math.min(1, (elapsed - 0.55) / 1.25));
      const openAmt = Math.max(0, Math.min(1, (elapsed - 1.85) / 2.2));
      const stepFwd = 1 + openAmt * 0.08;

      ctx.save();
      ctx.globalAlpha = fadeIn * fadeOut;
      ctx.translate(cx, cy);
      ctx.scale(stepFwd, stepFwd);
      ctx.translate(-cx, -cy);

      const porchG = ctx.createRadialGradient(cx, h * 0.12, 10, cx, h * 0.45, Math.max(w, h) * 0.75);
      porchG.addColorStop(0, '#141a24');
      porchG.addColorStop(1, '#07090d');
      ctx.fillStyle = porchG;
      ctx.fillRect(0, 0, w, h);

      const dw = w * 0.58;
      const dh = h * 0.74;
      const dx = cx - dw * 0.5;
      const dy = h * 0.13;

      ctx.fillStyle = '#030507';
      ctx.fillRect(dx, dy, dw, dh);
      const hallGrad = ctx.createLinearGradient(dx + dw * 0.3, dy + dh * 0.2, dx + dw, dy + dh);
      hallGrad.addColorStop(0, 'rgba(62,88,112,' + (0.28 * openAmt).toFixed(2) + ')');
      hallGrad.addColorStop(1, 'rgba(4,6,10,0)');
      ctx.fillStyle = hallGrad;
      ctx.fillRect(dx, dy, dw, dh);

      const leafW = dw * (1 - openAmt * 0.78);
      const topDrop = openAmt * 18;
      const botRise = openAmt * 22;
      ctx.fillStyle = '#231812';
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + leafW, dy + topDrop);
      ctx.lineTo(dx + leafW, dy + dh - botRise);
      ctx.lineTo(dx, dy + dh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3b291e';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (leafW > 36) {
        ctx.strokeStyle = '#160f0b';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx + leafW * 0.15, dy + dh * 0.11 + topDrop * 0.3, leafW * 0.68, dh * 0.32);
        ctx.strokeRect(dx + leafW * 0.15, dy + dh * 0.53, leafW * 0.68, dh * 0.34 - botRise * 0.3);
      }

      const knobX = dx + leafW - Math.min(20, leafW * 0.15);
      const knobY = dy + dh * 0.55;
      ctx.fillStyle = '#b9964f';
      ctx.fillRect(knobX - 10, knobY - 3, 14, 6);
      ctx.beginPath(); ctx.arc(knobX + 3, knobY, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#1b222c';
      ctx.lineWidth = 9;
      ctx.strokeRect(dx - 4, dy - 4, dw + 8, dh + 8);
      ctx.restore();
      return;
    }

    // Scene 2 (4.3s - 9.4s): Illustrated Moonlit Hallway Push-In
    if (elapsed < 9.4) {
      const t = (elapsed - 4.3) / 5.1;
      const fadeIn = Math.min(1, (elapsed - 4.3) / 0.55);
      const bobY = Math.sin((elapsed - 4.3) * 6.28) * 5.0 * (1 - t * 0.25);
      const bobX = Math.cos((elapsed - 4.3) * 3.14) * 2.5;
      const zoom = 1.02 + t * 0.44;
      drawStingerFrameImg(ctx, stingerImgs.hallway, w, h, zoom, 0.50, 0.48, bobX, bobY, fadeIn, 0.52);
      return;
    }

    // Scene 3 (9.4s - 13.5s): Pushing Into the Dark Room Toward the Chair Back
    if (elapsed < 13.5) {
      const t = (elapsed - 9.4) / 4.1;
      const bobY = Math.sin((elapsed - 9.4) * 5.2) * 3.0 * (1 - t);
      const zoom = 1.46 + t * 0.84;
      drawStingerFrameImg(ctx, stingerImgs.hallway, w, h, zoom, 0.50, 0.48, 0, bobY, 1, 0.62 + t * 0.18);
      
      // DOORWAY_DIP_GUARD
      if (elapsed > 12.65) {
        const dipA = Math.min(1, (elapsed - 12.65) / 0.72);
        ctx.fillStyle = 'rgba(2,3,5,' + dipA.toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    // Scene 4 (13.5s - 16.9s): Chair Creaks & Turns in the Shadows
    if (elapsed < 16.9) {
      const t = (elapsed - 13.5) / 3.4;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      if (ease < 0.65) {
        const hallA = Math.max(0, 1 - ease / 0.65);
        drawStingerFrameImg(ctx, stingerImgs.hallway, w, h, 2.30 + ease * 0.25, 0.50, 0.48, 0, 0, hallA, 0.82);
      }
      const revA = Math.max(0, (ease - 0.25) / 0.75);
      if (revA > 0) {
        drawStingerFrameImg(ctx, stingerImgs.reveal, w, h, 1.0 + ease * 0.04, 0.50, 0.48, 0, 0, revA, 0.72);
      }
      const shadowVeil = 0.82 - ease * 0.24;
      ctx.fillStyle = 'rgba(2,4,8,' + shadowVeil.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
      
      if (elapsed < 14.2) {
        const liftA = Math.max(0, 1 - (elapsed - 13.5) / 0.7);
        ctx.fillStyle = 'rgba(2,3,5,' + liftA.toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    // Scene 5 (16.9s - 20.8s): Counterpart Reveal (#3 Orange Jacket)
    const revT = (elapsed - 16.9) / 3.9;
    const zoom = 1.04 + revT * 0.08;
    const endFade = elapsed > 22.85 ? Math.max(0, 1 - (elapsed - 22.85) / 0.95) : 1;
    drawStingerFrameImg(ctx, stingerImgs.reveal, w, h, zoom, 0.50, 0.48, 0, 0, endFade, 0.48);
    if (elapsed < 17.45) {
      const lift = 1 - (elapsed - 16.9) / 0.55;
      ctx.fillStyle = 'rgba(2,4,8,' + (lift * 0.58).toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
    }
  }

  S.renderBattlefield = renderBattlefield;
  S.renderMinimap = renderMinimap;
  S.renderStinger = renderStinger;
  function renderCodecPortrait(ctx, w, h, t, speaking) {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 10, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, '#0f3b22');
    bg.addColorStop(0.65, '#071f12');
    bg.addColorStop(1, '#030d07');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(72, 232, 138, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 20; x < w; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 20; y < h; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.46;
    const bob = Math.sin(t * 2.1) * 1.4;

    ctx.save();
    ctx.translate(cx, cy + bob);

    ctx.fillStyle = '#114428';
    ctx.strokeStyle = '#53f29a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-66, 98);
    ctx.quadraticCurveTo(-56, 44, -22, 34);
    ctx.lineTo(22, 34);
    ctx.quadraticCurveTo(56, 44, 66, 98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#227a48';
    ctx.beginPath();
    ctx.moveTo(-22, 34); ctx.lineTo(-7, 56); ctx.lineTo(0, 44); ctx.lineTo(7, 56); ctx.lineTo(22, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7dffb3';
    ctx.fillRect(-42, 54, 14, 3);
    ctx.fillRect(-42, 60, 14, 3);
    ctx.fillRect(28, 54, 14, 3);
    ctx.fillRect(28, 60, 14, 3);

    ctx.fillStyle = '#1d663d';
    ctx.fillRect(-10, 20, 20, 20);

    ctx.fillStyle = '#0c2f1b';
    ctx.strokeStyle = '#4be58e';
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.quadraticCurveTo(-40, -52, 0, -56);
    ctx.quadraticCurveTo(40, -52, 36, -6);
    ctx.lineTo(34, 28);
    ctx.quadraticCurveTo(20, 24, 18, 12);
    ctx.lineTo(-18, 12);
    ctx.quadraticCurveTo(-20, 24, -34, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2a8f56';
    ctx.strokeStyle = '#7effb8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-24, -22);
    ctx.quadraticCurveTo(-25, 10, 0, 24);
    ctx.quadraticCurveTo(25, 10, 24, -22);
    ctx.quadraticCurveTo(22, -42, 0, -44);
    ctx.quadraticCurveTo(-22, -42, -24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0c2f1b';
    ctx.beginPath();
    ctx.moveTo(-26, -24);
    ctx.quadraticCurveTo(-10, -46, 24, -34);
    ctx.lineTo(25, -20);
    ctx.quadraticCurveTo(4, -26, -12, -16);
    ctx.closePath();
    ctx.fill();

    const blink = (t % 4.3) > 4.16;
    ctx.strokeStyle = '#b4ffd5';
    ctx.fillStyle = '#072112';
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(-15, -10); ctx.lineTo(-5, -10);
      ctx.moveTo(5, -10); ctx.lineTo(15, -10);
      ctx.stroke();
    } else {
      ctx.fillRect(-15, -12, 9, 4);
      ctx.fillRect(6, -12, 9, 4);
      ctx.fillStyle = '#c8ffe0';
      ctx.fillRect(-12, -11, 3, 2);
      ctx.fillRect(9, -11, 3, 2);
    }
    ctx.strokeStyle = '#0a2917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-17, -16); ctx.lineTo(-4, -15);
    ctx.moveTo(4, -15); ctx.lineTo(17, -16);
    ctx.stroke();

    ctx.strokeStyle = '#154d2d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(-1, 1); ctx.lineTo(2, 2);
    ctx.stroke();

    const mouthH = speaking ? (1.5 + Math.abs(Math.sin(t * 16.5)) * 4.2) : 1.2;
    ctx.fillStyle = '#0a2b18';
    ctx.strokeStyle = '#92ffc4';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 11, 7, mouthH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#103821';
    ctx.strokeStyle = '#7dffb3';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-31, -16, 7, 16);
    ctx.strokeRect(-31, -16, 7, 16);
    ctx.beginPath();
    ctx.moveTo(-27, -2);
    ctx.quadraticCurveTo(-20, 11, -7, 11);
    ctx.stroke();
    ctx.fillStyle = '#9effc8';
    ctx.beginPath();
    ctx.arc(-6, 11, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    for (let i = 0; i < 12; i++) {
      const y = h - 22 - i * 11;
      const lvl = speaking ? (0.35 + 0.65 * Math.abs(Math.sin(t * 11 + i * 0.7))) : (0.18 + 0.15 * Math.sin(t * 3 + i));
      const active = (i / 12) < lvl;
      ctx.fillStyle = active ? 'rgba(110, 255, 174, 0.82)' : 'rgba(40, 120, 72, 0.22)';
      ctx.fillRect(8, y, 10, 7);
      ctx.fillRect(w - 18, y, 10, 7);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1);
    }
    ctx.strokeStyle = 'rgba(104, 255, 170, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }
  S.renderCodecPortrait = renderCodecPortrait;

})(typeof window !== 'undefined' ? window : globalThis);
