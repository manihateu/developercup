"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import {
  DEVOPS_DURATION,
  DEVOPS_STEPS,
  DEVOPS_TIMELINE as TL,
  stepIndexFor,
} from "@/lib/devopsPipeline";

type TimelineRef = { current: { elapsed: number } };
type Vec3 = [number, number, number];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const prog = (t: number, range: readonly [number, number]) =>
  smooth((t - range[0]) / (range[1] - range[0]));
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const pulse = (t: number, speed = 2, phase = 0) => 0.5 + 0.5 * Math.sin(t * speed + phase);

const POS = {
  developer: [-9.5, 0, -3.5] as Vec3,
  git: [-6.4, 0, -3.5] as Vec3,
  build: [-3.2, 0, -3.5] as Vec3,
  test: [-0.4, 0, -3.5] as Vec3,
  docker: [2.4, 0, -3.5] as Vec3,
  server1: [5.4, 0, -0.4] as Vec3,
  server2: [7.6, 0, -0.4] as Vec3,
  kubernetes: [6.5, 2.9, -0.4] as Vec3,
  database: [1.6, 0, 3.0] as Vec3,
  redis: [4.0, 0, 3.0] as Vec3,
  queue: [6.4, 0, 3.0] as Vec3,
  monitoring: [9.3, 0, 1.2] as Vec3,
};

let glowTexture: THREE.Texture | null = null;

function getGlowTexture() {
  if (glowTexture) return glowTexture;
  if (typeof document === "undefined") return null;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.32, "rgba(255,255,255,0.52)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}

function Label({
  text,
  position = [0, 0.05, 1.4],
  className,
}: {
  text: string;
  position?: Vec3;
  className?: string;
}) {
  return (
    <Html position={position} center zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
      <span className={"devops-label" + (className ? " " + className : "")}>{text}</span>
    </Html>
  );
}

function Pad({ w = 2.2, d = 2.2 }: { w?: number; d?: number }) {
  return (
    <group>
      <RoundedBox args={[w, 0.1, d]} radius={0.06} smoothness={2} position={[0, 0.05, 0]}>
        <meshStandardMaterial color="#151520" roughness={0.85} metalness={0.2} />
      </RoundedBox>
      <mesh position={[0, 0.106, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w * 0.76, d * 0.76]} />
        <meshBasicMaterial color="#7c5cff" transparent opacity={0.06} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Glow({
  position,
  scale = 3,
  color = "#8b5cf6",
  start,
  timeline,
  intensity = 0.4,
}: {
  position: Vec3;
  scale?: number;
  color?: string;
  start: number;
  timeline: TimelineRef;
  intensity?: number;
}) {
  const matRef = useRef<THREE.SpriteMaterial>(null);
  const texture = useMemo(() => getGlowTexture(), []);

  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const t = timeline.current.elapsed;
    const on = prog(t, [start, start + 0.9]);
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.5]);
    mat.opacity =
      intensity * on * (0.82 + 0.18 * Math.sin(t * 2.1 + position[0])) * (1 + 0.25 * alive);
  });

  if (!texture) return null;
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        ref={matRef}
        map={texture}
        color={color}
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

