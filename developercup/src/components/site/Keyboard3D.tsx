import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "@/lib/theme";

const MODEL_URL = "/models/keyboard/simple_keyboard_asset_free.glb";
const RIPPLE_LIFE = 0.45;

useGLTF.preload(MODEL_URL);

type StageRef = { current: HTMLDivElement | null };

type Ripple = {
  mesh: THREE.Mesh;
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

function KeyboardModel({
  stageRef,
  rippleColor,
}: {
  stageRef: StageRef;
  rippleColor: string;
}) {
  const gltf = useGLTF(MODEL_URL);

  const { wrapper, minY, keysBox } = useMemo(() => cleanAndFit(gltf.scene), [gltf.scene]);

  const groupRef = useRef<THREE.Group>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const rippleGroupRef = useRef<THREE.Group>(null);
  const autoTimerRef = useRef(1.6);
  const timeRef = useRef(0);

  const ringGeo = useMemo(() => new THREE.RingGeometry(0.028, 0.046, 28), []);

  useEffect(() => () => {
    ringGeo.dispose();
  }, [ringGeo]);

  function spawnRipple(point: THREE.Vector3, now: number) {
    const material = new THREE.MeshBasicMaterial({
      color: rippleColor,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(ringGeo, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.copy(point);
    mesh.renderOrder = 10;
    rippleGroupRef.current?.add(mesh);
    ripplesRef.current.push({ mesh, born: now });
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    timeRef.current = t;

    const group = groupRef.current;
    if (group) {
      const el = stageRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const p = Math.min(1, Math.max(0, 1 - rect.top / vh));
        const targetY = (p - 0.5) * 1.15;
        const targetX = -0.1 + p * 0.14;
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 2.2, delta);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 2.2, delta);
      }
      group.position.y = Math.sin(t * 0.9) * 0.035;
    }

    // Рябь от нажатий: маленькое кольцо в точке попадания, расходится и тает.
    const rippleGroup = rippleGroupRef.current;
    if (rippleGroup) {
      const alive: Ripple[] = [];
      for (const ripple of ripplesRef.current) {
        const age = t - ripple.born;
        if (age >= RIPPLE_LIFE) {
          rippleGroup.remove(ripple.mesh);
          (ripple.mesh.material as THREE.Material).dispose();
          continue;
        }
        const k = age / RIPPLE_LIFE;
        ripple.mesh.scale.setScalar(0.5 + k * 1.6);
        (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - k);
        alive.push(ripple);
      }
      ripplesRef.current = alive;
    }

    // Авто-печатание: одна случайная точка на поверхности клавиш.
    autoTimerRef.current -= delta;
    if (autoTimerRef.current <= 0) {
      autoTimerRef.current = 0.9 + Math.random() * 1.1;
      const x = keysBox.min.x + Math.random() * (keysBox.max.x - keysBox.min.x) * 0.92;
      const z = keysBox.min.z + Math.random() * (keysBox.max.z - keysBox.min.z) * 0.92;
      spawnRipple(new THREE.Vector3(x, keysBox.max.y + 0.012, z), t);
    }
  });

  return (
    <>
      <primitive
        object={wrapper}
        ref={groupRef as never}
        onPointerDown={(event: any) => {
          if (event.point) spawnRipple(event.point.clone(), timeRef.current);
        }}
      />
      <group ref={rippleGroupRef} />
      <ContactShadows
        position={[0, minY - 0.02, 0]}
        opacity={0.38}
        scale={6}
        blur={2.2}
        far={1.2}
        resolution={512}
        color="#17131d"
      />
    </>
  );
}

function Sizer({ stageRef }: { stageRef: StageRef }) {
  const set = useThree((state) => state.set);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const apply = () =>
      set({
        size: {
          width: el.clientWidth,
          height: el.clientHeight,
          top: 0,
          left: 0,
          updateStyle: true,
        },
      });
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    window.addEventListener("resize", apply);
    const t1 = setTimeout(apply, 400);
    const t2 = setTimeout(apply, 1500);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [set, stageRef]);
  return null;
}

function LoadingHud() {
  const { active } = useProgress();
  if (!active) return null;
  return (
    <Html center className="kb-loading">
      Загружаем модель…
    </Html>
  );
}

export function Keyboard3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const rippleColor = theme === "dark" ? "#b69bff" : "#6d28d9";

  return (
    <div className="kb-stage" ref={stageRef}>
      <div className="kb-canvas-wrap">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 2.6, 4.9], fov: 38 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: "transparent", width: "100%", height: "100%" }}
        >
          <Sizer stageRef={stageRef} />
          <ambientLight intensity={0.8} />
          <directionalLight position={[4, 7, 3]} intensity={1.8} />
          <directionalLight position={[-5, 3.5, -4]} intensity={0.6} />
          <Suspense fallback={null}>
            <KeyboardModel stageRef={stageRef} rippleColor={rippleColor} />
          </Suspense>
          <LoadingHud />
          <OrbitControls
            makeDefault
            enableZoom={false}
            enablePan
            minPolarAngle={0.12}
            maxPolarAngle={1.35}
            target={[0, 0, 0]}
          />
        </Canvas>
      </div>
      <span className="kb-hint">Зажмите и крутите · клик — нажатие клавиши</span>
    </div>
  );
}
