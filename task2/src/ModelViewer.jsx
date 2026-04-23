import { useEffect, useRef, useState } from "react";
import "./ModelViewer.css";

export default function ModelViewer() {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer = null;
    let animationId = null;
    let isMounted = true;
    let resizeCleanup = null;

    const start = performance.now();

    async function init() {
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const { DRACOLoader } =
        await import("three/addons/loaders/DRACOLoader.js");

      if (!isMounted) return;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0d1117);
      scene.fog = new THREE.FogExp2(0x0d1117, 0.08);
      const w = el.clientWidth;
      const h = el.clientHeight;
      const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 100);
      camera.position.set(0, 1, 7);
      camera.lookAt(0, 0, 0);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      el.appendChild(renderer.domElement);
      const ambient = new THREE.AmbientLight(0x334466, 0.8);
      scene.add(ambient);

      const sun = new THREE.DirectionalLight(0xffffff, 2.5);
      sun.position.set(6, 10, 8);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      scene.add(sun);

      const rimLight = new THREE.PointLight(0x0088ff, 4, 20);
      rimLight.position.set(-4, 2, -4);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight(0xff4488, 2, 15);
      fillLight.position.set(4, -2, 4);
      scene.add(fillLight);
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(
        "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
      );

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);
      loader.load(
        "/models/model-compressed.glb",
        (gltf) => {
          console.log(
            `Model loaded in ${(performance.now() - start).toFixed(2)}ms`,
          );

          if (!isMounted) return;

          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          model.position.sub(center);
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              if (child.material) {
                child.material.envMapIntensity = 1.5;
              }
            }
          });

          scene.add(model);
          dracoLoader.dispose();
          setLoading(false);
          const clock = new THREE.Clock();
          function animate() {
            animationId = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            model.rotation.y = t * 0.4;
            model.rotation.x = Math.sin(t * 0.3) * 0.15;
            model.position.y = Math.sin(t * 0.5) * 0.12;
            rimLight.position.x = Math.sin(t * 0.7) * 5;
            rimLight.position.z = Math.cos(t * 0.7) * 5;

            renderer.render(scene, camera);
          }
          animate();
        },
        (xhr) => {
          if (xhr.total > 0 && isMounted) {
            setProgress(Math.round((xhr.loaded / xhr.total) * 100));
          }
        },
        (err) => {
          console.error("GLTFLoader error:", err);
          if (isMounted) setError("Failed to load 3D model.");
        },
      );
      const onResize = () => {
        if (!el || !renderer || !isMounted) return;
        const w = el.clientWidth;
        const h = el.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);
      resizeCleanup = () => window.removeEventListener("resize", onResize);
    }

    init();
    return () => {
      isMounted = false;
      cancelAnimationFrame(animationId);
      if (resizeCleanup) resizeCleanup();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === el) {
          el.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div className="viewer-wrapper">
      {loading && !error && (
        <div className="loading-overlay">
          <div className="ring-spinner large" />
          <p className="loading-text">
            {progress > 0
              ? `Decoding Draco mesh… ${progress}%`
              : "Initialising Three.js…"}
          </p>
          {progress > 0 && (
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="error-overlay">
          <p>⚠️ {error}</p>
          <small>Check the browser console for details.</small>
        </div>
      )}

      <div ref={mountRef} className="canvas-mount" />
    </div>
  );
}
