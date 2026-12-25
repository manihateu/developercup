import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "@/lib/theme";

const MODEL_URL = "/models/keyboard/simple_keyboard_asset_free.glb";
const RIPPLE_LIFE = 0.55;
const CLICK_LIFE = 0.22;

useGLTF.preload(MODEL_URL);

type StageRef = { current: HTMLDivElement | null };

type Ripple = {
  mesh: THREE.Mesh;
  born: number;
  kind: "ring" | "glow";
};

type KeyPulse = {
  light: THREE.PointLight;
  born: number;
};

// Служебные узлы Sketchfab (свет, камера, area) — пустые, без геометрии.
const DROP_NAMES = new Set(["Light", "Camera", "Area"]);

// Плоский «пол» под моделью: меш с почти нулевой толщиной и большой площадью.
function isGroundPlane(mesh: THREE.Mesh): boolean {
  const geo = mesh.geometry;
  if (!geo.getAttribute("position")) return false;
  if (geo.getAttribute("position").count > 16) return false;
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return false;
  const size = box.getSize(new THREE.Vector3());
  const dims = [size.x, size.y, size.z].sort((a, b) => a - b);
  return dims[0] < 0.02 && dims[2] > 1;
}

function meshVertexCount(object: THREE.Object3D): number {
  let total = 0;
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh) total += mesh.geometry.getAttribute("position")?.count ?? 0;
  });
  return total;
}

function cleanAndFit(scene: THREE.Group) {
  const doomed: THREE.Object3D[] = [];
  scene.traverse((node) => {
    if (DROP_NAMES.has(node.name)) {
      doomed.push(node);
      return;
    }
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh && isGroundPlane(mesh)) doomed.push(node);
  });
  doomed.forEach((node) => node.parent?.remove(node));

  const wrapper = new THREE.Group();
  wrapper.name = "keyboard-normalized";
  wrapper.add(scene);

  // Up-ось = самое маленькое измерение бокса; поворачиваем её в +Y.
  let box = new THREE.Box3().setFromObject(wrapper);
  const size = box.getSize(new THREE.Vector3());
  const minAxis = [size.x, size.y, size.z].indexOf(Math.min(size.x, size.y, size.z));
  if (minAxis === 2) wrapper.rotation.x = -Math.PI / 2; // Z-up → Y-up
  else if (minAxis === 0) wrapper.rotation.z = Math.PI / 2; // X-up → Y-up

  box = new THREE.Box3().setFromObject(wrapper);
  const size2 = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  wrapper.position.sub(center);
  const maxDim = Math.max(size2.x, size2.y, size2.z) || 1;
  wrapper.scale.setScalar(3.6 / maxDim);
  wrapper.updateMatrixWorld(true);

  const fullBox = new THREE.Box3().setFromObject(wrapper);

  // Самый «тяжёлый» подграф — сами клавиши; по нему размещаем авто-нажатия.
  let keysChild: THREE.Object3D | null = null;
  let best = 0;
  wrapper.children.forEach((child) => {
    const count = meshVertexCount(child);
    if (count > best) {
      best = count;
      keysChild = child;
    }
  });
  const keysBox = keysChild ? new THREE.Box3().setFromObject(keysChild) : fullBox;

  return { wrapper, minY: fullBox.min.y, keysBox };
}

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

