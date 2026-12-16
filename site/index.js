import * as THREE from "./build/three.module.js";
import { OrbitControls } from "./lib/OrbitControls.js";
import { patterns } from "./gridsMulti.js";
import { dichroicShader, colorKeys } from "./materials/DichroShader.js";
import { downloadJPG } from "./downloadJPG.js";

let scene, camera, renderer, controls;
let generationFrame = null;
const renderArea = document.getElementById("render-area");
const meshExportsEnabled =
  document.documentElement.dataset.meshExports === "true";
document.getElementById("mesh-export-hint").hidden = !meshExportsEnabled;

const autoRotateSpeed = 20;
const captureFramerate = 30;
const captureRotationTurns = 1;
const captureMaxDimension = 1280;
const captureFramesPerTurn = captureFramerate * 3;
const captureRotationAxis = new THREE.Vector3(0, 1, 0);

let capturer;
let captureRenderer;
let captureCamera;
let captureAspect;
let captureBasePosition;
let captureBaseQuaternion;
let captureTarget;
let capturing = false;
let generationComplete = false;
let captureRequested = false;
let capturedRotationFrames = 0;
let autoRotateBeforeCapture = false;
let controlInputsBeforeCapture;

const rules = {
  rule1: (cell, neighbors) =>
    (cell === 1 && (neighbors === 2 || neighbors === 3)) ||
    (cell === 0 && neighbors === 3)
      ? 1
      : 0,

  rule2: (cell, neighbors) =>
    (cell === 1 && neighbors % 2 === 0) ||
    (cell === 0 && (neighbors === 3 || neighbors === 6))
      ? 1
      : 0,

  rule3: (cell, neighbors) =>
    (cell === 1 && neighbors >= 3 && neighbors <= 5) ||
    (cell === 0 && neighbors === 3)
      ? 1
      : 0,

  rule4: (cell, neighbors) =>
    (cell === 1 && neighbors >= 2 && neighbors <= 4) ||
    (cell === 0 && (neighbors === 3 || neighbors === 5))
      ? 1
      : 0,

  rule5: (cell, neighbors) =>
    (cell === 1 && (neighbors === 2 || neighbors === 4)) ||
    (cell === 0 && neighbors === 3) ||
    neighbors === 4
      ? 1
      : 0,

  rule6: (cell, neighbors) =>
    (cell === 1 && (neighbors === 3 || neighbors === 6)) ||
    (cell === 0 && (neighbors === 2 || neighbors === 5))
      ? 1
      : 0,

  rule7: (cell, neighbors) =>
    (cell === 1 && (neighbors === 1 || neighbors === 2 || neighbors === 4)) ||
    (cell === 0 && neighbors === 3)
      ? 1
      : 0,

  rule8: (cell, neighbors) =>
    (cell === 1 && (neighbors === 1 || neighbors === 3)) ||
    (cell === 0 && neighbors === 1)
      ? 1
      : 0,

  rule9: (cell, neighbors) =>
    (cell === 1 && neighbors !== 4) ||
    (cell === 0 && neighbors === 3)
      ? 1
      : 0,

  rule10: (cell, neighbors) =>
    (cell === 1 && (neighbors === 3 || neighbors === 5)) ||
    (cell === 0 && (neighbors === 2 || neighbors === 6))
      ? 1
      : 0,

  rule11: (cell, neighbors) =>
    (cell === 1 && (neighbors === 1 || neighbors === 2 || neighbors === 5)) ||
    (cell === 0 && (neighbors === 3 || neighbors === 7))
      ? 1
      : 0,

  rule12: (cell, neighbors) =>
    (cell === 1 && neighbors % 2 !== 0) ||
    (cell === 0 && (neighbors === 3 || neighbors === 5))
      ? 1
      : 0,

  rule13: (cell, neighbors) =>
    (cell === 1 && (neighbors !== 2 && neighbors !== 4)) ||
    (cell === 0 && neighbors === 3)
      ? 1
      : 0,

  rule14: (cell, neighbors) =>
    (cell === 1 && (neighbors >= 1 && neighbors <= 3)) ||
    (cell === 0 && (neighbors === 3 || neighbors === 6))
      ? 1
      : 0,

  rule15: (cell, neighbors) =>
    (cell === 1 && (neighbors % 2 === 1)) ||
    (cell === 0 && (neighbors === 2 || neighbors === 5 || neighbors === 7))
      ? 1
      : 0,

  rule16: (cell, neighbors) =>
    (cell === 1 && neighbors !== 2) ||
    (cell === 0 && (neighbors === 3 || neighbors === 7))
      ? 1
      : 0,

  rule17: (cell, neighbors) =>
    (cell === 1 && (neighbors === 1 || neighbors === 3 || neighbors === 6)) ||
    (cell === 0 && (neighbors === 4 || neighbors === 5))
      ? 1
      : 0,
};