function Connection({
  from,
  to,
  timeline,
  start,
  end,
  color = "#8b5cf6",
  radius = 0.028,
  flow = 1,
  speed = 0.3,
  phase = 0,
}: {
  from: Vec3;
  to: Vec3;
  timeline: TimelineRef;
  start: number;
  end: number;
  color?: string;
  radius?: number;
  flow?: number;
  speed?: number;
  phase?: number;
}) {
  const a = useMemo(() => new THREE.Vector3(...from), [from]);
  const b = useMemo(() => new THREE.Vector3(...to), [to]);
  const dir = useMemo(() => new THREE.Vector3().subVectors(b, a), [a, b]);
  const len = dir.length();
  const dirN = useMemo(() => dir.clone().normalize(), [dir]);
  const mid = useMemo(() => new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), [a, b]);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirN),
    [dirN]
  );

  const activeRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const activeMat = useRef<THREE.MeshBasicMaterial>(null);
  const haloMat = useRef<THREE.MeshBasicMaterial>(null);
  const dotsRef = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = prog(t, [start, end]);
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);

    if (activeRef.current) {
      activeRef.current.visible = p > 0.001;
      activeRef.current.scale.set(1, Math.max(p, 0.001), 1);
      activeRef.current.position.copy(a).addScaledVector(dir, 0.5 * p);
    }
    if (haloRef.current) {
      haloRef.current.visible = p > 0.001;
      haloRef.current.scale.set(1, Math.max(p, 0.001), 1);
      haloRef.current.position.copy(a).addScaledVector(dir, 0.5 * p);
    }
    if (activeMat.current) {
      activeMat.current.opacity = 0.72 + 0.2 * Math.sin(t * 2.4 + phase) + 0.15 * alive;
    }
    if (haloMat.current) {
      haloMat.current.opacity = 0.09 + 0.05 * Math.sin(t * 2.4 + phase) + 0.08 * alive;
    }
    for (let i = 0; i < flow; i += 1) {
      const dot = dotsRef.current[i];
      if (!dot) continue;
      dot.visible = p >= 1;
      if (p >= 1) {
        const f = (t * speed + i / Math.max(1, flow) + phase * 0.1) % 1;
        dot.position.copy(a).addScaledVector(dir, f);
        dot.position.y += 0.02;
      }
    }
  });

  return (
    <group>
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[radius * 0.75, radius * 0.75, len, 6]} />
        <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh ref={haloRef} quaternion={quat} visible={false}>
        <cylinderGeometry args={[radius * 3.2, radius * 3.2, len, 6]} />
        <meshBasicMaterial
          ref={haloMat}
          color={color}
          transparent
          opacity={0.09}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={activeRef} quaternion={quat} visible={false}>
        <cylinderGeometry args={[radius, radius, len, 8]} />
        <meshBasicMaterial
          ref={activeMat}
          color={color}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {Array.from({ length: flow }).map((_, i) => (
        <mesh
          key={i}
          ref={(node) => {
            dotsRef.current[i] = node;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function CommitPacket({ timeline }: { timeline: TimelineRef }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = prog(t, [TL.commitSend[0], TL.commitSend[1]]);
    const group = groupRef.current;
    if (!group) return;
    group.visible = p > 0.001 && p < 0.999;
    if (!group.visible) return;
    const x = THREE.MathUtils.lerp(-8.8, -6.7, p);
    const y = 1.35 + Math.sin(p * Math.PI) * 0.45;
    group.position.set(x, y, -3.45);
    group.scale.setScalar(0.8 + 0.3 * Math.sin(p * Math.PI));
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color="#e9d5ff" toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function DeveloperNode({ timeline }: { timeline: TimelineRef }) {
  const modelRef = useRef<THREE.Group>(null);
  const screenMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const inP = easeOut(prog(t, [TL.developerIn[0], TL.developerIn[1]]));
    const send = prog(t, [TL.commitSend[0], TL.commitSend[1]]);
    const model = modelRef.current;
    if (model) {
      model.visible = inP > 0.001;
      model.scale.setScalar(0.001 + 0.999 * inP);
      model.position.y = Math.sin(t * 1.6) * 0.015;
    }
    if (screenMat.current) {
      screenMat.current.opacity = 0.3 + 0.45 * send + 0.12 * Math.sin(t * 6);
    }
  });

  return (
    <group position={POS.developer}>
      <Pad w={2.2} d={2.2} />
      <group ref={modelRef} visible={false}>
        <mesh position={[0, 0.78, 0.1]}>
          <boxGeometry args={[1.5, 0.08, 0.8]} />
          <meshStandardMaterial color="#232334" roughness={0.6} metalness={0.3} />
        </mesh>
        {[
          [-0.65, 0.39, -0.24],
          [0.65, 0.39, -0.24],
          [-0.65, 0.39, 0.44],
          [0.65, 0.39, 0.44],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.06, 0.78, 0.06]} />
            <meshStandardMaterial color="#1c1c29" roughness={0.7} metalness={0.3} />
          </mesh>
        ))}
        <mesh position={[0.05, 0.84, -0.15]}>
          <boxGeometry args={[0.42, 0.04, 0.26]} />
          <meshStandardMaterial color="#1c1c29" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0.05, 1.0, -0.15]}>
          <boxGeometry args={[0.06, 0.28, 0.06]} />
          <meshStandardMaterial color="#1c1c29" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0.05, 1.33, -0.15]}>
          <boxGeometry args={[0.85, 0.5, 0.07]} />
          <meshStandardMaterial color="#11111c" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.05, 1.33, -0.105]}>
          <planeGeometry args={[0.75, 0.4]} />
          <meshBasicMaterial
            ref={screenMat}
            color="#a78bfa"
            transparent
            opacity={0.3}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.85, 1.02, 0.12]}>
          <capsuleGeometry args={[0.18, 0.44, 4, 8]} />
          <meshStandardMaterial color="#6f5cf0" roughness={0.55} metalness={0.15} />
        </mesh>
        <mesh position={[-0.85, 1.5, 0.12]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#e8c2a4" roughness={0.7} />
        </mesh>
        <mesh position={[-0.65, 1.12, 0.28]} rotation={[0, 0, -0.85]}>
          <capsuleGeometry args={[0.06, 0.36, 4, 8]} />
          <meshStandardMaterial color="#6f5cf0" roughness={0.55} metalness={0.15} />
        </mesh>
      </group>
      <Glow position={[0, 1.1, 0]} scale={3.2} color="#8b5cf6" start={TL.developerIn[0]} timeline={timeline} intensity={0.28} />
      <Label text="Developer" position={[0, 0.05, 1.5]} />
    </group>
  );
}

