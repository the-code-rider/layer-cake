// utils.js

export const DPR = Math.max(1, Math.min(3, window.devicePixelRatio || 1));

export function fitCanvasToElement(canvas, element, dpr = DPR) {
  const { width, height } = element.getBoundingClientRect();
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // scale once
  }
}

export function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

export function rand(min, max) {
  return Math.random() * (max - min) + min;
}

export function rafLoop(fn) {
  let id = 0, running = false, last = performance.now();

  function tick(now) {
    const dt = (now - last) / 1000;
    last = now;
    fn(dt, now);
    if (running) id = requestAnimationFrame(tick);
  }

  return {
    start() { if (!running) { running = true; last = performance.now(); id = requestAnimationFrame(tick); } },
    stop() { running = false; cancelAnimationFrame(id); },
    get running() { return running; }
  };
}

