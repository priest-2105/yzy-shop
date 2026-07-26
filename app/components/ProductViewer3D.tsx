"use client";

import {
  forwardRef,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
  ContactShadows,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

const MODEL_PATH = "/models/slide.glb";
const IMMERSIVE_HINT_KEY = "yzy-fit:seen-fullscreen-hint";

// Elevated three-quarter viewing angle (chosen by hand via the console
// logger below). Kept as a direction only — actual distance from the
// target is calculated per-viewport so framing stays correct at any
// screen size instead of using one fixed guessed distance.
const VIEW_DIRECTION = new THREE.Vector3(-5.86, 5.44, -0.11).normalize();
const FALLBACK_CAMERA_POSITION: [number, number, number] = [-5.86, 5.64, -0.11];

function SlideModel({
  color,
  onBoundsReady,
}: {
  color: string;
  onBoundsReady: (sphere: THREE.Sphere) => void;
}) {
  const { scene } = useGLTF(MODEL_PATH, "/draco/");
  const materialRef = useRef<THREE.MeshStandardMaterial | undefined>(undefined);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (!materialRef.current) {
          // Clone the model's own textured (rubber albedo/normal/roughness)
          // material once so we don't mutate the GLTF cache shared by
          // useGLTF across mounts, then tint it per colorway. Three
          // multiplies the base color texture by material.color, so the
          // rubber grain/normal detail stays intact across colors.
          materialRef.current = (
            child.material as THREE.MeshStandardMaterial
          ).clone();
        }
        child.material = materialRef.current;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(scene);
    const sphere = new THREE.Sphere();
    box.getBoundingSphere(sphere);
    onBoundsReady(sphere);
  }, [scene, onBoundsReady]);

  useEffect(() => {
    materialRef.current?.color.set(color);
  }, [color]);

  return <primitive object={scene} />;
}

/**
 * Frames the camera to fit the model's actual bounding sphere for the
 * current canvas size/aspect and fov — recalculated on every resize
 * (window resize, orientation change, entering/exiting fullscreen) so the
 * default view is never "too zoomed in" on a narrow viewport, and never
 * carries over a zoom level from a different-sized viewport.
 */
function CameraRig({
  bounds,
  controlsRef,
}: {
  bounds: THREE.Sphere | null;
  controlsRef: RefObject<OrbitControlsImpl | null>;
}) {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!bounds || size.width === 0 || size.height === 0) return;
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const vFov = THREE.MathUtils.degToRad(persp.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);

    // Distance required to fit the bounding sphere vertically and
    // horizontally; the larger of the two is the actual binding
    // constraint (e.g. horizontal on narrow/portrait viewports).
    const distV = bounds.radius / Math.sin(vFov / 2);
    const distH = bounds.radius / Math.sin(hFov / 2);
    const padding = 1.3;
    const distance = Math.max(distV, distH) * padding;

    camera.position
      .copy(bounds.center)
      .addScaledVector(VIEW_DIRECTION, distance);
    camera.lookAt(bounds.center);
    persp.updateProjectionMatrix();

    const controls = controlsRef.current;
    if (controls) {
      controls.target.copy(bounds.center);
      controls.minDistance = distance * 0.35;
      controls.maxDistance = distance * 2.2;
      controls.update();
      // So a later reset() (or simply re-entering this same size) lands
      // back on this calculated framing, not the original construction
      // defaults.
      controls.saveState();
    }
  }, [bounds, size.width, size.height, camera, controlsRef]);

  return null;
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

function logCameraPose(controls: OrbitControlsImpl) {
  const cam = controls.object;
  const t = controls.target;
  // eslint-disable-next-line no-console
  console.log(
    `camera={{ position: [${round(cam.position.x)}, ${round(cam.position.y)}, ${round(cam.position.z)}], fov: ${(cam as THREE.PerspectiveCamera).fov} }}\n` +
      `target={[${round(t.x)}, ${round(t.y)}, ${round(t.z)}]}`,
  );
}

