// Procedural voxel likeness of Pronay for the hero "What I do" stage.
// One shared head (hair, face, no facial hair) + a role-specific outfit and props.
// Coordinates are integer voxel cells: x → viewer's right, y → up, z → toward the camera.
import * as THREE from 'three';

const C = {
  skin: 0xc98e6b,
  skinShade: 0xa96f50,
  hair: 0x15161b,
  hairHi: 0x2f3240,
  brow: 0x1a1411,
  eye: 0x24160f,
  glint: 0xf7f2ea,
  white: 0xede6dc,
  lip: 0x9e5b50
};

// Body is built from y = 0 (soles) up to the neck; the head sits on top of it.
export const HEAD_OFFSET_Y = 19;

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const mod = (n, m) => ((n % m) + m) % m;

class Grid {
  constructor() {
    this.cells = new Map();
  }
  key(x, y, z) {
    return `${x},${y},${z}`;
  }
  set(x, y, z, c, glow = false) {
    this.cells.set(this.key(x, y, z), { x, y, z, c, glow });
  }
  has(x, y, z) {
    return this.cells.has(this.key(x, y, z));
  }
  get(x, y, z) {
    return this.cells.get(this.key(x, y, z));
  }
  box(x0, x1, y0, y1, z0, z1, c, glow = false) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) this.set(x, y, z, c, glow);
  }
  paint(x, y, z, c, glow = false) {
    const cell = this.get(x, y, z);
    if (cell) {
      cell.c = c;
      cell.glow = glow;
    }
  }
}

// ---------------------------------------------------------------- head
const inHead = (x, y, z) => {
  const dx = (x + 0.5) / 8;
  const dy = (y - 7.5) / 8;
  const dz = (z + 0.5) / 8;
  return dx ** 4 + dy ** 4 + dz ** 4 <= 1;
};

const inHairShell = (x, y, z) => {
  const dx = Math.abs((x + 0.5) / 9.4);
  const dy = Math.abs((y - 8.6) / 9.2);
  const dz = Math.abs((z + 0.7) / 9.4);
  return dx ** 3.2 + dy ** 3.2 + dz ** 3.2 <= 1;
};

// Side-swept fringe: falls lowest on the viewer's left, forehead shows on the right.
const fringeEdge = (x) => (x <= -5 ? 8 : x <= -2 ? 9 : x <= 1 ? 10 : 11);

const hairColor = (x, y, z) => {
  if (z >= 3 && mod(x + y, 4) === 0) return C.hairHi; // strands sweeping across the fringe
  return hash3(x, y, z) < 0.12 ? C.hairHi : C.hair;
};

const faceZ = (x, y) => {
  for (let z = 8; z >= -8; z--) if (inHead(x, y, z)) return z;
  return null;
};

