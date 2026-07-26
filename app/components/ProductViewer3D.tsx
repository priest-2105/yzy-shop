"use client";

import {
  forwardRef,
  Suspense,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas } from "@react-three/fiber";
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
const FULLSCREEN_HINT_KEY = "yzy-fit:seen-fullscreen-hint";

function SlideModel({ color }: { color: string }) {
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
  }, [scene]);

  useEffect(() => {
    materialRef.current?.color.set(color);
  }, [color]);

  return <primitive object={scene} />;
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
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[3, 5, 2]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Suspense fallback={null}>
        <SlideModel color={color} />
        {/* Synthetic studio env map (no external HDR fetch) for soft
            reflections on the material. */}
        <Environment resolution={256}>
          <Lightformer
            intensity={2}
            rotation-x={Math.PI / 2}
            position={[0, 5, -2]}
            scale={[10, 10, 1]}
          />
          <Lightformer
            intensity={1}
            rotation-y={Math.PI / 2}
            position={[-5, 1, 0]}
            scale={[10, 2, 1]}
          />
          <Lightformer
            intensity={1}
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
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={zoomEnabled}
        target={[0, 0.2, 0]}
        minDistance={1.2}
        maxDistance={6}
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
  const [isFullscreen, setIsFullscreen] = useState(false);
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
    const onChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);
      if (active && localStorage.getItem(FULLSCREEN_HINT_KEY) !== "1") {
        setShowHint(true);
      } else if (!active) {
        setShowHint(false);
        // Exiting fullscreen shouldn't carry over whatever zoom/pan the
        // user ended up at inside fullscreen — snap back to the default
        // framing used outside of it.
        controlsRef.current?.reset();
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!showHint) return;
    const timer = setTimeout(dismissHint, 4000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showHint]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current?.requestFullscreen();
    }
  };

  const dismissHint = () => {
    setShowHint(false);
    localStorage.setItem(FULLSCREEN_HINT_KEY, "1");
  };

  return (
    <div ref={containerRef} className="relative h-full w-full bg-white">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ preserveDrawingBuffer: true }}
        camera={{ position: [-5.86, 5.64, -0.11], fov: 32 }}
      >
        <Scene color={color} zoomEnabled={isFullscreen} controlsRef={controlsRef} />
      </Canvas>

      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
        className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/80 text-black backdrop-blur transition-colors hover:bg-white"
      >
        <ExpandIcon />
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
            <span>ESC TO EXIT</span>
          </div>
        </div>
      )}
    </div>
  );
});

useGLTF.preload(MODEL_PATH, "/draco/");