function GitNode({ timeline }: { timeline: TimelineRef }) {
  const slitMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const topMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    slitMats.current.forEach((mat, i) => {
      if (!mat) return;
      const lit = prog(t, [TL.gitOn[0] + i * 0.18, TL.gitOn[0] + i * 0.18 + 0.55]);
      mat.opacity =
        0.12 + 0.84 * lit * (0.82 + 0.18 * Math.sin(t * 3 + i * 0.9)) + 0.05 * alive;
    });
    if (topMat.current) {
      topMat.current.opacity = 0.2 + 0.7 * prog(t, [TL.gitOn[0], TL.gitOn[1]]);
    }
  });

  return (
    <group position={POS.git}>
      <Pad w={2.0} d={2.0} />
      <RoundedBox args={[1.1, 1.5, 1.0]} radius={0.12} smoothness={2} position={[0, 0.9, 0]}>
        <meshStandardMaterial color="#191926" roughness={0.45} metalness={0.45} />
      </RoundedBox>
      {[0.55, 0.9, 1.25].map((y, i) => (
        <mesh key={y} position={[0, y, 0.52]}>
          <boxGeometry args={[0.7, 0.07, 0.03]} />
          <meshBasicMaterial
            ref={(mat) => {
              slitMats.current[i] = mat;
            }}
            color="#a78bfa"
            transparent
            opacity={0.12}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position={[0, 1.69, 0]}>
        <boxGeometry args={[0.4, 0.05, 0.25]} />
        <meshBasicMaterial ref={topMat} color="#c4b5fd" transparent opacity={0.2} toneMapped={false} />
      </mesh>
      <Glow position={[0, 1.0, 0]} scale={3.4} color="#8b5cf6" start={TL.gitOn[0]} timeline={timeline} intensity={0.34} />
      <Label text="Git" position={[0, 0.05, 1.45]} />
    </group>
  );
}

function StageIcon({
  kind,
  material,
}: {
  kind: "build" | "test" | "docker";
  material: THREE.MeshBasicMaterial;
}) {
  if (kind === "build") {
    return (
      <group>
        {[0.28, 0.44, 0.6].map((h, i) => (
          <mesh key={i} position={[-0.24 + i * 0.24, h / 2 - 0.3, 0]}>
            <boxGeometry args={[0.14, h, 0.14]} />
            <primitive object={material} attach="material" />
          </mesh>
        ))}
      </group>
    );
  }
  if (kind === "test") {
    return (
      <group>
        <mesh>
          <torusGeometry args={[0.26, 0.035, 10, 36]} />
          <primitive object={material} attach="material" />
        </mesh>
        <mesh position={[-0.07, -0.04, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.07, 0.18, 0.07]} />
          <primitive object={material} attach="material" />
        </mesh>
        <mesh position={[0.08, 0.02, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.07, 0.34, 0.07]} />
          <primitive object={material} attach="material" />
        </mesh>
      </group>
    );
  }
  return (
    <group>
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[0.62, 0.08, 0.22]} />
        <primitive object={material} attach="material" />
      </mesh>
      {[
        [-0.2, -0.02],
        [0, -0.02],
        [0.2, -0.02],
        [-0.1, 0.14],
        [0.1, 0.14],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[0.16, 0.14, 0.16]} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function PipelineStage({
  position,
  label,
  kind,
  color,
  start,
  end,
  timeline,
}: {
  position: Vec3;
  label: string;
  kind: "build" | "test" | "docker";
  color: string;
  start: number;
  end: number;
  timeline: TimelineRef;
}) {
  const cardMat = useRef<THREE.MeshStandardMaterial>(null);
  const barMat = useRef<THREE.MeshBasicMaterial>(null);
  const barRef = useRef<THREE.Mesh>(null);
  const topMat = useRef<THREE.MeshBasicMaterial>(null);
  const iconGroup = useRef<THREE.Group>(null);
  const iconMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.2,
        toneMapped: false,
      }),
    [color]
  );

  useEffect(() => () => iconMat.dispose(), [iconMat]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = prog(t, [start, end]);
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    if (cardMat.current) {
      cardMat.current.emissiveIntensity =
        0.04 + 0.26 * p * (0.85 + 0.15 * pulse(t, 2.2)) + 0.14 * alive;
    }
    if (barRef.current) {
      barRef.current.visible = p > 0.001;
      barRef.current.scale.x = Math.max(p, 0.001);
      barRef.current.position.x = -0.5 + 0.5 * p;
    }
    if (barMat.current) barMat.current.opacity = 0.55 + 0.45 * p;
    if (topMat.current) {
      topMat.current.opacity = 0.2 + 0.8 * p * (0.85 + 0.15 * pulse(t, 3, start));
    }
    if (iconGroup.current) {
      const ip = easeOut(prog(t, [start, start + 0.7]));
      iconGroup.current.visible = ip > 0.001;
      iconGroup.current.scale.setScalar(0.001 + 0.999 * ip * (1 + 0.05 * Math.sin(t * 2.4 + start)));
      iconGroup.current.position.y = 1.95 + Math.sin(t * 1.8 + start) * 0.03;
      iconGroup.current.rotation.y = Math.sin(t * 0.8 + start) * 0.18;
    }
    iconMat.opacity = 0.2 + 0.8 * p;
  });

  return (
    <group position={position}>
      <Pad w={1.9} d={1.9} />
      <RoundedBox args={[1.45, 1.3, 0.3]} radius={0.1} smoothness={2} position={[0, 0.82, 0]}>
        <meshStandardMaterial
          ref={cardMat}
          color="#161622"
          roughness={0.5}
          metalness={0.35}
          emissive={color}
          emissiveIntensity={0.04}
        />
      </RoundedBox>
      <mesh position={[0, 0.38, 0.153]}>
        <boxGeometry args={[1.0, 0.022, 0.02]} />
        <meshBasicMaterial color="#2b2b3d" />
      </mesh>
      <mesh ref={barRef} position={[-0.5, 0.38, 0.16]} visible={false}>
        <boxGeometry args={[1.0, 0.055, 0.03]} />
        <meshBasicMaterial
          ref={barMat}
          color={color}
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 1.48, 0.13]}>
        <boxGeometry args={[0.95, 0.035, 0.04]} />
        <meshBasicMaterial ref={topMat} color={color} transparent opacity={0.2} toneMapped={false} />
      </mesh>
      <group ref={iconGroup} position={[0, 1.95, 0]} visible={false}>
        <StageIcon kind={kind} material={iconMat} />
      </group>
      <Glow
        position={[0, 0.9, 0]}
        scale={3.1}
        color={color}
        start={start}
        timeline={timeline}
        intensity={0.32}
      />
      <Label text={label} position={[0, 0.05, 1.35]} />
    </group>
  );
}

const CONTAINERS: Array<{
  spawn: Vec3;
  target: Vec3;
  color: string;
  delay: number;
}> = [
  { spawn: [4.0, 0.35, -3.2], target: [5.05, 0.32, 0.55], color: "#38bdf8", delay: 0 },
  { spawn: [4.95, 0.35, -3.2], target: [6.0, 0.32, 0.55], color: "#818cf8", delay: 0.12 },
  { spawn: [4.0, 0.9, -3.2], target: [5.05, 0.85, 0.55], color: "#a78bfa", delay: 0.24 },
  { spawn: [4.95, 0.9, -3.2], target: [7.2, 0.32, 0.55], color: "#22d3ee", delay: 0.36 },
  { spawn: [4.45, 1.45, -3.2], target: [7.2, 0.85, 0.55], color: "#60a5fa", delay: 0.48 },
];