function buildHead(role) {
  const g = new Grid();

  for (let x = -8; x <= 7; x++)
    for (let y = 0; y <= 15; y++)
      for (let z = -8; z <= 7; z++) if (inHead(x, y, z)) g.set(x, y, z, y === 0 ? C.skinShade : C.skin);

  // Hair: full volume on top, covers the ears, down to the nape at the back.
  for (let x = -10; x <= 9; x++)
    for (let y = 0; y <= 19; y++)
      for (let z = -10; z <= 9; z++) {
        if (g.has(x, y, z) || !inHairShell(x, y, z)) continue;
        let hair;
        if (z <= -3) hair = y >= 1;
        else if (z <= 2) hair = y >= 6;
        else hair = y >= fringeEdge(x) || ((x <= -9 || x >= 8) && y >= 4);
        if (hair) g.set(x, y, z, hairColor(x, y, z));
      }

  // Extra lift where the hair is swept over (viewer's left of the parting).
  for (let x = -6; x <= 1; x++)
    for (let z = -5; z <= 5; z++) {
      let top = -1;
      for (let y = 19; y >= 0; y--)
        if (g.has(x, y, z)) {
          top = y;
          break;
        }
      if (top >= 15) g.set(x, top + 1, z, hairColor(x, top + 1, z));
    }

  // Ear lobes peeking out under the hair.
  g.box(-9, -9, 3, 5, -1, 0, C.skin);
  g.box(8, 8, 3, 5, -1, 0, C.skin);
  g.paint(-9, 4, 0, C.skinShade);
  g.paint(8, 4, 0, C.skinShade);

  const face = (x, y, c, lift = 0) => {
    const z = faceZ(x, y);
    if (z === null) return;
    if (lift) g.set(x, y, z + lift, c);
    else g.paint(x, y, z, c);
  };

  // Eyes: dark brown with a glint, small white at the outer corner.
  for (const ex of [-5, 3]) {
    face(ex, 6, C.eye);
    face(ex + 1, 6, C.eye);
    face(ex, 7, C.eye);
    face(ex + 1, 7, C.glint);
  }
  face(-6, 6, C.white);
  face(5, 6, C.white);
  // Thick brows.
  for (let x = -6; x <= -3; x++) face(x, 9, C.brow);
  for (let x = 2; x <= 5; x++) face(x, 9, C.brow);
  // Nose.
  face(-1, 5, C.skin, 1);
  face(0, 5, C.skin, 1);
  face(-1, 4, C.skinShade, 1);
  face(0, 4, C.skinShade, 1);
  // Clean-shaven, easy smile.
  for (let x = -2; x <= 1; x++) face(x, 2, C.lip);
  face(-3, 3, C.lip);
  face(2, 3, C.lip);

  if (role === 'product') {
    // Operator headset: band over the hair, cups over the ears, mic toward the mouth.
    for (let x = -9; x <= 8; x++) {
      let top = -1;
      for (let y = 21; y >= 0; y--)
        if (g.has(x, y, 0)) {
          top = y;
          break;
        }
      if (top >= 0) {
        g.set(x, top + 1, 0, 0x2a2d36);
        g.set(x, top + 1, -1, 0x2a2d36);
      }
    }
    g.box(-11, -10, 3, 7, -2, 1, 0x818cf8);
    g.box(9, 10, 3, 7, -2, 1, 0x818cf8);
    for (let z = 2; z <= 7; z++) g.set(-10, 3, z, 0x2a2d36);
    for (let x = -9; x <= -5; x++) g.set(x, 2, 8, 0x2a2d36);
    g.set(-4, 2, 8, 0xa5abff, true);
  }

  if (role === 'brand') {
    // Paintbrush tucked behind the ear.
    for (let y = 5; y <= 9; y++) g.set(9, y, -2, 0xc99a5b);
    g.set(9, 10, -2, 0xb9bdc6);
    g.set(9, 11, -2, 0xff5d3a);
    g.set(9, 12, -2, 0xff5d3a);
  }

  return g;
}

// ---------------------------------------------------------------- body
const OUTFITS = {
  brand: {
    top: 0xc4552e,
    sleeve: 0xc4552e,
    cuff: 0xe9a27c,
    pants: 0x3a3d45,
    shoe: 0xefefef,
    sole: 0xff5d3a,
    arms: ['forward', 'forward']
  },
  web: {
    top: 0x17171b,
    sleeve: 0x17171b,
    stripe: 0xe6e1d6,
    pants: 0x5e7e9b,
    pantsCuff: 0x4d6a84,
    shoe: 0xf1f1f1,
    sole: 0x1d1d22,
    arms: ['forward', 'forward']
  },
  product: {
    top: 0x3e4396,
    sleeve: 0x3e4396,
    pants: 0x2e3240,
    shoe: 0x5b3a22,
    sole: 0xede6dc,
    arms: ['forward', 'forward']
  },
  strategy: {
    top: 0x2b2e36,
    sleeve: 0x2b2e36,
    cuff: 0xeeebe4,
    pants: 0x23262d,
    shoe: 0x5c3a21,
    sole: 0x2a1a10,
    arms: ['down', 'forward']
  }
};

// Shoulder joints (voxel units). "L" is the viewer's left.
const SHOULDER_L = [-7.5, 16.5, 0.5];
const SHOULDER_R = [7.5, 16.5, 0.5];

