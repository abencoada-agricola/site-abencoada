import * as THREE from "three";
import { createHarvester, createTruck, createTractor } from "./machines.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const random = (n) => {
  const f = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return f - Math.floor(f);
};

export function createLandscape(container, button, reducedMotion) {
  const mobile = innerWidth < 800;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x132216, 0.018);
  const camera = new THREE.PerspectiveCamera(mobile ? 44 : 39, 1, 0.2, 180);
  const renderer = new THREE.WebGLRenderer({
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.75));
  renderer.setClearColor(0x142318);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const environmentGenerator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = environmentGenerator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.45;
  room.dispose();
  environmentGenerator.dispose();
  container.appendChild(renderer.domElement);
  container.classList.add("scene-ready");
  scene.add(new THREE.HemisphereLight(0xc2dbc6, 0x403c25, 2.1));
  const sun = new THREE.DirectionalLight(0xffedba, 4);
  sun.position.set(-10, 24, 10);
  sun.castShadow = !mobile;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -25;
  sun.shadow.camera.right = 25;
  sun.shadow.camera.top = 25;
  sun.shadow.camera.bottom = -25;
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0002;
  scene.add(sun);
  const fillLight = new THREE.DirectionalLight(0x94be9d, 1.5);
  fillLight.position.set(15, 8, -20);
  scene.add(fillLight);
  const farm = new THREE.Group();
  scene.add(farm);
  const soilCanvas = document.createElement("canvas");
  soilCanvas.width = soilCanvas.height = 256;
  const ctx = soilCanvas.getContext("2d");
  ctx.fillStyle = "#555340";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14000; i++) {
    const shade = 55 + Math.floor(random(i) * 70);
    ctx.fillStyle = `rgba(${shade + 12},${shade + 10},${shade - 5},.5)`;
    ctx.fillRect(
      random(i + 2) * 256,
      random(i + 4) * 256,
      random(i + 6) * 3 + 0.5,
      random(i + 8) * 2 + 0.5,
    );
  }
  const soilTexture = new THREE.CanvasTexture(soilCanvas);
  soilTexture.colorSpace = THREE.SRGBColorSpace;
  soilTexture.wrapS = soilTexture.wrapT = THREE.RepeatWrapping;
  soilTexture.repeat.set(18, 24);
  soilTexture.anisotropy = Math.min(
    8,
    renderer.capabilities.getMaxAnisotropy(),
  );
  const terrain = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 120),
    new THREE.MeshStandardMaterial({
      map: soilTexture,
      roughness: 1,
      color: 0xa2a08b,
    }),
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  farm.add(terrain);
  const harvested = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 55),
    new THREE.MeshStandardMaterial({
      map: soilTexture,
      roughness: 1,
      color: 0xc6bc88,
    }),
  );
  harvested.rotation.x = -Math.PI / 2;
  harvested.position.set(9, 0.012, -1);
  harvested.receiveShadow = true;
  farm.add(harvested);
  // Furrows and tire tracks have their own geometry rather than a flat overlay.
  const furrowMat = new THREE.MeshStandardMaterial({
    color: 0x373b24,
    roughness: 1,
  });
  const trackMat = new THREE.MeshStandardMaterial({
    color: 0x68644a,
    roughness: 1,
  });
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  for (let r = -15; r <= 17; r++) {
    const mesh = new THREE.Mesh(boxGeo, r > 3 ? trackMat : furrowMat);
    mesh.scale.set(r > 3 ? 0.11 : 0.13, 0.028, 57);
    mesh.position.set(r * 0.8, 0.02, -1);
    farm.add(mesh);
  }
  const plants = [];
  const rows = mobile ? 24 : 30;
  const columns = mobile ? 75 : 100;
  for (let row = 0; row < rows; row++) {
    const x = -20 + row * (24 / rows);
    for (let col = 0; col < columns; col++) {
      const z = -24 + col * (48 / columns);
      const seed = row * 333 + col;
      plants.push({
        x: x + (random(seed) - 0.5) * 0.14,
        z: z + (random(seed + 1) - 0.5) * 0.15,
        height: 1.8 + random(seed + 2) * 0.9,
        rotation: random(seed + 3) * Math.PI * 2,
        cut: false,
      });
    }
  }
  const stemGeo = new THREE.CylinderGeometry(0.024, 0.032, 1, 4);
  const stems = new THREE.InstancedMesh(
    stemGeo,
    new THREE.MeshStandardMaterial({ color: 0x9b9f58, roughness: 0.9 }),
    plants.length,
  );
  stems.castShadow = !mobile;
  stems.receiveShadow = true;
  const leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0, 0.07, 0.24, 0, 0.5, 0.52, -0.05, 0.07, 0.24, 0, 0.34, 0.29,
        -0.1, 0.5, 0.52, -0.05,
      ],
      3,
    ),
  );
  leafGeo.computeVertexNormals();
  const leavesPerPlant = 5;
  const leaves = new THREE.InstancedMesh(
    leafGeo,
    new THREE.MeshStandardMaterial({
      color: 0x6e8b37,
      side: THREE.DoubleSide,
      roughness: 0.85,
    }),
    plants.length * leavesPerPlant,
  );
  leaves.castShadow = false;
  leaves.receiveShadow = true;
  const matrix = new THREE.Object3D();
  function writePlant(i, cut) {
    const p = plants[i],
      scale = cut ? 0.04 : 1;
    matrix.position.set(p.x, (p.height * scale) / 2 + 0.035, p.z);
    matrix.rotation.set(0.04, p.rotation, 0.035);
    matrix.scale.set(1, p.height * scale, 1);
    matrix.updateMatrix();
    stems.setMatrixAt(i, matrix.matrix);
    for (let l = 0; l < leavesPerPlant; l++) {
      matrix.position.set(p.x, 0.35 + p.height * (0.22 + l * 0.13), p.z);
      matrix.rotation.set(0, p.rotation + l * 2.4, 0);
      matrix.scale.setScalar(cut ? 0 : 1.15);
      matrix.updateMatrix();
      leaves.setMatrixAt(i * leavesPerPlant + l, matrix.matrix);
    }
  }
  for (let i = 0; i < plants.length; i++) {
    writePlant(i, false);
    stems.setColorAt(
      i,
      new THREE.Color().setHSL(
        0.16 + random(i) * 0.035,
        0.28,
        0.31 + random(i + 3) * 0.13,
      ),
    );
    for (let l = 0; l < leavesPerPlant; l++)
      leaves.setColorAt(
        i * leavesPerPlant + l,
        new THREE.Color().setHSL(
          0.2 + random(i + l) * 0.04,
          0.38,
          0.25 + random(i + 7) * 0.12,
        ),
      );
  }
  farm.add(stems, leaves);
  const harvester = createHarvester();
  harvester.group.position.set(2, 0, 13);
  farm.add(harvester.group);
  const truck = createTruck();
  truck.group.position.set(6.4, 0, 13.4);
  farm.add(truck.group);
  const tractor = createTractor();
  tractor.position.set(12, 0, -17);
  tractor.rotation.y = 0.18;
  farm.add(tractor);
  // Straw on the harvested area gives the ground visible physical texture.
  const strawGeo = new THREE.BoxGeometry(0.012, 0.012, 0.22);
  const straw = new THREE.InstancedMesh(
    strawGeo,
    new THREE.MeshStandardMaterial({ color: 0xa79d6b, roughness: 1 }),
    1400,
  );
  for (let i = 0; i < 1400; i++) {
    matrix.position.set(
      3.6 + random(i + 100) * 10,
      0.045,
      -25 + random(i + 101) * 50,
    );
    matrix.rotation.set(0, random(i + 102) * 6.28, random(i + 103) * 0.2);
    matrix.scale.setScalar(0.4 + random(i + 104));
    matrix.updateMatrix();
    straw.setMatrixAt(i, matrix.matrix);
  }
  farm.add(straw);
  const billetCount = mobile ? 70 : 140;
  const billetGeo = new THREE.CylinderGeometry(0.027, 0.032, 0.17, 4);
  billetGeo.rotateZ(Math.PI / 2);
  const billets = new THREE.InstancedMesh(
    billetGeo,
    new THREE.MeshStandardMaterial({ color: 0xc2b679, roughness: 1 }),
    billetCount,
  );
  farm.add(billets);
  const dustCount = mobile ? 35 : 80;
  const dustGeo = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(dustCount * 3);
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xbdb18b,
      size: 0.15,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  farm.add(dust);
  const load = new THREE.InstancedMesh(
    strawGeo,
    new THREE.MeshStandardMaterial({ color: 0xc5b681, roughness: 1 }),
    450,
  );
  truck.group.add(load);
  const loadPositions = Array.from({ length: 450 }, (_, i) => [
    random(i + 43) * 1.8 - 0.9,
    random(i + 76) * 1.35,
    random(i + 34) * 4.6 - 1.2,
  ]);
  const section = document.querySelector(".harvest-experience");
  const heroCopy = document.querySelector(".hero-copy");
  const vignette = document.querySelector(".hero-vignette");
  const progressBar = document.querySelector("#harvest-progress");
  const stageText = document.querySelector("#harvest-stage-text");
  const stageIndex = document.querySelector(".story-index");
  let target = 0,
    progress = 0,
    frame = 0,
    elapsed = 0,
    lastTime = 0,
    visible = true,
    paused = reducedMotion.matches,
    lastCrop = -1,
    lastStage = -1;
  function readScroll() {
    const rect = section.getBoundingClientRect();
    target = clamp(-rect.top / (section.offsetHeight - innerHeight));
    if (reducedMotion.matches) {
      progress = target;
      update(0);
      render();
    } else start();
  }
  function update(dt) {
    elapsed += paused ? 0 : dt;
    if (!reducedMotion.matches)
      progress += (target - progress) * Math.min(1, dt * 8);
    const harvestProgress = clamp((progress - 0.07) / 0.85);
    const machineZ = 13 - harvestProgress * 30;
    harvester.group.position.z = machineZ;
    truck.group.position.z = machineZ + 0.4;
    const zoom = clamp(progress * 2.4);
    const small = innerWidth < 800;
    if (small) {
      camera.position.set(
        14 - zoom * 3,
        30 - zoom * 6,
        machineZ - 20 + zoom * 4,
      );
      camera.lookAt(2, 0, machineZ - 5 + 7 * (1 - zoom));
    } else {
      camera.position.set(
        17 - zoom * 5,
        25 - zoom * 5,
        machineZ - 21 + zoom * 5,
      );
      camera.lookAt(10 - zoom * 7, 0, machineZ - 1);
    }
    // Scroll is the single source of truth: reversing the wheel restores the crop.
    const cropStep = Math.round(harvestProgress * 200);
    if (cropStep !== lastCrop) {
      for (let i = 0; i < plants.length; i++) {
        const p = plants[i];
        const cut = p.x > 0.65 && p.x < 3.3 && p.z > machineZ - 2.9;
        if (cut !== p.cut) {
          p.cut = cut;
          writePlant(i, cut);
        }
      }
      stems.instanceMatrix.needsUpdate = true;
      leaves.instanceMatrix.needsUpdate = true;
      lastCrop = cropStep;
    }
    for (const roller of harvester.rollers)
      roller.rotation.y = harvestProgress * 110;
    harvester.topper.rotation.y = harvestProgress * 220;
    harvester.fan.rotation.y = elapsed * 2;
    for (const wheel of truck.wheels) wheel.rotation.x = harvestProgress * 55;
    const flow = harvestProgress > 0.015 && harvestProgress < 0.99;
    billets.visible = flow;
    dust.visible = flow;
    for (let i = 0; i < billetCount; i++) {
      const phase = (i / billetCount + elapsed * 0.6 + harvestProgress * 6) % 1;
      const x =
        phase < 0.72 ? 2 + (phase / 0.72) * 4.3 : 6.3 + (phase - 0.72) * 1.8;
      const y =
        phase < 0.72
          ? 2.12 + (phase / 0.72) * 1.57
          : 3.69 - Math.pow((phase - 0.72) / 0.28, 2) * 1.65;
      matrix.position.set(
        x + (random(i) - 0.5) * 0.42,
        y,
        machineZ + 1.3 + (random(i + 2) - 0.5) * 0.5,
      );
      matrix.rotation.set(phase * 4, phase * 6, random(i) * 3);
      matrix.scale.setScalar(0.7 + random(i + 3));
      matrix.updateMatrix();
      billets.setMatrixAt(i, matrix.matrix);
    }
    billets.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < dustCount; i++) {
      const p = (i / dustCount + elapsed * 0.12) % 1;
      dustPositions[i * 3] = 2 + (random(i) - 0.5) * 3 + p * 2;
      dustPositions[i * 3 + 1] = 0.3 + p * 2;
      dustPositions[i * 3 + 2] = machineZ + 2 + p * 3;
    }
    dustGeo.attributes.position.needsUpdate = true;
    truck.fill.scale.y = 0.15 + harvestProgress * 1.3;
    truck.fill.position.y = 1 + harvestProgress * 0.65;
    for (let i = 0; i < 450; i++) {
      const [x, y, z] = loadPositions[i];
      matrix.position.set(x, 1.04 + y * harvestProgress, z);
      matrix.rotation.set(
        random(i) * 0.5,
        random(i + 1) * 6,
        random(i + 2) * 0.5,
      );
      matrix.scale.setScalar(harvestProgress > 0.01 ? 1 : 0);
      matrix.updateMatrix();
      load.setMatrixAt(i, matrix.matrix);
    }
    load.instanceMatrix.needsUpdate = true;
    const opacity = 1 - clamp((progress - 0.04) * 5);
    heroCopy.style.opacity = String(opacity);
    heroCopy.style.transform = `translateY(${-clamp(progress * 4) * 40}px)`;
    heroCopy.style.visibility = opacity < 0.02 ? "hidden" : "visible";
    vignette.style.opacity = String(1 - clamp(progress * 3) * 0.7);
    progressBar.style.width = `${Math.round(progress * 100)}%`;
    const stage = progress < 0.28 ? 0 : progress < 0.7 ? 1 : 2;
    if (stage !== lastStage) {
      stageText.textContent = [
        "O trabalho começa na terra.",
        "A colheita ganha movimento.",
        "Cada ciclo leva a um novo começo.",
      ][stage];
      stageIndex.textContent = ["01 — 03", "02 — 03", "03 — 03"][stage];
      lastStage = stage;
    }
    // Inspectable state supports meaningful integration checks without coupling to geometry.
    container.dataset.progress = progress.toFixed(3);
    container.dataset.harvested = String(plants.filter((p) => p.cut).length);
    container.dataset.load = harvestProgress.toFixed(3);
  }
  function render() {
    renderer.render(scene, camera);
  }
  function animate(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    update(dt);
    render();
    if (!paused || Math.abs(target - progress) > 0.001)
      frame = requestAnimationFrame(animate);
  }
  function start() {
    if (!frame && visible && !document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  function resize() {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    readScroll();
    update(0);
    render();
  }
  function updateButton() {
    button.setAttribute("aria-pressed", String(paused));
    button.setAttribute(
      "aria-label",
      paused ? "Reproduzir efeitos da cena 3D" : "Pausar efeitos da cena 3D",
    );
    button.innerHTML = paused
      ? '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m7 4 9 6-9 6z"/></svg>'
      : '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 5h2v10H6zm6 0h2v10h-2z"/></svg>';
  }
  button.addEventListener("click", () => {
    paused = !paused;
    updateButton();
    start();
  });
  reducedMotion.addEventListener("change", (event) => {
    paused = event.matches;
    updateButton();
    readScroll();
    start();
  });
  addEventListener("scroll", readScroll, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else start();
  });
  if ("IntersectionObserver" in window)
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: "150px" },
    ).observe(container);
  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    visible = false;
    container.classList.remove("scene-ready");
    renderer.domElement.style.display = "none";
    button.hidden = true;
    heroCopy.style.opacity = "1";
    heroCopy.style.visibility = "visible";
    heroCopy.style.transform = "none";
  });
  new ResizeObserver(resize).observe(container);
  updateButton();
  resize();
  start();
}
