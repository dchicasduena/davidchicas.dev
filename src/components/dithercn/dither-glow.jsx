import { useEffect, useRef } from "react";
import { DitherShader } from "@/lib/dither";
import { cssColor, DEFAULT_PALETTE } from "@/lib/dither/tokens";
import { usePrefersReducedMotion } from "@/lib/dither/motion";

const POSITIONS = {
  bottom: [0.5, 1.05],
  "bottom-left": [0, 1],
  "bottom-right": [1, 1],
  center: [0.5, 0.5],
  left: [-0.05, 0.5],
  right: [1.05, 0.5],
  top: [0.5, -0.05],
  "top-left": [0, 0],
  "top-right": [1, 0],
};

const MOUSE_RADIUS = 0.1;

const createPointerState = () => ({
  target: [0.5, 0.5],
  current: [0.5, 0.5],
  aspect: 1,
  inside: false,
  initialized: false,
  presence: 0,
  lastFrame: 0,
});

const FIELD = `
float pointerTouch(vec2 uv, vec2 position, float presence, float aspect) {
  if (presence <= 0.001) return 0.0;
  float reach = mouseRadius * mix(0.55, 1.0, presence);
  vec2 delta = vec2((uv.x - position.x) * aspect, uv.y - position.y);
  return presence * (1.0 - smoothstep(0.0, reach, length(delta)));
}

float field(vec2 uv, vec2 res, float t) {
  float aspect = res.x / res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 c = vec2(glowCenter.x * aspect, 1.0 - glowCenter.y);
  vec2 far = vec2(max(c.x, aspect - c.x), max(c.y, 1.0 - c.y));
  float reach = length(far) * glowRadius;
  float breathe = 1.0 + 0.045 * sin(t * 0.32);
  float warp = fbm(p * 1.6 + vec2(t * 0.035, -t * 0.025)) - 0.5;
  float d = length(p - c) / (reach * breathe) + warp * 0.22;
  d = max(d, 0.0);
  float core = exp(-d * d * 4.5);
  float halo = exp(-d * 2.6) * (1.0 - smoothstep(0.55, 1.25, d));
  float glow = glowIntensity * (core * 0.6 + halo * 0.4);
  float touch = pointerTouch(uv, mousePosition, mousePresence, aspect);
  return clamp(glow - 0.5 * touch, 0.0, 1.0);
}
`;

const percent = (value) => `${(value * 100).toFixed(1)}%`;
const resolvePosition = (position) => (
  typeof position === "string" ? POSITIONS[position] : position
);

const fallbackImage = (position, radius, intensity, palette) => {
  const ink = cssColor(palette[palette.length - 1] ?? palette[1]);
  const strength = Math.round(Math.min(1, Math.max(0, intensity)) * 70);
  return `radial-gradient(circle farthest-corner at ${percent(position[0])} ${percent(position[1])}, color-mix(in oklch, ${ink} ${strength}%, transparent) 0%, transparent ${percent(radius * 0.9)})`;
};

export const DitherGlow = ({
  position = "top",
  radius = 0.7,
  intensity = 0.75,
  palette = DEFAULT_PALETTE,
  matrix = "bayer8",
  interactive = false,
  ...props
}) => {
  const ditherRef = useRef(null);
  const pointerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const center = resolvePosition(position);
  const reach = Math.max(0.05, radius);

  if (!pointerRef.current) {
    pointerRef.current = createPointerState();
  }

  useEffect(() => {
    const root = ditherRef.current;
    if (!interactive || reducedMotion || !root) {
      return undefined;
    }

    const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!hoverPointer.matches) {
      return undefined;
    }

    const locate = (event) => {
      if (event.pointerType !== "mouse") {
        return;
      }

      const rect = root.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const pointer = pointerRef.current;
      pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;

      if (pointer.inside) {
        const target = [x / rect.width, 1 - y / rect.height];
        pointer.aspect = rect.width / rect.height;
        if (!pointer.initialized) {
          pointer.current = target;
          pointer.initialized = true;
        }
        pointer.target = target;
      }
    };

    const onPointerLeave = () => {
      pointerRef.current.inside = false;
    };

    window.addEventListener("pointermove", locate, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", locate);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      pointerRef.current = createPointerState();
    };
  }, [interactive, reducedMotion]);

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

    return {
      mousePosition: pointer.current,
      mousePresence: pointer.presence,
    };
  };

  return (
    <DitherShader
      {...props}
      ref={ditherRef}
      field={FIELD}
      palette={palette}
      matrix={matrix}
      uniforms={{
        glowCenter: center,
        glowIntensity: intensity,
        glowRadius: reach,
        mouseRadius: MOUSE_RADIUS,
        mousePosition: [0.5, 0.5],
        mousePresence: 0,
      }}
      getUniforms={interactive ? getMouseUniforms : undefined}
      data-mouse-interactive={interactive ? "true" : "false"}
      data-click-ripple="false"
      fallback={
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: cssColor(palette[0]),
            backgroundImage: fallbackImage(center, reach, intensity, palette),
          }}
        />
      }
    />
  );
};
