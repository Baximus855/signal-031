function updateHud(state, radarCanvas) {
  const susVal = document.getElementById('susVal');
  const susLabel = document.getElementById('susLabel');
  const susDot = document.getElementById('susDot');
  const gearBar = document.getElementById('gearBar');
  const caption = document.getElementById('caption');

  const sus = Math.round(state.suspicion || 0);
  if (susVal) susVal.textContent = String(sus);

  let label = 'CLEAR';
  let dotClass = '';
  if (state.lost || sus >= 80) {
    label = 'ALERT';
    dotClass = 'alert';
  } else if (state.spotted || sus >= 35) {
    label = 'SUSPICIOUS';
    dotClass = 'warn';
  }

  if (susLabel) susLabel.textContent = label;
  if (susDot) susDot.className = dotClass;

  const p = state.stage.player;
  const wLabel = p.hasWrench ? 'YES' : 'NO';
  const gLabel = p.hasWeapon ? `YES(${p.ammo})` : 'NO';
  if (gearBar) {
    gearBar.textContent = `WRENCH:${wLabel} · GUN:${gLabel} · MAG:${p.mags}`;
  }
  if (caption) {
    caption.textContent = state.stage.caption || '';
  }

  if (radarCanvas && radarCanvas.getContext) {
    const rctx = radarCanvas.getContext('2d');
    const rw = radarCanvas.width;
    const rh = radarCanvas.height;
    const st = state.stage;
    rctx.fillStyle = '#051015';
    rctx.fillRect(0, 0, rw, rh);

    const sx = rw / st.w;
    const sy = rh / st.h;
    for (let y = 0; y < st.h; y++) {
      for (let x = 0; x < st.w; x++) {
        const t = st.tiles[y][x];
        if (t === 1) {
          rctx.fillStyle = '#2d4952';
          rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
        } else if (t === 2) {
          rctx.fillStyle = '#3c6e52';
          rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
        } else if (t === 3) {
          rctx.fillStyle = '#689296';
          rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
        }
      }
    }

    if (st.wrench && !st.wrench.taken) {
      rctx.fillStyle = '#6ec4b4';
      rctx.fillRect((st.wrench.x + 0.3) * sx, (st.wrench.y + 0.3) * sy, 3, 3);
    }
    if (st.weaponCache && !st.weaponCache.taken) {
      rctx.fillStyle = '#e89f42';
      rctx.fillRect((st.weaponCache.x + 0.3) * sx, (st.weaponCache.y + 0.3) * sy, 3, 3);
    }
    if (st.terminal) {
      rctx.fillStyle = '#f0a642';
      rctx.fillRect(st.terminal.x * sx, st.terminal.y * sy, Math.max(3, sx), Math.max(3, sy));
    }
    for (const dm of st.droppedMags) {
      rctx.fillStyle = '#f282a8';
      rctx.fillRect(dm.x * sx - 1.5, dm.y * sy - 1.5, 3, 3);
    }
    for (const g of st.guards) {
      rctx.fillStyle = g.mode === 'reading' ? '#f2c35c' : '#e0583c';
      rctx.fillRect(g.x * sx - 2, g.y * sy - 2, 4, 4);
    }
    rctx.fillStyle = '#fff0b8';
    rctx.fillRect(p.x * sx - 2, p.y * sy - 2, 4, 4);
  }
}

if (typeof module !== 'undefined') {
  module.exports = { updateHud };
}