function buildArm(side, mode, o) {
  const g = new Grid();
  const [x0, x1] = side < 0 ? [-9, -7] : [6, 8];
  const outerX = side < 0 ? x0 : x1;
  const [h0, h1] = side < 0 ? [-8, -6] : [5, 7];
  const sleeveCells = [];
  const sleeveBox = (ax0, ax1, y0, y1, z0, z1) => {
    for (let x = ax0; x <= ax1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          g.set(x, y, z, o.sleeve);
          sleeveCells.push([x, y, z]);
        }
  };

  if (mode === 'down') {
    sleeveBox(x0, x1, 9, 17, -1, 1);
    g.box(x0, x1, 7, 8, -1, 1, C.skin);
    if (o.cuff) for (let x = x0; x <= x1; x++) for (let z = -1; z <= 1; z++) g.paint(x, 9, z, o.cuff);
  } else {
    sleeveBox(x0, x1, 12, 17, -1, 1);
    sleeveBox(x0, x1, 10, 11, -1, 1);
    sleeveBox(x0, x1, 10, 12, 2, 4);
    g.box(h0, h1, 9, 11, 5, 6, C.skin);
    if (o.cuff) for (let x = x0; x <= x1; x++) for (let y = 10; y <= 12; y++) g.paint(x, y, 4, o.cuff);
  }

  if (o.stripe) {
    for (const [x, y, z] of sleeveCells) if (x === outerX && mod(y + z, 2) === 0) g.paint(x, y, z, o.stripe);
  }
  return g;
}