function Containers({ timeline }: { timeline: TimelineRef }) {
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    CONTAINERS.forEach((container, i) => {
      const group = refs.current[i];
      if (!group) return;
      const spawnP = prog(t, [
        TL.containersSpawn[0] + container.delay * 0.4,
        TL.containersSpawn[0] + container.delay * 0.4 + 0.7,
      ]);
      const deployP = prog(t, [
        TL.deploy[0] + container.delay * 0.5,
        TL.deploy[0] + container.delay * 0.5 + 2.2,
      ]);
      group.visible = spawnP > 0.001;
      const scale = 0.001 + 0.999 * easeOut(spawnP);
      group.scale.setScalar(scale * (1 + 0.02 * Math.sin(t * 2 + i)));
      if (deployP > 0) {
        const e = smooth(deployP);
        group.position.x = THREE.MathUtils.lerp(container.spawn[0], container.target[0], e);
        group.position.z = THREE.MathUtils.lerp(container.spawn[2], container.target[2], e);
        group.position.y =
          THREE.MathUtils.lerp(container.spawn[1], container.target[1], e) +
          Math.sin(e * Math.PI) * 1.5;
        group.rotation.y = Math.sin(e * Math.PI) * 0.6 * (i % 2 ? 1 : -1);
      } else {
        group.position.set(...container.spawn);
        group.rotation.y = 0;
      }
    });
  });

  return (
    <>
      {CONTAINERS.map((container, i) => (
        <group
          key={i}
          ref={(node) => {
            refs.current[i] = node;
          }}
          visible={false}
        >
          <RoundedBox args={[0.9, 0.48, 0.6]} radius={0.05} smoothness={2}>
            <meshStandardMaterial
              color="#18202c"
              roughness={0.5}
              metalness={0.4}
              emissive={container.color}
              emissiveIntensity={0.15}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.305]}>
            <boxGeometry args={[0.6, 0.12, 0.02]} />
            <meshBasicMaterial color={container.color} transparent opacity={0.85} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function ServerNode({
  position,
  index,
  timeline,
}: {
  position: Vec3;
  index: number;
  timeline: TimelineRef;
}) {
  const slitMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const ledMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const deploy = prog(t, [
      TL.deploy[0] + 0.6 + index * 0.35,
      TL.deploy[0] + 1.8 + index * 0.35,
    ]);
    slitMats.current.forEach((mat, i) => {
      if (!mat) return;
      const lit = prog(t, [
        TL.deploy[0] + 0.7 + index * 0.35 + i * 0.12,
        TL.deploy[0] + 1.3 + index * 0.35 + i * 0.12,
      ]);
      mat.opacity = 0.12 + 0.85 * lit * (0.82 + 0.18 * pulse(t, 3.4, i * 0.8 + index));
    });
    if (ledMat.current) {
      ledMat.current.opacity = 0.25 + 0.75 * deploy * (0.7 + 0.3 * pulse(t, 5, index));
    }
  });

  return (
    <group position={position}>
      <Pad w={2.2} d={2.4} />
      <group position={[0, 0, -0.25]}>
        <RoundedBox args={[1.05, 1.85, 0.9]} radius={0.09} smoothness={2} position={[0, 1.03, 0]}>
          <meshStandardMaterial color="#161622" roughness={0.5} metalness={0.4} />
        </RoundedBox>
        {[0.35, 0.62, 0.89, 1.16, 1.43, 1.7].map((y, i) => (
          <mesh key={y} position={[0, y, 0.46]}>
            <boxGeometry args={[0.74, 0.055, 0.03]} />
            <meshBasicMaterial
              ref={(mat) => {
                slitMats.current[i] = mat;
              }}
              color="#22d3ee"
              transparent
              opacity={0.12}
              toneMapped={false}
            />
          </mesh>
        ))}
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[0.32, 0.04, 0.2]} />
          <meshBasicMaterial ref={ledMat} color="#34d399" transparent opacity={0.3} toneMapped={false} />
        </mesh>
      </group>
      <Glow
        position={[0, 1.2, -0.25]}
        scale={3.3}
        color="#22d3ee"
        start={TL.deploy[0] + 0.8 + index * 0.3}
        timeline={timeline}
        intensity={0.3}
      />
      <Label text={`Server ${index + 1}`} position={[0, 0.05, 1.5]} />
    </group>
  );
}

function KubernetesHub({ timeline }: { timeline: TimelineRef }) {
  const modelRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const wireMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = easeOut(prog(t, [TL.kubernetes[0], TL.kubernetes[0] + 0.9]));
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    const model = modelRef.current;
    if (model) {
      model.visible = p > 0.001;
      model.scale.setScalar(0.001 + 0.999 * p * (1 + 0.04 * Math.sin(t * 2.2)));
      model.rotation.y = t * 0.35;
      model.position.y = Math.sin(t * 1.1) * 0.08;
    }
    if (ringARef.current) ringARef.current.rotation.z = t * 0.6;
    if (ringBRef.current) ringBRef.current.rotation.x = t * 0.45;
    if (coreMat.current) {
      coreMat.current.emissiveIntensity =
        0.6 + 1.2 * p * (0.8 + 0.2 * pulse(t, 2.6)) + 0.4 * alive;
    }
    if (wireMat.current) {
      wireMat.current.opacity = 0.2 + 0.65 * p * (0.8 + 0.2 * pulse(t, 2.2));
    }
  });

  return (
    <group position={POS.kubernetes}>
      <group ref={modelRef} visible={false}>
        <mesh>
          <icosahedronGeometry args={[0.62, 0]} />
          <meshBasicMaterial ref={wireMat} color="#a78bfa" wireframe transparent opacity={0.2} toneMapped={false} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.28]} />
          <meshStandardMaterial
            ref={coreMat}
            color="#1a1033"
            emissive="#8b5cf6"
            emissiveIntensity={0.6}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
        <mesh ref={ringARef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.86, 0.018, 8, 48]} />
          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ringBRef} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.78, 0.015, 8, 48]} />
          <meshBasicMaterial
            color="#a78bfa"
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      <Glow position={[0, 0, 0]} scale={3.8} color="#8b5cf6" start={TL.kubernetes[0]} timeline={timeline} intensity={0.42} />
      <Label text="Kubernetes" position={[0, 1.0, 0]} />
    </group>
  );
}