function gridsMulti(rows, cols, selectedGrid, seed) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(0));

  if (patterns[selectedGrid]) {
    patterns[selectedGrid](grid, rows, cols, createSeededRandom(seed));
  } else {
    console.warn("Pattern not found :", selectedGrid);
  }

  return { explicitGrid: grid };
}

const ui = {
  pattern: document.getElementById("pattern_id"),
  rule: document.getElementById("rule_id"),
  rows: document.getElementById("rows_id"),
  cols: document.getElementById("cols_id"),
  generations: document.getElementById("generations_id"),
  color: document.getElementById("color_id"),
  seed: document.getElementById("seed_id"),
};

function setOptions(select, options, selected) {
  select.replaceChildren(...options.map((value) => new Option(value, value)));
  select.value = selected;
}

setOptions(ui.pattern, Object.keys(patterns), Object.keys(patterns)[6]);
setOptions(ui.rule, Object.keys(rules), Object.keys(rules)[0]);
setOptions(ui.color, Object.keys(colorKeys), Object.keys(colorKeys)[2]);

[ui.pattern, ui.rule, ui.rows, ui.cols, ui.generations, ui.color, ui.seed].forEach(
  (input) => input.addEventListener("input", () => generateComposition(readSettings()))
);

function readNumber(input, fallback) {
  const value = Number(input.value);
  return Math.min(
    Number(input.max),
    Math.max(Number(input.min), Number.isFinite(value) ? Math.round(value) : fallback)
  );
}

function readSettings() {
  return {
    pattern: ui.pattern.value,
    rule: ui.rule.value,
    rows: readNumber(ui.rows, 29),
    cols: readNumber(ui.cols, 28),
    generations: readNumber(ui.generations, 83),
    color: ui.color.value,
    seed: readNumber(ui.seed, 31705) >>> 0,
  };
}

function createSeededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function createFeatureName(settings) {
  return `LIITH_${settings.pattern}_${settings.rule}_${settings.rows}x${settings.cols}_${settings.color}_${settings.seed}`;
}

let featureNom = createFeatureName(readSettings());

function generateComposition(settings) {
  if (generationFrame) cancelAnimationFrame(generationFrame);
  if (capturing) stopGifCapture(false);
  generationComplete = false;
  featureNom = createFeatureName(settings);
  scene.clear();
  addBlackCube();

  const { explicitGrid } = gridsMulti(
    settings.rows,
    settings.cols,
    settings.pattern,
    settings.seed
  );
  genererAutomateCellulaire(
    explicitGrid,
    settings.generations,
    rules[settings.rule],
    colorKeys[settings.color],
    "shape2"
  );
  controls.update();
  renderer.render(scene, camera);
}

document.getElementById("random-seed").addEventListener("click", () => {
  ui.pattern.value = randomOption(ui.pattern);
  ui.rule.value = randomOption(ui.rule);
  ui.color.value = randomOption(ui.color);
  ui.rows.value = String(randomInteger(Number(ui.rows.min), Number(ui.rows.max)));
  ui.cols.value = String(randomInteger(Number(ui.cols.min), Number(ui.cols.max)));
  ui.generations.value = String(
    randomInteger(Number(ui.generations.min), Number(ui.generations.max))
  );
  ui.seed.value = String(randomInteger(Number(ui.seed.min), Number(ui.seed.max)));
  generateComposition(readSettings());
});

const fullscreenButton = document.getElementById("fullscreen-toggle");
fullscreenButton.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  } catch (error) {
    console.error("Failed to toggle full screen:", error);
  }
});

document.addEventListener("fullscreenchange", () => {
  const isFullscreen = Boolean(document.fullscreenElement);
  const label = isFullscreen ? "Exit full screen" : "Enter full screen";
  fullscreenButton.title = label;
  fullscreenButton.setAttribute("aria-label", label);
  fullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
});

function randomOption(select) {
  const index = randomInteger(0, select.options.length - 1);
  return select.options[index].value;
}

function randomInteger(min, max) {
  const value = crypto.getRandomValues(new Uint32Array(1))[0];
  return min + (value % (max - min + 1));
}