function Scene({
  color,
  zoomEnabled,
  controlsRef,
}: {
  color: string;
  zoomEnabled: boolean;
  controlsRef: RefObject<OrbitControlsImpl | null>;
}) {
  const [bounds, setBounds] = useState<THREE.Sphere | null>(null);
  const handleBoundsReady = useCallback((s: THREE.Sphere) => setBounds(s), []);

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[3, 5, 2]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {/* Fill light from the opposite side so the shadow side of the
          model doesn't read as too dark against the white background. */}
      <directionalLight position={[-4, 2, 3]} intensity={0.6} />
      <Suspense fallback={null}>
        <SlideModel color={color} onBoundsReady={handleBoundsReady} />
        {/* Synthetic studio env map (no external HDR fetch) for soft
            reflections on the material. */}
        <Environment resolution={256}>
          <Lightformer
            intensity={2.4}
            rotation-x={Math.PI / 2}
            position={[0, 5, -2]}
            scale={[10, 10, 1]}
          />
          <Lightformer
            intensity={1.3}
            rotation-y={Math.PI / 2}
            position={[-5, 1, 0]}
            scale={[10, 2, 1]}
          />
          <Lightformer
            intensity={1.3}
            rotation-y={-Math.PI / 2}
            position={[5, 1, 0]}
            scale={[10, 2, 1]}
          />
        </Environment>
        <ContactShadows
          position={[0, -0.01, 0]}
          opacity={0.5}
          scale={6}
          blur={2.4}
          far={2}
        />
      </Suspense>
      <CameraRig bounds={bounds} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={zoomEnabled}
        onEnd={(e) => {
          const controls = e?.target as OrbitControlsImpl | undefined;
          if (controls) logCameraPose(controls);
        }}
      />
    </>
  );
}

function ExpandIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export type ProductViewer3DHandle = {
  /** Bounding rect of the rendered canvas, for fly-to-cart style animations. */
  getBoundingRect: () => DOMRect | null;
  /** Snapshot of the current frame as a data URL, or null if not ready. */
  getSnapshot: () => string | null;
};

export const ProductViewer3D = forwardRef<
  ProductViewer3DHandle,
  { color?: string }
>(function ProductViewer3D({ color = "#e8e6e1" }, handleRef) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  // CSS-driven "immersive view" instead of the native Fullscreen API:
  // iOS Safari doesn't support requestFullscreen() on arbitrary elements
  // at all, so relying on it left the button dead on iPhone. This works
  // identically on every device.
  const [isImmersive, setIsImmersive] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useImperativeHandle(handleRef, () => ({
    getBoundingRect: () =>
      containerRef.current?.querySelector("canvas")?.getBoundingClientRect() ??
      null,
    getSnapshot: () => {
      const canvas = containerRef.current?.querySelector("canvas");
      return canvas ? canvas.toDataURL("image/png") : null;
    },
  }));

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (isImmersive) {
      document.body.style.overflow = "hidden";
      if (localStorage.getItem(IMMERSIVE_HINT_KEY) !== "1") {
        setShowHint(true);
      }
    } else {
      document.body.style.overflow = previousOverflow;
      setShowHint(false);
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
    // No manual camera reset needed here: toggling immersive mode resizes
    // the canvas container, which CameraRig picks up via useThree's
    // `size` and re-fits automatically — so the non-immersive view never
    // inherits whatever zoom level was set inside immersive mode.
  }, [isImmersive]);

  // Escape is a nice-to-have on desktop; mobile has no such key, which is
  // why there's always a visible close button too.
  useEffect(() => {
    if (!isImmersive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsImmersive(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isImmersive]);

  useEffect(() => {
    if (!showHint) return;
    const timer = setTimeout(dismissHint, 4000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showHint]);

  const dismissHint = () => {
    setShowHint(false);
    localStorage.setItem(IMMERSIVE_HINT_KEY, "1");
  };

  return (
    <div
      ref={containerRef}
      className={
        isImmersive
          ? "fixed inset-0 z-100 bg-white"
          : "relative h-full w-full bg-white"
      }
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ preserveDrawingBuffer: true }}
        camera={{ position: FALLBACK_CAMERA_POSITION, fov: 32 }}
      >
        <Scene color={color} zoomEnabled={isImmersive} controlsRef={controlsRef} />
      </Canvas>

      <button
        type="button"
        onClick={() => setIsImmersive((v) => !v)}
        aria-label={isImmersive ? "Exit fullscreen view" : "View fullscreen"}
        className="absolute bottom-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/80 text-black backdrop-blur transition-colors hover:bg-white"
      >
        {isImmersive ? <CloseIcon /> : <ExpandIcon />}
      </button>

      {showHint && (
        <div
          onClick={dismissHint}
          className="absolute inset-0 flex cursor-pointer items-end justify-center bg-black/0 pb-20"
        >
          <div className="font-label flex items-center gap-4 rounded-full bg-black/80 px-5 py-3 text-[11px] tracking-wide text-white backdrop-blur">
            <span>DRAG TO ROTATE</span>
            <span className="text-white/40">·</span>
            <span>SCROLL TO ZOOM</span>
            <span className="text-white/40">·</span>
            <span>TAP ✕ TO EXIT</span>
          </div>
        </div>
      )}
    </div>
  );
});

useGLTF.preload(MODEL_PATH, "/draco/");
