# Layered Canvas — Experimental App

A clean, modular demo that stacks multiple `<canvas>` elements as independent layers, each with its own lightweight render loop. Layers can be added, reordered, toggled visible, given opacity, and deleted. The canvases automatically size for high-DPI displays and are designed for efficient rendering.

---

## What’s included

```
layers-canvas-app/
├─ index.html
├─ styles.css
└─ js/
   ├─ app.js        # app wiring, controls, layer management
   ├─ layer.js      # Layer class (canvas + loop + per-layer state)
   ├─ demos.js      # Small demo draw modules used as layer content
   └─ utils.js      # helpers: DPR, fitCanvasToElement, rafLoop, etc.
```

---

## Features

* Full-viewport stacked canvases (each canvas = a layer).
* Add / Move Up / Move Down / Delete layers.
* Per-layer:

  * Visibility toggle (hides and stops drawing work).
  * Opacity slider (0.00 — 1.00).
* Active-layer selection via dropdown — selecting a layer immediately becomes active and updates the controls.
* Independent rAF loops per layer so heavy work in one layer doesn't block others.
* Hi-DPI aware (devicePixelRatio scaling).
* Lightweight demo visuals (starfield, neon grid, bouncers, rotating squares) to show different rendering strategies.
* Small FPS readout.

---

## Quick start

1. Clone or download the project folder to your machine.

2. Serve it with a static server. Examples:

Using Python 3 (built-in):

```bash
# from inside layers-canvas-app/
python -m http.server 5500
# then open http://localhost:5500 in your browser
```

Using Node + http-server:

```bash
npm install -g http-server
http-server -p 5500
# open http://localhost:5500
```

You can also open `index.html` directly in some browsers, but a small static server is recommended for consistent behavior.

---

## How it works — overview

* `app.js` manages the list of `Layer` instances and UI controls.
* `layer.js` creates a `<canvas>`, sets up a 2D context with `desynchronized: true`, sizes the canvas to the container using `utils.fitCanvasToElement`, and owns a small RAF-driven loop (`rafLoop`) that calls its demo `draw()` each frame.
* `demos.js` exports demo constructors. Each demo exposes `setup(ctx)` and `draw(ctx, dt)`; the app calls `setup()` after canvas sizing so the demo can seed any per-size state.
* `utils.js` contains helper utilities:

  * DPR handling and a `fitCanvasToElement` function that sets canvas width/height and the backing scale transform.
  * A small `rafLoop(fn)` helper that returns an object with `.start()` / `.stop()`.

Important behavior:

* When a layer is hidden (`visible = false`), its `draw()` is skipped and the canvas is `display: none` (so it does not consume GPU/composition overhead).
* Each canvas is sized to the visible pixel dimensions (canvas.width/height scaled by DPR) and the drawing context is transformed once with `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` for crisp rendering.

---

## Extending

Add a new visual demo:

1. Open `js/demos.js`.
2. Add a factory function that returns `{ name, setup(ctx), draw(ctx, dt) }`.
3. Add the factory to the `DEMOS` array so `nextDemoFactory()` will rotate through it.

Customize layer UI:

* `app.js` contains the UI bindings for the dropdown, visibility, and opacity. Add more controls (name edit, lock toggles, blending mode) here and apply changes to the `Layer` API.

Performance suggestions:

* For heavy, mostly-static layers: call `layer.stop()` after initial render and only re-start when a change is necessary.
* Debounce/limit `setup()` on rapid resize events if you add expensive setup logic.
* Consider combining static layers into a single cached canvas when possible.

Interaction routing:

* Currently `canvas` elements have `pointer-events: none`. If you want interactive layers, set `pointer-events` appropriately and implement per-layer hit-testing (mouse/touch routing to the topmost interactive layer).

Accessibility:

* Each canvas has `aria-label` set to its layer label.
* Controls are keyboard accessible and use focus-visible outlines.

---

## Development tips

* Use the dropdown to choose an active layer; the visibility checkbox and the opacity slider immediately reflect and modify that layer.
* Reordering uses the `layers` array order; the code re-appends canvases to `#stage` to maintain DOM stacking (this preserves correct hit-testing order when enabling pointer events).
* To pause all drawing during dev work, stop the FPS loop (in `app.js`) or call `.stop()` on layers.

---

## Troubleshooting

* Canvas looks blurry: make sure devicePixelRatio is respected (the app uses DPR by default). If you see incorrect scaling after dynamically resizing the window, reload or call `resizeAll()` (handled on window resize already).
* Layer won't show after adding: check the layer dropdown and ensure the layer is not hidden (visibility toggle) and opacity > 0.
* High CPU: try stopping static layers with `layer.stop()` or reduce the complexity in `demos.js`.

---

## License

This project is provided under the MIT License:

```
MIT License

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
...
```