function DatabaseNode({ timeline }: { timeline: TimelineRef }) {
  const modelRef = useRef<THREE.Group>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#152238",
        emissive: "#3b82f6",
        emissiveIntensity: 0.2,
        roughness: 0.45,
        metalness: 0.35,
      }),
    []
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = easeOut(prog(t, [TL.database[0], TL.database[0] + 0.8]));
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    if (modelRef.current) {
      modelRef.current.visible = p > 0.001;
      modelRef.current.scale.setScalar(0.001 + 0.999 * p);
      modelRef.current.position.y = Math.sin(t * 1.3) * 0.03;
    }
    mat.emissiveIntensity = 0.18 + 1.1 * p * (0.82 + 0.18 * pulse(t, 2.4)) + 0.35 * alive;
  });

  return (
    <group position={POS.database}>
      <Pad w={2.0} d={2.0} />
      <group ref={modelRef} visible={false}>
        {[0.34, 0.61, 0.88].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 0.22, 36]} />
            <primitive object={mat} attach="material" />
          </mesh>
        ))}
      </group>
      <Glow position={[0, 0.75, 0]} scale={2.9} color="#3b82f6" start={TL.database[0]} timeline={timeline} intensity={0.3} />
      <Label text="PostgreSQL" position={[0, 0.05, 1.45]} />
    </group>
  );
}

function RedisNode({ timeline }: { timeline: TimelineRef }) {
  const modelRef = useRef<THREE.Group>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2a1418",
        emissive: "#f87171",
        emissiveIntensity: 0.2,
        roughness: 0.45,
        metalness: 0.3,
      }),
    []
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = easeOut(prog(t, [TL.redis[0], TL.redis[0] + 0.8]));
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    if (modelRef.current) {
      modelRef.current.visible = p > 0.001;
      modelRef.current.scale.setScalar(0.001 + 0.999 * p);
      modelRef.current.position.y = Math.sin(t * 1.5 + 1) * 0.03;
    }
    mat.emissiveIntensity = 0.18 + 1.05 * p * (0.82 + 0.18 * pulse(t, 2.6, 1)) + 0.35 * alive;
  });

  return (
    <group position={POS.redis}>
      <Pad w={2.0} d={2.0} />
      <group ref={modelRef} visible={false}>
        <RoundedBox args={[0.95, 0.8, 0.95]} radius={0.12} smoothness={2} position={[0, 0.55, 0]}>
          <primitive object={mat} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.7, 0.13, 0.7]} radius={0.06} smoothness={2} position={[0, 1.02, 0]}>
          <primitive object={mat} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.45, 0.12, 0.45]} radius={0.05} smoothness={2} position={[0, 1.15, 0]}>
          <primitive object={mat} attach="material" />
        </RoundedBox>
      </group>
      <Glow position={[0, 0.8, 0]} scale={2.7} color="#f87171" start={TL.redis[0]} timeline={timeline} intensity={0.28} />
      <Label text="Redis" position={[0, 0.05, 1.45]} />
    </group>
  );
}

function QueueNode({ timeline }: { timeline: TimelineRef }) {
  const modelRef = useRef<THREE.Group>(null);
  const dotRef = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2a2214",
        emissive: "#fbbf24",
        emissiveIntensity: 0.2,
        roughness: 0.5,
        metalness: 0.25,
      }),
    []
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = easeOut(prog(t, [TL.queue[0], TL.queue[0] + 0.8]));
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    if (modelRef.current) {
      modelRef.current.visible = p > 0.001;
      modelRef.current.scale.setScalar(0.001 + 0.999 * p);
    }
    mat.emissiveIntensity = 0.18 + 1.0 * p * (0.82 + 0.18 * pulse(t, 2.5, 2)) + 0.35 * alive;
    if (dotRef.current) {
      const on = prog(t, [TL.queue[1], TL.queue[1] + 0.4]);
      dotRef.current.visible = on > 0.001;
      if (on > 0.001) {
        const f = (t * 0.45) % 1;
        dotRef.current.position.x = -0.72 + f * 1.44;
        dotRef.current.position.y = 0.62 + Math.sin(f * Math.PI) * 0.12;
      }
    }
  });

  return (
    <group position={POS.queue}>
      <Pad w={2.0} d={2.0} />
      <group ref={modelRef} visible={false}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[1.7, 0.08, 0.4]} />
          <meshStandardMaterial color="#1b1b28" roughness={0.6} metalness={0.3} />
        </mesh>
        {[-0.6, -0.2, 0.2, 0.6].map((x) => (
          <RoundedBox key={x} args={[0.28, 0.3, 0.28]} radius={0.05} smoothness={2} position={[x, 0.43, 0]}>
            <primitive object={mat} attach="material" />
          </RoundedBox>
        ))}
        <mesh ref={dotRef} visible={false} position={[-0.72, 0.62, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshBasicMaterial color="#fde68a" toneMapped={false} />
        </mesh>
      </group>
      <Glow position={[0, 0.5, 0]} scale={2.5} color="#fbbf24" start={TL.queue[0]} timeline={timeline} intensity={0.26} />
      <Label text="Queue" position={[0, 0.05, 1.45]} />
    </group>
  );
}

