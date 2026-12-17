(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  function renderBattlefield(ctx, w, h, st, cam, placement, timeSec) {
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = st.endingPhase === 'remain' ? '#1c1213' : '#314228';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // Subtle tiled grass / dirt variation
    const tile = 90;
    const x0 = Math.max(0, Math.floor(cam.x / tile) * tile);
    const y0 = Math.max(0, Math.floor(cam.y / tile) * tile);
    const x1 = Math.min(st.width, cam.x + w + tile);
    const y1 = Math.min(st.height, cam.y + h + tile);
    for (let gx = x0; gx < x1; gx += tile) {
      for (let gy = y0; gy < y1; gy += tile) {
        const hash = ((gx * 73856093) ^ (gy * 19349663)) & 7;
        ctx.fillStyle = hash < 2 ? 'rgba(25,38,20,0.34)' : (hash === 3 ? 'rgba(92,84,56,0.16)' : 'rgba(65,86,49,0.18)');
        ctx.fillRect(gx, gy, tile, tile);
      }
    }

    // Dirt roads
    ctx.strokeStyle = '#6f6549';
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(900, 1460); ctx.lineTo(900, 385);
    ctx.moveTo(900, 1220); ctx.lineTo(400, 1140); ctx.lineTo(400, 620); ctx.lineTo(320, 600);
    ctx.moveTo(900, 1220); ctx.lineTo(1400, 1140); ctx.lineTo(1400, 600); ctx.lineTo(1480, 580);
    ctx.moveTo(320, 600); ctx.lineTo(900, 385); ctx.lineTo(1480, 580);
    ctx.moveTo(900, 385); ctx.lineTo(900, 145);
    ctx.stroke();

    // Southern Concrete Plateau
    ctx.fillStyle = '#5c4e3c';
    ctx.fillRect(500, 1320, 800, 445);
    ctx.fillStyle = '#7e7667';
    ctx.fillRect(522, 1340, 756, 405);
    ctx.strokeStyle = 'rgba(42,46,42,0.32)';
    ctx.lineWidth = 1.5;
    for (let px = 522; px <= 1278; px += 63) {
      ctx.beginPath(); ctx.moveTo(px, 1340); ctx.lineTo(px, 1745); ctx.stroke();
    }
    for (let py = 1340; py <= 1745; py += 63) {
      ctx.beginPath(); ctx.moveTo(522, py); ctx.lineTo(1278, py); ctx.stroke();
    }
    ctx.fillStyle = '#8b8373';
    ctx.fillRect(675, 1306, 120, 42);
    ctx.fillRect(1005, 1306, 120, 42);

    // Enemy Base Concrete Pads
    const pads = [
      { x: 185, y: 505, w: 300, h: 270 },
      { x: 1315, y: 490, w: 310, h: 280 },
      { x: 695, y: 285, w: 410, h: 255 },
      { x: 770, y: 75, w: 260, h: 155 }
    ];
    for (const p of pads) {
      ctx.fillStyle = '#4c4943';
      ctx.fillRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12);
      ctx.fillStyle = '#6c685e';
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }

    // River Channel (y: 835..915)
    ctx.fillStyle = '#1b3d4f';
    ctx.fillRect(0, 835, st.width, 80);
    ctx.fillStyle = '#25556e';
    ctx.fillRect(0, 848, st.width, 54);
    ctx.strokeStyle = 'rgba(130,210,240,0.22)';
    ctx.lineWidth = 2;
    for (let rx = 20; rx < st.width; rx += 95) {
      const shift = (timeSec * 22) % 95;
      ctx.beginPath();
      ctx.moveTo(rx + shift, 875);
      ctx.lineTo(rx + shift + 38, 875);
      ctx.stroke();
    }

    // Three Steel Bridges
    const bridges = [400, 900, 1400];
    for (const bx of bridges) {
      ctx.fillStyle = '#53585b';
      ctx.fillRect(bx - 76, 826, 152, 98);
      ctx.fillStyle = '#73797d';
      ctx.fillRect(bx - 66, 830, 132, 90);
      ctx.strokeStyle = '#363b3e';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx - 66, 830, 132, 90);
    }

    // Glowing Resource Pools
    for (const pool of st.pools) {
      const pulse = 0.75 + Math.sin(timeSec * 3.5 + pool.x) * 0.25;
      ctx.fillStyle = '#14261c';
      ctx.beginPath(); ctx.arc(pool.x, pool.y, pool.r + 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(65,245,145,' + (0.45 * pulse).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(pool.x, pool.y, pool.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8cffbe';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pool.x, pool.y, pool.r * 0.62, 0, Math.PI * 2); ctx.stroke();
    }

    // Trees
    for (const tr of st.trees) {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath(); ctx.arc(tr.x + 5, tr.y + 6, tr.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1f421d';
      ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d5c29';
      ctx.beginPath(); ctx.arc(tr.x - 4, tr.y - 4, tr.r * 0.68, 0, Math.PI * 2); ctx.fill();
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

    // Buildings
    for (const b of st.buildings) {
      if (b.hp <= 0) continue;
      const isPlayer = b.team === 'player';
      const isSelected = st.selectedIds.includes(b.id);
      const coldEnemy = !isPlayer && st.weaponsCold && b.type !== 'spire';
      const baseCol = isPlayer
        ? '#2b8f42'
        : (b.type === 'spire'
          ? (st.spireUnlocked ? '#f0b840' : '#4a6070')
          : (coldEnemy ? '#5b7688' : '#b83535'));
      const darkCol = isPlayer
        ? '#1b4725'
        : (b.type === 'spire'
          ? '#202b33'
          : (coldEnemy ? '#283640' : '#571a1a'));

      // Draw visible rally line when a player production building is selected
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

      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(b.x - b.r + 5, b.y - b.r + 6, b.r * 2, b.r * 2);

      if (isSelected) {
        ctx.strokeStyle = '#7dff93';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(b.x - b.r - 6, b.y - b.r - 6, (b.r + 6) * 2, (b.r + 6) * 2);
      }

      ctx.globalAlpha = b.built ? 1 : 0.62;
      ctx.fillStyle = '#384145';
      ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      ctx.strokeStyle = '#1b2022';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);

      ctx.fillStyle = darkCol;
      ctx.fillRect(b.x - b.r + 5, b.y - b.r + 5, b.r * 2 - 10, b.r * 2 - 10);
      ctx.fillStyle = baseCol;

      if (b.type === 'hq') {
        ctx.fillRect(b.x - 24, b.y - 24, 48, 48);
        ctx.fillStyle = '#99ffd0';
        ctx.beginPath(); ctx.arc(b.x, b.y, 11, 0, Math.PI * 2); ctx.fill();
      } else if (b.type === 'extractor') {
        ctx.beginPath(); ctx.arc(b.x, b.y, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9dffb8';
        ctx.beginPath(); ctx.arc(b.x, b.y, 6 + Math.sin(timeSec * 6) * 2, 0, Math.PI * 2); ctx.fill();
      } else if (b.type === 'power') {
        ctx.fillRect(b.x - 15, b.y - 14, 12, 28);
        ctx.fillRect(b.x + 3, b.y - 14, 12, 28);
        ctx.fillStyle = '#ffe169';
        ctx.fillRect(b.x - 4, b.y - 4, 8, 8);
      } else if (b.type === 'barracks') {
        ctx.fillRect(b.x - 20, b.y - 16, 40, 32);
        ctx.fillStyle = '#cfdce3';
        ctx.fillRect(b.x - 12, b.y - 4, 24, 8);
      } else if (b.type === 'factory') {
        ctx.fillRect(b.x - 26, b.y - 20, 52, 40);
        ctx.fillStyle = '#202629';
        ctx.fillRect(b.x - 14, b.y - 10, 28, 22);
      } else if (b.type === 'turret' || b.type === 'rocket') {
        ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.turretAngle);
        ctx.fillStyle = '#dbe5ea';
        if (b.type === 'turret') {
          ctx.fillRect(0, -3, 22, 6);
        } else {
          ctx.fillRect(-4, -8, 18, 6);
          ctx.fillRect(-4, 2, 18, 6);
        }
        ctx.restore();
      } else if (b.type === 'relay') {
        ctx.beginPath(); ctx.arc(b.x, b.y, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffcb6b';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, 28 + Math.sin(timeSec * 4) * 3, 0, Math.PI * 2); ctx.stroke();
      } else if (b.type === 'spire') {
        ctx.beginPath(); ctx.arc(b.x, b.y, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = st.spireUnlocked ? '#ffe07d' : '#7ea2b8';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, 38 + Math.sin(timeSec * 5) * 5, 0, Math.PI * 2); ctx.stroke();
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

    // Units
    for (const u of st.units) {
      if (u.hp <= 0) continue;
      const isPlayer = u.team === 'player';
      const isSelected = st.selectedIds.includes(u.id);
      const teamCol = isPlayer ? '#35bf52' : (st.weaponsCold ? '#7aa4bd' : '#d63e3e');

      if (isSelected) {
        ctx.strokeStyle = '#7dff93';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(u.x, u.y, u.r + 6, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.rotate(u.angle);

      if (u.type === 'rifle' || u.type === 'rocket_inf' || u.type === 'heavy_inf') {
        ctx.fillStyle = '#1b2022';
        ctx.beginPath(); ctx.arc(0, 0, u.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = teamCol;
        ctx.beginPath(); ctx.arc(0, 0, u.r - 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e4edf2';
        ctx.fillRect(2, -2, u.r + 4, 4);
      } else {
        ctx.fillStyle = '#1f2528';
        ctx.fillRect(-u.r, -u.r * 0.78, u.r * 2, u.r * 1.56);
        ctx.fillStyle = teamCol;
        ctx.fillRect(-u.r + 3, -u.r * 0.62, u.r * 2 - 6, u.r * 1.24);
      }
      ctx.restore();

      if (u.type === 'tank' || u.type === 'artillery' || u.type === 'mammoth' || u.type === 'buggy' || u.type === 'builder') {
        ctx.save();
        ctx.translate(u.x, u.y);
        ctx.rotate(u.turretAngle);
        ctx.fillStyle = isPlayer ? '#6df288' : (st.weaponsCold ? '#a4c8de' : '#ff7b7b');
        ctx.beginPath(); ctx.arc(0, 0, u.r * 0.48, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dfe8ed';
        if (u.type === 'mammoth') {
          ctx.fillRect(0, -6, u.r + 7, 4);
          ctx.fillRect(0, 2, u.r + 7, 4);
        } else if (u.type === 'artillery') {
          ctx.fillRect(-2, -3, u.r + 12, 6);
        } else if (u.type === 'builder') {
          ctx.fillStyle = '#8aff9e';
          ctx.fillRect(2, -3, u.r + 2, 6);
        } else {
          ctx.fillRect(0, -2.5, u.r + 6, 5);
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
      ctx.fillStyle = 'rgba(255,170,65,' + (0.7 * k).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * (1.2 - k * 0.5), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,245,190,' + (0.85 * k).toFixed(2) + ')';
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
    ctx.fillStyle = '#1b2917';
    ctx.fillRect(0, 0, w, h);

    const sx = w / st.width;
    const sy = h / st.height;

    ctx.fillStyle = '#1d4a61';
    ctx.fillRect(0, 835 * sy, w, 80 * sy);
    ctx.fillStyle = '#5c584e';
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

  // Helper: draw perspective quad on hallway left/right wall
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

  // 20-Second First-Person House Entry -> Hallway (Paintings & Window) -> Solid Swivel Chair with Full Body & Legs
  function renderStinger(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020305';
    ctx.fillRect(0, 0, w, h);

    if (elapsed >= 20.8) return;

    const cx = w * 0.5;
    const cy = h * 0.49;

    // Scene 1 (0.0s - 4.3s): Front Door at Night, POV Arms Extend & Push Door Open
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

    // Scene 2 (4.3s - 9.6s): Walking Down the Dark Hallway with Framed Paintings & Moonlit Window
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

      // Left Hallway Wall
      ctx.fillStyle = '#121822';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(ox, oy); ctx.lineTo(ox, oy + openH); ctx.lineTo(0, h);
      ctx.closePath(); ctx.fill();

      // Right Hallway Wall
      ctx.fillStyle = '#0d131b';
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(ox + openW, oy); ctx.lineTo(ox + openW, oy + openH); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      // Wood Floorboards
      ctx.fillStyle = '#161210';
      ctx.beginPath();
      ctx.moveTo(0, h); ctx.lineTo(ox, oy + openH); ctx.lineTo(ox + openW, oy + openH); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      // Baseboard trim lines along left & right walls
      ctx.strokeStyle = '#1f2833';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.92); ctx.lineTo(ox, oy + openH * 0.94);
      ctx.moveTo(w, h * 0.92); ctx.lineTo(ox + openW, oy + openH * 0.94);
      ctx.stroke();

      // Two Framed Family Paintings along Left Hallway Wall (moving past as you walk)
      const p1a = Math.max(0.06, 0.22 - t * 0.14);
      const p1b = p1a + 0.24;
      const f1 = drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p1a, p1b, 0.26, 0.56, '#1a1512', '#4a3a28');
      drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p1a + 0.03, p1b - 0.03, 0.30, 0.52, '#222d38', null);

      const p2a = Math.max(0.42, 0.62 - t * 0.14);
      const p2b = Math.min(0.92, p2a + 0.22);
      drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p2a, p2b, 0.28, 0.54, '#1a1512', '#443525');
      drawWallQuad(ctx, 0, ox, 0, oy, h, oy + openH, p2a + 0.03, p2b - 0.03, 0.32, 0.50, '#2a2420', null);

      // Moonlit Window on Right Hallway Wall + Mullion Crossbars + Slanted Floor Light Patch
      const wa = Math.max(0.18, 0.38 - t * 0.14);
      const wb = Math.min(0.84, wa + 0.32);
      const winQ = drawWallQuad(ctx, w, ox + openW, 0, oy, h, oy + openH, wa, wb, 0.20, 0.62, 'rgba(130,175,215,0.28)', '#2c3b4a');
      // Window cross-panes
      ctx.strokeStyle = '#18222c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo((winQ.x0 + winQ.x1) * 0.5, (winQ.p0y + winQ.p1y) * 0.5);
      ctx.lineTo((winQ.x0 + winQ.x1) * 0.5, (winQ.p3y + winQ.p2y) * 0.5);
      ctx.moveTo(winQ.x0, (winQ.p0y + winQ.p3y) * 0.5);
      ctx.lineTo(winQ.x1, (winQ.p1y + winQ.p2y) * 0.5);
      ctx.stroke();

      // Soft moonlight patch cast from right window across floorboards
      ctx.fillStyle = 'rgba(135,180,220,0.10)';
      ctx.beginPath();
      ctx.moveTo(winQ.x0, h - (h - (oy + openH)) * wa);
      ctx.lineTo(winQ.x1, h - (h - (oy + openH)) * wb);
      ctx.lineTo(ox + openW * 0.22, oy + openH + (h - (oy + openH)) * (1 - wb));
      ctx.lineTo(ox + openW * 0.08, oy + openH + (h - (oy + openH)) * (1 - wa));
      ctx.closePath();
      ctx.fill();

      // Moonlit living room archway ahead
      const roomGrad = ctx.createRadialGradient(cx, oy + openH * 0.52, 8, cx, oy + openH * 0.52, openW * 0.9);
      roomGrad.addColorStop(0, 'rgba(135,175,205,0.28)');
      roomGrad.addColorStop(1, 'rgba(5,8,12,0.96)');
      ctx.fillStyle = roomGrad;
      ctx.fillRect(ox, oy, openW, openH);

      // Distant high-backed chair silhouette inside room
      const chW = openW * 0.26;
      const chH = openH * 0.44;
      ctx.fillStyle = '#05070a';
      ctx.fillRect(cx - chW * 0.5, oy + openH - chH, chW, chH);

      ctx.restore();
      return;
    }

    // Scene 3 (9.6s - 20.8s): Dark Living Room -> Solid Swivel Chair with Full Seated Body & Legs
    const roomT = elapsed - 9.6;
    const stepIn = Math.min(1, roomT / 3.0);
    const zoom = 1 + stepIn * 0.14;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);

    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, w, h);

    // Moonlight through window blinds on left wall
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

    // Living room floor
    ctx.fillStyle = '#0a0d12';
    ctx.fillRect(0, h * 0.69, w, h * 0.34);

    // Smooth swivel 13.5s -> 16.9s (theta 0 = back, PI/2 = side profile, PI = front)
    const swivel = Math.max(0, Math.min(1, (elapsed - 13.5) / 3.4));
    const ease = swivel < 0.5 ? 2 * swivel * swivel : 1 - Math.pow(-2 * swivel + 2, 2) / 2;
    const theta = ease * Math.PI;
    const cosT = Math.cos(theta); // 1 (back) -> 0 (side) -> -1 (front)
    const sinT = Math.sin(theta); // 0 -> 1 (side) -> 0

    const maxW = Math.min(w * 0.44, 176);
    const chairH = Math.min(h * 0.40, 198);
    const chairTop = cy - chairH * 0.42;
    const seatY = chairTop + chairH * 0.70;
    const floorY = seatY + 66;

    // Floor shadow & swivel base
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.beginPath();
    ctx.ellipse(cx, floorY, maxW * 0.58, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111820';
    ctx.fillRect(cx - 7, seatY + 14, 14, 42);
    ctx.strokeStyle = '#1b2530';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 46, floorY - 4); ctx.lineTo(cx, seatY + 48); ctx.lineTo(cx + 46, floorY - 4);
    ctx.stroke();

    const backOffsetX = -sinT * (maxW * 0.25);
    const seatDepthX = sinT * (maxW * 0.28);
    const backW = Math.max(maxW * 0.24, Math.abs(cosT) * maxW);
    const frontFactor = Math.max(0, -cosT); // 0 at 90 deg -> 1 at 180 deg

    const drawBackrest = () => {
      const bx = cx + backOffsetX - backW * 0.5;
      const backGrad = ctx.createLinearGradient(bx, chairTop, bx + backW, chairTop + chairH);
      backGrad.addColorStop(0, '#1b242e');
      backGrad.addColorStop(0.55, '#11171f');
      backGrad.addColorStop(1, '#090d12');
      ctx.fillStyle = backGrad;
      ctx.strokeStyle = 'rgba(150,192,225,0.28)';
      ctx.lineWidth = 2;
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
      const seatW = Math.max(maxW * 0.56, Math.abs(cosT) * maxW * 0.94 + sinT * maxW * 0.52);
      const seatX = cx + seatDepthX * 0.35 - seatW * 0.5;
      ctx.fillStyle = '#151d26';
      ctx.strokeStyle = 'rgba(140,180,210,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(seatX, seatY - 6, seatW, 24, 8);
      else ctx.rect(seatX, seatY - 6, seatW, 24);
      ctx.fill();
      ctx.stroke();
    };

    const drawArmrests = () => {
      ctx.fillStyle = '#18212b';
      const armH = 14;
      const armY = seatY - 26;
      if (sinT > 0.45) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - maxW * 0.24, armY, maxW * 0.54, armH, 6);
        else ctx.rect(cx - maxW * 0.24, armY, maxW * 0.54, armH);
        ctx.fill();
        ctx.fillRect(cx + maxW * 0.20, armY + armH - 2, 10, 22);
      } else {
        const spread = maxW * 0.48 * Math.max(0.55, Math.abs(cosT));
        ctx.fillRect(cx - spread - 12, armY, 16, 42);
        ctx.fillRect(cx + spread - 4, armY, 16, 42);
      }
    };

    // Full seated Counterpart (head, jacket torso, arms, trousers/knees, boots on floor)
    // Smoothly visible from side profile (cosT <= 0.35) through full front reveal, never clipping backrest
    const drawSeatedFigure = () => {
      const figX = cx + sinT * (maxW * 0.06);
      const headR = Math.min(w * 0.074, 28);
      const headY = chairTop + chairH * 0.32;
      const sideAmt = Math.max(0, sinT);
      const torsoW = Math.max(maxW * 0.30, maxW * 0.66 * Math.max(0.46, frontFactor));

      // Legs & Boots resting firmly on living room floor below the seat cushion
      const kneeX = figX + sideAmt * (maxW * 0.34);
      const kneeY = seatY + 8;
      const legSpread = maxW * 0.16 * frontFactor;

      ctx.strokeStyle = '#0c1118';
      ctx.lineWidth = Math.max(15, maxW * 0.13);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (frontFactor < 0.35) {
        // Side-profile seated legs extending forward from seat to boots on floor
        ctx.beginPath();
        ctx.moveTo(figX - 6, seatY + 2);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(kneeX - 4, floorY - 8);
        ctx.stroke();
        // Boot
        ctx.fillStyle = '#070a0e';
        ctx.beginPath();
        ctx.ellipse(kneeX + 7, floorY - 5, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Front / three-quarter seated legs (both knees & boots planted)
        for (const dir of [-1, 1]) {
          const lx = figX + dir * legSpread + sideAmt * (maxW * 0.18);
          ctx.beginPath();
          ctx.moveTo(figX + dir * (legSpread * 0.6), seatY + 2);
          ctx.lineTo(lx, kneeY + 4);
          ctx.lineTo(lx + dir * 4, floorY - 8);
          ctx.stroke();
          // Boot
          ctx.fillStyle = '#070a0e';
          ctx.beginPath();
          ctx.ellipse(lx + dir * 6, floorY - 5, 14, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Torso / dark jacket firmly inside backrest & above seat cushion
      ctx.fillStyle = '#0e141c';
      ctx.beginPath();
      ctx.moveTo(figX - torsoW * 0.48, seatY + 2);
      ctx.quadraticCurveTo(figX - torsoW * 0.50, headY + headR * 1.15, figX - headR * 0.52, headY + headR * 0.90);
      ctx.lineTo(figX + headR * 0.52, headY + headR * 0.90);
      ctx.quadraticCurveTo(figX + torsoW * 0.50, headY + headR * 1.15, figX + torsoW * 0.48, seatY + 2);
      ctx.closePath();
      ctx.fill();

      // Collar lapels on front reveal
      if (frontFactor > 0.2) {
        ctx.strokeStyle = 'rgba(150,192,225,' + (0.28 * frontFactor).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(figX - headR * 0.52, headY + headR * 0.96);
        ctx.lineTo(figX, headY + headR * 1.65);
        ctx.lineTo(figX + headR * 0.52, headY + headR * 0.96);
        ctx.stroke();
      }

      // Neck & Head
      ctx.fillStyle = '#182029';
      ctx.fillRect(figX - headR * 0.26, headY + headR * 0.60, headR * 0.52, headR * 0.45);

      ctx.fillStyle = '#1b232d';
      ctx.beginPath();
      ctx.ellipse(figX + sideAmt * 5, headY, headR * 0.76, headR * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();

      // Profile nose/brow silhouette while turning past 90 degrees
      if (sideAmt > 0.45 && frontFactor < 0.75) {
        ctx.fillStyle = '#1b232d';
        ctx.beginPath();
        ctx.moveTo(figX + sideAmt * 5 + headR * 0.62, headY - 6);
        ctx.lineTo(figX + sideAmt * 5 + headR * 0.96, headY + 4);
        ctx.lineTo(figX + sideAmt * 5 + headR * 0.58, headY + 12);
        ctx.closePath();
        ctx.fill();
      }

      // Short dark hair cap
      ctx.fillStyle = '#0a0e14';
      ctx.beginPath();
      ctx.arc(figX + sideAmt * 4, headY - headR * 0.14, headR * 0.79, Math.PI * 1.04, Math.PI * 1.96);
      ctx.fill();

      // Directional moonlight rim & understated eyes as face turns forward
      if (frontFactor > 0.15) {
        const lit = Math.min(1, frontFactor * 1.15);
        const fGrad = ctx.createLinearGradient(figX - headR * 0.8, headY - headR * 0.5, figX + headR * 0.25, headY + headR * 0.6);
        fGrad.addColorStop(0, 'rgba(182,216,242,' + (0.50 * lit).toFixed(2) + ')');
        fGrad.addColorStop(0.55, 'rgba(65,88,112,' + (0.16 * lit).toFixed(2) + ')');
        fGrad.addColorStop(1, 'rgba(12,16,22,0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.ellipse(figX + sideAmt * 5, headY, headR * 0.75, headR * 0.93, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(6,9,14,' + (0.72 * lit).toFixed(2) + ')';
        ctx.fillRect(figX - headR * 0.46, headY - headR * 0.16, headR * 0.36, 5);
        ctx.fillRect(figX + headR * 0.10, headY - headR * 0.16, headR * 0.36, 5);

        if (lit > 0.45) {
          const ea = (lit - 0.45) / 0.55;
          ctx.fillStyle = 'rgba(205,232,250,' + (0.65 * ea).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(figX - headR * 0.27, headY - headR * 0.06, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(figX + headR * 0.27, headY - headR * 0.06, 2.2, 0, Math.PI * 2); ctx.fill();

          // Military neural implant scar behind right temple
          ctx.strokeStyle = 'rgba(255,95,102,' + (0.75 * ea).toFixed(2) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(figX + headR * 0.55, headY - 2);
          ctx.lineTo(figX + headR * 0.73, headY + 7);
          ctx.stroke();
        }
      }
    };

    // Strict painter's-algorithm Z-order:
    // Facing away (cosT > 0.35): solid backrest drawn last occludes figure completely (zero back-clipping).
    // Turning past 70 degrees through 180 degrees front: backrest -> seat cushion -> full seated figure & legs -> foreground armrests.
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
