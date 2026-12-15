(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};

  function buildObjectivesHtml(state) {
    const idx = state.stageIndex || 0;
    const p = state.stage.player;
    const breakerDone = Boolean((idx === 2 && state.stage.breaker && state.stage.breaker.broken) || idx > 2);
    const hubDone = Boolean((idx === 3 && state.stage.neuralHub && state.stage.neuralHub.linked) || state.won);
    const stages = [
      {
        title: 'STAGE 1 : SHORE BREAKWATER',
        status: idx > 0 ? 'done' : 'active',
        items: [
          { text: 'Grab the wrench on the west dock (run over to pick up)', done: p.hasWrench || idx > 0 },
          { text: 'Toss a decoy on the run, sneak behind to BREAK NECK, and hide bodies in hedges', done: idx > 0 },
          { text: 'Breach the NE Shore Bulkhead', done: idx > 0 }
        ]
      },
      {
        title: 'STAGE 2 : OUTER SECURITY YARD',
        status: idx > 1 ? 'done' : (idx === 1 ? 'active' : 'locked'),
        items: [
          { text: 'Crouch past the SE sleeping sentry to scavenge the sidearm', done: p.hasWeapon || idx > 1 },
          { text: 'Find Dossier 1 (Border Pacification Directive) in the NW guardhouse', done: p.intelCount >= 1 || idx > 1 },
          { text: 'Exit through the NE Inner Blast Door', done: idx > 1 }
        ]
      },
      {
        title: 'STAGE 3 : BUNKER RECORDS WING',
        status: idx > 2 ? 'done' : (idx === 2 ? 'active' : 'locked'),
        items: [
          { text: 'Shoot the red Vault Breaker to blow open the NW Blast Gate', done: breakerDone },
          { text: 'Snatch Dossier 2 (Project ONYX File) and sprint to the west cover', done: p.intelCount >= 2 || idx > 2 },
          { text: 'Board the NE Core Security Lift', done: idx > 2 }
        ]
      },
      {
        title: 'STAGE 4 : NEURAL HUB & RELAY CORE',
        status: state.won ? 'done' : (idx === 3 ? 'active' : 'locked'),
        items: [
          { text: 'Link the East Neural Hub to drop the firewall', done: hubDone },
          { text: 'Run Needle-Point.wav at the North Relay Terminal', done: Boolean(state.won) }
        ]
      }
    ];
    return stages.map(s => {
      const tag = s.status === 'done' ? 'DONE' : (s.status === 'active' ? 'ACTIVE' : 'NEXT');
      const lis = s.items.map(it => `<li class="${it.done ? 'done' : ''}">${it.text}</li>`).join('');
      return `<div class="objStage ${s.status}"><div class="objHead"><span>${s.title}</span><span class="objTag ${s.status}">${tag}</span></div><ul class="objItems">${lis}</ul></div>`;
    }).join('');
  }

  function renderObjectives(state) {
    const html = buildObjectivesHtml(state);
    const titleList = document.getElementById('titleObjList');
    const liveList = document.getElementById('liveObjList');
    if (titleList) titleList.innerHTML = html;
    if (liveList) liveList.innerHTML = html;
  }

  function updateHud(state, radarCanvas, modeLabel) {
    const stageTag = document.getElementById('stageTag');
    const diffTag = document.getElementById('diffTag');
    const modeTag = document.getElementById('modeTag');
    const hpFill = document.getElementById('hpFill');
    const hpVal = document.getElementById('hpVal');
    const alertBadge = document.getElementById('alertBadge');
    const radarWrap = document.getElementById('radarWrap');
    const gearBar = document.getElementById('gearBar');
    const caption = document.getElementById('caption');
    const actBtn = document.getElementById('act');
    const crouchBtn = document.getElementById('crouch');
    const peekBtn = document.getElementById('peek');
    const flash = document.getElementById('damageFlash');
    const braveNote = document.getElementById('braveNote');
    const codecBar = document.getElementById('codecBar');
    const codecFreq = document.getElementById('codecFreq');
    const codecText = document.getElementById('codecText');

    const st = state.stage, p = st.player, cfg = state.diffCfg || { label: 'EASY', radarCones: true, radarJamEvasion: false };
    if (stageTag) stageTag.textContent = `S${st.index + 1}/${st.totalStages}`;
    if (diffTag) diffTag.textContent = cfg.label;
    if (modeTag && modeLabel) modeTag.textContent = modeLabel;
    if (braveNote) braveNote.style.display = modeLabel === '2D' ? 'block' : 'none';

    if (codecBar) {
      const showCodec = Boolean(state.codec && state.codec.timer > 0 && state.codec.text);
      codecBar.classList.toggle('hidden', !showCodec);
      if (showCodec) {
        if (codecFreq) codecFreq.textContent = state.codec.freq;
        if (codecText) codecText.textContent = state.codec.text;
      }
    }

    const hp = Math.round(p.hp);
    if (hpVal) hpVal.textContent = String(hp);
    if (hpFill) {
      hpFill.style.width = hp + '%';
      hpFill.className = hp <= 30 ? 'low' : (hp <= 60 ? 'mid' : '');
    }
    if (flash) flash.style.opacity = p.hurtTimer > 0 ? String(Math.min(1, p.hurtTimer * 4)) : '0';

    const sweeping = state.hedgeSweepTimer > 0;
    let badgeText = p.draggingGuardId !== null ? 'DRAGGING BODY' : (p.peeking ? (p.inHedge ? 'PEEKING [HEDGE]' : 'PEEKING [EXPOSED]') : (p.inHedge ? (sweeping ? 'HEDGE SWEPT!' : 'HIDDEN [HEDGE]') : 'INFILTRATION'));
    let badgeCls = p.peeking ? (p.inHedge ? 'hiddenCover' : 'caution') : (p.inHedge && !sweeping ? 'hiddenCover' : (sweeping ? 'alert' : ''));
    let radCls = '';
    if (state.alertPhase === 'ALERT') {
      badgeText = `${sweeping ? 'SWEEP' : 'ALERT'} ${state.alertTimer.toFixed(1)}`;
      badgeCls = radCls = 'alert';
    } else if (state.alertPhase === 'EVASION') {
      badgeText = `EVASION ${state.alertTimer.toFixed(1)}`;
      badgeCls = radCls = 'evasion';
    } else if (state.alertPhase === 'CAUTION') {
      badgeText = `CAUTION ${state.alertTimer.toFixed(1)}`;
      badgeCls = radCls = 'caution';
    }
    if (alertBadge) { alertBadge.textContent = badgeText; alertBadge.className = badgeCls; }
    if (radarWrap) radarWrap.className = radCls;

    if (gearBar) {
      gearBar.textContent = `WR:${p.hasWrench ? 'OK' : 'NO'} · GUN:${p.hasWeapon ? p.ammo : 'NO'} · DOCS:${p.intelCount}/2`;
    }
    if (caption) caption.textContent = st.caption || '';
    if (crouchBtn) crouchBtn.textContent = p.crouch ? 'STAND' : 'CROUCH';
    if (peekBtn) peekBtn.classList.toggle('active', Boolean(p.peeking));

    if (actBtn && S.sim && typeof S.sim.getNearbyPrompt === 'function') {
      const pr = S.sim.getNearbyPrompt(state);
      actBtn.textContent = pr.label;
      actBtn.className = pr.style || (pr.ready ? 'ready' : 'prim');
    }

    if (radarCanvas && radarCanvas.getContext) {
      const rctx = radarCanvas.getContext('2d');
      if (!rctx) return;
      const rw = radarCanvas.width, rh = radarCanvas.height;
      const radarJammed = state.alertPhase === 'ALERT' || (cfg.radarJamEvasion && state.alertPhase === 'EVASION');
      rctx.fillStyle = radarJammed ? '#240808' : '#050b0e';
      rctx.fillRect(0, 0, rw, rh);
      if (radarJammed) {
        rctx.fillStyle = state.alertPhase === 'ALERT' ? 'rgba(255,68,54,0.85)' : 'rgba(245,139,56,0.85)';
        rctx.fillRect(14, rh * 0.36, rw - 28, 36);
        rctx.fillStyle = '#0c0404';
        rctx.font = 'bold 20px monospace';
        rctx.textAlign = 'center';
        rctx.fillText('JAMMED', rw * 0.5, rh * 0.36 + 25);
        return;
      }
      const sx = rw / st.w, sy = rh / st.h;
      for (let y = 0; y < st.h; y++) {
        for (let x = 0; x < st.w; x++) {
          const t = st.tiles[y][x];
          if (t === 1 || t === 4) { rctx.fillStyle = '#28404b'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
          else if (t === 2) { rctx.fillStyle = '#1f593b'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
          else if (t === 3) { rctx.fillStyle = '#5a8e94'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
          else if (t === 6) { rctx.fillStyle = '#48f2b8'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
          else if (t === 7) { rctx.fillStyle = '#ff4c3b'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
        }
      }
      if (st.wrench && !st.wrench.taken) { rctx.fillStyle = '#5ef2dc'; rctx.fillRect(st.wrench.x * sx, st.wrench.y * sy, 6, 6); }
      if (st.weaponCache && !st.weaponCache.taken) { rctx.fillStyle = '#f4a83d'; rctx.fillRect(st.weaponCache.x * sx, st.weaponCache.y * sy, 6, 6); }
      if (st.breaker && !st.breaker.broken) { rctx.fillStyle = '#ff3b30'; rctx.fillRect(st.breaker.x * sx, st.breaker.y * sy, 7, 7); }
      for (const doc of st.dossiers) if (!doc.read) { rctx.fillStyle = '#5af58b'; rctx.fillRect(doc.x * sx, doc.y * sy, 6, 6); }
      if (st.neuralHub && !st.neuralHub.linked) { rctx.fillStyle = '#3cb4ff'; rctx.fillRect(st.neuralHub.x * sx, st.neuralHub.y * sy, 7, 7); }
      if (st.terminal) { rctx.fillStyle = '#ffbc42'; rctx.fillRect(st.terminal.x * sx, st.terminal.y * sy, 7, 7); }
      for (const g of st.guards) {
        if (g.mode === 'stunned') continue;
        if (g.mode === 'dead') {
          if (!g.bodyHidden) { rctx.fillStyle = '#ff9f43'; rctx.fillRect(g.x * sx - 3, g.y * sy - 3, 6, 6); }
          continue;
        }
        if (cfg.radarCones && g.mode !== 'reading') {
          rctx.fillStyle = g.mode === 'investigate' ? 'rgba(255,165,60,.4)' : 'rgba(240,76,60,.36)';
          rctx.beginPath();
          rctx.moveTo(g.x * sx, g.y * sy);
          rctx.arc(g.x * sx, g.y * sy, 4.4 * sx, g.face - 0.5, g.face + 0.5);
          rctx.closePath(); rctx.fill();
        }
        rctx.fillStyle = g.mode === 'reading' ? '#f6d25a' : '#ff5642';
        rctx.fillRect(g.x * sx - 3, g.y * sy - 3, 6, 6);
      }
      rctx.fillStyle = '#eef6fc';
      rctx.fillRect(p.x * sx - 3, p.y * sy - 3, 6, 6);
    }
  }

  const api = { updateHud, renderObjectives, buildObjectivesHtml };
  S.hud = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