function MonitoringNode({ timeline }: { timeline: TimelineRef }) {
  const barRefs = useRef<(THREE.Mesh | null)[]>([]);
  const screenMat = useRef<THREE.MeshBasicMaterial>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const ledMat = useRef<THREE.MeshBasicMaterial>(null);
  const barMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#a78bfa",
        transparent: true,
        opacity: 0.25,
        toneMapped: false,
      }),
    []
  );

  useEffect(() => () => barMat.dispose(), [barMat]);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const p = prog(t, [TL.monitoring[0], TL.monitoring[0] + 1.2]);
    const alive = prog(t, [TL.organism[0], TL.organism[0] + 1.4]);
    barRefs.current.forEach((bar, i) => {
      if (!bar) return;
      const wave = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.75));
      const h = Math.max(0.02, (0.18 + 0.72 * wave) * p * (1 + 0.1 * alive));
      bar.visible = p > 0.001;
      bar.scale.y = h;
      bar.position.y = 0.74 + h / 2;
    });
    barMat.opacity = 0.25 + 0.75 * p;
    if (screenMat.current) screenMat.current.opacity = 0.35 + 0.65 * p;
    if (statsRef.current) statsRef.current.style.opacity = String(p);
    if (ledMat.current) {
      ledMat.current.opacity = 0.2 + 0.8 * p * (0.7 + 0.3 * pulse(t, 4));
    }
  });

  return (
    <group position={POS.monitoring}>
      <Pad w={3.2} d={1.8} />
      <RoundedBox args={[3.0, 1.8, 0.16]} radius={0.12} smoothness={2} position={[0, 1.35, 0]}>
        <meshStandardMaterial color="#12121c" roughness={0.4} metalness={0.5} />
      </RoundedBox>
      <mesh position={[0, 1.35, 0.091]}>
        <planeGeometry args={[2.75, 1.5]} />
        <meshBasicMaterial ref={screenMat} color="#0a0a14" transparent opacity={0.35} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.7, 0.2, 0.4]} />
        <meshStandardMaterial color="#1a1a26" roughness={0.5} metalness={0.4} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          ref={(node) => {
            barRefs.current[i] = node;
          }}
          position={[-0.98 + i * 0.28, 0.74, 0.12]}
          visible={false}
        >
          <boxGeometry args={[0.16, 1, 0.03]} />
          <primitive object={barMat} attach="material" />
        </mesh>
      ))}
      <mesh position={[1.25, 2.14, 0.1]}>
        <circleGeometry args={[0.035, 12]} />
        <meshBasicMaterial ref={ledMat} color="#34d399" transparent opacity={0.2} toneMapped={false} />
      </mesh>
      <Html position={[0, 2.48, 0.1]} center zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
        <div ref={statsRef} className="devops-monitor-stats" style={{ opacity: 0 }}>
          <span>
            <i style={{ background: "#a78bfa" }} />
            CPU 42%
          </span>
          <span>
            <i style={{ background: "#22d3ee" }} />
            RAM 68%
          </span>
          <span>
            <i style={{ background: "#34d399" }} />
            Uptime 99.9%
          </span>
        </div>
      </Html>
      <Glow position={[0, 1.4, 0]} scale={4.2} color="#8b5cf6" start={TL.monitoring[0]} timeline={timeline} intensity={0.3} />
      <Label text="Monitoring" position={[0, 0.05, 1.15]} />
    </group>
  );
}

