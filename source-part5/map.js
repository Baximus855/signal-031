// Signal 031 · Part V — third-person shore. Sequenced lights and guard turns.
// 0 ground, 1 wall, 2 water, 3 cover, 4 door, 5 mag, 6 start, 7 box, 8 sleep.
const TILE = 26;
const MAP = {
  w: 26,
  h: 20,
  tiles: [
    '11111111111111111111111111',
    '1........................1',
    '1..11111........11111....1',
    '1..1...1........1.4.1....1',
    '1..1...1........11111....1',
    '1..11111.................1',
    '1........33..............1',
    '1........33.....111......1',
    '1................1.......1',
    '1....5...........1.......1',
    '1................1..7....1',
    '1......22222222..1.......1',
    '1......2......2..1.......1',
    '1......22222222..........1',
    '1........................1',
    '1..8.....................1',
    '1........................1',
    '1.6......................1',
    '1........................1',
    '11111111111111111111111111'
  ].map(row => row.padEnd(26, '.').slice(0, 26).split('').map(c => ({
    '.': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8
  }[c] || 0)))
};

function findTile(kind) {
  for (let y = 0; y < MAP.h; y++)
    for (let x = 0; x < MAP.w; x++)
      if (MAP.tiles[y][x] === kind) return { x, y };
  return null;
}
function tileAt(x, y) {
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  if (tx < 0 || ty < 0 || tx >= MAP.w || ty >= MAP.h) return 1;
  return MAP.tiles[ty][tx];
}
function blocked(x, y) { return tileAt(x, y) === 1; }
function losClear(ax, ay, bx, by) {
  let x0 = Math.floor(ax / TILE), y0 = Math.floor(ay / TILE);
  const x1 = Math.floor(bx / TILE), y1 = Math.floor(by / TILE);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    if (x0 === x1 && y0 === y1) return true;
    const t = MAP.tiles[y0] && MAP.tiles[y0][x0];
    if (t === 1 || t === 3) return false;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
    if (x0 < 0 || y0 < 0 || x0 >= MAP.w || y0 >= MAP.h) return false;
  }
}
if (typeof module !== 'undefined') module.exports = { TILE, MAP, findTile, tileAt, blocked, losClear };
