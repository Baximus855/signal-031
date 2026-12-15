(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};

  function updateHud(state, radarCanvas, modeLabel) {
    const susVal = document.getElementById('susVal');
    const susLabel = document.getElementById('susLabel');
    const susDot = document.getElementById('susDot');
    const radarWrap = document.getElementById('radarWrap');
    const gearBar = document.getElementById('gearBar');
    const caption = document.getElementById('caption');
    const actBtn = document.getElementById('act');
    const crouchBtn = document.getElementById('crouch');
    const modeTag = document.getElementById('modeTag');

    const sus = Math.round(state.suspicion || 0);
    if (susVal) susVal.textContent = String(sus);
    if (modeTag && modeLabel) modeTag.textContent = modeLabel;

    let label = 'CLEAR', cls = '';
    if (state.lost || sus >= 75) { label = 'ALERT'; cls = 'alert'; }
    else if (state.spotted || sus >= 30) { label = 'CAUTION'; cls = 'warn'; }
    if (susLabel) susLabel.textContent = label;
    if (susDot) susDot.className = cls;
    if (radarWrap) radarWrap.className = cls;

    const p = state.stage.player;
    const totalDocs = state.stage.dossiers ? state.stage.dossiers.length : 0;
    if (gearBar) {
      gearBar.textContent = `WRENCH:${p.hasWrench ? 'YES' : 'NO'} · GUN:${p.hasWeapon ? p.ammo : 'NO'} · DOCS:${p.intelCount}/${totalDocs}`;
    }
    if (caption) caption.textContent = state.stage.caption || '';
    if (crouchBtn) crouchBtn.textContent = p.crouch ? 'STAND' : 'CROUCH';

    if (actBtn && S.sim && typeof S.sim.getNearbyPrompt === 'function') {
      const pr = S.sim.getNearbyPrompt(state);
      actBtn.textContent = pr.label;
      actBtn.className = pr.ready ? 'ready' : 'prim';
    }

    if (radarCanvas && radarCanvas.getContext) {
      const rctx = radarCanvas.getContext('2d');
      if (!rctx) return;
      const rw = radarCanvas.width, rh = radarCanvas.height, st = state.stage;
      rctx.fillStyle = '#041418'; rctx.fillRect(0, 0, rw, rh);
      const sx = rw / st.w, sy = rh / st.h;
      for (let y = 0; y < st.h; y++) {
        for (let x = 0; x < st.w; x++) {
          const t = st.tiles[y][x];
          if (t === 1) { rctx.fillStyle = '#25525c'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
          else if (t === 2) { rctx.fillStyle = '#245e42'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
          else if (t === 3) { rctx.fillStyle = '#62a4a8'; rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); }
        }
      }
      if (st.wrench && !st.wrench.taken) { rctx.fillStyle = '#5ef2dc'; rctx.fillRect(st.wrench.x * sx, st.wrench.y * sy, 6, 6); }
      if (st.weaponCache && !st.weaponCache.taken) { rctx.fillStyle = '#f4a83d'; rctx.fillRect(st.weaponCache.x * sx, st.weaponCache.y * sy, 6, 6); }
      for (const doc of st.dossiers) {
        if (!doc.read) { rctx.fillStyle = '#5af58b'; rctx.fillRect(doc.x * sx, doc.y * sy, 6, 6); }
      }
      if (st.terminal) { rctx.fillStyle = '#ffbc42'; rctx.fillRect(st.terminal.x * sx, st.terminal.y * sy, Math.max(6, sx), Math.max(6, sy)); }
      for (const g of st.guards) {
        if (g.mode === 'stunned') continue;
        if (g.mode !== 'reading') {
          rctx.fillStyle = g.mode === 'investigate' ? 'rgba(255,165,60,.38)' : 'rgba(240,76,60,.34)';
          rctx.beginPath();
          rctx.moveTo(g.x * sx, g.y * sy);
          rctx.arc(g.x * sx, g.y * sy, 4.2 * sx, g.face - 0.48, g.face + 0.48);
          rctx.closePath(); rctx.fill();
        }
        rctx.fillStyle = g.mode === 'reading' ? '#f6d25a' : '#ff5642';
        rctx.fillRect(g.x * sx - 3, g.y * sy - 3, 6, 6);
      }
      rctx.fillStyle = '#d9fff8';
      rctx.fillRect(p.x * sx - 3, p.y * sy - 3, 6, 6);
    }
  }

  const api = { updateHud };
  S.hud = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
