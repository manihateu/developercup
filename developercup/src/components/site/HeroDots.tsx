import { useEffect, useRef } from "react";

type Rgb = [number, number, number];

const TAU = Math.PI * 2;

function parseColor(value: string, fallback: Rgb): Rgb {
  const input = value.trim();
  const hex = input.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1];
    const full = raw.length === 3 ? raw.replace(/./g, (c) => c + c) : raw;
    return [
      parseInt(full.slice(0, 2), 16),
      parseInt(full.slice(2, 4), 16),
      parseInt(full.slice(4, 6), 16),
    ];
  }
  const rgb = input.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgb) {
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }
  return fallback;
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

// Small seeded PRNG so the field layout stays stable between reloads and resizes.
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Palette = { base: Rgb; accent: Rgb };

function readPalette(): Palette {
  if (typeof window === "undefined") {
    return { base: [76, 34, 114], accent: [109, 40, 217] };
  }
  const styles = getComputedStyle(document.documentElement);
  const accent = parseColor(styles.getPropertyValue("--accent"), [109, 40, 217]);
  const ink = parseColor(styles.getPropertyValue("--ink"), [23, 19, 29]);
  // Base dots are the accent softened towards the ink colour, so each theme
  // keeps a calm background layer and a brighter accent for the pulse crests.
  return { base: mix(accent, ink, 0.38), accent };
}

function rgba(color: Rgb, alpha: number) {
  return `rgba(${color[0]},${color[1]},${color[2]},${alpha})`;
}