function OrganismPulse({ timeline }: { timeline: TimelineRef }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const ring2Mat = useRef<THREE.MeshBasicMaterial>(null);
  const scanMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const t = timeline.current.elapsed;
    const on = prog(t, [TL.organism[0] + 0.3, TL.organism[0] + 1.4]);
    const cycle = 3.6;
    const phase = (t % cycle) / cycle;
    if (ringRef.current) {
      ringRef.current.visible = on > 0.001;
      const s = 0.6 + phase * 8.4;
      ringRef.current.scale.set(s, s, 1);
    }
    if (ringMat.current) ringMat.current.opacity = on * (1 - phase) * 0.32;
    const phase2 = ((t + cycle / 2) % cycle) / cycle;
    if (ring2Ref.current) {
      ring2Ref.current.visible = on > 0.001;
      const s2 = 0.6 + phase2 * 8.4;
      ring2Ref.current.scale.set(s2, s2, 1);
    }
    if (ring2Mat.current) ring2Mat.current.opacity = on * (1 - phase2) * 0.22;
    if (scanRef.current) {
      scanRef.current.visible = on > 0.001;
      const f = ((t - TL.organism[0]) % 4.5) / 4.5;
      scanRef.current.position.x = -11 + f * 22;
    }
    if (scanMat.current) scanMat.current.opacity = on * 0.22;
  });

  return (
    <group>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} visible={false}>
        <ringGeometry args={[0.92, 1, 64]} />
        <meshBasicMaterial
          ref={ringMat}
          color="#8b5cf6"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} visible={false}>
        <ringGeometry args={[0.92, 1, 64]} />
        <meshBasicMaterial
          ref={ring2Mat}
          color="#22d3ee"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={scanRef} position={[0, 0.12, 0]} visible={false}>
        <boxGeometry args={[0.08, 0.01, 12.5]} />
        <meshBasicMaterial
          ref={scanMat}
          color="#a78bfa"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function Platform() {
  const gridGeometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const w = 24.4;
    const d = 13.4;
    const step = 1.22;
    for (let x = -w / 2; x <= w / 2 + 0.001; x += step) {
      points.push(new THREE.Vector3(x, 0, -d / 2), new THREE.Vector3(x, 0, d / 2));
    }
    for (let z = -d / 2; z <= d / 2 + 0.001; z += step) {
      points.push(new THREE.Vector3(-w / 2, 0, z), new THREE.Vector3(w / 2, 0, z));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useEffect(() => () => gridGeometry.dispose(), [gridGeometry]);

  return (
    <group>
      <RoundedBox args={[25, 0.5, 14]} radius={0.35} smoothness={3} position={[0, -0.4, 0]}>
        <meshStandardMaterial color="#08080e" roughness={0.9} metalness={0.25} />
      </RoundedBox>
      <RoundedBox args={[24.4, 0.2, 13.4]} radius={0.28} smoothness={3} position={[0, -0.1, 0]}>
        <meshStandardMaterial color="#0e0e18" roughness={0.85} metalness={0.2} />
      </RoundedBox>
      <lineSegments geometry={gridGeometry} position={[0, 0.005, 0]}>
        <lineBasicMaterial color="#22223a" transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

const CONNECTIONS: Array<{
  from: Vec3;
  to: Vec3;
  start: number;
  end: number;
  color?: string;
  flow?: number;
  speed?: number;
  phase?: number;
}> = [
  {
    from: [-8.4, 0.16, -3.5],
    to: [-7.4, 0.16, -3.5],
    start: TL.commitSend[0],
    end: TL.commitSend[1],
    color: "#a78bfa",
    flow: 0,
  },
  {
    from: [-5.4, 0.16, -3.5],
    to: [-4.15, 0.16, -3.5],
    start: TL.gitToPipeline[0],
    end: TL.gitToPipeline[1],
    color: "#8b5cf6",
    flow: 1,
    speed: 0.5,
  },
  {
    from: [-2.25, 0.16, -3.5],
    to: [-1.35, 0.16, -3.5],
    start: TL.build[1] - 0.2,
    end: TL.build[1] + 0.4,
    color: "#a78bfa",
    flow: 1,
    speed: 0.7,
  },
  {
    from: [0.55, 0.16, -3.5],
    to: [1.45, 0.16, -3.5],
    start: TL.test[1] - 0.2,
    end: TL.test[1] + 0.4,
    color: "#22d3ee",
    flow: 1,
    speed: 0.7,
  },
  {
    from: [4.45, 0.2, -2.7],
    to: [5.4, 0.2, 0.55],
    start: TL.deploy[0],
    end: TL.deploy[0] + 1.2,
    color: "#38bdf8",
    flow: 2,
    speed: 0.45,
  },
  {
    from: [4.9, 0.2, -2.7],
    to: [7.6, 0.2, 0.55],
    start: TL.deploy[0] + 0.4,
    end: TL.deploy[0] + 1.6,
    color: "#38bdf8",
    flow: 2,
    speed: 0.4,
  },
  {
    from: [6.2, 2.4, -0.4],
    to: [5.4, 1.9, -0.4],
    start: TL.kubernetes[0] + 0.6,
    end: TL.kubernetes[0] + 1.4,
    color: "#22d3ee",
    flow: 2,
    speed: 0.9,
  },
  {
    from: [6.8, 2.4, -0.4],
    to: [7.6, 1.9, -0.4],
    start: TL.kubernetes[0] + 0.8,
    end: TL.kubernetes[0] + 1.6,
    color: "#22d3ee",
    flow: 2,
    speed: 0.9,
  },
  {
    from: [4.6, 0.2, 0.45],
    to: [2.0, 0.2, 2.3],
    start: TL.database[0],
    end: TL.database[1],
    color: "#3b82f6",
    flow: 2,
    speed: 0.4,
  },
  {
    from: [5.7, 0.2, 0.45],
    to: [4.0, 0.2, 2.3],
    start: TL.redis[0],
    end: TL.redis[1],
    color: "#f87171",
    flow: 2,
    speed: 0.4,
  },
  {
    from: [7.2, 0.2, 0.45],
    to: [6.4, 0.2, 2.3],
    start: TL.queue[0],
    end: TL.queue[1],
    color: "#fbbf24",
    flow: 2,
    speed: 0.4,
  },
  {
    from: [8.2, 0.3, 0.45],
    to: [9.3, 0.35, 0.55],
    start: TL.monitoring[0] + 0.2,
    end: TL.monitoring[0] + 1.2,
    color: "#a78bfa",
    flow: 2,
    speed: 0.6,
  },
  {
    from: [7.1, 0.2, 2.3],
    to: [8.6, 0.35, 1.3],
    start: TL.monitoring[0] + 0.4,
    end: TL.monitoring[0] + 1.4,
    color: "#22d3ee",
    flow: 1,
    speed: 0.6,
  },
];

// On a narrow canvas the whole 25 x 14 world does not fit legibly, so the
// camera zooms in and follows the pipeline as the story unfolds (the x axis
// of the rotated scene maps 1:1 to screen x). Keyframes are synced with
// DEVOPS_TIMELINE: developer -> build/test -> servers -> k8s -> data ->
// monitoring, then a final zoom-out for "Единый организм".
const COMPACT_FOCUS: [number, number][] = [
  [0, -8.2],
  [2.9, -7.8],
  [3.8, -5.8],
  [5.2, -4.4],
  [6.3, -1.6],
  [7.4, 0.2],
  [9.4, 0.4],
  [11.2, 1.4],
  [12.6, 2.2],
  [14.4, 4.6],
  [16.2, 6.2],
  [18.6, 6.5],
  [20.4, 6.9],
  [22.2, 6.2],
  [23.2, 4.2],
  [24.4, 3.0],
  [26.2, 4.0],
  [27.2, 7.2],
  [30.6, 7.4],
  [32.2, 4.6],
  [36, 0.5],
];

function compactFocusX(elapsed: number) {
  const last = COMPACT_FOCUS[COMPACT_FOCUS.length - 1];
  if (elapsed >= last[0]) return last[1];
  for (let i = 0; i < COMPACT_FOCUS.length - 1; i += 1) {
    const from = COMPACT_FOCUS[i];
    const to = COMPACT_FOCUS[i + 1];
    if (elapsed <= to[0]) {
      return from[1] + (to[1] - from[1]) * smooth((elapsed - from[0]) / (to[0] - from[0]));
    }
  }
  return last[1];
}

const CAMERA_BASE = new THREE.Vector3(14, 14, 14);
const CAMERA_RIGHT_X = Math.SQRT1_2;
const CAMERA_RIGHT_Z = -Math.SQRT1_2;
const CAMERA_UP_X = -1 / Math.sqrt(6);
const CAMERA_UP_Y = 2 / Math.sqrt(6);
const CAMERA_UP_Z = -1 / Math.sqrt(6);

function CameraRig({ timeline }: { timeline: TimelineRef }) {
  const { camera, size } = useThree();
  const compact = size.width > 0 && size.width < 620;

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const fit = compact
      ? size.width / 23.5
      : Math.min(size.width / 25.5, size.height / 12.5);
    if (!Number.isFinite(fit) || fit <= 0) return;
    camera.left = -size.width / (2 * fit);
    camera.right = size.width / (2 * fit);
    camera.top = size.height / (2 * fit);
    camera.bottom = -size.height / (2 * fit);
    camera.zoom = 1;
    camera.position.copy(CAMERA_BASE);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, compact]);

  useFrame(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;

    if (!compact) {
      camera.zoom = 1;
      camera.position.copy(CAMERA_BASE);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      return;
    }

    const elapsed = timeline.current.elapsed;
    const zoom = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(2.25, 1.6, clamp01((size.width - 380) / 240)),
      1.08,
      smooth((elapsed - 30.8) / 4.2)
    );
    const focusX = compactFocusX(elapsed);
    const focusY = 0.45;

    // Shift camera and target together so the view pans without rotating.
    const shiftX = focusX * CAMERA_RIGHT_X + focusY * CAMERA_UP_X;
    const shiftY = focusY * CAMERA_UP_Y;
    const shiftZ = focusX * CAMERA_RIGHT_Z + focusY * CAMERA_UP_Z;

    camera.zoom = zoom;
    camera.position.set(
      CAMERA_BASE.x + shiftX,
      CAMERA_BASE.y + shiftY,
      CAMERA_BASE.z + shiftZ
    );
    camera.lookAt(shiftX, shiftY, shiftZ);
    camera.updateProjectionMatrix();
  });

  return null;
}

