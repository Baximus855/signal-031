(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  function getViewportTransform(canvasW, canvasH, mapW, mapH) {
    const scale = Math.min(canvasW / mapW, canvasH / mapH);
    const ox = (canvasW - mapW * scale) * 0.5;
    const oy = (canvasH - mapH * scale) * 0.5;
    return { scale, ox, oy };
  }

  function screenToMap(sx, sy, canvasW, canvasH, mapW, mapH) {
    const t = getViewportTransform(canvasW, canvasH, mapW, mapH);
    return {
      x: (sx - t.ox) / t.scale,
      y: (sy - t.oy) / t.scale
    };
  }

  function renderTactical(ctx, w, h, st, timeSec) {
    ctx.clearRect(0, 0, w, h);
    const isSever = st.endingPhase === 'sever';
    const isRemain = st.endingPhase === 'remain';

    ctx.fillStyle = isRemain ? '#0b0406' : '#050c11';
    ctx.fillRect(0, 0, w, h);

    const tr = getViewportTransform(w, h, st.width, st.height);
    ctx.save();
    ctx.translate(tr.ox, tr.oy);
    ctx.scale(tr.scale, tr.scale);

    // Tactical phosphor grid
    ctx.strokeStyle = isRemain ? 'rgba(180,45,55,0.14)' : (isSever ? 'rgba(130,150,155,0.09)' : 'rgba(60,180,165,0.12)');
    ctx.lineWidth = 1;
    for (let x = 0; x <= st.width; x += 76) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, st.height);
      ctx.stroke();
    }
    for (let y = 0; y <= st.height; y += 76) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(st.width, y);
      ctx.stroke();
    }

    // Subtle radar sweep from Uplink
    if (!isSever) {
      const base = st.nodes[0];
      const sweepR = ((timeSec * 90) % 720);
      ctx.strokeStyle = isRemain ? 'rgba(255,80,88,0.14)' : 'rgba(98,240,200,0.10)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(base.x, base.y, sweepR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Network links between relays
    for (const pair of st.links) {
      const a = st.nodes.find(n => n.id === pair[0]);
      const b = st.nodes.find(n => n.id === pair[1]);
      if (!a || !b) continue;
      const bothPlayer = a.owner === 'player' && b.owner === 'player';
      ctx.save();
      ctx.setLineDash(bothPlayer ? [] : [8, 8]);
      ctx.strokeStyle = isSever
        ? 'rgba(140,155,160,0.22)'
        : isRemain
          ? 'rgba(255,75,85,0.55)'
          : bothPlayer
            ? 'rgba(98,240,200,0.55)'
            : 'rgba(120,165,180,0.24)';
      ctx.lineWidth = bothPlayer ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    // Move order markers
    for (const m of st.moveMarkers) {
      const alpha = m.ttl / m.maxTtl;
      ctx.strokeStyle = 'rgba(98,240,200,' + (alpha * 0.85).toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 10 + (1 - alpha) * 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Signal Pulses
    for (const p of st.pulses) {
      const alpha = p.ttl / p.maxTtl;
      ctx.strokeStyle = 'rgba(105,220,255,' + (alpha * 0.85).toFixed(2) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Nodes (Uplink, Relays, Anchor Spire)
    for (const n of st.nodes) {
      let stroke = '#587886';
      let fill = '#0b1922';
      if (isSever) {
        stroke = '#6d7a80';
        fill = '#101518';
      } else if (isRemain) {
        stroke = '#ff5c66';
        fill = '#24090d';
      } else if (n.owner === 'player') {
        stroke = '#62f0c8';
        fill = '#0f2f2b';
      } else if (n.owner === 'open') {
        stroke = '#ffc45c';
        fill = '#2c200b';
      } else if (n.owner === 'resistance') {
        stroke = '#ff7b5c';
        fill = '#26120e';
      }

      // Outer pulse ring on Anchor Spire when open
      if (n.isSpire && n.owner === 'open' && !isSever && !isRemain) {
        const pr = n.r + 10 + Math.sin(timeSec * 5) * 6;
        ctx.strokeStyle = 'rgba(255,196,92,0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, pr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Node base circle
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Capture progress arc
      if (n.owner === 'resistance' && n.capture > 0) {
        ctx.strokeStyle = '#62f0c8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n.capture);
        ctx.stroke();
      }

      // Inner glyph
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
      ctx.fill();

      // Label
      const label = st.truthLevel >= 1 ? n.humanLabel : n.rawLabel;
      ctx.font = 'bold 14px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isSever ? '#8a989e' : '#e4f3f9';
      ctx.fillText(label, n.x, n.y + n.r + 20);

      let sub = '';
      if (isSever) sub = 'LINK SEVERED';
      else if (isRemain) sub = 'COMPLIANT';
      else if (n.isBase) sub = 'BANDWIDTH ONLINE';
      else if (n.isSpire) sub = n.owner === 'open' ? 'WEAPONS COLD · TAP TO ENTER' : 'FIREWALL LOCKED';
      else sub = n.owner === 'player' ? 'RELAY LOCKED' : ('CAPTURE ' + Math.round(n.capture * 100) + '%');

      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.fillStyle = stroke;
      ctx.fillText(sub, n.x, n.y + n.r + 35);
    }

    // Fire beams
    for (const b of st.beams) {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }

    // Units
    for (const u of st.units) {
      if (u.hp <= 0) continue;
      const isPlayer = u.team === 'player';
      const isSelected = isPlayer && (st.selected === 'all' || st.selected === u.role);

      if (isSelected) {
        ctx.strokeStyle = 'rgba(98,240,200,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(u.x, u.y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (isPlayer) {
        const col = u.role === 'signal' ? '#69c8ff' : (u.role === 'breach' ? '#ffd073' : '#62f0c8');
        ctx.fillStyle = isSever ? '#8a989e' : (isRemain ? '#ff5c66' : col);
        ctx.beginPath();
        if (u.role === 'vanguard') {
          ctx.moveTo(u.x, u.y - 12);
          ctx.lineTo(u.x + 12, u.y);
          ctx.lineTo(u.x, u.y + 12);
          ctx.lineTo(u.x - 12, u.y);
          ctx.closePath();
        } else if (u.role === 'signal') {
          ctx.arc(u.x, u.y, 10, 0, Math.PI * 2);
        } else {
          ctx.moveTo(u.x, u.y - 13);
          ctx.lineTo(u.x + 12, u.y + 10);
          ctx.lineTo(u.x, u.y + 4);
          ctx.lineTo(u.x - 12, u.y + 10);
          ctx.closePath();
        }
        ctx.fill();
      } else {
        const cold = st.weaponsCold;
        ctx.fillStyle = cold ? '#8cb6cc' : (u.stun > 0 ? '#77c8ff' : (u.role === 'jammer' ? '#ffb347' : '#ff685c'));
        ctx.beginPath();
        ctx.moveTo(u.x, u.y - 11);
        ctx.lineTo(u.x + 11, u.y + 9);
        ctx.lineTo(u.x - 11, u.y + 9);
        ctx.closePath();
        ctx.fill();

        const tag = cold ? 'WEAPONS COLD' : (st.truthLevel >= 1 ? u.humanCallsign : u.rawCallsign);
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = cold ? '#a4d3ea' : '#ffd5cc';
        ctx.fillText(tag, u.x, u.y + 22);
      }

      // Compact HP bar
      const pct = Math.max(0, Math.min(1, u.hp / u.maxHp));
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(u.x - 14, u.y - 21, 28, 4);
      ctx.fillStyle = isPlayer ? '#62f0c8' : (st.weaponsCold ? '#8cb6cc' : '#ff685c');
      ctx.fillRect(u.x - 14, u.y - 21, 28 * pct, 4);
    }

    ctx.restore();
  }

  function renderStinger(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020406';
    ctx.fillRect(0, 0, w, h);

    const boot = Math.max(0, Math.min(1, (elapsed - 0.5) / 1.1));
    if (boot <= 0) return;

    const cx = w * 0.5;
    const cy = h * 0.52;

    // Dim bunker wall glow from monitors
    const grad = ctx.createRadialGradient(cx, h * 0.28, 12, cx, h * 0.45, Math.max(w, h) * 0.65);
    grad.addColorStop(0, 'rgba(65,200,155,' + (0.20 * boot).toFixed(3) + ')');
    grad.addColorStop(0.55, 'rgba(15,48,42,' + (0.14 * boot).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(2,4,6,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Bank of three CRT monitors at top
    const monW = Math.min(w * 0.25, 118);
    const monH = monW * 0.62;
    const monY = h * 0.14;
    const offsets = [-monW * 1.18, 0, monW * 1.18];

    for (let i = 0; i < 3; i++) {
      const mx = cx + offsets[i] - monW * 0.5;
      ctx.fillStyle = '#071411';
      ctx.strokeStyle = 'rgba(98,240,200,' + (0.45 * boot).toFixed(2) + ')';
      ctx.lineWidth = 1.5;
      ctx.fillRect(mx, monY, monW, monH);
      ctx.strokeRect(mx, monY, monW, monH);

      // Oscilloscope carrier wave (spikes at 4.6s)
      const spike = elapsed >= 4.6 ? Math.max(0.25, Math.sin((elapsed - 4.6) * 14) * 0.8 + 0.9) : 0.22;
      ctx.strokeStyle = i === 1 && elapsed >= 4.6 ? '#ff6c72' : '#62f0c8';
      ctx.lineWidth = i === 1 ? 2 : 1.3;
      ctx.beginPath();
      for (let px = 4; px < monW - 4; px += 4) {
        const norm = px / monW;
        const env = Math.sin(norm * Math.PI);
        const amp = (i === 1 ? monH * 0.34 * spike : monH * 0.16) * env;
        const yOff = Math.sin(norm * 20 + elapsed * (5 + i * 2)) * amp;
        const py = monY + monH * 0.5 + yOff;
        if (px === 4) ctx.moveTo(mx + px, py);
        else ctx.lineTo(mx + px, py);
      }
      ctx.stroke();
    }

    // Desk edge silhouette
    ctx.fillStyle = '#070c10';
    ctx.fillRect(0, monY + monH + 14, w, 12);

    // Swivel chair & Counterpart reveal (1.9s -> 4.3s smooth 180-degree swivel)
    const swivel = Math.max(0, Math.min(1, (elapsed - 1.9) / 2.4));
    const ease = swivel < 0.5 ? 2 * swivel * swivel : 1 - Math.pow(-2 * swivel + 2, 2) / 2;
    // Perspective width shrinks slightly at 90 degrees (side profile) then opens facing front
    const rotCos = Math.cos(ease * Math.PI); // 1 (back) -> 0 (side) -> -1 (front)
    const facingFront = ease > 0.5;
    const chairScaleX = Math.max(0.32, Math.abs(rotCos));
    const chairW = Math.min(w * 0.42, 170) * chairScaleX;
    const chairH = Math.min(h * 0.42, 215);
    const chairTop = cy - chairH * 0.38;

    // Chair pedestal
    ctx.fillStyle = '#0a1116';
    ctx.fillRect(cx - 8, chairTop + chairH, 16, 46);
    ctx.fillRect(cx - 46, chairTop + chairH + 38, 92, 10);

    // High-backed command chair
    ctx.fillStyle = facingFront ? '#0c151b' : '#121d24';
    ctx.strokeStyle = 'rgba(98,240,200,' + (0.28 * boot).toFixed(2) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - chairW * 0.5, chairTop, chairW, chairH, 18);
    ctx.fill();
    ctx.stroke();

    // Armrests
    const armW = Math.min(w * 0.50, 200) * Math.max(0.45, Math.abs(rotCos));
    ctx.fillStyle = '#0f1a20';
    ctx.fillRect(cx - armW * 0.5 - 10, chairTop + chairH * 0.62, 16, chairH * 0.32);
    ctx.fillRect(cx + armW * 0.5 - 6, chairTop + chairH * 0.62, 16, chairH * 0.32);

    // Figure seated inside chair
    const headR = Math.min(w * 0.085, 34);
    const headY = chairTop + chairH * 0.32;
    const shoulderW = Math.min(w * 0.34, 138) * Math.max(0.45, Math.abs(rotCos));

    if (!facingFront) {
      // Back of head / shoulders hidden behind chair backrest
      ctx.fillStyle = '#070b0f';
      ctx.beginPath();
      ctx.arc(cx, headY - 12, headR * 0.78, Math.PI, Math.PI * 2);
      ctx.fill();
    } else {
      const revealAlpha = Math.max(0, Math.min(1, (ease - 0.5) * 2));
      // Shoulders & tactical collar
      ctx.fillStyle = '#0b141a';
      ctx.beginPath();
      ctx.ellipse(cx, headY + headR * 2.1, shoulderW * 0.5, headR * 1.45, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Head silhouette with phosphor rim lighting
      ctx.fillStyle = '#122026';
      ctx.beginPath();
      ctx.ellipse(cx, headY, headR * 0.82, headR, 0, 0, Math.PI * 2);
      ctx.fill();

      // Monitor phosphor highlight across upper face
      const faceGrad = ctx.createLinearGradient(cx - headR, headY - headR, cx + headR, headY + headR);
      faceGrad.addColorStop(0, 'rgba(98,240,200,' + (0.38 * revealAlpha).toFixed(2) + ')');
      faceGrad.addColorStop(0.6, 'rgba(18,32,38,0)');
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.ellipse(cx, headY, headR * 0.82, headR, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes catching the green CRT glow
      if (revealAlpha > 0.35) {
        const eyeA = Math.min(1, (revealAlpha - 0.35) * 1.6);
        ctx.fillStyle = 'rgba(145,255,224,' + (0.85 * eyeA).toFixed(2) + ')';
        ctx.fillRect(cx - headR * 0.36, headY - 4, 8, 3);
        ctx.fillRect(cx + headR * 0.14, headY - 4, 8, 3);
      }

      // Faint neural implant scar glow behind left temple
      if (revealAlpha > 0.55) {
        const scarA = (revealAlpha - 0.55) * 2;
        ctx.strokeStyle = 'rgba(255,108,114,' + (0.75 * scarA).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + headR * 0.62, headY - 2);
        ctx.lineTo(cx + headR * 0.84, headY + 6);
        ctx.stroke();
      }
    }
  }

  S.getViewportTransform = getViewportTransform;
  S.screenToMap = screenToMap;
  S.renderTactical = renderTactical;
  S.renderStinger = renderStinger;
})(typeof window !== 'undefined' ? window : globalThis);