function buildBody(role) {
  const o = OUTFITS[role];
  const g = new Grid();
  const parts = {};

  for (const [x0, x1] of [
    [-4, -1],
    [0, 3]
  ]) {
    g.box(x0, x1, 0, 0, -2, 2, o.sole);
    g.box(x0, x1, 1, 1, -2, 2, o.shoe);
    g.box(x0, x1, 2, 7, -2, 1, o.pants);
    if (o.pantsCuff) g.box(x0, x1, 2, 2, -2, 1, o.pantsCuff);
  }

  for (let x = -6; x <= 5; x++)
    for (let y = 8; y <= 17; y++)
      for (let z = -3; z <= 2; z++) {
        if ((x === -6 || x === 5) && (z === -3 || z === 2)) continue;
        g.set(x, y, z, o.top);
      }
  g.box(-2, 1, 18, 18, -1, 0, C.skin);

  parts.armL = { grid: buildArm(-1, o.arms[0], o), pivot: SHOULDER_L };
  parts.armR = { grid: buildArm(1, o.arms[1], o), pivot: SHOULDER_R };

  if (role === 'brand') {
    // Open overshirt over a black tee; camera held in both hands.
    for (let y = 8; y <= 17; y++) for (let x = -2; x <= 1; x++) g.paint(x, y, 2, 0x1c1c21);
    g.paint(-3, 17, 2, 0xa8462a);
    g.paint(2, 17, 2, 0xa8462a);
    for (let y = 14; y <= 17; y++) {
      g.paint(-3, y, 2, 0x2b2b30);
      g.paint(2, y, 2, 0x2b2b30);
    }
    const cam = new Grid();
    cam.box(-5, 4, 9, 12, 4, 6, 0x202024);
    cam.box(-5, -3, 13, 13, 4, 6, 0xbfc4cc);
    cam.box(-2, 1, 13, 13, 5, 5, 0x2b2b30);
    cam.set(3, 12, 6, 0xff5d3a);
    cam.box(-2, 1, 9, 12, 7, 8, 0x9ba1ab);
    cam.box(-1, 0, 10, 11, 9, 9, 0x2e4f7a);
    cam.set(-1, 11, 9, 0x8fb8e6);
    const flash = new Grid();
    flash.box(2, 3, 13, 14, 4, 6, 0xffffff, true);
    flash.box(1, 4, 15, 15, 5, 5, 0xfff6d8, true);
    parts.camera = { grid: cam, pivot: [0, 16.5, 0.5], center: [-0.5, 11, 5.5], flash };
  }

  if (role === 'web') {
    // Your striped hoodie, headphones around the neck, laptop with live code.
    g.box(-4, 3, 15, 17, -4, -4, o.top);
    for (let x = -3; x <= 2; x++)
      for (let z = -2; z <= 1; z++) if (x === -3 || x === 2 || z === -2 || z === 1) g.set(x, 18, z, 0x23262e);
    g.box(-4, -4, 17, 18, -1, 0, 0x38bdf8);
    g.box(3, 3, 17, 18, -1, 0, 0x38bdf8);
    g.box(-5, 4, 9, 9, 3, 8, 0xc9ced6);
    for (let x = -4; x <= 3; x += 2) for (let z = 5; z <= 7; z += 2) g.paint(x, 9, z, 0x8a909a);
    g.box(-5, 4, 10, 15, 3, 3, 0x2a2e36);
    g.box(-4, 3, 11, 14, 3, 3, 0x0b1220);
    for (let x = -4; x <= -1; x++) g.paint(x, 14, 3, 0x38bdf8, true);
    for (let x = -3; x <= 1; x++) g.paint(x, 13, 3, 0xa78bfa, true);
    for (let x = -3; x <= 0; x++) g.paint(x, 12, 3, 0x34d399, true);
    for (let x = -4; x <= -2; x++) g.paint(x, 11, 3, 0x38bdf8, true);
    const cursor = new Grid();
    cursor.set(-1, 11, 3, 0xe0f2fe, true);
    parts.cursor = { grid: cursor, pivot: [0, 0, 0] };
  }

  if (role === 'product') {
    // Quarter-zip, tablet with a live task board.
    for (let x = -6; x <= 5; x++) for (let z = -3; z <= 2; z++) g.paint(x, 17, z, 0x5a61c2);
    g.box(-1, -1, 13, 17, 2, 2, 0xd6d8f7);
    g.box(-5, 4, 9, 16, 3, 3, 0x1b1c25);
    g.box(-4, 3, 10, 15, 3, 3, 0x23253a);
    for (let x = -4; x <= 3; x++) g.paint(x, 15, 3, 0x818cf8, true);
    for (let x = -3; x <= 1; x++) g.paint(x, 13, 3, 0xfbbf24, true);
    for (let x = -3; x <= 0; x++) g.paint(x, 12, 3, 0xfbbf24, true);
    for (let x = -3; x <= -1; x++) g.paint(x, 10, 3, 0xf87171, true);
    for (const y of [13, 12, 10]) g.paint(3, y, 3, 0xc7caf5, true);
  }

  if (role === 'strategy') {
    // Blazer over a white tee, emerald pocket square, roadmap board of sticky notes.
    const tee = { 17: [-2, 1], 16: [-2, 1], 15: [-1, 0], 14: [-1, 0], 13: [-1, 0] };
    for (const [y, [a, b]] of Object.entries(tee)) {
      for (let x = a; x <= b; x++) g.paint(x, +y, 2, 0xeeebe4);
      g.paint(a - 1, +y, 2, 0x3b3f4a);
      g.paint(b + 1, +y, 2, 0x3b3f4a);
    }
    g.paint(3, 15, 2, 0x34d399);
    g.paint(4, 15, 2, 0x34d399);
    g.paint(3, 14, 2, 0x34d399);
    g.paint(-1, 11, 2, 0x1a1c22);
    g.paint(-1, 9, 2, 0x1a1c22);
    g.box(1, 7, 8, 14, 4, 4, 0xf4efe2);
    g.box(3, 4, 14, 15, 5, 5, 0x9aa0aa);
    g.box(4, 4, 8, 13, 4, 4, 0xd9d2c0);
    g.box(5, 6, 12, 13, 4, 4, 0x6ee7b7);
    g.box(2, 3, 9, 10, 4, 4, 0xa78bfa);
    g.set(4, 11, 4, 0x34d399, true);
    const note = new Grid();
    note.box(2, 3, 12, 13, 5, 5, 0xfcd34d);
    parts.note = { grid: note, pivot: [3, 13, 5.5] };
  }

  return { body: g, parts };
}

export function buildVoxelPersona(role) {
  const { body, parts } = buildBody(role);
  return { body, head: buildHead(role), parts };
}

