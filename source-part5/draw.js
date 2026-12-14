// Signal 031 · Part V — pixel-art third-person draw. Palette matched to Part II lighthouse.
// Night teals, cream, orange accents. Crisp pixels, no smoothing.
function drawFrame(ctx, s, w, h) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);

  // Camera behind the player.
  const back = 96;
  const camX = s.player.x - Math.cos(s.player.face) * back;
  const camY = s.player.y - Math.sin(s.player.face) * back;
  ctx.save();
  ctx.translate(Math.round(w / 2 - camX), Math.round(h / 2 - camY + 48));

  // Tiles with pixel detail.
  for (let y = 0; y < MAP.h; y++) {
    for (let x = 0; x < MAP.w; x++) {
      const t = MAP.tiles[y][x];
      const px = x * TILE, py = y * TILE;
      if (t === 1) {
        ctx.fillStyle = '#0c1e26';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#08161b';
        ctx.fillRect(px + 2, py + 2, TILE - 4, 4);
        ctx.fillStyle = '#122830';
        ctx.fillRect(px + 1, py + TILE - 5, TILE - 2, 3);
      } else if (t === 2) {
        ctx.fillStyle = '#0a2a36';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#145060';
        if ((x + y) % 3 === 0) ctx.fillRect(px + 6, py + 8, 8, 2);
        if ((x + y) % 4 === 1) ctx.fillRect(px + 4, py + 14, 6, 2);
      } else if (t === 3) {
        ctx.fillStyle = '#1a2e28';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#2a4a3e';
        ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);
        ctx.fillStyle = '#1e3a32';
        ctx.fillRect(px + 5, py + 5, 4, 4);
      } else if (t === 4) {
        ctx.fillStyle = '#2c2418';
        ctx.fillRect(px, py, TILE, TILE);
      } else {
        ctx.fillStyle = ((x + y) % 2) ? '#0e1c22' : '#0c181e';
        ctx.fillRect(px, py, TILE, TILE);
        if ((x * 3 + y) % 7 === 0) {
          ctx.fillStyle = '#12242a';
          ctx.fillRect(px + 8, py + 10, 4, 2);
        }
      }
    }
  }

  // Light and guard cones (soft, pixel-friendly).
  function cone(ox, oy, face, range, half, color) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(face);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, range, -half, half);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (s.guard.gapTimer <= 0) cone(s.guard.x, s.guard.y, s.guard.face, 148, 0.46, 'rgba(255,90,50,0.14)');
  s.lights.forEach(L => {
    if (L.on && s.guard.gapTimer <= 0) cone(L.x, L.y, 0, 168, 1.1, 'rgba(255,220,120,0.10)');
  });

  // Box — pixel cardboard.
  function drawBox(x, y) {
    ctx.fillStyle = '#5a4330';
    ctx.fillRect(x - 10, y - 8, 20, 16);
    ctx.fillStyle = '#6a5340';
    ctx.fillRect(x - 8, y - 6, 16, 12);
    ctx.fillStyle = '#4a3828';
    ctx.fillRect(x - 6, y - 4, 12, 3);
    ctx.fillStyle = '#ffedaa';
    ctx.font = '7px monospace';
    ctx.fillText('BOX', x - 7, y - 10);
  }
  drawBox(s.box.x, s.box.y);

  // Mag.
  if (!s.mag.used) {
    ctx.fillStyle = '#cd7550';
    ctx.fillRect(s.mag.x - 4, s.mag.y - 6, 8, 12);
    ctx.fillStyle = '#edb052';
    ctx.fillRect(s.mag.x - 3, s.mag.y - 5, 6, 4);
    ctx.fillStyle = '#ffedaa';
    ctx.font = '6px monospace';
    ctx.fillText('MAG', s.mag.x - 7, s.mag.y - 8);
  }
  if (s.mag.thrown) {
    ctx.fillStyle = '#ff5a32';
    ctx.fillRect(s.mag.thrown.x - 3, s.mag.thrown.y - 5, 6, 10);
    ctx.fillStyle = '#ffedaa';
    ctx.fillText('!', s.mag.thrown.x - 1, s.mag.thrown.y - 7);
  }

  // Sleeper.
  if (!s.sleeper.out) {
    ctx.fillStyle = '#6a8a8a';
    ctx.fillRect(s.sleeper.x - 7, s.sleeper.y - 3, 14, 6);
    ctx.fillStyle = '#8aa';
    ctx.fillRect(s.sleeper.x - 5, s.sleeper.y - 2, 4, 3);
    ctx.fillStyle = '#ffedaa';
    ctx.font = '6px monospace';
    ctx.fillText('ZZZ', s.sleeper.x - 6, s.sleeper.y - 6);
  }

  // Door.
  ctx.fillStyle = s.door.locked ? '#8a4a32' : '#edb052';
  ctx.fillRect(s.door.x - 7, s.door.y - 11, 14, 22);
  ctx.fillStyle = s.door.locked ? '#5a3020' : '#cd7550';
  ctx.fillRect(s.door.x - 5, s.door.y - 9, 10, 18);
  ctx.fillStyle = '#ffedaa';
  ctx.font = '6px monospace';
  ctx.fillText(s.door.locked ? 'LOCK' : 'OPEN', s.door.x - 10, s.door.y - 14);

  // Guard — pixel figure.
  function drawFigure(x, y, face, body, head, crouch) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(face);
    const h = crouch ? 10 : 14;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-5, 6, 10, 3);
    // body
    ctx.fillStyle = body;
    ctx.fillRect(-5, -h / 2 + 2, 10, h - 4);
    // head
    ctx.fillStyle = head;
    ctx.fillRect(-3, -h / 2 - 1, 6, 5);
    // arms
    ctx.fillStyle = body;
    ctx.fillRect(-8, -2, 3, 3);
    ctx.fillRect(5, -2, 3, 3);
    // visor / detail
    ctx.fillStyle = '#ff5a32';
    ctx.fillRect(-2, -h / 2, 4, 2);
    ctx.restore();
  }
  drawFigure(
    s.guard.x, s.guard.y, s.guard.face,
    s.guard.gapTimer > 0 ? '#ffc071' : '#c8ddd4',
    '#8aa',
    false
  );

  // Player.
  if (!s.player.inBox) {
    drawFigure(
      s.player.x, s.player.y, s.player.face,
      s.player.crouch ? '#e09a60' : '#ffedaa',
      '#fff0cf',
      s.player.crouch
    );
  } else {
    drawBox(s.player.x, s.player.y);
  }

  ctx.restore();
}
if (typeof module !== 'undefined') module.exports = { drawFrame };