function init() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, 1, 10, 7000);
  camera.position.set(54, 35, -54);
  renderer = new THREE.WebGLRenderer();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  renderArea.appendChild(renderer.domElement);
  resizeRenderer();

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 27, 0);
  controls.minPolarAngle = Math.PI / 3;

  controls.maxPolarAngle = Math.PI / 2;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.enablePan = true;
  controls.minDistance = 50;
  controls.maxDistance = 400;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 20.0;

  generateComposition(readSettings());
  controls.update();
  animate();
}

document.addEventListener("keydown", handleKeyDown);

const keys = {
  DOWNL_JPG: "KeyJ",
  DOWNL_OBJ: "KeyO",
  DOWNL_STL: "KeyS",
  CAPTURE_GIF: "KeyC",
};

function handleKeyDown(event) {
  if (event.target.closest?.("input, select, button")) return;

  switch (event.code) {
    case keys.DOWNL_JPG:
      downloadJPG(scene, renderer, camera, featureNom);
      break;
    case keys.DOWNL_OBJ:
    case keys.DOWNL_STL:
      if (meshExportsEnabled) {
        import("./downloadMesh.js")
          .then(({ downloadOBJ, downloadSTL }) => {
            const download =
              event.code === keys.DOWNL_OBJ ? downloadOBJ : downloadSTL;
            download(scene, renderer, camera, featureNom);
          })
          .catch((error) => console.error("Mesh export failed:", error));
      }
      break;
    case keys.CAPTURE_GIF:
      toggleGifCapture();
      break;
  }
}

function toggleGifCapture() {
  if (capturing || captureRequested) {
    stopGifCapture();
    return;
  }

  captureRequested = true;
  if (generationComplete) startGifCapture();
}

function startGifCapture() {
  captureRequested = false;
  const scale = Math.min(
    1,
    captureMaxDimension /
      Math.max(renderArea.clientWidth, renderArea.clientHeight)
  );
  const captureWidth = Math.max(1, Math.round(renderArea.clientWidth * scale));
  const captureHeight = Math.max(1, Math.round(renderArea.clientHeight * scale));
  captureRenderer = new THREE.WebGLRenderer({ antialias: true });
  captureRenderer.setPixelRatio(1);
  captureRenderer.setSize(captureWidth, captureHeight);
  captureCamera = camera.clone();
  captureAspect = captureWidth / captureHeight;
  captureCamera.aspect = captureAspect;
  captureCamera.updateProjectionMatrix();
  captureBasePosition = camera.position.clone();
  captureBaseQuaternion = camera.quaternion.clone();
  captureTarget = controls.target.clone();
  capturer = new CCapture({
    format: "gif",
    workersPath: "lib/",
    name: featureNom,
    framerate: captureFramerate,
  });
  autoRotateBeforeCapture = controls.autoRotate;
  controlInputsBeforeCapture = {
    rotate: controls.enableRotate,
    zoom: controls.enableZoom,
    pan: controls.enablePan,
  };
  controls.enableRotate = false;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.autoRotate = false;
  capturedRotationFrames = 0;
  capturer.start();
  capturing = true;
}

function stopGifCapture(save = true) {
  captureRequested = false;
  if (!capturing || !capturer) return;

  const activeCapturer = capturer;
  activeCapturer.stop();
  captureRenderer.dispose();
  captureRenderer = null;
  captureCamera = null;
  captureAspect = null;
  captureBasePosition = null;
  captureBaseQuaternion = null;
  captureTarget = null;
  controls.autoRotate = autoRotateBeforeCapture;
  controls.enableRotate = controlInputsBeforeCapture.rotate;
  controls.enableZoom = controlInputsBeforeCapture.zoom;
  controls.enablePan = controlInputsBeforeCapture.pan;
  capturer = null;
  capturing = false;
  if (save) activeCapturer.save();
}

function addBlackCube() {
  const cubeGeometry = new THREE.BoxGeometry(40, 1, 40);
  const cubeMaterial = new THREE.MeshBasicMaterial({ color: "black" });
  const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
  cube.position.set(0, -1, 0);
  scene.add(cube);
}

