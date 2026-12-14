// Render at 150% when space permits and fit shorter windows without clipping.
const viewport = document.querySelector('.viewport-content');
const preferredScale = 1.5;

function fitViewport() {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const layoutWidth = Math.max(Math.floor(width / preferredScale), width > 1080 ? 790 : 360);
  viewport.style.width = layoutWidth + 'px';
  viewport.style.height = height / preferredScale + 'px';
  let scale = Math.min(preferredScale, width / viewport.scrollWidth, height / viewport.scrollHeight);
  if (width > 1080 && scale < preferredScale) {
    viewport.style.width = Math.ceil(width / scale) + 'px';
    scale = Math.min(scale, width / viewport.scrollWidth, height / viewport.scrollHeight);
  }
  viewport.style.setProperty('--viewport-scale', scale);
  viewport.style.marginLeft = Math.max(0, (width - viewport.offsetWidth * scale) / 2) + 'px';
}
window.addEventListener('resize', fitViewport);
new ResizeObserver(fitViewport).observe(viewport);
fitViewport();
