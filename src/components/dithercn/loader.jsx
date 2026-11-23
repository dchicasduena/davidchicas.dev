import { useCallback, useEffect, useRef } from 'react';
import { useDitherColors } from '@/lib/dither/color';
import { isInked } from '@/lib/dither/matrices';
import { useFrameLoop } from '@/lib/dither/motion';
import { bloomStyle } from '@/lib/dither/style';

const CELL_SIZE = 2;
const STILL_TIME = 0.2;
const TAU = Math.PI * 2;
const HEIGHTS = { lg: 64, md: 40, sm: 24 };

const DitherLoader = ({
  label = 'Loading',
  size = 'md',
  color = 'var(--purple)',
  bloom = 'high',
  className = '',
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const ink = useDitherColors(rootRef, [color])?.[0];
  const baseRows = Math.max(6, Math.round(HEIGHTS[size] / CELL_SIZE));
  const columns = baseRows * 2;
  const rows = Math.round(baseRows * 0.62);

  const draw = useCallback((time) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!context || !ink) {
      return;
    }

    if (frameRef.current?.width !== columns || frameRef.current?.height !== rows) {
      frameRef.current = context.createImageData(columns, rows);
    }

    const frame = frameRef.current;
    const [red, green, blue, alpha] = ink.map((channel) => Math.round(channel * 255));
    const pitch = columns / 3;

    frame.data.fill(0);
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const index = Math.min(2, Math.floor(x / pitch));
        const dx = (x + 0.5 - (index + 0.5) * pitch) / (pitch / 2);
        const dy = (y + 0.5 - rows / 2) / (rows / 2);
        if (Math.hypot(dx, dy) > 0.86) {
          continue;
        }

        const wave = 0.5 + 0.5 * Math.sin(time * TAU * 0.8 - index * 1.1);
        const tone = Math.max(0.13, wave ** 1.6 * 1.05);
        if (isInked('bayer4', x, y, tone)) {
          const offset = (y * columns + x) * 4;
          frame.data[offset] = red;
          frame.data[offset + 1] = green;
          frame.data[offset + 2] = blue;
          frame.data[offset + 3] = alpha;
        }
      }
    }

    context.putImageData(frame, 0, 0);
  }, [columns, ink, rows]);

  useFrameLoop(draw, { target: rootRef, stillTime: STILL_TIME });

  useEffect(() => {
    draw(STILL_TIME);
  }, [draw]);

  return (
    <div
      ref={rootRef}
      className={`dither-loader ${className}`.trim()}
      role="status"
      aria-label={label}
      data-variant="dots"
      data-size={size}
    >
      <canvas
        ref={canvasRef}
        width={columns}
        height={rows}
        aria-hidden="true"
        style={{
          width: columns * CELL_SIZE,
          height: rows * CELL_SIZE,
          imageRendering: 'pixelated',
          ...bloomStyle(color, bloom),
        }}
      />
    </div>
  );
};

export default DitherLoader;
