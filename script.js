import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const GRAVITY = 10;
const START_HEIGHT = 20;
const DT = 1 / 120;
const TRAIL_INTERVAL = 0.1;
const TRAIL_STEPS = Math.round(TRAIL_INTERVAL / DT);
const SLOW_TIME_SCALE = 0.25;
const MAX_FRAME_DELTA = 0.1;
const MAX_STEPS_PER_FRAME = 30;

const BALL_RADIUS = 0.5;
const FLOOR_SIZE = 40;
const GRID_DIVISIONS = 40;
const GRID_HEIGHT = 0.01;
const MARK_RADIUS = 0.1;
const POLE_SPACING = 5;
const POLE_X = -7;
const POLE_Z = -4;
const POLE_RADIUS = 0.08;
const TICK_LENGTH = 0.7;
const TICK_THICKNESS = 0.06;
const LABEL_OFFSET = 1.1;
const LABEL_WIDTH = 2.4;
const LABEL_HEIGHT = 1.2;
const LABEL_FONT_SIZE = 64;
const LABEL_STROKE_WIDTH = 8;
const LABEL_TEXTURE_WIDTH = 256;
const LABEL_TEXTURE_HEIGHT = 128;

const CAMERA_FOV = 50;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 200;
const CAMERA_POSITION = [26, 20, 30];
const TARGET_HEIGHT = START_HEIGHT / 2;
const MIN_DISTANCE = 8;
const MAX_DISTANCE = 90;
const MAX_POLAR_ANGLE = Math.PI / 2 - 0.03;

const HEMISPHERE_INTENSITY = 1.4;
const DIRECTIONAL_INTENSITY = 1.8;
const LIGHT_POSITION = [12, 32, 16];
const SHADOW_MAP_SIZE = 1024;
const SHADOW_CAMERA_SIZE = 30;
const SHADOW_NEAR = 1;
const SHADOW_FAR = 90;
const SHADOW_BIAS = -0.0004;
const GRID_OPACITY = 0.35;
const FLOOR_ROUGHNESS = 0.95;
const BALL_ROUGHNESS = 0.45;
const BALL_METALNESS = 0.1;
const BALL_SEGMENTS = 32;
const BALL_RINGS = 24;
const MARK_SEGMENTS = 8;
const MARK_RINGS = 6;
const POLE_SEGMENTS = 8;
const PIXEL_RATIO_LIMIT = 2;

const COLORS = {
  background: 0x071a14,
  panel: 0x0d3b2e,
  text: 0xf5f7ef,
  green: 0x00ff6a,
  greenSecondary: 0x00c653,
  orange: 0xffb347,
};

const stage = document.getElementById('stage');
const statusText = document.getElementById('status');
const timeOutput = document.getElementById('time');
const velocityOutput = document.getElementById('velocity');
const distanceOutput = document.getElementById('distance');
const heightOutput = document.getElementById('height');
const dropButton = document.getElementById('drop');
const pauseButton = document.getElementById('pause');
const resetButton = document.getElementById('reset');
const slowToggle = document.getElementById('slow');
const trailToggle = document.getElementById('trail');

const state = {
  time: 0,
  velocity: 0,
  height: START_HEIGHT,
  steps: 0,
  running: false,
  landed: false,
  trail: [],
};

let accumulator = 0;

function reset() {
  state.time = 0;
  state.velocity = 0;
  state.height = START_HEIGHT;
  state.steps = 0;
  state.running = false;
  state.landed = false;
  state.trail.length = 0;
  accumulator = 0;
}

function drop() {
  if (state.running || state.landed) return;
  if (state.time === 0) {
    state.trail.push(state.height);
  }
  state.running = true;
}

function togglePause() {
  if (state.landed) return;
  if (state.running) {
    state.running = false;
  } else if (state.time > 0) {
    state.running = true;
  } else {
    drop();
  }
}

function step(dt) {
  if (!state.running || state.landed) return;

  state.velocity += GRAVITY * dt;
  state.height -= state.velocity * dt;
  state.time += dt;
  state.steps += 1;

  if (state.height <= 0) {
    state.height = 0;
    state.running = false;
    state.landed = true;
  }

  if (state.steps % TRAIL_STEPS === 0) {
    state.trail.push(state.height);
  }
}

function cssColor(hex) {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(COLORS.background);

const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, CAMERA_NEAR, CAMERA_FAR);
camera.position.set(...CAMERA_POSITION);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, PIXEL_RATIO_LIMIT));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.classList.add('stage__canvas');
stage.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, TARGET_HEIGHT, 0);
controls.enableDamping = true;
controls.minDistance = MIN_DISTANCE;
controls.maxDistance = MAX_DISTANCE;
controls.maxPolarAngle = MAX_POLAR_ANGLE;
controls.update();

scene.add(new THREE.HemisphereLight(COLORS.text, COLORS.panel, HEMISPHERE_INTENSITY));

