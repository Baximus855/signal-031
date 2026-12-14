// Signal 031 · Part V — expanded shore map.
// 0 ground, 1 wall, 2 water, 3 cover (blocks LOS, passable), 4 door, 5 lamp, 6 start.
const TILE = 28;
const MAP = {
  w: 28,
  h: 22,
  tiles: [
    '1111111111111111111111111111',
    '1..........................1',
    '1..1111111......1111111....1',
    '1..1.....1......1.....1....1',
    '1..1.....1......1..4..1....1',
    '1..1111111......111.111....1',
    '1.................1........1',
    '1....333..........1........1',
    '1....333......11111........1',
    '1.............1............1',
    '1....5........1............1',
    '1.............1......333...1',
    '1......22222222222...333...1',
    '1......2........2..........1',
    '1......2........2..........1',
    '1......22222222222.........1',
    '1..........................1',
    '1..333.....................1',
    '1..333.....................1',
    '1.6........................1',
    '1..........................1',
    '1111111111111111111111111111'
  ].map(row => row.padEnd(28, '.').slice(0, 28).split('').map(c => ({
    '.': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6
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

function blocked(x, y) {
  return tileAt(x, y) === 1;
}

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
