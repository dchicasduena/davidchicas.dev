import { useCallback, useEffect, useRef, useState } from 'react';
import { isInked } from '@/lib/dither/matrices';
import { useFrameLoop } from '@/lib/dither/motion';
import { ButtonLink } from '@/components/ui/button';

const PRINT_SECONDS = 1.1;
const SWEEP_SECONDS = 5.5;
const STILL_TIME = PRINT_SECONDS;
const EXTRUSION = 4;
const UPSCALE = 4;
const CELL_SIZE = 2;

const rasterizeCode = (code, font, columns, rows) => {
  const source = document.createElement('canvas');
  source.width = columns * UPSCALE;
  source.height = rows * UPSCALE;
  const context = source.getContext('2d', { willReadFrequently: true });

  if (!context) {
    return null;
  }

  context.font = `800 100px ${font}`;
  const metrics = context.measureText(code);
  const ascent = metrics.actualBoundingBoxAscent;
  const descent = metrics.actualBoundingBoxDescent;
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const height = ascent + descent;
  const padding = EXTRUSION + 1;
  const size = Math.min(
    ((columns - padding - 1) * UPSCALE) / (width / 100),
    ((rows - padding - 1) * UPSCALE) / (height / 100),
  );

  context.font = `800 ${size}px ${font}`;
  const fitted = context.measureText(code);
  const glyphHeight = fitted.actualBoundingBoxAscent + fitted.actualBoundingBoxDescent;
  const glyphWidth = fitted.actualBoundingBoxLeft + fitted.actualBoundingBoxRight;
  const left = ((columns - padding) * UPSCALE - glyphWidth) / 2;
  const top = ((rows - padding) * UPSCALE - glyphHeight) / 2;
  context.fillStyle = '#000';
  context.fillText(
    code,
    left + fitted.actualBoundingBoxLeft,
    top + fitted.actualBoundingBoxAscent,
  );

  const { data } = context.getImageData(0, 0, source.width, source.height);
  const kind = new Uint8Array(columns * rows);
  const depth = new Float32Array(columns * rows);
  const topCell = top / UPSCALE;
  const heightCells = Math.max(1, glyphHeight / UPSCALE);

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      let coverage = 0;
      for (let sy = 0; sy < UPSCALE; sy += 1) {
        for (let sx = 0; sx < UPSCALE; sx += 1) {
          const pixel = ((y * UPSCALE + sy) * source.width + x * UPSCALE + sx) * 4 + 3;
          coverage += data[pixel] ?? 0;
        }
      }

      if (coverage / (UPSCALE * UPSCALE * 255) >= 0.5) {
        const index = y * columns + x;
        kind[index] = 1;
        depth[index] = (y + 0.5 - topCell) / heightCells;
      }
    }
  }

  for (let step = 1; step <= EXTRUSION; step += 1) {
    for (let y = rows - 1; y >= step; y -= 1) {
      for (let x = columns - 1; x >= step; x -= 1) {
        const index = y * columns + x;
        if (kind[index] === 0 && kind[(y - step) * columns + x - step] === 1) {
          kind[index] = step + 1;
        }
      }
    }
  }

  return { columns, depth, kind, rows };
};

const getAccentRgb = (element) => {
  const probe = document.createElement('canvas');
  const context = probe.getContext('2d');
  if (!context) {
    return [115, 134, 213];
  }

  context.fillStyle = getComputedStyle(element).getPropertyValue('--purple').trim();
  context.fillRect(0, 0, 1, 1);
  return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
};

const NotFound = () => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const rasterRef = useRef(null);
  const imageRef = useRef(null);
  const accentRef = useRef([115, 134, 213]);
  const timeRef = useRef(STILL_TIME);
  const [canvasReady, setCanvasReady] = useState(false);

  const draw = useCallback((time) => {
    timeRef.current = time;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const raster = rasterRef.current;
    if (!root || !canvas || !raster || typeof CanvasRenderingContext2D === 'undefined') {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    if (!imageRef.current || imageRef.current.width !== raster.columns) {
      imageRef.current = context.createImageData(raster.columns, raster.rows);
    }

    const { data } = imageRef.current;
    const [red, green, blue] = accentRef.current;
    const print = Math.min(1, Math.max(0, time / PRINT_SECONDS));
    const phase = (time - PRINT_SECONDS) / SWEEP_SECONDS;
    const sweep = phase < 0 ? null : ((phase - Math.floor(phase)) * 1.8) - 0.3;
    const span = raster.columns + raster.rows * 0.7;

    for (let y = 0; y < raster.rows; y += 1) {
      for (let x = 0; x < raster.columns; x += 1) {
        const index = y * raster.columns + x;
        const cell = raster.kind[index] ?? 0;
        let visible = false;

        if (cell === 1) {
          const glow = sweep === null
            ? 0
            : Math.max(0, 1 - Math.abs((x + y * 0.7) / span - sweep) / 0.06);
          const isTopEdge = y === 0 || raster.kind[index - raster.columns] !== 1;
          const shade = isTopEdge ? 1 : 0.95 - 0.4 * (raster.depth[index] ?? 0);
          visible = isInked('bayer4', x, y, (shade + 0.45 * glow) * print);
        } else if (cell > 1) {
          const tone = (0.22 - (0.12 * (cell - 2)) / EXTRUSION) * print;
          visible = isInked('bayer4', x, y, tone);
        }

        const pixel = index * 4;
        data[pixel] = red;
        data[pixel + 1] = green;
        data[pixel + 2] = blue;
        data[pixel + 3] = visible ? 255 : 0;
      }
    }

    context.putImageData(imageRef.current, 0, 0);
    setCanvasReady(true);
  }, []);

  useEffect(() => {
    const updateAccent = () => {
      const root = rootRef.current;
      if (!root) {
        return;
      }

      accentRef.current = getAccentRgb(root);
      draw(timeRef.current);
    };

    window.addEventListener('accent-color-change', updateAccent);
    return () => window.removeEventListener('accent-color-change', updateAccent);
  }, [draw]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) {
      return undefined;
    }

    const resize = () => {
      const width = root.getBoundingClientRect().width;
      if (!width || typeof CanvasRenderingContext2D === 'undefined') {
        return;
      }

      const columns = Math.max(24, Math.floor(width / CELL_SIZE));
      const rows = Math.max(12, Math.round(columns * 0.4));
      const raster = rasterizeCode(
        '404',
        getComputedStyle(root).fontFamily,
        columns,
        rows,
      );
      if (!raster) {
        return;
      }

      rasterRef.current = raster;
      accentRef.current = getAccentRgb(root);
      canvas.width = columns;
      canvas.height = rows;
      imageRef.current = null;
      setCanvasReady(false);
    };

    let active = true;
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    document.fonts.ready.then(() => {
      if (active) {
        resize();
      }
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  useFrameLoop(draw, {
    target: rootRef,
    fps: 24,
    stillTime: STILL_TIME,
  });

  return (
    <section className="not-found-content" aria-labelledby="not-found-title">
      <div
        ref={rootRef}
        className={`not-found-dither${canvasReady ? ' is-ready' : ''}`}
        aria-hidden="true"
      >
        <span className="not-found-dither-fallback">404</span>
        <canvas ref={canvasRef} className="not-found-dither-canvas" />
      </div>
      <h1 id="not-found-title">sorry something went wrong</h1>
      <nav className="section-links not-found-nav back-nav" aria-label="404 page navigation">
        <ButtonLink className="legacy-link" size="sm" to="/">
          go back
        </ButtonLink>
      </nav>
    </section>
  );
};

export default NotFound;
