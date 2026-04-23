import { lazy, Suspense } from "react";
import "./App.css";

const ModelViewer = lazy(() => import("./ModelViewer"));

function InitialFallback() {
  return (
    <div className="initial-fallback">
      <div className="ring-spinner" />
      <p>Loading 3D engine…</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>3D Model Viewer</h1>
        <span className="badge">Three.js · Draco · Lazy Loaded</span>
      </header>
      <Suspense fallback={<InitialFallback />}>
        <ModelViewer />
      </Suspense>
    </div>
  );
}
