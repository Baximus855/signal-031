// The first sector on the other coast. Tile coordinates are shared by the
// simulation, renderer and mission tests.
const BEACHHEAD_MAP = (() => {
  const width = 34, height = 32;
  const seedNoise = (x, y) => {
    const value = Math.imul(x + 39, 374761393) ^ Math.imul(y + 7, 668265263);
    return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
  };
  const coast = y => 4.5 + 1.05 * Math.sin(y * .35) + .8 * Math.sin(y * .85) + (y > 22 ? (y - 22) * .44 : 0);
  const terrain = Array.from({length: width * height}, (_, index) => {
    const x = index % width, y = Math.floor(index / width);
    const n = seedNoise(x, y);
    if (x + .5 < coast(y) - 1.4) return 'sea';
    if (x < coast(y) + 1.3) return 'sand';
    if ((x > 30 && y < 12) || (x > 29 && y > 23 && n > .22)) return 'rock';
    return n < .12 ? 'scrub' : 'field';
  });
  const set = (x, y, tile) => { terrain[y * width + x] = tile };
  const area = (x, y, w, h, tile) => {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, tile);
  };
  area(8, 22, 11, 8, 'yard');
  area(6, 15, 9, 4, 'yard');
  area(22, 3, 8, 7, 'yard');
  area(24, 13, 5, 5, 'yard');
  area(18, 8, 2, 7, 'rock');
  area(18, 15, 2, 3, 'rock');
  area(21, 20, 4, 2, 'rock');
  area(25, 21, 2, 4, 'rock');
  area(11, 8, 3, 3, 'rock');
  area(6, 4, 3, 3, 'rock');
  area(4, 16, 9, 2, 'pier');
  area(4, 18, 3, 1, 'pier');
  area(16, 19, 5, 5, 'yard');
  area(14, 6, 2, 19, 'road');
  area(12, 23, 5, 2, 'road');
  area(13, 18, 7, 2, 'road');
  area(19, 17, 5, 2, 'road');
  area(22, 8, 2, 10, 'road');
  area(15, 6, 9, 2, 'road');
  area(25, 9, 2, 5, 'road');
  const sectors = [
    {id: 'pier', label: 'Pier Relay', x: 10.5, y: 16.5, material: true},
    {id: 'ridge', label: 'North Relay', x: 25.5, y: 6.5, material: false}
  ];
  return {width, height, terrain, sectors, seedNoise};
})();