function Scene({
  active,
  onStageChange,
  timeline,
}: {
  active: boolean;
  onStageChange?: (index: number) => void;
  timeline: TimelineRef;
}) {
  const reducedRef = useRef(false);
  const lastStep = useRef(-1);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reducedRef.current = media.matches;
      if (media.matches) {
        timeline.current.elapsed = DEVOPS_DURATION;
        lastStep.current = DEVOPS_STEPS.length - 1;
        onStageChange?.(DEVOPS_STEPS.length - 1);
      }
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [onStageChange, timeline]);

  useFrame((_, delta) => {
    if (!active || reducedRef.current) return;
    const next = Math.min(timeline.current.elapsed + Math.min(delta, 0.06), DEVOPS_DURATION);
    timeline.current.elapsed = next;
    const index = stepIndexFor(next);
    if (index !== lastStep.current) {
      lastStep.current = index;
      onStageChange?.(index);
    }
  });

  return (
    <group rotation={[0, Math.PI / 4, 0]}>
      <Platform />
      {/* drei Html теряет самый первый смонтированный лейбл в React 19 — держим скрытый технический узел */}
      <Html position={[0, -6, 0]} zIndexRange={[0, 0]} style={{ display: "none" }}>
        <span />
      </Html>
      <DeveloperNode timeline={timeline} />
      <GitNode timeline={timeline} />
      <PipelineStage
        position={POS.build}
        label="Build"
        kind="build"
        color="#a78bfa"
        start={TL.build[0]}
        end={TL.build[1]}
        timeline={timeline}
      />
      <PipelineStage
        position={POS.test}
        label="Test"
        kind="test"
        color="#22d3ee"
        start={TL.test[0]}
        end={TL.test[1]}
        timeline={timeline}
      />
      <PipelineStage
        position={POS.docker}
        label="Docker Build"
        kind="docker"
        color="#38bdf8"
        start={TL.dockerBuild[0]}
        end={TL.dockerBuild[1]}
        timeline={timeline}
      />
      <ServerNode position={POS.server1} index={0} timeline={timeline} />
      <ServerNode position={POS.server2} index={1} timeline={timeline} />
      <KubernetesHub timeline={timeline} />
      <DatabaseNode timeline={timeline} />
      <RedisNode timeline={timeline} />
      <QueueNode timeline={timeline} />
      <MonitoringNode timeline={timeline} />
      <Containers timeline={timeline} />
      <CommitPacket timeline={timeline} />
      {CONNECTIONS.map((connection, index) => (
        <Connection key={index} {...connection} timeline={timeline} />
      ))}
      <OrganismPulse timeline={timeline} />
    </group>
  );
}

export const DevOpsPipeline3D = memo(function DevOpsPipeline3D({
  onStageChange,
}: {
  onStageChange?: (index: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeline = useRef({ elapsed: 0 });
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setInView(true);
    }

    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.15 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="devops-scene">
      <Canvas
        orthographic
        dpr={[1, 1.75]}
        camera={{ position: [14, 14, 14], near: -100, far: 200 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <CameraRig timeline={timeline} />
        <ambientLight intensity={0.72} />
        <directionalLight position={[8, 14, 10]} intensity={1.35} color="#ece8ff" />
        <directionalLight position={[-10, 8, -8]} intensity={0.5} color="#7c6df2" />
        <pointLight position={[0, 6, 0]} intensity={0.55} color="#8b5cf6" distance={30} />
        <Scene active={inView} onStageChange={onStageChange} timeline={timeline} />
      </Canvas>
    </div>
  );
});
