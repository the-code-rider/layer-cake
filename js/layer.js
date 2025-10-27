// layer.js
import { fitCanvasToElement, rafLoop } from './utils.js';

let LAYER_ID = 1;

export class Layer {
  constructor({ container, demo, label }) {
    this.id = LAYER_ID++;
    this.label = label || `Layer ${this.id} (${demo?.name ?? 'Demo'})`;
    this.demo = demo;
    this.container = container;

    this.visible = true;
    this.opacity = 1;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'canvas-layer';
    this.canvas.setAttribute('aria-label', this.label);

    this.ctx = this.canvas.getContext('2d', { alpha: true, desynchronized: true });

    this.loop = rafLoop((dt) => this.draw(dt));

    // Attach to DOM
    this.container.appendChild(this.canvas);
    // First size + setup
    this.resize();
    this.demo?.setup?.(this.ctx);
    this.applyStyle();
  }

  resize() {
    fitCanvasToElement(this.canvas, this.container);
    // Re-run setup to adapt to new size
    this.demo?.setup?.(this.ctx);
  }

  draw(dt) {
    if (!this.visible) return; // skip work if hidden
    this.demo?.draw?.(this.ctx, dt, { canvas: this.canvas });
  }

  setVisible(v) {
    this.visible = Boolean(v);
    this.applyStyle();
  }

  setOpacity(a) {
    const val = Math.max(0, Math.min(1, Number(a)));
    this.opacity = val;
    this.applyStyle();
  }

  applyStyle() {
    this.canvas.style.display = this.visible ? 'block' : 'none';
    this.canvas.style.opacity = String(this.opacity);
  }

  start() { this.loop.start(); }
  stop() { this.loop.stop(); }

  destroy() {
    this.stop();
    this.canvas.remove();
  }
}
