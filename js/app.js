// app.js
import { Layer } from './layer.js';
import { nextDemoFactory } from './demos.js';
import { rafLoop } from './utils.js';

const stage = document.getElementById('stage');
const addBtn = document.getElementById('addLayerBtn');
const upBtn = document.getElementById('moveUpBtn');
const downBtn = document.getElementById('moveDownBtn');
const delBtn = document.getElementById('deleteLayerBtn');
const selectEl = document.getElementById('layerSelect');
const visibleToggle = document.getElementById('visibleToggle');
const opacityRange = document.getElementById('opacityRange');
const opacityOut = document.getElementById('opacityOut');
const fpsEl = document.getElementById('fps');

let layers = [];
let activeIndex = -1;

function activeLayer() {
  return (activeIndex >= 0 ? layers[activeIndex] : null);
}

// Maintain z-index based on order in `layers`
function applyZ() {
  layers.forEach((layer, i) => {
    layer.canvas.style.zIndex = String(i + 1); // bottom = 1, top = N
  });
}

// Refresh layer dropdown
function refreshSelect() {
  const prev = selectEl.value;
  selectEl.innerHTML = '';
  layers.forEach((l, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `${i}: ${l.label}`;
    selectEl.appendChild(opt);
  });

  if (layers.length === 0) {
    activeIndex = -1;
  } else {
    // keep previous index if possible, else select the last
    if (prev && Number(prev) < layers.length) activeIndex = Number(prev);
    else activeIndex = layers.length - 1;
  }

  if (activeIndex >= 0) {
    selectEl.value = String(activeIndex);
  }

  // Sync control states with the active layer
  syncPerLayerControls();
  updateButtons();
}

function updateButtons() {
  const has = activeIndex >= 0;
  upBtn.disabled = !has || activeIndex === layers.length - 1;
  downBtn.disabled = !has || activeIndex === 0;
  delBtn.disabled = !has;
  visibleToggle.disabled = !has;
  opacityRange.disabled = !has;
}

function syncPerLayerControls() {
  const l = activeLayer();
  if (!l) {
    visibleToggle.checked = false;
    opacityRange.value = '1';
    opacityOut.textContent = '1.00';
    return;
  }
  visibleToggle.checked = !!l.visible;
  opacityRange.value = String(l.opacity);
  opacityOut.textContent = Number(l.opacity).toFixed(2);
}

// Create and start a new layer
function addLayer() {
  const demo = nextDemoFactory();
  const layer = new Layer({
    container: stage,
    demo,
    label: `Layer ${layers.length} — ${demo.name}`,
  });
  layer.start();

  layers.push(layer);
  applyZ();
  refreshSelect();
}

// Move selected layer up (toward top)
function moveUp() {
  if (activeIndex < 0 || activeIndex >= layers.length - 1) return;
  const tmp = layers[activeIndex];
  layers[activeIndex] = layers[activeIndex + 1];
  layers[activeIndex + 1] = tmp;
  activeIndex++;
  // Re-append DOM in new order
  for (const l of layers) stage.appendChild(l.canvas);
  applyZ();
  refreshSelect();
}

// Move selected layer down (toward bottom)
function moveDown() {
  if (activeIndex <= 0) return;
  const tmp = layers[activeIndex];
  layers[activeIndex] = layers[activeIndex - 1];
  layers[activeIndex - 1] = tmp;
  activeIndex--;
  for (const l of layers) stage.appendChild(l.canvas);
  applyZ();
  refreshSelect();
}

// Delete selected layer
function deleteLayer() {
  if (activeIndex < 0) return;
  const [removed] = layers.splice(activeIndex, 1);
  removed.destroy();
  activeIndex = Math.min(activeIndex, layers.length - 1);
  applyZ();
  refreshSelect();
}

// Resize all layers to match stage
function resizeAll() {
  layers.forEach(l => l.resize());
}

// -- Events --

function handleSelectChange() {
  // Selecting in dropdown explicitly changes the active layer
  activeIndex = Number(selectEl.value);
  syncPerLayerControls();
  updateButtons();
}

function handleVisibleToggle() {
  const l = activeLayer();
  if (!l) return;
  l.setVisible(visibleToggle.checked);
}

function handleOpacityChange() {
  const l = activeLayer();
  if (!l) return;
  const v = Number(opacityRange.value);
  l.setOpacity(v);
  opacityOut.textContent = v.toFixed(2);
}

// FPS readout (averaged)
let frames = 0;
let accum = 0;
const fpsLoop = rafLoop((dt) => {
  frames++;
  accum += dt;
  if (accum >= 0.5) {
    const fps = Math.round(frames / accum);
    fpsEl.textContent = `FPS: ${fps}`;
    frames = 0; accum = 0;
  }
});

// Wire events
addBtn.addEventListener('click', addLayer);
upBtn.addEventListener('click', moveUp);
downBtn.addEventListener('click', moveDown);
delBtn.addEventListener('click', deleteLayer);
selectEl.addEventListener('change', handleSelectChange);
visibleToggle.addEventListener('change', handleVisibleToggle);
opacityRange.addEventListener('input', handleOpacityChange);

window.addEventListener('resize', resizeAll, { passive: true });

// Initialize with 3 distinct layers of dummy data
addLayer();
addLayer();
addLayer();

fpsLoop.start();
