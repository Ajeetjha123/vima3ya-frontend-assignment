# NOTES.md — 3D Model Viewer

## GLB File Size (Before vs After Draco Compression)

| File | Size |
|------|------|
| `model.glb` (original) | **2.4 KB** |
| `model-compressed.glb` (Draco) | **1.4 KB** |

Compression ratio: ~42% reduction.

The model is a programmatically generated **icosahedron** (20-face low-poly gem shape)
built entirely in `scripts/create-model.mjs` with no external dependencies — raw GLB binary
assembled by hand following the glTF 2.0 spec. Draco compression was applied using:

```bash
npx gltf-pipeline -i public/models/model.glb \
  -o public/models/model-compressed.glb \
  --draco.compressMeshes
```

---

## What Lazy Loading Three.js Prevents

Three.js (`three` npm package) is ~650 KB minified / ~160 KB gzipped. Without lazy loading,
the browser must **download, parse, and execute** this entire bundle before the first pixel
of the page appears — directly increasing Time to First Contentful Paint (FCP) and
Largest Contentful Paint (LCP).

**Two lazy-loading layers are used in this project:**

1. **`React.lazy(() => import('./ModelViewer'))`** in `App.jsx`
   — Splits `ModelViewer.jsx` (and everything it imports, including Three.js) into a
   separate JS chunk. Vite/Rollup emits it as `three-core-[hash].js`. The browser only
   requests this chunk after React renders the `<Suspense>` boundary — so the initial HTML
   shell and app chrome appear instantly.

2. **`const THREE = await import('three')`** inside `ModelViewer.jsx`'s `useEffect`
   — Even within the lazy-loaded chunk, the Three.js WebGL context is not initialised
   until the component actually mounts. This keeps the React render phase free of heavy
   synchronous work.

**Net result:** The initial JS payload the browser parses for first render is
just React (~45 KB gz) and the app shell — not Three.js.

---

## What Breaks Without `dispose()` in a Long-Running Session

`renderer.dispose()` (and related `geometry.dispose()`, `material.dispose()`,
`texture.dispose()`) release GPU-side resources that JavaScript's garbage collector
**cannot see or free**.

Without `dispose()` on unmount:

| Resource | What leaks |
|----------|-----------|
| `WebGLRenderer` | A WebGL context slot (browsers allow ~8–16 per tab) |
| Geometry buffers | VRAM — Float32Arrays uploaded to the GPU stay allocated |
| Textures | VRAM — each texture stays in GPU memory indefinitely |
| Shader programs | GPU program objects, one per unique material |

In a long-running SPA where the `<ModelViewer>` mounts and unmounts (e.g. navigating
between routes), every unmount without `dispose()` leaks ~N MB of VRAM. After enough
cycles the browser tab will:

- Show black/corrupted renders (context limit hit)
- Slow down due to GPU memory pressure
- Eventually **crash the tab** with an out-of-memory error

This project calls `renderer.dispose()` and `dracoLoader.dispose()` in the `useEffect`
cleanup function, which runs on every unmount.
