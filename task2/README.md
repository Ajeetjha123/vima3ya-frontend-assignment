# Task 2 — 3D Model Viewer with Three.js (Optimized Loading)

A standalone web page / React app that loads and displays a Draco-compressed `.glb`
3D model using Three.js, with a focus on optimized loading, lazy imports, and proper
GPU memory management.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

### Installation & Development

```bash
git clone <your-repo-url>
cd task2

npm install

npm run dev
```

The app will be available at `http://localhost:5173` by default.

### Other Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the Vite development server    |
| `npm run build`   | Build the project for production     |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run ESLint across the project        |

---

## 🛠️ Tech Stack

| Tool                                                                     | Version        | Purpose                         |
| ------------------------------------------------------------------------ | -------------- | ------------------------------- |
| [React](https://react.dev/)                                              | ^19.2.5        | UI framework                    |
| [Vite](https://vitejs.dev/)                                              | ^8.0.10        | Build tool & dev server         |
| [Three.js](https://threejs.org/)                                         | ^0.184.0       | 3D rendering engine             |
| [GLTFLoader](https://threejs.org/docs/#examples/en/loaders/GLTFLoader)   | (via Three.js) | Loads `.glb` / `.gltf` models   |
| [DRACOLoader](https://threejs.org/docs/#examples/en/loaders/DRACOLoader) | (via Three.js) | Decodes Draco-compressed meshes |

---

## 📦 The 3D Model

The `.glb` model included in this repo (`/public/model-compressed.glb`) was
created and exported specifically for this task — not downloaded from an asset
library.

### Draco Compression

The model was compressed post-export using `gltf-pipeline`:

```bash
npx gltf-pipeline -i model.glb -o model-compressed.glb --draco.compressMeshes
```

See [`NOTES.md`](./NOTES.md) for the before/after file size comparison.

---

## ✨ Features

### Optimized GLB Loading

Three.js loads the model via `GLTFLoader` with `DRACOLoader` configured to use
Google's hosted Draco decoder WASM:

```js
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath(
  "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
);

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
```

### Loading Indicator

While the model is being fetched and decoded, a visible loading indicator
(spinner / progress text) is shown. It is removed automatically once the model
is ready to render.

### Load Time Logging

Load duration is measured with the Performance API and printed to the browser
console:

```js
const start = performance.now();
console.log(`Model loaded in ${(performance.now() - start).toFixed(2)}ms`);
```

Open DevTools → Console tab to see the output after the model appears.

### Lazy-Loaded Three.js

Three.js is loaded via a dynamic import so it does not block the initial page
render:

```js
const THREE = await import("three");
```

This keeps the First Contentful Paint fast — the page shell and loading indicator
appear immediately, while Three.js is fetched in the background.

### GPU Memory Cleanup (`dispose()`)

All Three.js GPU resources (geometries, materials, textures, renderer) are
properly disposed when the viewer unmounts, preventing VRAM leaks in long-running
sessions.

---

## 📁 Project Structure

```
task2/
├── public/
│   └── model-compressed.glb    # Draco-compressed 3D model
├── src/
│   ├── App.jsx                  # Root component (React.lazy + Suspense wrapper)
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global styles
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── NOTES.md                     # File sizes, lazy loading rationale, dispose() explanation
```

---

## 📋 Assessment Requirements Checklist

- [x] 3D model created/assembled by hand (not a downloaded asset)
- [x] Exported as `.glb` and Draco-compressed with `gltf-pipeline`
- [x] `GLTFLoader` + `DRACOLoader` configured with the Google-hosted decoder path
- [x] Visible loading indicator shown while model loads
- [x] Loading indicator removed once model is displayed
- [x] Load time logged to console via `performance.now()`
- [x] Three.js loaded with a dynamic import (lazy, non-blocking)
- [x] `.glb` file included in the repository under `/public`
- [x] `NOTES.md` with file size comparison, lazy loading explanation, and `dispose()` consequences
- [x] Runs with `npm install && npm run dev`
- [x] Built with Vite

---

## 📄 License

This project was created as part of a front-end assessment. Not intended for
production use.
