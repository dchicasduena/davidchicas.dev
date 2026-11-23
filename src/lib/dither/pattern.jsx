import { getThresholdMap } from "@/lib/dither/matrices";
import { cssColor } from "@/lib/dither/tokens";

const pathCache = new Map();

export const ditherPath = (level, matrix = "bayer4") => {
  const key = `${matrix}:${level}`;
  const cached = pathCache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const { size, thresholds } = getThresholdMap(matrix);
  let path = "";
  for (let y = 0; y < size; y += 1) {
    let start = -1;
    for (let x = 0; x <= size; x += 1) {
      const inked = x < size && level > (thresholds[y * size + x] ?? 1);
      if (inked && start === -1) {
        start = x;
      } else if (!inked && start !== -1) {
        path += `M${start} ${y}h${x - start}v1h${start - x}z`;
        start = -1;
      }
    }
  }
  pathCache.set(key, path);
  return path;
};

export const ditherMask = (
  level,
  {
    matrix = "bayer4",
    cell,
  } = {},
) => {
  const { size } = getThresholdMap(matrix);
  const dimensions =
    cell === undefined ? "" : ` width="${size * cell}" height="${size * cell}"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"${dimensions} shape-rendering="crispEdges"><path d="${ditherPath(level, matrix)}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

export const ditherMaskStyle = (
  level,
  {
    matrix = "bayer4",
    cell = "var(--dither-cell)",
  } = {},
) => {
  const { size } = getThresholdMap(matrix);
  const image = ditherMask(level, { matrix });
  const tile =
    typeof cell === "number" ? `${size * cell}px` : `calc(${cell} * ${size})`;
  return {
    WebkitMaskImage: image,
    WebkitMaskRepeat: "repeat",
    WebkitMaskSize: tile,
    maskImage: image,
    maskRepeat: "repeat",
    maskSize: tile,
  };
};

export const DitherPattern = ({
  id,
  level,
  matrix = "bayer4",
  cell = 3,
  color = "--dither-ink",
  background,
}) => {
  const { size } = getThresholdMap(matrix);
  const tile = size * cell;
  return (
    <pattern
      id={id}
      width={tile}
      height={tile}
      patternUnits="userSpaceOnUse"
      shapeRendering="crispEdges"
    >
      {background === undefined ? null : (
        <rect
          width={tile}
          height={tile}
          style={{ fill: cssColor(background) }}
        />
      )}
      <path
        d={ditherPath(level, matrix)}
        transform={`scale(${cell})`}
        style={{ fill: cssColor(color) }}
      />
    </pattern>
  );
};