// ---------------------------------------------------------------- orbiting props
const PROP_COLORS = { y: 0xf6c667, w: 0xf2f2f2, d: 0x1c1c22, g: 0x34d399, k: 0x9aa0aa };
const PROPS = {
  brand: [
    ['..a..', '..a..', '.aaa.', 'aaaaa', 'aawaa', 'aaaaa', '.aaa.'],
    ['dydydyd', 'ddddddd', 'daaaaad', 'daaaaad', 'ddddddd', 'dydydyd'],
    ['...y...', '...y...', '..yyy..', 'yyyyyyy', '..yyy..', '...y...', '...y...']
  ],
  web: [
    ['.aa...aa.', '.a.....a.', 'aa..w..aa', '.a.....a.', '.aa...aa.'],
    ['w....', 'ww...', 'www..', 'wwww.', 'wwwww', 'ww...', 'w....'],
    ['..y.y..', '.yyyyy.', 'yyy.yyy', 'yy...yy', 'yyy.yyy', '.yyyyy.', '..y.y..']
  ],
  product: [
    ['......g', '.....gg', 'g...gg.', 'gg.gg..', '.ggg...', '..g....'],
    ['.....a', '...a.a', '...a.a', '.a.a.a', '.a.a.a', 'wwwwww'],
    ['...y...', '..yyy..', '.yyyyy.', '.yyyyy.', '.yyyyy.', 'yyyyyyy', '...y...']
  ],
  strategy: [
    ['.aaaaa.', 'a.....a', 'a.www.a', 'a.waw.a', 'a.www.a', 'a.....a', '.aaaaa.'],
    ['yaaaa.', 'yaaaaa', 'yaaaa.', 'y.....', 'y.....', 'y.....', 'y.....'],
    ['.yyy.', 'yyyyy', 'yyyyy', 'yyyyy', '.yyy.', '.kkk.', '..k..']
  ]
};

export function buildOrbitProps(role, accent) {
  return PROPS[role].map((rows) => {
    const g = new Grid();
    const h = rows.length;
    const w = rows[0].length;
    rows.forEach((row, r) =>
      [...row].forEach((ch, c) => {
        if (ch === '.') return;
        const col = ch === 'a' ? accent : PROP_COLORS[ch];
        for (let z = 0; z <= 1; z++) g.set(c, h - 1 - r, z, col);
      })
    );
    return { grid: g, pivot: [w / 2, h / 2, 1] };
  });
}

// ---------------------------------------------------------------- meshes
const NEIGHBOURS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1]
];

