"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_PATH = "/models/slide.glb";

function SlideModel({ color, spinning }: { color: string; spinning: boolean }) {
  const { scene } = useGLTF(MODEL_PATH, "/draco/");
  const materialRef = useRef<THREE.MeshStandardMaterial | undefined>(undefined);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (!materialRef.current) {
          materialRef.current = (
            child.material as THREE.MeshStandardMaterial
          ).clone();
        }
        child.material = materialRef.current;
      }
    });
  }, [scene]);

  useEffect(() => {
    materialRef.current?.color.set(color);
  }, [color]);

  // Idle spin, only while hovered (desktop) or actively touched (mobile) —
  // sits still otherwise so the grid doesn't feel busy.
  useFrame((_, delta) => {
    if (spinning && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

/**
 * Static, non-interactive product render for grid/list views. No
 * OrbitControls — dragging/zooming is reserved for the product detail page.
 * Spins only while `active` (hover on desktop, press on mobile).
 */
export function ProductThumbnail3D({
  color,
  active = false,
}: {
  color: string;
  active?: boolean;
}) {
  return (
    <div className="pointer-events-none h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [-5.86, 5.64, -0.11], fov: 32 }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 2]} intensity={1.3} />
        <directionalLight position={[-3, 2, -2]} intensity={0.5} />
        <Suspense fallback={null}>
          <SlideModel color={color} spinning={active} />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_PATH, "/draco/");
