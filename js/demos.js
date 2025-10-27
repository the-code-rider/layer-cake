// demos.js
import { rand, clamp } from './utils.js';

function sizeObj(canvas) {
  return {
    width: canvas.width / (canvas.getContext('2d').getTransform().a || 1),
    height: canvas.height / (canvas.getContext('2d').getTransform().a || 1),
  };
}

/** Demo 1: Parallax starfield */
export const Starfield = () => {
  let stars = [];
  return {
    name: 'Starfield',
    setup(ctx) {
      const { width, height } = sizeObj(ctx.canvas);
      stars = Array.from({ length: 160 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        z: rand(0.2, 1.0),
      }));
    },
    draw(ctx, dt) {
      const { width, height } = sizeObj(ctx.canvas);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#0b0f14';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#d9e6ff';
      for (const s of stars) {
        s.x -= 30 * s.z * dt;
        if (s.x < 0) { s.x = width; s.y = Math.random() * height; }
        const r = clamp(1.5 * s.z, 0.6, 2.2);
        ctx.globalAlpha = 0.6 + 0.4 * s.z;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };
};

/** Demo 2: Neon grid */
export const NeonGrid = () => {
  let t = 0;
  return {
    name: 'NeonGrid',
    setup() { t = 0; },
    draw(ctx, dt) {
      t += dt;
      const { width, height } = sizeObj(ctx.canvas);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#0e1118';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#66d0ff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.4 + 0.2 * Math.sin(t * 1.5);

      const spacing = 40;
      for (let x = 0; x < width; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x + (Math.sin((x + t * 60) * 0.01) * 4), 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y + (Math.cos((y + t * 60) * 0.01) * 4));
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }
  };
};

/** Demo 3: Bouncing balls */
export const Bouncers = () => {
  let balls = [];
  return {
    name: 'Bouncers',
    setup(ctx) {
      const { width, height } = sizeObj(ctx.canvas);
      balls = Array.from({ length: 24 }, () => ({
        x: rand(40, width - 40),
        y: rand(40, height - 40),
        vx: rand(-120, 120),
        vy: rand(-120, 120),
        r: rand(8, 18),
      }));
    },
    draw(ctx, dt) {
      const { width, height } = sizeObj(ctx.canvas);
      ctx.clearRect(0, 0, width, height);

      for (const b of balls) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x - b.r < 0) { b.x = b.r; b.vx *= -1; }
        if (b.x + b.r > width) { b.x = width - b.r; b.vx *= -1; }
        if (b.y - b.r < 0) { b.y = b.r; b.vy *= -1; }
        if (b.y + b.r > height) { b.y = height - b.r; b.vy *= -1; }

        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 216, 102, 0.9)';
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.stroke();
      }
    }
  };
};

/** Demo 4: Rotating squares */
export const RotatingSquares = () => {
  let t = 0;
  return {
    name: 'RotSquares',
    setup() { t = 0; },
    draw(ctx, dt) {
      t += dt;
      const { width, height } = sizeObj(ctx.canvas);
      ctx.clearRect(0, 0, width, height);

      const cols = 10, rows = 6;
      const cellW = width / cols, cellH = height / rows;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const cx = i * cellW + cellW / 2;
          const cy = j * cellH + cellH / 2;
          const s = Math.min(cellW, cellH) * 0.4;
          const angle = (i * 0.3 + j * 0.5 + t) * 0.8;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.fillStyle = 'rgba(119, 255, 203, 0.75)';
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.restore();
        }
      }
    }
  };
};

// Rotate through demos as layers are added
const DEMOS = [Starfield, NeonGrid, Bouncers, RotatingSquares];
let nextDemoIdx = 0;

export function nextDemoFactory() {
  const DemoCtor = DEMOS[nextDemoIdx % DEMOS.length];
  nextDemoIdx++;
  return DemoCtor();
}

