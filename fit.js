// Keep the complete interface in view without clipping controls.
const viewport = document.querySelector('.viewport-content');

function fitViewport() {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const layoutWidth = Math.max(width, 360);
  viewport.style.width = layoutWidth + 'px';
  viewport.style.minHeight = height + 'px';
  const scale = Math.min(1, width / viewport.scrollWidth, height / viewport.scrollHeight);
  viewport.style.setProperty('--viewport-scale', scale);
  viewport.style.marginLeft = Math.max(0, (width - layoutWidth * scale) / 2) + 'px';
}
window.addEventListener('resize', fitViewport);
new ResizeObserver(fitViewport).observe(viewport);
fitViewport();
