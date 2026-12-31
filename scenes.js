// Bentuk-bentuk blok untuk halaman depan
const SCENE = (() => {
  const { model } = Voxel;
  const NAVY = '#16283f', INK = '#0f1c2e', WHITE = '#f6fafc', CYAN = '#17b0d0', PALE = '#a9e4f1', TEAL = '#155a74', AMBER = '#f2a94e', LINE = '#c3d2dc';
  const GRASS = '#6cb84a', GRASS2 = '#62ab42', DIRT = '#8a5d3b', DIRT2 = '#7b5133', STONE = '#8d959e', LEAF = '#3f9142', LEAF2 = '#4aa24b', WOOD = '#6d4a2d';
  const check = (a, b) => (x, y, z) => (x * 3 + y * 5 + z * 7) % 4 === 0 ? b : a;

  // pohon: x,y = batang
  const tree = (box, x, y, z, h, fruit) => {
    box(x, y, z, 1, 1, h, WOOD);
    box(x - 2, y - 2, z + h, 5, 5, 2, check(LEAF, LEAF2));
    box(x - 1, y - 1, z + h + 2, 3, 3, 1, check(LEAF2, LEAF));
    if (fruit) [[2, 1, 0], [0, 2, 1], [2, -1, 1], [-1, 2, 0]].forEach(([a, b, c]) => box(x + a, y + b, z + h + c, 1, 1, 1, fruit));
  };
  const sheep = (box, x, y, z, coat = '#eef1f4') => {
    [[0, 0], [2, 0], [0, 1], [2, 1]].forEach(([a, b]) => box(x + a, y + b, z, 1, 1, 1, '#5a5048'));
    box(x, y, z + 1, 3, 2, 2, coat);
    box(x + 3, y, z + 2, 1, 2, 2, '#c9ab8d');
    box(x + 3, y, z + 3, 1, 2, 1, coat);
  };
  const person = (box, x, y, z, shirt) => {
    box(x, y, z, 1, 1, 2, NAVY); box(x + 2, y, z, 1, 1, 2, NAVY); box(x + 1, y, z, 1, 1, 2, '#21385a');
    box(x, y, z + 2, 3, 1, 3, shirt);
    box(x - 1, y, z + 2, 1, 1, 3, '#dba67c'); box(x + 3, y, z + 2, 1, 1, 3, '#dba67c');
    box(x, y - 1, z + 5, 3, 3, 3, '#e5b48b');
    box(x, y - 1, z + 7, 3, 3, 1, '#5b3a22'); box(x, y - 1, z + 6, 3, 1, 1, '#5b3a22');
    box(x, y + 1, z + 6, 1, 1, 1, INK); box(x + 2, y + 1, z + 6, 1, 1, 1, INK);
  };

  // jendela browser dan ponsel yang berdiri di atas meja
  const web = model(box => {
    box(-1, 2, 0, 21, 9, 1, TEAL);
    box(0, 4, 1, 19, 1, 13, WHITE);
    box(0, 4, 13, 19, 1, 2, NAVY);
    box(1, 4, 13, 1, 1, 1, AMBER); box(3, 4, 13, 1, 1, 1, WHITE); box(5, 4, 13, 1, 1, 1, CYAN);
    box(8, 4, 13, 10, 1, 1, '#2c4666');
    box(1, 4, 10, 8, 1, 2, NAVY);
    box(1, 4, 8, 6, 1, 1, LINE);
    box(1, 5, 6, 4, 1, 1, AMBER);
    box(11, 4, 6, 7, 1, 6, PALE);
    box(15, 4, 10, 2, 1, 1, AMBER);
    box(11, 4, 6, 7, 1, 1, LEAF); box(12, 4, 7, 3, 1, 1, LEAF); box(13, 4, 8, 1, 1, 1, LEAF2);
    box(1, 5, 1, 5, 1, 3, CYAN); box(7, 5, 1, 5, 1, 3, TEAL); box(13, 5, 1, 5, 1, 3, CYAN);
    box(2, 5, 2, 3, 1, 1, WHITE); box(8, 5, 2, 3, 1, 1, WHITE); box(14, 5, 2, 3, 1, 1, WHITE);
    box(0, 9, 1, 5, 1, 9, NAVY);
    box(1, 9, 2, 3, 1, 7, WHITE);
    box(1, 9, 7, 3, 1, 2, PALE); box(1, 9, 5, 2, 1, 1, NAVY); box(1, 9, 3, 3, 1, 1, AMBER);
  });

  // pulau kecil dengan pohon, kolam, ladang, ternak dan pekerja
  const island = model((box, put) => {
    const inside = (x, y, cut) => { const a = Math.min(x, 15 - x), b = Math.min(y, 15 - y); return a >= cut && b >= cut && a + b >= 3 + cut * 2; };
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) {
      if (inside(x, y, 0)) put(x, y, 0, check(GRASS, GRASS2)(x, y, 0));
      if (inside(x, y, 0)) put(x, y, -1, check(DIRT, DIRT2)(x, y, 1));
      if (inside(x, y, 1)) put(x, y, -2, check(DIRT, DIRT2)(x, y, 2));
      if (inside(x, y, 3)) put(x, y, -3, check(STONE, '#7d858e')(x, y, 3));
      if (inside(x, y, 5)) put(x, y, -4, STONE);
    }
    box(9, 10, 0, 4, 4, 1, '#3aa7dd'); box(8, 10, 0, 1, 4, 1, '#e6d59a'); box(9, 9, 0, 4, 1, 1, '#e6d59a');
    box(1, 8, 0, 5, 5, 1, '#5d3f29'); box(3, 8, 0, 1, 5, 1, '#3aa7dd');
    [1, 2, 4, 5].forEach(x => { for (let y = 8; y < 13; y++) box(x, y, 1, 1, 1, 1 + (x + y) % 2, x < 3 ? '#e8c24a' : '#e98a3c'); });
    box(0, 0, 0, 16, 3, 0, GRASS);
    box(10, 1, 1, 4, 3, 2, STONE); box(11, 1, 3, 3, 2, 1, STONE); box(11, 3, 2, 1, 1, 1, CYAN); box(13, 3, 1, 1, 1, 1, AMBER); box(13, 1, 3, 1, 2, 1, GRASS);
    tree(box, 4, 4, 1, 4, '#e2513f');
    box(9, 6, 1, 1, 1, 1, NAVY); box(9, 6, 2, 1, 1, 1, CYAN); box(9, 6, 3, 1, 1, 1, '#e5b48b');
    box(12, 6, 1, 2, 1, 1, '#eef1f4'); box(14, 6, 2, 1, 1, 1, '#c9ab8d'); box(12, 6, 2, 2, 1, 1, '#eef1f4');
  });

  const harvest = model(box => {
    box(0, 0, 0, 13, 10, 1, check(GRASS, GRASS2)); box(0, 0, -1, 13, 10, 1, DIRT);
    box(6, 1, 0, 6, 8, 1, '#5d3f29'); box(8, 1, 0, 1, 8, 1, '#3aa7dd');
    [6, 7, 9, 10, 11].forEach((x, n) => { for (let y = 1; y < 9; y++) { const h = 1 + (x + y) % 3; box(x, y, 1, 1, 1, h, n < 2 ? '#e8c24a' : LEAF2); if (n > 2 && y % 2) box(x, y, h, 1, 1, 1, '#e2513f'); } });
    tree(box, 2, 4, 1, 4, '#f08a3c');
  });
  const workers = model(box => {
    box(0, 0, 0, 13, 7, 1, STONE); box(0, 0, -1, 13, 7, 1, '#7d858e');
    person(box, 2, 4, 1, CYAN);
    box(6, 4, 4, 1, 1, 1, WOOD); box(7, 4, 5, 1, 1, 1, WOOD); box(8, 4, 6, 1, 1, 1, WOOD); box(7, 4, 7, 1, 1, 1, '#dfe7ec'); box(8, 4, 7, 1, 1, 1, '#dfe7ec'); box(9, 4, 6, 1, 1, 1, '#dfe7ec'); box(9, 4, 5, 1, 1, 1, '#dfe7ec');
    box(8, 0, 1, 5, 3, 4, check(STONE, '#7d858e')); box(9, 2, 2, 1, 1, 1, AMBER); box(11, 2, 3, 1, 1, 1, CYAN); box(12, 1, 1, 1, 1, 1, AMBER); box(10, 1, 4, 1, 1, 1, CYAN);
  });
  const ranch = model(box => {
    box(0, 0, 0, 13, 10, 1, check(GRASS, GRASS2)); box(0, 0, -1, 13, 10, 1, DIRT);
    for (let x = 0; x < 13; x += 3) box(x, 0, 1, 1, 1, 3, WOOD); box(0, 0, 3, 13, 1, 1, '#83592f');
    for (let y = 3; y < 10; y += 3) box(0, y, 1, 1, 1, 3, WOOD); box(0, 0, 3, 1, 10, 1, '#83592f');
    sheep(box, 3, 2, 1); sheep(box, 7, 6, 1, '#b98357'); sheep(box, 2, 7, 1, '#59616b');
  });
  const banker = model(box => {
    box(0, 0, 0, 12, 9, 1, NAVY);
    box(1, 1, 1, 6, 4, 7, '#5f7285'); box(2, 4, 2, 4, 1, 5, '#8194a6'); box(3, 5, 4, 2, 1, 1, AMBER); box(4, 5, 3, 1, 1, 3, AMBER);
    [[8, 1, 5], [10, 2, 3], [8, 4, 2], [10, 5, 4], [7, 7, 1], [4, 7, 2]].forEach(([x, y, h]) => box(x, y, 1, 2, 2, h, (a, b, z) => z % 2 ? '#f6c04d' : '#dc9a2c'));
  });
  const pets = model(box => {
    box(0, 0, 0, 12, 9, 1, check(GRASS, GRASS2)); box(0, 0, -1, 12, 9, 1, DIRT);
    // rubah
    box(1, 2, 1, 1, 1, 1, INK); box(4, 2, 1, 1, 1, 1, INK); box(1, 4, 1, 1, 1, 1, INK); box(4, 4, 1, 1, 1, 1, INK);
    box(1, 2, 2, 4, 3, 2, '#e8863a'); box(1, 5, 2, 4, 3, 3, '#e8863a'); box(1, 7, 2, 4, 1, 1, WHITE); box(2, 8, 2, 2, 1, 1, WHITE);
    box(1, 7, 3, 1, 1, 1, INK); box(4, 7, 3, 1, 1, 1, INK); box(1, 6, 5, 1, 1, 1, INK); box(4, 6, 5, 1, 1, 1, INK);
    box(2, 0, 3, 2, 2, 2, '#e8863a'); box(2, 0, 5, 2, 1, 1, WHITE);
    // kelinci air
    box(7, 3, 1, 4, 3, 3, '#7fd6ea'); box(7, 6, 2, 4, 1, 2, '#a9e4f1'); box(7, 6, 3, 1, 1, 1, INK); box(10, 6, 3, 1, 1, 1, INK);
    box(7, 4, 4, 1, 1, 3, '#7fd6ea'); box(10, 4, 4, 1, 1, 3, '#7fd6ea');
  });

  return { web, island, harvest, workers, ranch, banker, pets };
})();
