(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  // Red Alert 2 isometric dithered pixel textures
  function renderBattlefield(ctx, w, h, st, cam, placement, timeSec) {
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

      if (u.hp < u.maxHp || isSelected) {
        const bw = u.r * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(u.x - u.r, u.y - u.r - 8, bw, 4);
        ctx.fillStyle = isPlayer ? '#66ff7a' : (st.weaponsCold ? '#86b2ca' : '#ff5e63');
        ctx.fillRect(u.x - u.r, u.y - u.r - 8, bw * Math.max(0, u.hp / u.maxHp), 4);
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
  function renderStinger(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020305';
    ctx.fillRect(0, 0, w, h);

    if (elapsed >= 20.8) return;

    const cx = w * 0.5;
    const cy = h * 0.49;

    // Scene 1 (0.0s - 4.3s): Front Door at Night
    if (elapsed < 4.3) {
      const fade = Math.min(1, elapsed / 0.7);
      const reach = Math.max(0, Math.min(1, (elapsed - 0.55) / 1.25));
      const openAmt = Math.max(0, Math.min(1, (elapsed - 1.85) / 2.2));
      const stepFwd = 1 + openAmt * 0.08;

      ctx.save();
      ctx.globalAlpha = fade;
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
      hallGrad.addColorStop(0, 'rgba(62,88,112,' + (0.24 * openAmt).toFixed(2) + ')');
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

      ctx.save();
      ctx.globalAlpha = fade;
      const rStartX = w * 0.88;
      const rStartY = h + 28;
      const rEndX = w * 0.74 + (knobX - w * 0.74) * reach;
      const rEndY = h * 0.86 + (knobY - h * 0.86) * reach;
      drawPovArm(ctx, rStartX, rStartY, rEndX, rEndY, w * 0.15, w * 0.085, 13, true);

      const lStartX = w * 0.12;
      const lStartY = h + 30;
      const lEndX = w * 0.24 + reach * (w * 0.06);
      const lEndY = h * 0.90 - reach * (h * 0.14) - openAmt * 18;
      drawPovArm(ctx, lStartX, lStartY, lEndX, lEndY, w * 0.14, w * 0.08, 12, false);
      ctx.restore();
      return;
    }

    // Scene 2 (4.3s - 9.6s): Walking Down the Dark Hallway (Paintings & Window)
    if (elapsed < 9.6) {
      const t = (elapsed - 4.3) / 5.3;
      const bobY = Math.sin(elapsed * 6.0) * 6;
      const bobX = Math.cos(elapsed * 3.0) * 3.5;

      ctx.save();
      ctx.translate(bobX, bobY);

      const openW = w * (0.28 + t * 0.44);
      const openH = h * (0.35 + t * 0.39);
      const ox = cx - openW * 0.5;
      const oy = cy - openH * 0.48;

      ctx.fillStyle = '#06090e';
      ctx.fillRect(-20, -20, w + 40, h + 40);

      ctx.fillStyle = '#121822';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(ox, oy); ctx.lineTo(ox, oy + openH); ctx.lineTo(0, h);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#0d131b';
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(ox + openW, oy); ctx.lineTo(ox + openW, oy + openH); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#161210';
      ctx.beginPath();
      ctx.moveTo(0, h); ctx.lineTo(ox, oy + openH); ctx.lineTo(ox + openW, oy + openH); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#1f2833';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.92); ctx.lineTo(ox, oy + openH * 0.94);
      ctx.moveTo(w, h * 0.92); ctx.lineTo(ox + openW, oy + openH * 0.94);
      ctx.stroke();

      const p1a = Math.max(0.06, 0.22 - t * 0.14);
      const p1b = p1a + 0.24;
      const f1 = drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p1a, p1b, 0.26, 0.56, '#1a1512', '#4a3a28');
      drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p1a + 0.03, p1b - 0.03, 0.30, 0.52, '#222d38', null);

      const p2a = Math.max(0.42, 0.62 - t * 0.14);
      const p2b = Math.min(0.92, p2a + 0.22);
      drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p2a, p2b, 0.28, 0.54, '#1a1512', '#443525');
      drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p2a + 0.03, p2b - 0.03, 0.32, 0.50, '#2a2420', null);

      const wa = Math.max(0.18, 0.38 - t * 0.14);
      const wb = Math.min(0.84, wa + 0.32);
      const winQ = drawWallQuad(ctx, w, ox + openW, 0, oy, h, oy + openH, wa, wb, 0.20, 0.62, 'rgba(130,175,215,0.28)', '#2c3b4a');
      ctx.strokeStyle = '#18222c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo((winQ.x0 + winQ.x1) * 0.5, (winQ.p0y + winQ.p1y) * 0.5);
      ctx.lineTo((winQ.x0 + winQ.x1) * 0.5, (winQ.p3y + winQ.p2y) * 0.5);
      ctx.moveTo(winQ.x0, (winQ.p0y + winQ.p3y) * 0.5);
      ctx.lineTo(winQ.x1, (winQ.p1y + winQ.p2y) * 0.5);
      ctx.stroke();

      ctx.fillStyle = 'rgba(135,180,220,0.10)';
      ctx.beginPath();
      ctx.moveTo(winQ.x0, h - (h - (oy + openH)) * wa);
      ctx.lineTo(winQ.x1, h - (h - (oy + openH)) * wb);
      ctx.lineTo(ox + openW * 0.22, oy + openH + (h - (oy + openH)) * (1 - wb));
      ctx.lineTo(ox + openW * 0.08, oy + openH + (h - (oy + openH)) * (1 - wa));
      ctx.closePath();
      ctx.fill();

      const roomGrad = ctx.createRadialGradient(cx, oy + openH * 0.52, 8, cx, oy + openH * 0.52, openW * 0.9);
      roomGrad.addColorStop(0, 'rgba(135,175,205,0.28)');
      roomGrad.addColorStop(1, 'rgba(5,8,12,0.96)');
      ctx.fillStyle = roomGrad;
      ctx.fillRect(ox, oy, openW, openH);

      // Large imposing chair silhouette in distant room
      const chW = openW * 0.38;
      const chH = openH * 0.56;
      ctx.fillStyle = '#05070a';
      ctx.fillRect(cx - chW * 0.5, oy + openH - chH, chW, chH);

      ctx.restore();
      return;
    }

    // Scene 3 (9.6s - 20.8s): Dark Living Room -> The Counterpart Reveal (Adult Male #3)
    const roomT = elapsed - 9.6;
    const stepIn = Math.min(1, roomT / 3.0);
    const zoom = 1 + stepIn * 0.14;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);

    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, w, h);

    const moonGrad = ctx.createRadialGradient(w * 0.16, h * 0.24, 10, cx, cy, Math.max(w, h) * 0.72);
    moonGrad.addColorStop(0, 'rgba(150,192,225,0.24)');
    moonGrad.addColorStop(0.55, 'rgba(38,58,78,0.12)');
    moonGrad.addColorStop(1, 'rgba(2,4,6,0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(160,200,232,0.09)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(w * 0.05, h * 0.14 + i * 24, w * 0.23, 9);
    }

    // Glowing surveillance computer monitor on right
    ctx.fillStyle = '#030508';
    ctx.fillRect(w * 0.78, h * 0.22, 65, 52);
    ctx.strokeStyle = '#18242e';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.78, h * 0.22, 65, 52);
    ctx.fillStyle = 'rgba(40,180,90,0.24)';
    ctx.fillRect(w * 0.80, h * 0.25, 53, 40);
    ctx.strokeStyle = 'rgba(50,220,100,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(w * 0.85, h * 0.40, 14, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#0a0d12';
    ctx.fillRect(0, h * 0.69, w, h * 0.34);

    const swivel = Math.max(0, Math.min(1, (elapsed - 13.5) / 3.4));
    const ease = swivel < 0.5 ? 2 * swivel * swivel : 1 - Math.pow(-2 * swivel + 2, 2) / 2;
    const theta = ease * Math.PI;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Large adult proportions
    const maxW = Math.min(w * 0.54, 218);
    const chairH = Math.min(h * 0.48, 238);
    const chairTop = cy - chairH * 0.42;
    const seatY = chairTop + chairH * 0.68;
    const floorY = seatY + 76;

    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.beginPath();
    ctx.ellipse(cx, floorY, maxW * 0.62, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111820';
    ctx.fillRect(cx - 9, seatY + 14, 18, 48);
    ctx.strokeStyle = '#1b2530';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 56, floorY - 4); ctx.lineTo(cx, seatY + 54); ctx.lineTo(cx + 56, floorY - 4);
    ctx.stroke();

    const backOffsetX = -sinT * (maxW * 0.25);
    const seatDepthX = sinT * (maxW * 0.28);
    const backW = Math.max(maxW * 0.32, Math.abs(cosT) * maxW);
    const frontFactor = Math.max(0, -cosT);

    const drawBackrest = () => {
      const bx = cx + backOffsetX - backW * 0.5;
      const backGrad = ctx.createLinearGradient(bx, chairTop, bx + backW, chairTop + chairH);
      backGrad.addColorStop(0, '#1c2630');
      backGrad.addColorStop(0.55, '#121820');
      backGrad.addColorStop(1, '#090d12');
      ctx.fillStyle = backGrad;
      ctx.strokeStyle = 'rgba(150,192,225,0.28)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, chairTop, backW, chairH * 0.84, 18);
      else ctx.rect(bx, chairTop, backW, chairH * 0.84);
      ctx.fill();
      ctx.stroke();

      if (sinT > 0.15) {
        ctx.fillStyle = '#0d131a';
        ctx.fillRect(bx + backW - 6, chairTop + 14, 10 * sinT, chairH * 0.72);
      }
    };

    const drawSeatCushion = () => {
      const seatW = Math.max(maxW * 0.62, Math.abs(cosT) * maxW * 0.94 + sinT * maxW * 0.52);
      const seatX = cx + seatDepthX * 0.35 - seatW * 0.5;
      ctx.fillStyle = '#151d26';
      ctx.strokeStyle = 'rgba(140,180,210,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(seatX, seatY - 6, seatW, 26, 8);
      else ctx.rect(seatX, seatY - 6, seatW, 26);
      ctx.fill();
      ctx.stroke();
    };

    const drawArmrests = () => {
      ctx.fillStyle = '#18212b';
      const armH = 15;
      const armY = seatY - 26;
      if (sinT > 0.45) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - maxW * 0.24, armY, maxW * 0.54, armH, 6);
        else ctx.rect(cx - maxW * 0.24, armY, maxW * 0.54, armH);
        ctx.fill();
        ctx.fillRect(cx + maxW * 0.20, armY + armH - 2, 10, 22);
      } else {
        const spread = maxW * 0.48 * Math.max(0.55, Math.abs(cosT));
        ctx.fillRect(cx - spread - 12, armY, 18, 44);
        ctx.fillRect(cx + spread - 4, armY, 18, 44);
      }
    };

    // Adult male seated figure (broad shoulders, full torso, long legs, boots)
    const drawSeatedFigure = () => {
      const figX = cx + sinT * (maxW * 0.06);
      const headR = Math.min(w * 0.082, 34);
      const headY = chairTop + chairH * 0.28;
      const sideAmt = Math.max(0, sinT);
      const torsoW = Math.max(maxW * 0.42, maxW * 0.74 * Math.max(0.48, frontFactor));

      // Adult Legs & Boots firmly on the floor
      const kneeX = figX + sideAmt * (maxW * 0.36);
      const kneeY = seatY + 14;
      const legSpread = maxW * 0.20 * frontFactor;

      ctx.strokeStyle = '#0a0e14';
      ctx.lineWidth = Math.max(17, maxW * 0.12);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (frontFactor < 0.35) {
        // Side profile seated legs
        ctx.beginPath();
        ctx.moveTo(figX - 6, seatY + 4);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(kneeX - 4, floorY - 8);
        ctx.stroke();
        ctx.fillStyle = '#06080c';
        ctx.beginPath();
        ctx.ellipse(kneeX + 7, floorY - 5, 18, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Front / three-quarter adult legs
        for (const dir of [-1, 1]) {
          const lx = figX + dir * legSpread + sideAmt * (maxW * 0.18);
          ctx.beginPath();
          ctx.moveTo(figX + dir * (legSpread * 0.6), seatY + 4);
          ctx.lineTo(lx, kneeY + 4);
          ctx.lineTo(lx + dir * 4, floorY - 8);
          ctx.stroke();
          ctx.fillStyle = '#06080c';
          ctx.beginPath();
          ctx.ellipse(lx + dir * 6, floorY - 5, 16, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Torso: Heavy Weathered Orange Tactical Jacket with "3" Emblem on Chest
      const lit = Math.min(1, frontFactor * 1.15);
      const baseJacket = lit > 0.15 ? '#b85422' : '#3d1c0c'; // Weathered orange
      const darkJacket = lit > 0.15 ? '#7a3212' : '#221108';

      ctx.fillStyle = darkJacket;
      ctx.beginPath();
      ctx.moveTo(figX - torsoW * 0.52, seatY + 2);
      ctx.quadraticCurveTo(figX - torsoW * 0.54, headY + headR * 1.15, figX - headR * 0.56, headY + headR * 0.90);
      ctx.lineTo(figX + headR * 0.56, headY + headR * 0.90);
      ctx.quadraticCurveTo(figX + torsoW * 0.54, headY + headR * 1.15, figX + torsoW * 0.52, seatY + 2);
      ctx.closePath();
      ctx.fill();

      // Orange coat shoulders and bulk
      ctx.fillStyle = baseJacket;
      ctx.beginPath();
      ctx.moveTo(figX - torsoW * 0.46, seatY - 4);
      ctx.quadraticCurveTo(figX - torsoW * 0.48, headY + headR * 1.18, figX - headR * 0.50, headY + headR * 0.95);
      ctx.lineTo(figX + headR * 0.50, headY + headR * 0.95);
      ctx.quadraticCurveTo(figX + torsoW * 0.48, headY + headR * 1.18, figX + torsoW * 0.46, seatY - 4);
      ctx.closePath();
      ctx.fill();

      // Broad adult collar and jacket zipper lines
      ctx.fillStyle = '#1c1816';
      ctx.fillRect(figX - headR * 0.44, headY + headR * 0.86, headR * 0.88, headR * 0.42);

      // Forearms on armrests
      ctx.strokeStyle = baseJacket;
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      if (frontFactor < 0.35) {
        ctx.beginPath();
        ctx.moveTo(figX, headY + headR * 1.4);
        ctx.lineTo(kneeX - 10, seatY - 8);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(figX - torsoW * 0.36, headY + headR * 1.4);
        ctx.lineTo(figX - maxW * 0.20, seatY - 6);
        ctx.moveTo(figX + torsoW * 0.36, headY + headR * 1.4);
        ctx.lineTo(figX + maxW * 0.20, seatY - 6);
        ctx.stroke();
      }

      // Large Adult Hands resting on armrests
      ctx.fillStyle = '#5c483c';
      if (frontFactor >= 0.35) {
        ctx.beginPath(); ctx.ellipse(figX - maxW * 0.20, seatY - 5, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(figX + maxW * 0.20, seatY - 5, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      }

      // THE PROMINENT NUMBER 3 ON THE ORANGE JACKET
      if (frontFactor > 0.30) {
        ctx.save();
        ctx.fillStyle = 'rgba(10,12,14,' + (0.85 * frontFactor).toFixed(2) + ')';
        ctx.font = 'bold 22px "Arial Black", Impact, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('3', figX + torsoW * 0.20, headY + headR * 1.75);
        ctx.restore();
      }

      // Neck & Rugged Adult Head
      ctx.fillStyle = '#182029';
      ctx.fillRect(figX - headR * 0.28, headY + headR * 0.58, headR * 0.56, headR * 0.45);

      ctx.fillStyle = '#1b232d';
      ctx.beginPath();
      ctx.ellipse(figX + sideAmt * 5, headY, headR * 0.74, headR * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sideAmt > 0.45 && frontFactor < 0.75) {
        ctx.fillStyle = '#1b232d';
        ctx.beginPath();
        ctx.moveTo(figX + sideAmt * 5 + headR * 0.62, headY - 6);
        ctx.lineTo(figX + sideAmt * 5 + headR * 0.96, headY + 4);
        ctx.lineTo(figX + sideAmt * 5 + headR * 0.58, headY + 12);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#0a0e14';
      ctx.beginPath();
      ctx.arc(figX + sideAmt * 4, headY - headR * 0.14, headR * 0.78, Math.PI * 1.04, Math.PI * 1.96);
      ctx.fill();

      // Facial features & Moonlight illumination
      if (frontFactor > 0.15) {
        const fGrad = ctx.createLinearGradient(figX - headR * 0.8, headY - headR * 0.5, figX + headR * 0.25, headY + headR * 0.6);
        fGrad.addColorStop(0, 'rgba(182,216,242,' + (0.50 * lit).toFixed(2) + ')');
        fGrad.addColorStop(0.55, 'rgba(65,88,112,' + (0.16 * lit).toFixed(2) + ')');
        fGrad.addColorStop(1, 'rgba(12,16,22,0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.ellipse(figX + sideAmt * 5, headY, headR * 0.73, headR * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(6,9,14,' + (0.72 * lit).toFixed(2) + ')';
        ctx.fillRect(figX - headR * 0.44, headY - headR * 0.16, headR * 0.32, 5);
        ctx.fillRect(figX + headR * 0.12, headY - headR * 0.16, headR * 0.32, 5);

        if (lit > 0.45) {
          const ea = (lit - 0.45) / 0.55;
          ctx.fillStyle = 'rgba(205,232,250,' + (0.65 * ea).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(figX - headR * 0.26, headY - headR * 0.06, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(figX + headR * 0.28, headY - headR * 0.06, 2.2, 0, Math.PI * 2); ctx.fill();

          ctx.strokeStyle = 'rgba(255,95,102,' + (0.75 * ea).toFixed(2) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(figX + headR * 0.55, headY - 2);
          ctx.lineTo(figX + headR * 0.73, headY + 7);
          ctx.stroke();
        }
      }
    };

    if (cosT > 0.35) {
      drawSeatCushion();
      drawArmrests();
      drawBackrest();
    } else {
      drawBackrest();
      drawSeatCushion();
      drawSeatedFigure();
      drawArmrests();
    }

    ctx.restore();
  }

  S.renderBattlefield = renderBattlefield;
  S.renderMinimap = renderMinimap;
  S.renderStinger = renderStinger;
})(typeof window !== 'undefined' ? window : globalThis);