const sunlight = new THREE.DirectionalLight(COLORS.text, DIRECTIONAL_INTENSITY);
sunlight.position.set(...LIGHT_POSITION);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
sunlight.shadow.camera.left = -SHADOW_CAMERA_SIZE;
sunlight.shadow.camera.right = SHADOW_CAMERA_SIZE;
sunlight.shadow.camera.top = SHADOW_CAMERA_SIZE;
sunlight.shadow.camera.bottom = -SHADOW_CAMERA_SIZE;
sunlight.shadow.camera.near = SHADOW_NEAR;
sunlight.shadow.camera.far = SHADOW_FAR;
sunlight.shadow.bias = SHADOW_BIAS;
scene.add(sunlight);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE),
  new THREE.MeshStandardMaterial({ color: COLORS.panel, roughness: FLOOR_ROUGHNESS })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(
  FLOOR_SIZE,
  GRID_DIVISIONS,
  COLORS.greenSecondary,
  COLORS.greenSecondary
);
grid.position.y = GRID_HEIGHT;
grid.material.transparent = true;
grid.material.opacity = GRID_OPACITY;
scene.add(grid);

function createLabel(text) {
  const canvas = document.createElement('canvas');
  canvas.width = LABEL_TEXTURE_WIDTH;
  canvas.height = LABEL_TEXTURE_HEIGHT;

  const context = canvas.getContext('2d');
  context.font = `bold ${LABEL_FONT_SIZE}px "JetBrains Mono", monospace`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = LABEL_STROKE_WIDTH;
  context.strokeStyle = cssColor(COLORS.background);
  context.fillStyle = cssColor(COLORS.green);
  context.strokeText(text, canvas.width / 2, canvas.height / 2);
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false })
  );
  sprite.scale.set(LABEL_WIDTH, LABEL_HEIGHT, 1);
  return sprite;
}

const rulerMaterial = new THREE.MeshStandardMaterial({
  color: COLORS.greenSecondary,
  roughness: FLOOR_ROUGHNESS,
});
const pole = new THREE.Mesh(
  new THREE.CylinderGeometry(POLE_RADIUS, POLE_RADIUS, START_HEIGHT, POLE_SEGMENTS),
  rulerMaterial
);
pole.position.set(POLE_X, TARGET_HEIGHT, POLE_Z);
scene.add(pole);

const tickGeometry = new THREE.BoxGeometry(TICK_LENGTH, TICK_THICKNESS, TICK_THICKNESS);
for (let height = 0; height <= START_HEIGHT; height += POLE_SPACING) {
  const tick = new THREE.Mesh(tickGeometry, rulerMaterial);
  tick.position.set(POLE_X + TICK_LENGTH / 2, height, POLE_Z);
  scene.add(tick);

  const label = createLabel(`${height} m`);
  label.position.set(POLE_X - LABEL_OFFSET, height, POLE_Z);
  scene.add(label);
}

const ball = new THREE.Mesh(
  new THREE.SphereGeometry(BALL_RADIUS, BALL_SEGMENTS, BALL_RINGS),
  new THREE.MeshStandardMaterial({
    color: COLORS.orange,
    roughness: BALL_ROUGHNESS,
    metalness: BALL_METALNESS,
  })
);
ball.castShadow = true;
scene.add(ball);

const trailGroup = new THREE.Group();
scene.add(trailGroup);
const markGeometry = new THREE.SphereGeometry(MARK_RADIUS, MARK_SEGMENTS, MARK_RINGS);
const markMaterial = new THREE.MeshBasicMaterial({ color: COLORS.green });

function syncTrail() {
  trailGroup.visible = trailToggle.checked;

  state.trail.forEach((height, index) => {
    let mark = trailGroup.children[index];
    if (!mark) {
      mark = new THREE.Mesh(markGeometry, markMaterial);
      trailGroup.add(mark);
    }
    mark.visible = true;
    mark.position.set(0, height + MARK_RADIUS, 0);
  });

  for (let index = state.trail.length; index < trailGroup.children.length; index += 1) {
    trailGroup.children[index].visible = false;
  }
}

function render() {
  ball.position.set(0, state.height + BALL_RADIUS, 0);
  syncTrail();

  timeOutput.textContent = state.time.toFixed(2);
  velocityOutput.textContent = state.velocity.toFixed(2);
  distanceOutput.textContent = (START_HEIGHT - state.height).toFixed(2);
  heightOutput.textContent = state.height.toFixed(2);

  if (state.landed) {
    statusText.textContent = 'Aterrissou!';
  } else if (state.running) {
    statusText.textContent = 'Caindo...';
  } else if (state.time > 0) {
    statusText.textContent = 'Pausado';
  } else {
    statusText.textContent = 'Pronto para soltar';
  }

  dropButton.disabled = state.running || state.landed;
  pauseButton.disabled = state.landed || (state.time === 0 && !state.running);
  pauseButton.textContent =
    state.time > 0 && !state.landed && !state.running ? 'Continuar' : 'Pausar';

  controls.update();
  renderer.render(scene, camera);
}

function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (width === 0 || height === 0) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

dropButton.addEventListener('click', drop);
pauseButton.addEventListener('click', togglePause);
resetButton.addEventListener('click', reset);
trailToggle.addEventListener('change', () => {
  trailGroup.visible = trailToggle.checked;
});

resize();
new ResizeObserver(resize).observe(stage);
window.addEventListener('resize', resize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const realDelta = Math.min(clock.getDelta(), MAX_FRAME_DELTA);
  accumulator += realDelta * (slowToggle.checked ? SLOW_TIME_SCALE : 1);

  let steps = 0;
  while (accumulator >= DT && steps < MAX_STEPS_PER_FRAME) {
    step(DT);
    accumulator -= DT;
    steps += 1;
  }
  if (steps === MAX_STEPS_PER_FRAME) {
    accumulator = 0;
  }

  render();
}

animate();
