// Signal 031 · Part V prototype — Canvas 2D display.
function drawFrame(ctx, s, cam, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2 - cam.x, h / 2 - cam.y);

  // Tiles.
  for (let y = 0; y < MAP.h; y++) {
    for (let x = 0; x < MAP.w; x++) {
      const t = MAP.tiles[y][x];
      const px = x * TILE, py = y * TILE;
      if (t === 1) ctx.fillStyle = '#1a2e34';
      else if (t === 2) ctx.fillStyle = '#0c3a48';
      else if (t === 3) ctx.fillStyle = '#2a4038';
      else if (t === 4) ctx.fillStyle = '#3a2a1a';
      else ctx.fillStyle = '#122428';
      ctx.fillRect(px, py, TILE, TILE);
      if (t === 1) {
        ctx.strokeStyle = '#0a161a';
        ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
      }
      if (t === 2) {
        ctx.fillStyle = '#14586a';
        ctx.fillRect(px + 4, py + 6, 10, 3);
        ctx.fillRect(px + 16, py + 16, 8, 2);
      }
    }
  }

  // Sight cones (only if player can observe them — always shown in prototype for readability).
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
  cone(s.guard.x, s.guard.y, s.guard.face, 168, 0.42, 'rgba(255,90,50,0.13)');
  cone(s.camera.x, s.camera.y, s.camera.angle, 190, 0.55, 'rgba(145,225,202,0.12)');

  // Lamp.
  if (!s.lamp.used) {
    ctx.fillStyle = '#ffc071';
    ctx.beginPath();
    ctx.arc(s.lamp.x, s.lamp.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Checkpoint door.
  ctx.fillStyle = '#ff7e42';
  ctx.fillRect(s.door.x - 8, s.door.y - 12, 16, 22);
  ctx.fillStyle = '#fff0cf';
  ctx.font = '10px monospace';
  ctx.fillText('DOOR', s.door.x - 12, s.door.y - 16);

  // Guard.
  ctx.fillStyle = s.guard.state === 'alert' ? '#ff5a32' : '#d9e6d8';
  ctx.fillRect(s.guard.x - 7, s.guard.y - 9, 14, 18);
  ctx.fillStyle = '#ff5a32';
  ctx.fillRect(s.guard.x - 5, s.guard.y - 11, 10, 4);

  // Camera body.
  ctx.fillStyle = '#91e1ca';
  ctx.fillRect(s.camera.x - 6, s.camera.y - 5, 12, 10);

  // Player.
  ctx.fillStyle = s.player.crouch ? '#ffaf75' : '#fff0cf';
  ctx.beginPath();
  ctx.arc(s.player.x, s.player.y, s.player.crouch ? 6 : 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a32';
  ctx.fillRect(s.player.x - 3, s.player.y - 2, 6, 3);

  ctx.restore();
}

if (typeof module !== 'undefined') module.exports = { drawFrame };
