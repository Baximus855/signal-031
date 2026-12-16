(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  function renderBattlefield(ctx, w, h, st, cam, placement, timeSec) {
    ctx.clearRect(0, 0, w, h);

    // Base grass terrain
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

    // Dirt roads connecting plateau bridges & enemy bases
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

    // Southern Concrete Plateau with beveled rock cliff (Rusted Warfare look)
    ctx.fillStyle = '#5c4e3c';
    ctx.fillRect(500, 1320, 800, 445);
    ctx.fillStyle = '#7e7667';
    ctx.fillRect(522, 1340, 756, 405);
    // Concrete grid slabs
    ctx.strokeStyle = 'rgba(42,46,42,0.32)';
    ctx.lineWidth = 1.5;
    for (let px = 522; px <= 1278; px += 63) {
      ctx.beginPath(); ctx.moveTo(px, 1340); ctx.lineTo(px, 1745); ctx.stroke();
    }
    for (let py = 1340; py <= 1745; py += 63) {
      ctx.beginPath(); ctx.moveTo(522, py); ctx.lineTo(1278, py); ctx.stroke();
    }
    // Plateau north entry ramps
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

    // Three Steel Bridges over River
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

    // Glowing Resource Pools (Rusted Warfare emerald crystal pools)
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
      const baseCol = isPlayer ? '#2b8f42' : (b.type === 'spire' ? (st.spireUnlocked ? '#f0b840' : '#4a6070') : '#b83535');
      const darkCol = isPlayer ? '#1b4725' : (b.type === 'spire' ? '#202b33' : '#571a1a');

      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(b.x - b.r + 5, b.y - b.r + 6, b.r * 2, b.r * 2);

      // Selection ring
      if (isSelected) {
        ctx.strokeStyle = '#7dff93';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(b.x - b.r - 6, b.y - b.r - 6, (b.r + 6) * 2, (b.r + 6) * 2);
      }

      // Main chassis
      ctx.globalAlpha = b.built ? 1 : 0.62;
      ctx.fillStyle = '#384145';
      ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      ctx.strokeStyle = '#1b2022';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);

      // Team trim & details per building type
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

      // Building HP / Build progress bar
      const pct = b.built ? (b.hp / b.maxHp) : b.progress;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(b.x - b.r, b.y - b.r - 9, b.r * 2, 5);
      ctx.fillStyle = b.built ? (isPlayer ? '#66ff7a' : '#ff5e63') : '#59d6ff';
      ctx.fillRect(b.x - b.r, b.y - b.r - 9, b.r * 2 * Math.max(0, Math.min(1, pct)), 5);

      // Queue badge on player production buildings
      if (isPlayer && b.queue.length > 0) {
        ctx.fillStyle = '#091418';
        ctx.fillRect(b.x + b.r - 18, b.y + b.r - 14, 18, 14);
        ctx.fillStyle = '#7dff93';
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('x' + b.queue.length, b.x + b.r - 9, b.y + b.r - 3);
      }

      // Label on Relay Cores & Anchor Spire
      if (b.type === 'relay' || b.type === 'spire') {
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

    // Green Rusted Warfare construction beams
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

      // Chassis
      if (u.type === 'rifle' || u.type === 'rocket_inf' || u.type === 'heavy_inf') {
        ctx.fillStyle = '#1b2022';
        ctx.beginPath(); ctx.arc(0, 0, u.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = teamCol;
        ctx.beginPath(); ctx.arc(0, 0, u.r - 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e4edf2';
        ctx.fillRect(2, -2, u.r + 4, 4);
      } else {
        // Tracked / wheeled war machine hull
        ctx.fillStyle = '#1f2528';
        ctx.fillRect(-u.r, -u.r * 0.78, u.r * 2, u.r * 1.56);
        ctx.fillStyle = teamCol;
        ctx.fillRect(-u.r + 3, -u.r * 0.62, u.r * 2 - 6, u.r * 1.24);
      }
      ctx.restore();

      // Rotating turret on vehicles & builders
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

      // Unit HP bar
      if (u.hp < u.maxHp || isSelected) {
        const bw = u.r * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(u.x - u.r, u.y - u.r - 8, bw, 4);
        ctx.fillStyle = isPlayer ? '#66ff7a' : '#ff5e63';
        ctx.fillRect(u.x - u.r, u.y - u.r - 8, bw * Math.max(0, u.hp / u.maxHp), 4);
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

    // Rusted Warfare Placement Ghost Preview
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

    // River & plateau
    ctx.fillStyle = '#1d4a61';
    ctx.fillRect(0, 835 * sy, w, 80 * sy);
    ctx.fillStyle = '#5c584e';
    ctx.fillRect(522 * sx, 1340 * sy, 756 * sx, 405 * sy);

    // Resource pools
    ctx.fillStyle = '#4bff9e';
    for (const p of st.pools) {
      ctx.fillRect(p.x * sx - 1.5, p.y * sy - 1.5, 3, 3);
    }

    // Buildings
    for (const b of st.buildings) {
      if (b.hp <= 0) continue;
      ctx.fillStyle = b.team === 'player' ? '#66ff7a' : (b.type === 'spire' ? '#ffd073' : '#ff4d52');
      const sz = b.type === 'hq' || b.type === 'relay' || b.type === 'spire' ? 5 : 3;
      ctx.fillRect(b.x * sx - sz * 0.5, b.y * sy - sz * 0.5, sz, sz);
    }

    // Units
    for (const u of st.units) {
      if (u.hp <= 0) continue;
      ctx.fillStyle = u.team === 'player' ? '#b8ffc4' : '#ff8c8f';
      ctx.fillRect(u.x * sx - 1, u.y * sy - 1, 2.2, 2.2);
    }

    // Viewport rectangle
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cam.x * sx, cam.y * sy, viewW * sx, viewH * sy);
  }

  // 20-Second First-Person House Entry -> "Sarah?" -> Chair Spin -> Cliffhanger Cinematic
  function renderStinger(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020305';
    ctx.fillRect(0, 0, w, h);

    if (elapsed >= 21.0) return; // Cut to black at end

    const cx = w * 0.5;
    const cy = h * 0.48;

    // Scene 1 (0.0s - 4.3s): Front Door at Night, POV Arms Extend & Push Door Open
    if (elapsed < 4.3) {
      const fade = Math.min(1, elapsed / 0.7);
      const openAmt = Math.max(0, Math.min(1, (elapsed - 1.85) / 2.2));
      const reach = Math.max(0, Math.min(1, (elapsed - 0.55) / 1.25));

      ctx.globalAlpha = fade;
      // Night porch wall
      ctx.fillStyle = '#0b0e14';
      ctx.fillRect(0, 0, w, h);

      // Doorway frame
      const dw = w * 0.56;
      const dh = h * 0.74;
      const dx = cx - dw * 0.5;
      const dy = h * 0.14;

      // Dark interior visible as door swings open
      ctx.fillStyle = '#040608';
      ctx.fillRect(dx, dy, dw, dh);

      // Faint hallway floor glow inside
      const hallGrad = ctx.createLinearGradient(cx, dy + dh * 0.2, cx, dy + dh);
      hallGrad.addColorStop(0, 'rgba(65,95,120,' + (0.22 * openAmt).toFixed(2) + ')');
      hallGrad.addColorStop(1, 'rgba(5,8,12,0)');
      ctx.fillStyle = hallGrad;
      ctx.fillRect(dx, dy, dw, dh);

      // Wooden Door Leaf swinging inward (perspective width narrows as openAmt increases)
      const leafW = dw * (1 - openAmt * 0.82);
      ctx.fillStyle = '#241913';
      ctx.fillRect(dx, dy, leafW, dh);
      ctx.strokeStyle = '#3c2a1f';
      ctx.lineWidth = 3;
      ctx.strokeRect(dx + 4, dy + 4, Math.max(4, leafW - 8), dh - 8);
      // Door panels
      if (leafW > 24) {
        ctx.strokeStyle = '#18100c';
        ctx.strokeRect(dx + leafW * 0.14, dy + dh * 0.10, leafW * 0.72, dh * 0.34);
        ctx.strokeRect(dx + leafW * 0.14, dy + dh * 0.52, leafW * 0.72, dh * 0.36);
      }
      // Brass door handle
      const knobX = dx + leafW - Math.min(18, leafW * 0.14);
      const knobY = dy + dh * 0.54;
      ctx.fillStyle = '#c9a659';
      ctx.beginPath(); ctx.arc(knobX, knobY, 6, 0, Math.PI * 2); ctx.fill();

      // Door frame trim
      ctx.strokeStyle = '#1b222b';
      ctx.lineWidth = 8;
      ctx.strokeRect(dx - 4, dy - 4, dw + 8, dh + 8);

      // POV Extended Arms & Hands from bottom of screen
      const pushShift = openAmt * 32;
      // Left arm extending forward
      ctx.strokeStyle = '#191f24';
      ctx.lineWidth = Math.max(22, w * 0.085);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h + 20);
      ctx.lineTo(w * 0.28 + reach * 28, h * (0.94 - reach * 0.24) - pushShift * 0.4);
      ctx.stroke();
      // Left hand
      ctx.fillStyle = '#9c7c66';
      ctx.beginPath();
      ctx.arc(w * 0.28 + reach * 28, h * (0.94 - reach * 0.24) - pushShift * 0.4, 15, 0, Math.PI * 2);
      ctx.fill();

      // Right arm reaching to door knob & pushing
      const rHandX = w * 0.84 + (knobX - w * 0.84) * reach;
      const rHandY = h * 0.96 + (knobY - h * 0.96) * reach;
      ctx.strokeStyle = '#191f24';
      ctx.lineWidth = Math.max(22, w * 0.085);
      ctx.beginPath();
      ctx.moveTo(w * 0.90, h + 20);
      ctx.lineTo(rHandX, rHandY);
      ctx.stroke();
      ctx.fillStyle = '#a88770';
      ctx.beginPath();
      ctx.arc(rHandX, rHandY, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      return;
    }

    // Scene 2 (4.3s - 9.6s): Walking Down the Dark Hallway ("Sarah?")
    if (elapsed < 9.6) {
      const t = (elapsed - 4.3) / 5.3; // 0..1 walk progress
      const bobY = Math.sin(elapsed * 6.2) * 7;
      const bobX = Math.cos(elapsed * 3.1) * 4;

      ctx.save();
      ctx.translate(bobX, bobY);

      // Perspective corridor walls expanding as you walk forward
      const openW = w * (0.28 + t * 0.42);
      const openH = h * (0.34 + t * 0.38);
      const ox = cx - openW * 0.5;
      const oy = cy - openH * 0.48;

      // Ceiling & Floor
      ctx.fillStyle = '#070a0f';
      ctx.fillRect(-20, -20, w + 40, h + 40);

      // Left wall
      ctx.fillStyle = '#10151d';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(ox, oy); ctx.lineTo(ox, oy + openH); ctx.lineTo(0, h);
      ctx.closePath(); ctx.fill();

      // Right wall
      ctx.fillStyle = '#0d1219';
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(ox + openW, oy); ctx.lineTo(ox + openW, oy + openH); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      // Floorboards perspective
      ctx.fillStyle = '#121010';
      ctx.beginPath();
      ctx.moveTo(0, h); ctx.lineTo(ox, oy + openH); ctx.lineTo(ox + openW, oy + openH); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      // Moonlight doorway ahead into the dark living room
      const roomGrad = ctx.createRadialGradient(cx, oy + openH * 0.55, 8, cx, oy + openH * 0.55, openW * 0.85);
      roomGrad.addColorStop(0, 'rgba(135,175,205,0.28)');
      roomGrad.addColorStop(1, 'rgba(5,8,12,0.95)');
      ctx.fillStyle = roomGrad;
      ctx.fillRect(ox, oy, openW, openH);

      // Silhouette of distant high-backed chair waiting inside room
      const chW = openW * 0.28;
      const chH = openH * 0.44;
      ctx.fillStyle = '#040608';
      ctx.fillRect(cx - chW * 0.5, oy + openH - chH, chW, chH);

      ctx.restore();
      return;
    }

    // Scene 3 (9.6s - 21.0s): Dark Living Room -> Chair Spins Around -> Counterpart Cliffhanger
    const roomT = elapsed - 9.6;
    const stepIn = Math.min(1, roomT / 3.2);
    const zoom = 1 + stepIn * 0.16;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);

    // Dark living room interior
    ctx.fillStyle = '#06080c';
    ctx.fillRect(0, 0, w, h);

    // Window blinds moonlight slats on left wall & floor
    const moonGrad = ctx.createRadialGradient(w * 0.18, h * 0.25, 10, cx, cy, Math.max(w, h) * 0.72);
    moonGrad.addColorStop(0, 'rgba(145,185,220,0.22)');
    moonGrad.addColorStop(0.55, 'rgba(40,62,82,0.12)');
    moonGrad.addColorStop(1, 'rgba(2,4,6,0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(155,195,225,0.08)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(w * 0.06, h * 0.16 + i * 24, w * 0.22, 9);
    }

    // Floor horizon
    ctx.fillStyle = '#0b0d12';
    ctx.fillRect(0, h * 0.68, w, h * 0.34);

    // Chair swivel timing: holds facing away until 13.8s, spins smoothly 13.8s -> 17.2s
    const swivel = Math.max(0, Math.min(1, (elapsed - 13.8) / 3.4));
    const ease = swivel < 0.5 ? 2 * swivel * swivel : 1 - Math.pow(-2 * swivel + 2, 2) / 2;
    const rotCos = Math.cos(ease * Math.PI); // 1 (back) -> 0 (side) -> -1 (front)
    const facingFront = ease > 0.5;
    const scaleX = Math.max(0.28, Math.abs(rotCos));

    const chairW = Math.min(w * 0.44, 175) * scaleX;
    const chairH = Math.min(h * 0.44, 215);
    const chairTop = cy - chairH * 0.38;

    // Chair shadow on floor
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, chairTop + chairH + 40, Math.min(w * 0.28, 110), 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swivel pedestal
    ctx.fillStyle = '#0e1319';
    ctx.fillRect(cx - 8, chairTop + chairH - 4, 16, 44);
    ctx.fillRect(cx - 46, chairTop + chairH + 34, 92, 9);

    // High-backed leather armchair
    ctx.fillStyle = facingFront ? '#0d1218' : '#141b22';
    ctx.strokeStyle = 'rgba(150,190,220,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - chairW * 0.5, chairTop, chairW, chairH, 18);
    else ctx.rect(cx - chairW * 0.5, chairTop, chairW, chairH);
    ctx.fill();
    ctx.stroke();

    // Armrests
    const armW = Math.min(w * 0.52, 206) * Math.max(0.45, Math.abs(rotCos));
    ctx.fillStyle = '#11171f';
    ctx.fillRect(cx - armW * 0.5 - 10, chairTop + chairH * 0.60, 16, chairH * 0.34);
    ctx.fillRect(cx + armW * 0.5 - 6, chairTop + chairH * 0.60, 16, chairH * 0.34);

    // Seated Counterpart
    const headR = Math.min(w * 0.088, 34);
    const headY = chairTop + chairH * 0.33;
    const shoulderW = Math.min(w * 0.36, 146) * Math.max(0.45, Math.abs(rotCos));

    if (!facingFront) {
      ctx.fillStyle = '#070a0e';
      ctx.beginPath();
      ctx.arc(cx, headY - 12, headR * 0.76, Math.PI, Math.PI * 2);
      ctx.fill();
    } else {
      const revealA = Math.max(0, Math.min(1, (ease - 0.5) * 2));
      // Shoulders & jacket
      ctx.fillStyle = '#0c1118';
      ctx.beginPath();
      ctx.ellipse(cx, headY + headR * 2.15, shoulderW * 0.5, headR * 1.45, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Head silhouette
      ctx.fillStyle = '#141b24';
      ctx.beginPath();
      ctx.ellipse(cx, headY, headR * 0.82, headR, 0, 0, Math.PI * 2);
      ctx.fill();

      // Half-shadow moonlight across left side of face
      const faceG = ctx.createLinearGradient(cx - headR, headY - headR, cx + headR * 0.4, headY + headR);
      faceG.addColorStop(0, 'rgba(175,215,245,' + (0.42 * revealA).toFixed(2) + ')');
      faceG.addColorStop(0.55, 'rgba(18,26,34,0)');
      ctx.fillStyle = faceG;
      ctx.beginPath();
      ctx.ellipse(cx, headY, headR * 0.82, headR, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes catching moonlight in the dark
      if (revealA > 0.35) {
        const ea = Math.min(1, (revealA - 0.35) * 1.6);
        ctx.fillStyle = 'rgba(215,240,255,' + (0.85 * ea).toFixed(2) + ')';
        ctx.fillRect(cx - headR * 0.36, headY - 4, 8, 3);
        ctx.fillRect(cx + headR * 0.14, headY - 4, 8, 3);
      }

      // Faint crimson neural implant scar at temple
      if (revealA > 0.55) {
        const sa = (revealA - 0.55) * 2;
        ctx.strokeStyle = 'rgba(255,95,102,' + (0.78 * sa).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + headR * 0.60, headY - 2);
        ctx.lineTo(cx + headR * 0.82, headY + 6);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  S.renderBattlefield = renderBattlefield;
  S.renderMinimap = renderMinimap;
  S.renderStinger = renderStinger;
})(typeof window !== 'undefined' ? window : globalThis);
