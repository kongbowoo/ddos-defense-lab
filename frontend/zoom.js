// The viewBox is reapplied when the simulator redraws its SVG.
const drawing = document.querySelector('#drawing');
const stage = document.querySelector('#stage');
const camera = { x: 0, y: 0, scale: 1 };
const size = { width: 760, height: 360 };
const zoomLabel = document.querySelector('#zoom-value');

function updateCamera() {
  const svg = drawing.querySelector('svg');
  if (!svg) return;
  const width = size.width / camera.scale;
  const height = size.height / camera.scale;
  camera.x = Math.max(0, Math.min(size.width - width, camera.x));
  camera.y = Math.max(0, Math.min(size.height - height, camera.y));
  svg.setAttribute('viewBox', [camera.x, camera.y, width, height].join(' '));
  zoomLabel.textContent = Math.round(camera.scale * 100) + '%';
}

function zoomBy(factor, point) {
  const scale = Math.max(1, Math.min(4, camera.scale * factor));
  const focus = point || {
    x: camera.x + size.width / (2 * camera.scale),
    y: camera.y + size.height / (2 * camera.scale)
  };
  camera.x = focus.x - (focus.x - camera.x) * camera.scale / scale;
  camera.y = focus.y - (focus.y - camera.y) * camera.scale / scale;
  camera.scale = scale;
  updateCamera();
}

function localPoint(event) {
  const matrix = drawing.querySelector('svg')?.getScreenCTM();
  return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
}

document.querySelector('#zoom-in').onclick = () => zoomBy(1.25);
document.querySelector('#zoom-out').onclick = () => zoomBy(0.8);
document.querySelector('#zoom-fit').onclick = () => {
  Object.assign(camera, { x: 0, y: 0, scale: 1 });
  updateCamera();
};
drawing.addEventListener('wheel', event => {
  if (event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  zoomBy(event.deltaY < 0 ? 1.15 : 1 / 1.15, localPoint(event));
}, { passive: false });

let drag;
drawing.addEventListener('pointerdown', event => {
  if (camera.scale === 1 || event.button !== 0 || drag) return;
  const inverse = drawing.querySelector('svg')?.getScreenCTM()?.inverse();
  if (!inverse) return;
  drag = { id: event.pointerId, inverse, point: new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse), x: camera.x, y: camera.y };
  drawing.setPointerCapture(event.pointerId);
});
drawing.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(drag.inverse);
  camera.x = drag.x + drag.point.x - point.x;
  camera.y = drag.y + drag.point.y - point.y;
  updateCamera();
});
drawing.addEventListener('lostpointercapture', () => { drag = undefined; });
new MutationObserver(updateCamera).observe(drawing, { childList: true });

const diagramOnly = document.querySelector('#diagram-only');
function toggleDiagram() {
  const active = document.body.classList.toggle('diagram-only');
  diagramOnly.setAttribute('aria-pressed', String(active));
}
diagramOnly.onclick = toggleDiagram;
const fullscreen = document.querySelector('#fullscreen');
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.title = 'Fullscreen unavailable';
  }
}
fullscreen.onclick = toggleFullscreen;
document.addEventListener('fullscreenchange', () => {
  fullscreen.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
});
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat ||
      event.target.closest?.('input, select, textarea, dialog, [contenteditable]')) return;
  if (event.key.toLowerCase() === 'f') toggleFullscreen();
  if (event.key.toLowerCase() === 'd') toggleDiagram();
});
updateCamera();
