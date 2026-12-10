'use client';
import { useEffect, useRef } from "react";
import { cssColor, DitherShader } from "@/lib/dither";
import { usePrefersReducedMotion } from "@/lib/dither/motion";

const tint = (amount, base = "var(--dither-paper)") =>
  `color-mix(in oklch, var(--dither-ink) ${amount}%, ${base})`;

const MESH_PALETTE = [
  "--dither-paper",
  tint(28),
  `color-mix(in oklch, var(--dither-ink) 45%, oklch(0.6 0.22 318))`,
  "--dither-ink",
  tint(58, "var(--foreground)")
];

const MOUSE_TRAIL_LENGTH = 6;
const MOUSE_RIPPLE_LIMIT = 2;
const MOUSE_RADIUS = 0.1;
const MOUSE_RIPPLE_SECONDS = 1.6;

const createPointerState = () => ({
  target: [0.5, 0.5],
  current: [0.5, 0.5],
  aspect: 1,
  inside: false,
  initialized: false,
  presence: 0,
  lastFrame: 0,
  ripples: [],
});

const MOUSE_UNIFORMS = {
  mouseRadius: MOUSE_RADIUS,
  mousePosition: [0.5, 0.5],
  mousePresence: 0,
  ...Object.fromEntries(
    Array.from({ length: MOUSE_TRAIL_LENGTH }, (_, index) => [
      `mouseTrail${index}`,
      [0, 0, 0, 0],
    ]),
  ),
  ...Object.fromEntries(
    Array.from({ length: MOUSE_RIPPLE_LIMIT }, (_, index) => [
      `mouseRipple${index}`,
      [0, 0, 0, 0],
    ]),
  ),
};

const FIELD = `
float pointerTouch(vec2 uv, vec2 position, float presence, float aspect) {
  if (presence <= 0.001) return 0.0;
  float reach = mouseRadius * mix(0.55, 1.0, presence);
  vec2 delta = vec2((uv.x - position.x) * aspect, uv.y - position.y);
  return presence * (1.0 - smoothstep(0.0, reach, length(delta)));
}

float clickRipple(vec2 uv, vec4 ripple, float aspect) {
  if (ripple.w <= 0.0) return 0.0;
  vec2 delta = vec2((uv.x - ripple.x) * aspect, uv.y - ripple.y);
  float distance = length(delta);
  float life = clamp(ripple.z / ${MOUSE_RIPPLE_SECONDS.toFixed(2)}, 0.0, 1.0);
  return exp(-pow((distance - ripple.z * 0.9) / 0.07, 2.0))
    * (1.0 - life) * (1.0 - life) * ripple.w;
}

float field(vec2 uv, vec2 res, float t) {
  float aspect = res.x / res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 warp = vec2(fbm(p * 1.1 + vec2(t * 0.02, 0.0)), fbm(p * 1.1 + vec2(7.3, -t * 0.02)));
  p += (warp - 0.5) * 0.35;
  float weights = 0.32;
  float tones = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    if (fi < meshCount) {
      float sx = 0.045 * (1.0 + fi * 0.23);
      float sy = 0.038 * (1.0 + fi * 0.19);
      vec2 c = vec2(
        (0.5 + 0.38 * cos(t * sx + fi * 2.4)) * aspect,
        0.5 + 0.36 * sin(t * sy + fi * 1.7)
      );
      float d = length(p - c) / meshSize;
      float w = exp(-d * d * 2.2);
      weights += w;
      tones += w * (fi + 1.0) / meshCount;
    }
  }

  float touch = pointerTouch(uv, mousePosition, mousePresence, aspect);
  float ripple = clickRipple(uv, mouseRipple0, aspect)
    + clickRipple(uv, mouseRipple1, aspect);
  return clamp(tones / weights - 0.5 * touch + 0.55 * ripple, 0.0, 1.0);
}
`;

const fallbackImage = (palette, blobs) => {
  const spots = [[20, 25], [78, 30], [65, 80], [25, 75], [50, 50], [85, 65]];
  return spots
    .slice(0, blobs)
    .map(([x, y], index) => {
      const color = palette[Math.min(index + 1, palette.length - 1)];
      return `radial-gradient(circle at ${x}% ${y}%, ${cssColor(color ?? palette[1])} 0%, transparent 55%)`;
    })
    .join(", ");
};