function KeyboardModel({
  stageRef,
  rippleColor,
  glowColor,
  active,
}: {
  stageRef: StageRef;
  rippleColor: string;
  glowColor: string;
  active: boolean;
}) {
  const gltf = useGLTF(MODEL_URL);

  // Клонируем сцену: cleanAndFit меняет иерархию, а GLTF кэшируется между страницами.
  const { wrapper, minY, keysBox } = useMemo(
    () => cleanAndFit(gltf.scene.clone(true)),
    [gltf.scene]
  );

  const groupRef = useRef<THREE.Group>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const pulsesRef = useRef<KeyPulse[]>([]);
  const rippleGroupRef = useRef<THREE.Group>(null);
  const pulseGroupRef = useRef<THREE.Group>(null);
  const autoTimerRef = useRef(1.2);
  const burstRef = useRef<{ left: number; next: number }>({ left: 0, next: 0 });
  const timeRef = useRef(0);
  const introRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  const ringGeo = useMemo(() => new THREE.RingGeometry(0.028, 0.046, 32), []);
  const glowGeo = useMemo(() => new THREE.CircleGeometry(0.085, 32), []);

  useEffect(() => () => {
    ripplesRef.current.forEach((ripple) => {
      rippleGroupRef.current?.remove(ripple.mesh);
      (ripple.mesh.material as THREE.Material).dispose();
    });
    ripplesRef.current = [];
    pulsesRef.current.forEach((pulse) => {
      pulseGroupRef.current?.remove(pulse.light);
      pulse.light.dispose();
    });
    pulsesRef.current = [];
    ringGeo.dispose();
    glowGeo.dispose();
  }, [ringGeo, glowGeo]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.tx = Math.max(-1, Math.min(1, nx));
      pointerRef.current.ty = Math.max(-1, Math.min(1, ny));
    };
    const onLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [stageRef]);

  function spawnRipple(point: THREE.Vector3, now: number, strength = 1) {
    const group = rippleGroupRef.current;
    if (!group) return;

    // Мягкое свечение под клавишей.
    const glowMat = new THREE.MeshBasicMaterial({
      color: glowColor,
      transparent: true,
      opacity: 0.22 * strength,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.copy(point);
    glow.position.y += 0.002;
    glow.renderOrder = 9;
    group.add(glow);
    ripplesRef.current.push({ mesh: glow, born: now, kind: "glow" });

    // Два кольца — основное и следом поменьше, чтобы нажатие читалось.
    [0, 0.08].forEach((delay, index) => {
      const material = new THREE.MeshBasicMaterial({
        color: rippleColor,
        transparent: true,
        opacity: (index === 0 ? 0.78 : 0.42) * strength,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(ringGeo, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.copy(point);
      mesh.position.y += 0.003 + index * 0.001;
      mesh.renderOrder = 10 + index;
      mesh.userData.delay = delay;
      mesh.userData.baseScale = index === 0 ? 0.45 : 0.28;
      group.add(mesh);
      ripplesRef.current.push({ mesh, born: now, kind: "ring" });
    });

    // Локальный световой импульс — клавиша "загорается".
    const pulseGroup = pulseGroupRef.current;
    if (pulseGroup) {
      const light = new THREE.PointLight(rippleColor, 0.9 * strength, 0.9, 2);
      light.position.copy(point);
      light.position.y += 0.08;
      pulseGroup.add(light);
      pulsesRef.current.push({ light, born: now });
    }
  }

  function spawnRandomKey(now: number, strength = 1) {
    const padX = (keysBox.max.x - keysBox.min.x) * 0.1;
    const padZ = (keysBox.max.z - keysBox.min.z) * 0.12;
    const x = keysBox.min.x + padX + Math.random() * (keysBox.max.x - keysBox.min.x - padX * 2);
    const z = keysBox.min.z + padZ + Math.random() * (keysBox.max.z - keysBox.min.z - padZ * 2);
    spawnRipple(new THREE.Vector3(x, keysBox.max.y + 0.012, z), now, strength);
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    timeRef.current = t;

    const group = groupRef.current;
    if (group) {
      const el = stageRef.current;
      // Плавное появление: клавиатура "приезжает" и вырастает до масштаба.
      introRef.current = damp(introRef.current, 1, 2.4, delta);
      const intro = introRef.current;
      const introScale = 0.92 + intro * 0.08;
      group.scale.setScalar(introScale);

      // Скролл задаёт основной поворот, курсор — лёгкий параллакс поверх.
      pointerRef.current.x = damp(pointerRef.current.x, pointerRef.current.tx, 3.2, delta);
      pointerRef.current.y = damp(pointerRef.current.y, pointerRef.current.ty, 3.2, delta);

      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const visible = Math.min(1, Math.max(0, 1 - rect.top / (vh * 0.9)));
        const scrollY = (visible - 0.5) * 1.25;
        const scrollX = -0.18 + visible * 0.22;
        const pointerYaw = pointerRef.current.x * 0.18;
        const pointerPitch = pointerRef.current.y * -0.1;
        group.rotation.y = damp(group.rotation.y, scrollY + pointerYaw, 2.6, delta);
        group.rotation.x = damp(group.rotation.x, scrollX + pointerPitch, 2.6, delta);
      }

      const float = Math.sin(t * 0.9) * 0.032;
      const introLift = (1 - intro) * -0.18;
      group.position.y = float + introLift;
      group.position.z = (1 - intro) * 0.25;
    }

    // Рябь: кольца расходятся и тают, свечение мягко гаснет.
    const rippleGroup = rippleGroupRef.current;
    if (rippleGroup) {
      const alive: Ripple[] = [];
      for (const ripple of ripplesRef.current) {
        const delay = (ripple.mesh.userData.delay as number) || 0;
        const age = t - ripple.born - delay;
        if (age < 0) {
          ripple.mesh.visible = false;
          alive.push(ripple);
          continue;
        }
        ripple.mesh.visible = true;
        const life = ripple.kind === "glow" ? 0.42 : RIPPLE_LIFE;
        if (age >= life) {
          rippleGroup.remove(ripple.mesh);
          (ripple.mesh.material as THREE.Material).dispose();
          continue;
        }
        const k = age / life;
        if (ripple.kind === "glow") {
          ripple.mesh.scale.setScalar(0.7 + k * 1.35);
          (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = 0.22 * (1 - k) * (1 - k);
        } else {
          const base = (ripple.mesh.userData.baseScale as number) || 0.45;
          ripple.mesh.scale.setScalar(base + k * 1.9);
          (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = 0.78 * (1 - k);
        }
        alive.push(ripple);
      }
      ripplesRef.current = alive;
    }

    // Импульсы света от нажатий.
    const pulseGroup = pulseGroupRef.current;
    if (pulseGroup) {
      const alive: KeyPulse[] = [];
      for (const pulse of pulsesRef.current) {
        const age = t - pulse.born;
        if (age >= CLICK_LIFE) {
          pulseGroup.remove(pulse.light);
          pulse.light.dispose();
          continue;
        }
        const k = age / CLICK_LIFE;
        pulse.light.intensity = 0.9 * (1 - k) * (1 - k);
        alive.push(pulse);
      }
      pulsesRef.current = alive;
    }

    if (!active) return;

    // Авто-печатание: одиночные нажатия и короткие «всплески» как набор текста.
    if (burstRef.current.left > 0) {
      burstRef.current.next -= delta;
      if (burstRef.current.next <= 0) {
        spawnRandomKey(t, 0.85);
        burstRef.current.left -= 1;
        burstRef.current.next = 0.08 + Math.random() * 0.12;
      }
    } else {
      autoTimerRef.current -= delta;
      if (autoTimerRef.current <= 0) {
        const burst = Math.random() > 0.45;
        if (burst) {
          burstRef.current.left = 3 + Math.floor(Math.random() * 4);
          burstRef.current.next = 0;
        } else {
          spawnRandomKey(t, 1);
        }
        autoTimerRef.current = 1.4 + Math.random() * 1.6;
      }
    }
  });

  return (
    <>
      <primitive
        object={wrapper}
        ref={groupRef as never}
        onPointerDown={(event: { point?: THREE.Vector3; stopPropagation?: () => void }) => {
          event.stopPropagation?.();
          if (event.point) spawnRipple(event.point.clone(), timeRef.current, 1.2);
        }}
      />
      <group ref={rippleGroupRef} />
      <group ref={pulseGroupRef} />
      <ContactShadows
        position={[0, minY - 0.02, 0]}
        opacity={0.42}
        scale={6.2}
        blur={2.4}
        far={1.2}
        resolution={512}
        color="#17131d"
      />
    </>
  );
}

function LoadingHud() {
  const { active, progress } = useProgress();
  return (
    <div
      className={"kb-loading" + (active ? " is-active" : "")}
      aria-hidden={!active}
      aria-live="polite"
    >
      Загружаем модель{progress > 0 ? " · " + Math.round(progress) + "%" : "…"}
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

export function Keyboard3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [inView, setInView] = useState(false);
  const reduced = usePrefersReducedMotion();

  const rippleColor = theme === "dark" ? "#b69bff" : "#6d28d9";
  const glowColor = theme === "dark" ? "#c4b5fd" : "#8b5cf6";

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={"kb-stage" + (inView ? " is-inview" : "")}
      ref={stageRef}
      data-enter=""
    >
      <div className="kb-glow" aria-hidden="true" />
      <div className="kb-canvas-wrap">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 2.6, 4.9], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ background: "transparent", width: "100%", height: "100%" }}
        >
          <ambientLight intensity={0.82} />
          <directionalLight position={[4, 7, 3]} intensity={1.85} color="#ffffff" />
          <directionalLight position={[-5, 3.5, -4]} intensity={0.55} color="#d9d0ff" />
          <directionalLight position={[0, 2, -5]} intensity={0.25} color="#ffffff" />
          <Suspense fallback={null}>
            <KeyboardModel
              stageRef={stageRef}
              rippleColor={rippleColor}
              glowColor={glowColor}
              active={!reduced}
            />
          </Suspense>
          <OrbitControls
            makeDefault
            enableZoom={false}
            enablePan
            enableDamping
            dampingFactor={0.08}
            minPolarAngle={0.12}
            maxPolarAngle={1.35}
            target={[0, 0, 0]}
          />
        </Canvas>
      </div>
      <LoadingHud />
      <div className="kb-stage-meta">
        <span className="kb-hint">
          <span className="kb-hint__dot" aria-hidden="true" />
          Зажмите и крутите · клик — нажатие клавиши
        </span>
      </div>
    </div>
  );
}
