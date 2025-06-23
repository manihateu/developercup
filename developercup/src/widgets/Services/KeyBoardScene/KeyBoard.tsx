"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stage } from "@react-three/drei";
import { Suspense } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { useLoader } from "@react-three/fiber";

function Keyboard() {
  const gltf = useLoader(
    GLTFLoader,
    "/models/keyboard/mechanical_keyboard.glb",
  ); // Положи сюда .glb
  return <primitive object={gltf.scene} scale={1.2} />;
}

export default function KeyboardModel() {
  return (
    <div className="w-full h-[400px] md:h-[500px]">
      <Canvas camera={{ position: [0, 1.5, 3], fov: 50 }}>
        <Suspense fallback={null}>
          {/* <directionalLight position={[2, 2, 2]} intensity={1} /> */}
          <Stage environment="forest" intensity={0.6} shadows={false}>
            <Keyboard />
            <OrbitControls
              enableZoom={false}
              autoRotate
              autoRotateSpeed={1.5}
              enablePan={false}
              enableRotate={false}
              enableDamping={false}
            />
          </Stage>
        </Suspense>
      </Canvas>
    </div>
  );
}