// Turns a grid into one lit + one glowing InstancedMesh, skipping hidden interior cells.
// `pivot` (voxel units) becomes the mesh origin so the part can rotate around a joint.
export function voxelMeshes(grid, geometry, litMaterial, glowMaterial, size, pivot = [0, 0, 0]) {
  const lit = [];
  const glow = [];
  for (const cell of grid.cells.values()) {
    const exposed = NEIGHBOURS.some(([dx, dy, dz]) => !grid.has(cell.x + dx, cell.y + dy, cell.z + dz));
    if (exposed) (cell.glow ? glow : lit).push(cell);
  }

  const [px, py, pz] = pivot;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const make = (cells, material) => {
    const mesh = new THREE.InstancedMesh(geometry, material, cells.length);
    cells.forEach((cell, i) => {
      dummy.position.set((cell.x + 0.5 - px) * size, (cell.y + 0.5 - py) * size, (cell.z + 0.5 - pz) * size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.setHex(cell.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.userData.cells = cells;
    return mesh;
  };

  const meshes = [];
  if (lit.length) meshes.push(make(lit, litMaterial));
  if (glow.length) meshes.push(make(glow, glowMaterial));
  return meshes;
}

// ---------------------------------------------------------------- animated rig
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Builds one persona as a posable rig with a looping, role-specific action.
export function createVoxelRig(role, { geometry, litMaterial, glowMaterial, size }) {
  const { body, head, parts } = buildVoxelPersona(role);
  const group = new THREE.Group();
  const at = (parent, [x, y, z]) => {
    const node = new THREE.Group();
    node.position.set(x * size, y * size, z * size);
    parent.add(node);
    return node;
  };
  const fill = (parent, grid, pivot) => {
    const meshes = voxelMeshes(grid, geometry, litMaterial, glowMaterial, size, pivot);
    meshes.forEach((m) => parent.add(m));
    return meshes;
  };

  const bodyMeshes = fill(group, body);
  const headPivot = at(group, [0, HEAD_OFFSET_Y, 0]);
  const headMeshes = fill(headPivot, head);

  const joint = (part) => {
    const node = at(group, part.pivot);
    fill(node, part.grid, part.pivot);
    return node;
  };
  const armL = joint(parts.armL);
  const armR = joint(parts.armR);

  let camOuter;
  let camInner;
  let flash;
  if (parts.camera) {
    const { pivot, center } = parts.camera;
    camOuter = at(group, pivot);
    camInner = at(camOuter, [center[0] - pivot[0], center[1] - pivot[1], center[2] - pivot[2]]);
    fill(camInner, parts.camera.grid, center);
    flash = new THREE.Group();
    camInner.add(flash);
    fill(flash, parts.camera.flash, center);
    flash.visible = false;
  }
  const cursor = parts.cursor ? joint(parts.cursor) : null;
  if (cursor) cursor.position.z = 0.12 * size; // sits just proud of the screen
  const note = parts.note ? joint(parts.note) : null;

  // Task-board rows that flip to "done" one by one (Operator).
  const boardMesh = role === 'product' ? bodyMeshes.find((m) => m.material === glowMaterial) : null;
  const boardRows = [13, 12, 10];
  let boardStep = -1;
  const done = new THREE.Color(0x34d399);
  const tmp = new THREE.Color();
  const micMesh = role === 'product' ? headMeshes.find((m) => m.material === glowMaterial) : null;

  let waveStart = -10;
  const wave = (t) => {
    waveStart = t;
  };

  const update = (t) => {
    armL.rotation.set(0, 0, 0);
    armR.rotation.set(0, 0, 0);

    if (role === 'brand') {
      const p = (t % 3.4) / 3.4;
      const lift = smooth(0.04, 0.28, p) * (1 - smooth(0.72, 0.96, p));
      const th = -1.3 * lift;
      armL.rotation.x = th;
      armR.rotation.x = th;
      camOuter.rotation.x = th;
      camInner.rotation.x = -th;
      flash.visible = p > 0.46 && p < 0.52;
    }

    if (role === 'web') {
      armL.rotation.x = Math.max(0, Math.sin(t * 13)) * -0.09;
      armR.rotation.x = Math.max(0, Math.sin(t * 13 + 2.2)) * -0.09;
      cursor.visible = t % 1 < 0.55;
    }

    if (role === 'product') {
      const p = (t % 4.2) / 4.2;
      const tap = Math.max(0, Math.sin(p * Math.PI * 2 * 3)) ** 3;
      armR.rotation.x = -0.14 * tap;
      const step = Math.floor(p * 4);
      if (step !== boardStep && boardMesh) {
        boardStep = step;
        boardMesh.userData.cells.forEach((cell, i) => {
          const row = boardRows.indexOf(cell.y);
          const isDone = row >= 0 && row < step && cell.x < 3;
          boardMesh.setColorAt(i, isDone ? done : tmp.setHex(cell.c));
        });
        boardMesh.instanceColor.needsUpdate = true;
      }
      if (micMesh) {
        const k = 0.45 + 0.55 * Math.sin(t * 7) ** 2;
        micMesh.setColorAt(0, tmp.setRGB(0.65 * k, 0.67 * k, 1 * k));
        micMesh.instanceColor.needsUpdate = true;
      }
    }

    if (role === 'strategy') {
      const cycle = Math.floor(t / 4);
      const p = (t % 4) / 4;
      const point = smooth(0.02, 0.2, p) * (1 - smooth(0.82, 0.98, p));
      armL.rotation.x = -1.25 * point;
      armL.rotation.z = 0.55 * point;
      const k = smooth(0.3, 0.62, p);
      const s = cycle % 2 === 0 ? k : 1 - k;
      note.position.set((3 + 3 * s) * size, (13 - 3 * s) * size, (5.5 + Math.sin(Math.PI * k) * 1.6) * size);
    }

    // A quick wave when this role turns to face the viewer.
    const w = (t - waveStart) / 1.5;
    if (w >= 0 && w <= 1) {
      const env = Math.sin(Math.PI * w);
      armL.rotation.x *= 1 - env;
      armL.rotation.z += (-2.5 + Math.sin(t * 15) * 0.28 - armL.rotation.z) * env;
    }
  };

  return { group, head: headPivot, update, wave };
}
