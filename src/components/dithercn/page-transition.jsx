"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DitherShader } from "@/lib/dither";
import { MOTION } from "@/lib/dither/tokens";
import { usePrefersReducedMotion } from "@/lib/dither/motion";

const TRANSITION_MS = MOTION.slow;
const TRANSITION_SECONDS = TRANSITION_MS / 1000;

const FIELD = `
float field(vec2 uv, vec2 res, float t) {
  return 1.0 - smoothstep(0.0, 1.0, transitionProgress);
}
`;

export const DitherPageTransition = ({ routeKey }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const previousRouteKey = useRef(routeKey);
  const startedAt = useRef(0);
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    const routeChanged = previousRouteKey.current !== routeKey;
    previousRouteKey.current = routeKey;

    if (prefersReducedMotion) {
      setActive(false);
      return undefined;
    }

    if (!routeChanged) {
      return undefined;
    }

    startedAt.current = performance.now();
    setActive(true);
    const timeout = window.setTimeout(() => setActive(false), TRANSITION_MS + 80);
    return () => window.clearTimeout(timeout);
  }, [routeKey, prefersReducedMotion]);

  const getTransitionUniforms = () => ({
    transitionProgress: active
      ? Math.min((performance.now() - startedAt.current) / TRANSITION_MS, 1)
      : 1,
  });

  return (
    <DitherShader
      data-page-transition={active ? "active" : "idle"}
      className="dither-page-transition"
      field={FIELD}
      palette={["transparent", "--dither-paper"]}
      matrix="bayer8"
      cell={2}
      fps={30}
      animate={active && !prefersReducedMotion}
      stillTime={0}
      uniforms={{ transitionProgress: 1 }}
      getUniforms={getTransitionUniforms}
      fallback={
        <div
          className="absolute inset-0"
          style={{ backgroundColor: "var(--dither-paper)" }}
        />
      }
      style={{ "--dither-transition-duration": `${TRANSITION_MS}ms` }}
    />
  );
};