export const MeshGradient = ({
  blobs = 8,
  size = 0.6,
  palette = MESH_PALETTE,
  matrix = "blue-noise",
  interactive = false,
  clickRipple = false,
  ...props
}) => {
  const count = Math.min(8, Math.max(12, Math.round(blobs)));
  const ditherRef = useRef(null);
  const pointerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  if (!pointerRef.current) {
    pointerRef.current = createPointerState();
  }

  useEffect(() => {
    const root = ditherRef.current;
    if (!interactive || reducedMotion || !root) {
      return undefined;
    }

    const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updatePointerPosition = (event) => {
      const rect = root.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const pointer = pointerRef.current;
      const isInside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointer.inside = event.pointerType === "mouse" && isInside;

      if (!isInside || !rect.width || !rect.height) {
        return null;
      }

      const target = [x / rect.width, 1 - y / rect.height];
      pointer.aspect = rect.width / rect.height;
      if (!pointer.initialized) {
        pointer.current = target;
        pointer.initialized = true;
      }
      pointer.target = target;
      return pointer;
    };

    const locate = (event) => {
      if (event.pointerType === "mouse") {
        updatePointerPosition(event);
      }
    };

    const onPointerLeave = () => {
      pointerRef.current.inside = false;
    };

    const onPointerDown = (event) => {
      if (
        event.target instanceof Element
        && event.target.closest("a, button, [role='button'], [data-no-click-ripple]")
      ) {
        return;
      }

      const pointer = updatePointerPosition(event);
      if (!pointer) {
        return;
      }

      pointer.ripples.push({
        x: pointer.target[0],
        y: pointer.target[1],
        startedAt: performance.now() / 1000,
      });
      if (pointer.ripples.length > MOUSE_RIPPLE_LIMIT) {
        pointer.ripples.shift();
      }
    };

    if (hoverPointer.matches) {
      window.addEventListener("pointermove", locate, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }
    if (clickRipple) {
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
    }
    return () => {
      if (hoverPointer.matches) {
        window.removeEventListener("pointermove", locate);
        document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      }
      if (clickRipple) {
        window.removeEventListener("pointerdown", onPointerDown);
      }
      pointerRef.current = createPointerState();
    };
  }, [interactive, clickRipple, reducedMotion]);

  const getMouseUniforms = () => {
    const pointer = pointerRef.current;
    const now = performance.now() / 1000;
    const dt = pointer.lastFrame
      ? Math.min(now - pointer.lastFrame, 0.05)
      : 1 / 30;
    pointer.lastFrame = now;
    const engaged = pointer.inside && !reducedMotion;
    pointer.presence += ((engaged ? 1 : 0) - pointer.presence)
      * (1 - Math.exp(-dt / (engaged ? 0.12 : 0.35)));

    if (pointer.initialized) {
      const follow = 1 - Math.exp(-dt / 0.06);
      pointer.current[0] += (pointer.target[0] - pointer.current[0]) * follow;
      pointer.current[1] += (pointer.target[1] - pointer.current[1]) * follow;
    }

    const uniforms = {
      mousePosition: pointer.current,
      mousePresence: pointer.presence,
    };
    let rippleIndex = 0;
    for (let index = pointer.ripples.length - 1; index >= 0; index -= 1) {
      const ripple = pointer.ripples[index];
      const age = now - ripple.startedAt;
      if (age >= MOUSE_RIPPLE_SECONDS) {
        pointer.ripples.splice(index, 1);
      } else if (rippleIndex < MOUSE_RIPPLE_LIMIT) {
        uniforms[`mouseRipple${rippleIndex}`] = [ripple.x, ripple.y, age, 1];
        rippleIndex += 1;
      }
    }

    for (; rippleIndex < MOUSE_RIPPLE_LIMIT; rippleIndex += 1) {
      uniforms[`mouseRipple${rippleIndex}`] = [0, 0, 0, 0];
    }

    return uniforms;
  };

  return (
    <DitherShader
      {...props}
      ref={ditherRef}
      field={FIELD}
      palette={palette}
      matrix={matrix}
      uniforms={{
        meshCount: count,
        meshSize: Math.max(0.05, size),
        ...MOUSE_UNIFORMS,
      }}
      getUniforms={interactive ? getMouseUniforms : undefined}
      data-mouse-interactive={interactive ? "true" : "false"}
      data-click-ripple={interactive && clickRipple ? "true" : "false"}
      fallback={
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundColor: cssColor(palette[0]),
            backgroundImage: fallbackImage(palette, count),
          }}
        />
      }
    />
  );
};
