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
const cylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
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
function wheel(parent, x, z, radius = 0.55, width = 0.3) {
  const group = new THREE.Group();
  group.position.set(x, radius, z);
  parent.add(group);
  cylinder(group, mats.black, 0, 0, 0, radius, width, "x");
  cylinder(group, mats.yellow, 0, 0, 0, radius * 0.54, width + 0.025, "x");
  cylinder(group, mats.steel, 0, 0, 0, radius * 0.18, width + 0.04, "x");
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9;
    const tread = box(
      group,
      mats.black,
      0,
      Math.sin(a) * radius,
      Math.cos(a) * radius,
      width + 0.025,
      0.08,
      0.18,
    );
    tread.rotation.x = -a;
    tread.rotation.y = (i % 2 ? 1 : -1) * 0.18;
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
  box(parent, mats.glass, x, y, z, w, h, d);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      box(
        parent,
        mats.darkGreen,
        x + (sx * w) / 2,
        y,
        z + (sz * d) / 2,
        0.065,
        h + 0.1,
        0.065,
      );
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
  box(machine, mats.green, 0, 1.65, 0.65, 1.8, 1.1, 2.55);
  box(machine, mats.green, 0, 2.17, 1.1, 1.7, 0.2, 1.5);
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
  for (const side of [-1, 1]) {
    box(machine, mats.black, side * 1.02, 0.56, 0.55, 0.48, 0.85, 3.45);
    for (let j = 0; j < 6; j++)
      cylinder(
        machine,
        mats.steel,
        side * 1.27,
        0.5,
        -0.85 + j * 0.55,
        0.29,
        0.04,
        "x",
      );
    for (let j = 0; j < 25; j++) {
      const z = -1.2 + j * 0.14;
      box(machine, mats.steel, side * 1.03, 0.15, z, 0.52, 0.045, 0.085);
      box(machine, mats.black, side * 1.03, 0.99, z, 0.52, 0.06, 0.08);
    }
  }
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
  cylinder(machine, mats.green, -0.2, 2.65, 1.7, 0.63, 0.6);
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
  // Elevator runs to the truck on the right; open conveyor plus lattice bracing.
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
export function createTruck() {
  const truck = new THREE.Group();
  const wheels = [];
  box(truck, mats.black, 0, 0.62, 0.25, 1.85, 0.25, 7.6);
  box(truck, mats.white, 0, 1.55, -2.75, 1.95, 1.65, 1.6);
  box(truck, mats.glass, 0, 2.08, -3.57, 1.72, 0.55, 0.025);
  box(truck, mats.glass, -0.99, 2.0, -2.9, 0.02, 0.62, 0.95);
  box(truck, mats.glass, 0.99, 2.0, -2.9, 0.02, 0.62, 0.95);
  box(truck, mats.black, 0, 1.38, -3.58, 1.55, 0.35, 0.03);
  for (let j = 0; j < 5; j++)
    box(truck, mats.steel, 0, 1.26 + j * 0.07, -3.6, 1.3, 0.025, 0.03);
  box(truck, mats.white, 0, 0.91, -3.57, 2.0, 0.22, 0.13);
  for (const side of [-1, 1]) {
    box(truck, mats.light, side * 0.76, 1.0, -3.66, 0.32, 0.15, 0.03);
    pipe(
      truck,
      [
        [side * 0.98, 2.2, -3.3],
        [side * 1.22, 2.2, -3.45],
        [side * 1.22, 1.8, -3.45],
      ],
      0.025,
      mats.black,
    );
    box(truck, mats.black, side * 1.22, 1.98, -3.45, 0.08, 0.3, 0.14);
  }
  // Open receiving box: the increasing fill remains visible from above.
  box(truck, mats.darkGreen, 0, 0.93, 1.1, 2.12, 0.13, 5.2);
  for (const side of [-1, 1]) {
    box(truck, mats.green, side * 1.06, 1.87, 1.1, 0.09, 1.85, 5.2);
    for (let z = -1.45; z <= 3.7; z += 0.57)
      box(truck, mats.darkGreen, side * 1.12, 1.87, z, 0.07, 1.9, 0.07);
    beam(
      truck,
      [side * 1.12, 2.83, -1.5],
      [side * 1.12, 2.83, 3.7],
      0.085,
      0.085,
      mats.steel,
    );
  }
  box(truck, mats.green, 0, 1.87, -1.5, 2.12, 1.85, 0.08);
  box(truck, mats.green, 0, 1.87, 3.7, 2.12, 1.85, 0.08);
  const fill = box(truck, mats.cane, 0, 1.1, 1.1, 1.96, 0.15, 4.98);
  for (const side of [-1, 1])
    for (const z of [-2.7, 1.85, 2.95])
      wheels.push(wheel(truck, side * 1.06, z, 0.51, 0.3));
  return { group: truck, wheels, fill };
}
export function createTractor() {
  const tractor = new THREE.Group();
  box(tractor, mats.darkGreen, 0, 0.65, 0, 1.2, 0.25, 2.4);
  box(tractor, mats.green, 0, 1.1, -0.7, 0.95, 0.75, 1.4);
  box(tractor, mats.black, 0, 1.1, -1.42, 0.75, 0.5, 0.03);
  cab(tractor, 0, 1.85, 0.6, 1.15, 1.25, 1.1);
  for (const side of [-1, 1]) {
    wheel(tractor, side * 0.8, 0.75, 0.75, 0.4);
    wheel(tractor, side * 0.67, -1.05, 0.48, 0.3);
    box(tractor, mats.green, side * 0.76, 1.45, 0.75, 0.5, 0.08, 1.25);
  }
  cylinder(tractor, mats.black, 0.4, 1.7, -0.4, 0.055, 1.1);
  return tractor;
}