export function HeroDots() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hero = canvas.closest<HTMLElement>(".hero");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;

    let palette = readPalette();

    let width = 0;
    let height = 0;
    let spacing = 46;
    let cols = 0;
    let rows = 0;

    let baseX = new Float32Array(0);
    let baseY = new Float32Array(0);
    let phase = new Float32Array(0);
    let drift = new Float32Array(0);
    let radius = new Float32Array(0);
    let drawX = new Float32Array(0);
    let drawY = new Float32Array(0);
    let energy = new Float32Array(0);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0, target: 0, seen: false };

    let raf = 0;
    let last = 0;
    let time = 0;
    let inView = true;
    let pageVisible = document.visibilityState !== "hidden";

    const buildField = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;

      width = rect.width;
      height = rect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      spacing = width <= 700 ? 36 : Math.max(38, Math.min(52, width / 30));
      cols = Math.floor(width / spacing) + 2;
      rows = Math.floor(height / spacing) + 2;

      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;
      const count = cols * rows;

      baseX = new Float32Array(count);
      baseY = new Float32Array(count);
      phase = new Float32Array(count);
      drift = new Float32Array(count);
      radius = new Float32Array(count);
      drawX = new Float32Array(count);
      drawY = new Float32Array(count);
      energy = new Float32Array(count);

      const random = createRandom(0x5eed1234);
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const i = row * cols + col;
          baseX[i] = offsetX + col * spacing + (random() - 0.5) * spacing * 0.6;
          baseY[i] = offsetY + row * spacing + (random() - 0.5) * spacing * 0.6;
          phase[i] = random() * TAU;
          drift[i] = spacing * (0.05 + random() * 0.09);
          radius[i] = 1.35 + random() * 1.05;
          drawX[i] = baseX[i];
          drawY[i] = baseY[i];
        }
      }
    };

    const draw = (t: number) => {
      if (width < 1 || height < 1) return;

      const reduce = reduceMotion.matches;
      const interact = !reduce && pointer.power > 0.01;
      const reach = Math.min(170, Math.max(120, spacing * 3.2));
      const reachSq = reach * reach;
      const count = baseX.length;

      ctx.clearRect(0, 0, width, height);

      // 1. Move the dots: slow individual drift, a travelling wave crest and
      //    a soft push away from the cursor.
      for (let i = 0; i < count; i += 1) {
        const bx = baseX[i];
        const by = baseY[i];
        const ph = phase[i];
        const amp = drift[i];

        let x = bx + Math.sin(t * 0.42 + ph) * amp;
        let y = by + Math.cos(t * 0.35 + ph * 1.37) * amp;

        const wave = Math.sin(t * 0.9 - (bx + by) * 0.014 + ph * 0.3);
        const crest = wave > 0 ? wave * wave * wave : 0;
        let hot = crest * 0.85;

        if (interact) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < reachSq) {
            const dist = Math.sqrt(d2) || 1;
            const k = 1 - dist / reach;
            const push = k * k * pointer.power;
            x += (dx / dist) * push * 26;
            y += (dy / dist) * push * 26;
            hot = Math.min(1.25, hot + push * 1.5);
          }
        }

        drawX[i] = x;
        drawY[i] = y;
        energy[i] = hot;
      }

      // 2. Connect neighbours that drift close enough to each other.
      ctx.lineCap = "round";
      const linkLimit = spacing * 1.34;
      const linkLimitSq = linkLimit * linkLimit;

      const drawLink = (a: number, b: number) => {
        const dx = drawX[b] - drawX[a];
        const dy = drawY[b] - drawY[a];
        const d2 = dx * dx + dy * dy;
        if (d2 > linkLimitSq) return;
        const near = 1 - Math.sqrt(d2) / linkLimit;
        const heat = Math.min(1, Math.max(energy[a], energy[b]));
        const alpha = near * (0.2 + 0.42 * heat);
        if (alpha < 0.03) return;
        ctx.strokeStyle = rgba(palette.accent, Number(alpha.toFixed(3)));
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(drawX[a], drawY[a]);
        ctx.lineTo(drawX[b], drawY[b]);
        ctx.stroke();
      };

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const i = row * cols + col;
          if (col + 1 < cols) drawLink(i, i + 1);
          if (row + 1 < rows) drawLink(i, i + cols);
        }
      }

      // 3. Cursor: light threads to nearby dots plus a quiet ring around it.
      if (interact) {
        const tether = Math.min(150, spacing * 3);
        const tetherSq = tether * tether;
        for (let i = 0; i < count; i += 1) {
          const dx = drawX[i] - pointer.x;
          const dy = drawY[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > tetherSq) continue;
          const alpha = (1 - Math.sqrt(d2) / tether) * 0.34 * pointer.power;
          if (alpha < 0.02) continue;
          ctx.strokeStyle = rgba(palette.accent, Number(alpha.toFixed(3)));
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(drawX[i], drawY[i]);
          ctx.stroke();
        }

        ctx.strokeStyle = rgba(palette.accent, Number((0.3 * pointer.power).toFixed(3)));
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 9 + pointer.power * 5, 0, TAU);
        ctx.stroke();
      }

      // 4. Dots on top.
      for (let i = 0; i < count; i += 1) {
        const heat = Math.min(1, energy[i]);
        const r = radius[i] * (0.8 + 0.75 * heat);
        const alpha = 0.3 + 0.5 * heat;
        const color = mix(palette.base, palette.accent, heat);
        ctx.fillStyle = rgba(color, Number(alpha.toFixed(3)));
        ctx.beginPath();
        ctx.arc(drawX[i], drawY[i], r, 0, TAU);
        ctx.fill();
      }
    };

    const shouldRun = () => !reduceMotion.matches && inView && pageVisible;

    const frame = (now: number) => {
      raf = 0;
      if (!shouldRun()) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      time += dt;

      const ease = 1 - Math.exp(-dt * 9);
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      pointer.power += (pointer.target - pointer.power) * (1 - Math.exp(-dt * 6));

      draw(time);
      raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      if (shouldRun()) {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
        return;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (reduceMotion.matches) draw(0);
    };

    const resizeObserver = new ResizeObserver(() => {
      buildField();
      if (reduceMotion.matches) draw(0);
    });
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      if (reduceMotion.matches) draw(0);
    });
    themeObserver.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme", "class", "style"],
    });

    const onPointerMove = (event: PointerEvent) => {
      if (reduceMotion.matches || event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.tx = x;
      pointer.ty = y;
      if (!pointer.seen) {
        pointer.seen = true;
        pointer.x = x;
        pointer.y = y;
      }
      pointer.target = 1;
    };
    const onPointerLeave = () => {
      pointer.target = 0;
      pointer.seen = false;
    };

    hero?.addEventListener("pointermove", onPointerMove, { passive: true });
    hero?.addEventListener("pointerleave", onPointerLeave);
    hero?.addEventListener("pointercancel", onPointerLeave);

    const intersection = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1]?.isIntersecting ?? true;
        sync();
      },
      { threshold: 0 }
    );
    intersection.observe(canvas);

    const onVisibility = () => {
      pageVisible = document.visibilityState !== "hidden";
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onMotionChange = () => sync();
    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", onMotionChange);
    } else {
      reduceMotion.addListener(onMotionChange);
    }

    buildField();
    if (reduceMotion.matches) draw(0);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      hero?.removeEventListener("pointermove", onPointerMove);
      hero?.removeEventListener("pointerleave", onPointerLeave);
      hero?.removeEventListener("pointercancel", onPointerLeave);
      if (typeof reduceMotion.removeEventListener === "function") {
        reduceMotion.removeEventListener("change", onMotionChange);
      } else {
        reduceMotion.removeListener(onMotionChange);
      }
    };
  }, []);

  return (
    <div className="hero__bg" aria-hidden="true">
      <canvas ref={canvasRef} className="hero__dots" />
    </div>
  );
}
