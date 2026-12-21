// All three views share one desktop coordinate system.
const viewport = document.querySelector('.viewport-content, #app');
function fitViewport() {
  const scale = Math.min(1.5, innerWidth / 1200, innerHeight / 820);
  viewport.style.width = innerWidth / scale + 'px';
  viewport.style.height = innerHeight / scale + 'px';
  viewport.style.setProperty('--viewport-scale', scale);
}
window.addEventListener('resize', fitViewport);
fitViewport();