function genererAutomateCellulaire(explicitGrid, generations, rule, colors, geometryType) {
  const ca = [explicitGrid];

  for (let gen = 1; gen < generations; gen++) {
    const nextGen = calculateNextGeneration(ca[gen - 1], rule);
    ca.push(nextGen);
  }

  let currentGenerationIndex = 0;
  const delay = 30;
  const matrix = new THREE.Matrix4();
  const lengthExtrusA = 1;
  const widthExtrusA = 1;
  const highExtrusA = 0.65;

  const offsetX = ((explicitGrid.length - 1) * lengthExtrusA) / 2;
  const offsetZ = ((explicitGrid[0].length - 1) * widthExtrusA) / 2;

  let geometry;
  if (geometryType === "shape2") {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(1, 0);
    shape.lineTo(1, 1);
    shape.lineTo(0, 1);
    shape.lineTo(0, 0);
    geometry = new THREE.ExtrudeGeometry([shape], {
      steps: 1,
      depth: highExtrusA,
      bevelEnabled: true,
      bevelThickness: 0.4,
      bevelSize: 0.2,
      bevelOffset: 0.2,
      bevelSegments: 1,
    });
  } else {
    console.error(`Type de géométrie "${geometryType}" non reconnu.`);
    return;
  }

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...dichroicShader.uniforms,
      lineColorStart: { value: colors.colorStart },
      lineColorEnd: { value: colors.colorEnd },
    },
    vertexShader: dichroicShader.vertexShader,
    fragmentShader: dichroicShader.fragmentShader,
    side: THREE.DoubleSide,
  });

  const maxInstances =
    explicitGrid.length * explicitGrid[0].length * generations;
  const instancedMesh = new THREE.InstancedMesh(
    geometry,
    material,
    maxInstances
  );
  scene.add(instancedMesh);

  let lastTime = 0;

  function renderNextGeneration(time) {
    if (time - lastTime >= delay) {
      if (currentGenerationIndex < generations) {
        const generation = ca[currentGenerationIndex];

        let instanceId =
          currentGenerationIndex * explicitGrid.length * explicitGrid[0].length;

        generation.forEach((row, x) => {
          row.forEach((cell, z) => {
            const positionX = x * lengthExtrusA - offsetX;
            const positionZ = z * widthExtrusA - offsetZ;
            const positionY = currentGenerationIndex * highExtrusA;

            if (cell === 1) {
              matrix.makeTranslation(positionX, positionY, positionZ);
              instancedMesh.setMatrixAt(instanceId++, matrix);
              instancedMesh.instanceMatrix.needsUpdate = true;
              instancedMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
            } else {
              matrix.makeScale(0, 0, 0);
              instancedMesh.setMatrixAt(instanceId++, matrix);
              instancedMesh.instanceMatrix.needsUpdate = true;
              instancedMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
            }
          });
        });

        currentGenerationIndex++;
        lastTime = time;
      }
    }

    if (currentGenerationIndex < generations) {
      generationFrame = requestAnimationFrame(renderNextGeneration);
    } else {
      generationFrame = null;
      generationComplete = true;
    }
  }
  generationFrame = requestAnimationFrame(renderNextGeneration);
}

function calculateNextGeneration(previousGeneration, rule) {
  return previousGeneration.map((row, i) =>
    row.map((cell, j) => {
      const neighbors = countLiveNeighbors(previousGeneration, i, j);
      return rule(cell, neighbors);
    })
  );
}

function countLiveNeighbors(grid, x, z) {
  let count = 0;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      if (!(i === 0 && j === 0) && isLive(x + i, z + j, grid)) count++;
    }
  }
  return count;
}

function isLive(x, z, grid) {
  return (
    x >= 0 &&
    x < grid.length &&
    z >= 0 &&
    z < grid[0].length &&
    grid[x][z] === 1
  );
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);

  if (captureRequested && generationComplete) startGifCapture();

  if (capturing && capturer) {
    const totalCaptureFrames = captureFramesPerTurn * captureRotationTurns;
    if (capturedRotationFrames >= totalCaptureFrames) {
      stopGifCapture();
    } else {
      captureCamera.copy(camera);
      const angle =
        (-2 * Math.PI * capturedRotationFrames) / totalCaptureFrames;
      const rotation = new THREE.Quaternion().setFromAxisAngle(
        captureRotationAxis,
        angle
      );
      captureCamera.position
        .copy(captureBasePosition)
        .sub(captureTarget)
        .applyQuaternion(rotation)
        .add(captureTarget);
      captureCamera.quaternion
        .copy(captureBaseQuaternion)
        .premultiply(rotation);
      captureCamera.aspect = captureAspect;
      captureCamera.updateProjectionMatrix();
      captureCamera.updateMatrixWorld();
      captureRenderer.render(scene, captureCamera);
      capturer.capture(captureRenderer.domElement);
      capturedRotationFrames++;
    }
  }
}

function resizeRenderer() {
  const { clientWidth, clientHeight } = renderArea;
  renderer.setSize(clientWidth, clientHeight);
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resizeRenderer);

init();
