import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Original geometry informed by real cane-harvester anatomy. No manufacturer endorsement.
const mats = {
  green: new THREE.MeshStandardMaterial({
    color: 0x35842d,
    roughness: 0.37,
    metalness: 0.22,
  }),
  darkGreen: new THREE.MeshStandardMaterial({
    color: 0x1c5427,
    roughness: 0.55,
    metalness: 0.25,
  }),
  yellow: new THREE.MeshStandardMaterial({
    color: 0xd9bb42,
    roughness: 0.36,
    metalness: 0.25,
  }),
  steel: new THREE.MeshStandardMaterial({
    color: 0x99a29a,
    roughness: 0.35,
    metalness: 0.75,
  }),
  black: new THREE.MeshStandardMaterial({ color: 0x1a211d, roughness: 0.8 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0x527b7a,
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 1,
    transparent: true,
    opacity: 0.82,
  }),
  light: new THREE.MeshStandardMaterial({
    color: 0xf4f4d3,
    emissive: 0xdce4a0,
    emissiveIntensity: 0.7,
  }),
  white: new THREE.MeshStandardMaterial({
    color: 0xd9ddd1,
    roughness: 0.4,
    metalness: 0.25,
  }),
  cane: new THREE.MeshStandardMaterial({ color: 0xb0a472, roughness: 1 }),
};
const boxGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.035);
const cylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 24);
function box(parent, mat, x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(boxGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, mat, x, y, z, r, h, axis = "y") {
  const mesh = new THREE.Mesh(cylinderGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(r, h, r);
  if (axis === "x") mesh.rotation.z = Math.PI / 2;
  if (axis === "z") mesh.rotation.x = Math.PI / 2;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function pipe(parent, points, radius = 0.025, mat = mats.steel) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  );
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 16, radius, 5, false),
    mat,
  );
  parent.add(mesh);
  return mesh;
}
function beam(parent, from, to, width, height, mat) {
  const a = new THREE.Vector3(...from),
    b = new THREE.Vector3(...to);
  const mesh = box(
    parent,
    mat,
    ...a.clone().add(b).multiplyScalar(0.5).toArray(),
    width,
    height,
    a.distanceTo(b),
  );
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    b.sub(a).normalize(),
  );
  return mesh;
}
// Tapered panels follow the silhouette of real machine bodywork.
function shell(parent, mat, sections) {
  const vertices = [],
    indices = [];
  for (const [z, bottom, top, w] of sections)
    vertices.push(-w, bottom, z, w, bottom, z, w, top, z, -w, top, z);
  for (let i = 0; i < sections.length - 1; i++) {
    const a = i * 4,
      b = a + 4;
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      indices.push(a + j, b + j, a + k, a + k, b + j, b + k);
    }
  }
  const end = (sections.length - 1) * 4;
  indices.push(0, 1, 2, 0, 2, 3, end, end + 2, end + 1, end, end + 3, end + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  // Reverse winding so panel normals face outside.
  for (let i = 0; i < indices.length; i += 3)
    [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function crawler(parent, side) {
  const x = side * 1.04;
  box(parent, mats.darkGreen, x, 0.57, 0.55, 0.4, 0.44, 2.65);
  for (const z of [-0.74, 1.84]) {
    cylinder(parent, mats.black, x, 0.56, z, 0.48, 0.47, "x");
    cylinder(parent, mats.yellow, x + side * 0.25, 0.56, z, 0.33, 0.035, "x");
    cylinder(parent, mats.steel, x + side * 0.28, 0.56, z, 0.13, 0.04, "x");
  }
  for (let j = 0; j < 5; j++)
    cylinder(
      parent,
      mats.steel,
      x + side * 0.23,
      0.4,
      -0.48 + j * 0.52,
      0.22,
      0.045,
      "x",
    );
  // Closed track circuit with curved ends, individual shoes and grousers.
  const length = 2.58,
    radius = 0.48,
    perimeter = length * 2 + Math.PI * radius * 2;
  for (let j = 0; j < 64; j++) {
    const t = (j / 64) * perimeter;
    let z, y, angle;
    if (t < length) {
      z = -0.74 + t;
      y = 1.04;
      angle = 0;
    } else if (t < length + Math.PI * radius) {
      const a = (t - length) / radius;
      z = 1.84 + Math.sin(a) * radius;
      y = 0.56 + Math.cos(a) * radius;
      angle = a;
    } else if (t < 2 * length + Math.PI * radius) {
      z = 1.84 - (t - length - Math.PI * radius);
      y = 0.08;
      angle = Math.PI;
    } else {
      const a = (t - 2 * length - Math.PI * radius) / radius;
      z = -0.74 - Math.sin(a) * radius;
      y = 0.56 - Math.cos(a) * radius;
      angle = Math.PI + a;
    }
    const shoe = box(parent, mats.black, x, y, z, 0.57, 0.065, 0.115);
    shoe.rotation.x = angle;
    const cleat = box(
      parent,
      mats.steel,
      x,
      y + Math.cos(angle) * 0.045,
      z + Math.sin(angle) * 0.045,
      0.59,
      0.028,
      0.035,
    );
    cleat.rotation.x = angle;
  }
}
function wheel(parent, x, z, radius = 0.55, width = 0.3) {
  const group = new THREE.Group();
  group.position.set(x, radius, z);
  parent.add(group);
  cylinder(group, mats.black, 0, 0, 0, radius, width, "x");
  cylinder(group, mats.yellow, 0, 0, 0, radius * 0.54, width + 0.025, "x");
  cylinder(group, mats.steel, 0, 0, 0, radius * 0.18, width + 0.04, "x");
  // Rounded tire shoulders and paired chevron lugs, rather than paddle wheels.
  const shoulder = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.77, radius * 0.21, 8, 32),
    mats.black,
  );
  shoulder.rotation.y = Math.PI / 2;
  for (const side of [-1, 1]) {
    const ring = shoulder.clone();
    ring.position.x = side * width * 0.28;
    group.add(ring);
  }
  for (let i = 0; i < 22; i++) {
    const angle = (i * Math.PI) / 11;
    const row = new THREE.Group();
    row.rotation.x = -angle;
    group.add(row);
    for (const side of [-1, 1]) {
      const tread = box(
        row,
        mats.black,
        side * width * 0.24,
        0,
        radius * 0.98,
        width * 0.6,
        radius * 0.09,
        radius * 0.1,
      );
      tread.rotation.z = side * 0.48;
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    cylinder(
      group,
      mats.steel,
      Math.sign(x) * (width / 2 + 0.03),
      Math.cos(a) * radius * 0.32,
      Math.sin(a) * radius * 0.32,
      0.025,
      0.025,
      "x",
    );
  }
  return group;
}
function cab(parent, x, y, z, w = 1.3, h = 1.4, d = 1.4) {
  // Narrow roof and raked windscreen: eight corners shared by glazing and pillars.
  const bottom = [
    [-w / 2, -h / 2, -d / 2],
    [w / 2, -h / 2, -d / 2],
    [w / 2, -h / 2, d / 2],
    [-w / 2, -h / 2, d / 2],
  ];
  const top = [
    [-w * 0.46, h / 2, -d * 0.35],
    [w * 0.46, h / 2, -d * 0.35],
    [w * 0.46, h / 2, d * 0.44],
    [-w * 0.46, h / 2, d * 0.44],
  ];
  const corners = [...bottom, ...top].map(([xx, yy, zz]) => [
    x + xx,
    y + yy,
    z + zz,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(corners.flat(), 3),
  );
  geo.setIndex([
    0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7,
  ]);
  const faces = geo.index.array;
  for (let i = 0; i < faces.length; i += 3)
    [faces[i + 1], faces[i + 2]] = [faces[i + 2], faces[i + 1]];
  geo.computeVertexNormals();
  const glazing = new THREE.Mesh(geo, mats.glass);
  parent.add(glazing);
  for (let i = 0; i < 4; i++) {
    beam(parent, corners[i], corners[i + 4], 0.055, 0.065, mats.darkGreen);
    beam(parent, corners[i], corners[(i + 1) % 4], 0.055, 0.055, mats.black);
    beam(
      parent,
      corners[i + 4],
      corners[((i + 1) % 4) + 4],
      0.055,
      0.055,
      mats.darkGreen,
    );
  }
  box(parent, mats.green, x, y + h / 2 + 0.05, z, w + 0.16, 0.13, d + 0.15);
  box(parent, mats.black, x, y - h / 2, z, w + 0.04, 0.12, d + 0.02);
  box(parent, mats.black, x, y - 0.2, z + 0.1, 0.5, 0.6, 0.5);
  const steering = cylinder(
    parent,
    mats.black,
    x,
    y - 0.1,
    z - d / 2 + 0.2,
    0.19,
    0.035,
  );
  steering.rotation.x = Math.PI / 3;
  for (const sx of [-1, 1]) {
    box(
      parent,
      mats.light,
      x + sx * (w * 0.32),
      y + h / 2 + 0.03,
      z - d / 2 - 0.09,
      0.18,
      0.09,
      0.07,
    );
    beam(
      parent,
      [x + (sx * w) / 2, y + 0.2, z - d / 2],
      [x + sx * (w / 2 + 0.27), y + 0.2, z - d / 2 - 0.15],
      0.035,
      0.035,
      mats.black,
    );
    box(
      parent,
      mats.black,
      x + sx * (w / 2 + 0.27),
      y + 0.2,
      z - d / 2 - 0.15,
      0.1,
      0.22,
      0.06,
    );
  }
  // Windscreen wiper and safety beacon, both visible in the drone view.
  beam(
    parent,
    [x, y - h * 0.4, z - d / 2 - 0.015],
    [x + w * 0.3, y + h * 0.2, z - d / 2 - 0.02],
    0.025,
    0.025,
    mats.black,
  );
  cylinder(
    parent,
    mats.yellow,
    x + w * 0.3,
    y + h / 2 + 0.2,
    z + 0.3,
    0.07,
    0.17,
  );
}
export function createHarvester() {
  const machine = new THREE.Group();
  const wheels = [];
  box(machine, mats.darkGreen, 0, 0.95, 0.4, 2.1, 0.42, 3.8);
  shell(machine, mats.green, [
    [-0.6, 1.1, 1.95, 0.77],
    [-0.15, 1.1, 2.28, 0.9],
    [1.5, 1.1, 2.28, 0.9],
    [2.0, 1.25, 2.02, 0.76],
  ]);
  box(machine, mats.yellow, 0, 1.94, 1.95, 1.65, 0.07, 0.025);
  for (let i = 0; i < 13; i++)
    box(machine, mats.black, 0.915, 1.6, 0.3 + i * 0.12, 0.03, 0.38, 0.045);
  // Service panels, fasteners and hydraulic plumbing break up the large body surfaces.
  for (const side of [-1, 1]) {
    for (let panel = 0; panel < 3; panel++) {
      const z = 0.05 + panel * 0.64;
      box(machine, mats.darkGreen, side * 0.916, 1.61, z, 0.018, 0.72, 0.55);
      box(machine, mats.green, side * 0.93, 1.61, z, 0.018, 0.66, 0.49);
      box(machine, mats.steel, side * 0.95, 1.66, z + 0.15, 0.025, 0.035, 0.13);
      for (const yy of [1.35, 1.87])
        for (const zz of [z - 0.2, z + 0.2])
          cylinder(machine, mats.steel, side * 0.95, yy, zz, 0.018, 0.025, "x");
    }
    pipe(
      machine,
      [
        [side * 0.76, 1.2, -0.1],
        [side * 0.8, 0.95, -0.8],
        [side * 0.8, 0.65, -1.7],
        [side * 0.9, 0.5, -2.2],
      ],
      0.034,
      mats.black,
    );
    pipe(
      machine,
      [
        [side * 0.73, 1.2, -0.1],
        [side * 0.74, 1, -0.9],
        [side * 0.75, 0.7, -1.6],
      ],
      0.022,
      mats.steel,
    );
    for (let l = 0; l < 3; l++)
      box(
        machine,
        mats.steel,
        side * 0.81,
        2.23,
        0.6 + l * 0.2,
        0.18,
        0.025,
        0.04,
      );
  }
  for (let vent = 0; vent < 12; vent++)
    box(
      machine,
      mats.black,
      -0.55 + vent * 0.1,
      2.29,
      1.12,
      0.045,
      0.025,
      1.15,
    );
  for (const side of [-1, 1]) crawler(machine, side);
  cab(machine, 0, 2.38, -0.95, 1.4, 1.28, 1.2);
  // Front crop dividers with conical tips and spiral feeding rollers.
  const rollers = [];
  for (const side of [-1, 1]) {
    beam(
      machine,
      [side * 0.9, 1.1, -1.3],
      [side * 0.95, 0.22, -3.1],
      0.32,
      0.28,
      mats.green,
    );
    const roller = new THREE.Group();
    roller.position.set(side * 0.9, 0.73, -2.2);
    roller.rotation.x = 0.94;
    machine.add(roller);
    cylinder(roller, mats.steel, 0, 0, 0, 0.14, 1.75);
    const spiral = [];
    for (let i = 0; i < 100; i++) {
      const a = (i / 99) * 8 * Math.PI;
      spiral.push([Math.cos(a) * 0.2, (i / 99 - 0.5) * 1.7, Math.sin(a) * 0.2]);
    }
    pipe(roller, spiral, 0.045, mats.steel);
    rollers.push(roller);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.55, 12),
      mats.green,
    );
    tip.rotation.x = -Math.PI / 2;
    tip.position.set(side * 0.95, 0.2, -3.3);
    machine.add(tip);
    cylinder(machine, mats.steel, side * 0.48, 0.2, -2.25, 0.48, 0.09);
  }
  // Topper mast and disc.
  beam(
    machine,
    [0.7, 1.3, -1.25],
    [0.7, 3.65, -2.5],
    0.1,
    0.15,
    mats.darkGreen,
  );
  beam(machine, [0.7, 3.65, -2.5], [0, 3.65, -3.2], 0.1, 0.1, mats.green);
  const topper = cylinder(machine, mats.green, 0, 3.55, -3.2, 0.5, 0.13);
  for (const side of [-1, 1]) {
    pipe(
      machine,
      [
        [side * 0.85, 2.4, -0.2],
        [side * 0.85, 2.8, 0.1],
        [side * 0.85, 2.8, 1.8],
      ],
      0.026,
      mats.yellow,
    );
    for (let i = 0; i < 4; i++)
      box(
        machine,
        mats.steel,
        side * 1.06,
        0.85 + i * 0.3,
        -0.92,
        0.28,
        0.04,
        0.27,
      );
  }
  cylinder(machine, mats.black, 0.45, 2.5, 1.3, 0.11, 0.8);
  cylinder(machine, mats.black, -0.2, 2.65, 1.7, 0.63, 0.6);
  const extractorHood = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.black,
  );
  extractorHood.position.set(-0.2, 2.82, 1.7);
  extractorHood.scale.y = 0.55;
  machine.add(extractorHood);
  box(machine, mats.black, -0.2, 2.85, 2.14, 1.1, 0.32, 0.72);
  const fan = cylinder(machine, mats.black, -0.2, 3.01, 1.7, 0.66, 0.16);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    beam(
      machine,
      [-0.2, 3.1, 1.7],
      [-0.2 + Math.cos(a) * 0.55, 3.1, 1.7 + Math.sin(a) * 0.55],
      0.045,
      0.025,
      mats.steel,
    );
  }
  // Elevator runs to the receiving wagon on the right; open conveyor plus lattice bracing.
  const from = [0, 1.95, 1.5],
    to = [4.2, 3.5, 1.3];
  beam(machine, from, to, 0.77, 0.15, mats.black);
  for (const z of [0.95, 1.65]) {
    beam(machine, [0, 2.05, z], [4.2, 3.6, z], 0.075, 0.1, mats.green);
    beam(machine, [0, 2.5, z], [4.2, 4.05, z], 0.055, 0.055, mats.green);
    for (let i = 0; i < 8; i++) {
      let x = i * 0.55;
      beam(
        machine,
        [x, 2.08 + x * 0.369, z],
        [x + 0.5, 2.7 + x * 0.369, z],
        0.035,
        0.035,
        mats.steel,
      );
    }
  }
  for (let i = 0; i < 17; i++) {
    const x = i * 0.25;
    box(machine, mats.steel, x, 2.1 + x * 0.369, 1.3, 0.035, 0.065, 0.65);
  }
  box(machine, mats.green, 4.3, 3.68, 1.3, 0.45, 0.36, 0.9);
  return { group: machine, rollers, topper, fan, wheels };
}
export function createTractor() {
  const tractor = new THREE.Group();
  const wheels = [];
  // Series 7J proportions: long tapered hood, high cab, larger rear tires.
  box(tractor, mats.darkGreen, 0, 0.79, 0, 1.25, 0.3, 3.65);
  shell(tractor, mats.green, [
    [-2.05, 0.95, 1.65, 0.48],
    [-1.8, 0.95, 1.83, 0.57],
    [-0.3, 0.95, 1.98, 0.6],
    [0.05, 0.95, 1.85, 0.56],
  ]);
  box(tractor, mats.black, 0, 1.32, -2.065, 0.83, 0.51, 0.025);
  for (let i = 0; i < 10; i++)
    box(
      tractor,
      mats.steel,
      -0.37 + i * 0.082,
      1.3,
      -2.085,
      0.015,
      0.43,
      0.018,
    );
  for (const side of [-1, 1]) {
    box(tractor, mats.yellow, side * 0.59, 1.7, -1.03, 0.012, 0.045, 1.53);
    box(tractor, mats.light, side * 0.32, 1.65, -2.1, 0.23, 0.13, 0.05);
    wheels.push(wheel(tractor, side * 0.97, 0.85, 0.94, 0.51));
    wheels.push(wheel(tractor, side * 0.91, -1.4, 0.65, 0.4));
    box(tractor, mats.green, side * 0.91, 1.91, 0.85, 0.64, 0.12, 1.55);
    for (let i = 0; i < 3; i++)
      box(
        tractor,
        mats.steel,
        side * 0.77,
        0.65 + i * 0.25,
        0.02,
        0.35,
        0.045,
        0.35,
      );
    beam(
      tractor,
      [side * 0.65, 1.0, 1.5],
      [side * 0.38, 0.62, 2.0],
      0.08,
      0.08,
      mats.black,
    );
  }
  cab(tractor, 0, 2.25, 0.65, 1.35, 1.45, 1.48);
  box(tractor, mats.black, 0, 0.78, -2.24, 1.15, 0.45, 0.4);
  for (let i = 0; i < 7; i++)
    box(
      tractor,
      mats.darkGreen,
      -0.45 + i * 0.15,
      0.79,
      -2.29,
      0.12,
      0.47,
      0.46,
    );
  cylinder(tractor, mats.black, 0.57, 2.1, -0.15, 0.075, 1.45);
  cylinder(tractor, mats.steel, 0.57, 1.78, -0.15, 0.105, 0.55);
  tractor.userData.wheels = wheels;
  return tractor;
}
export function createTractorTransshipment() {
  const group = new THREE.Group();
  const tractor = createTractor();
  tractor.position.z = -4.35;
  group.add(tractor);
  const wheels = [...tractor.userData.wheels];
  // Generic cane wagon: no unverified implement brand or capacity.
  for (const side of [-1, 1]) {
    beam(
      group,
      [side * 0.55, 0.7, -1.2],
      [0, 0.65, -2.4],
      0.13,
      0.18,
      mats.darkGreen,
    );
    box(group, mats.darkGreen, side * 0.65, 0.82, 1.1, 0.18, 0.24, 5.2);
    box(group, mats.green, side * 1.12, 1.97, 1.1, 0.085, 1.86, 5.2);
    for (let z = -1.45; z < 3.75; z += 0.52) {
      box(group, mats.darkGreen, side * 1.18, 1.98, z, 0.09, 1.94, 0.085);
      beam(
        group,
        [side * 1.2, 1.2, z],
        [side * 1.2, 2.75, z + 0.42],
        0.035,
        0.035,
        mats.green,
      );
    }
    beam(
      group,
      [side * 1.16, 2.93, -1.5],
      [side * 1.16, 2.93, 3.7],
      0.1,
      0.1,
      mats.steel,
    );
    for (const z of [0.1, 2.7])
      wheels.push(wheel(group, side * 1.12, z, 0.65, 0.42));
    beam(
      group,
      [side * 0.75, 0.85, 0.2],
      [side * 0.95, 1.8, 1.8],
      0.12,
      0.12,
      mats.black,
    );
    beam(
      group,
      [side * 0.9, 1.5, 1.3],
      [side * 0.95, 2.1, 2.15],
      0.065,
      0.065,
      mats.steel,
    );
  }
  for (const z of [0.1, 2.7])
    cylinder(group, mats.black, 0, 0.65, z, 0.1, 2.3, "x");
  box(group, mats.darkGreen, 0, 1.04, 1.1, 2.24, 0.14, 5.2);
  for (const z of [-1.5, 3.7]) {
    box(group, mats.green, 0, 1.97, z, 2.24, 1.86, 0.09);
    for (const y of [1.15, 2.85])
      box(group, mats.darkGreen, 0, y, z, 2.3, 0.09, 0.12);
  }
  pipe(
    group,
    [
      [0, 0.85, -2.4],
      [0.25, 1, -1.7],
      [0.65, 1.1, -1.2],
    ],
    0.035,
    mats.black,
  );
  const fill = box(group, mats.cane, 0, 1.15, 1.1, 2.07, 0.15, 4.98);
  return { group, wheels, fill };
}
