import { useEffect, useRef, useState } from 'react';
import { ditherMaskStyle } from '@/lib/dither/pattern';
import { thresholdAt } from '@/lib/dither/matrices';
import { usePrefersReducedMotion } from '@/lib/dither/motion';

const DITHER_END = 0.78;
const CELL_SIZE = 2;
const clamp = (value) => Math.min(1, Math.max(0, value));

const readCssColor = (root, property) => {
  const sample = document.createElement('span');
  sample.style.color = property.startsWith('--') ? `var(${property})` : property;
  sample.style.position = 'absolute';
  sample.style.visibility = 'hidden';
  root.append(sample);
  const color = getComputedStyle(sample).color;
  sample.remove();
  return color;
};

const colorChannels = (context, color) => {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data;
};

const ScrollRevealImage = ({
  src,
  alt = '',
  scrollRoot,
  end = 'dither',
  start = 1,
  finish = 0.1,
  coarsest = 16,
  ratio,
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [renderError, setRenderError] = useState(false);
  const [painted, setPainted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [width, setWidth] = useState(0);
  const [palette, setPalette] = useState(null);
  const [seen, setSeen] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    }, {
      root: scrollRoot?.current ?? null,
      rootMargin: '320px',
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [scrollRoot]);

  useEffect(() => {
    if (!seen) {
      return undefined;
    }
    let cancelled = false;
    imageRef.current = null;
    setImage(null);
    setImageError(false);
    setRenderError(false);
    setPainted(false);
    const nextImage = new Image();
    nextImage.crossOrigin = 'anonymous';
    nextImage.decoding = 'async';
    nextImage.onload = () => {
      if (!cancelled) {
        imageRef.current = nextImage;
        setImage(nextImage);
        setImageError(false);
      }
    };
    nextImage.onerror = () => {
      if (!cancelled) {
        console.error(`Unable to load blog image: ${src}`);
        setImageError(true);
      }
    };
    nextImage.src = src;

    return () => {
      cancelled = true;
      nextImage.onload = null;
      nextImage.onerror = null;
    };
  }, [seen, src]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }

    const measure = () => {
      const { width: nextWidth } = root.getBoundingClientRect();
      setWidth(Math.round(nextWidth));

      const scrollElement = scrollRoot?.current ?? null;
      const viewportTop = scrollElement?.getBoundingClientRect().top ?? 0;
      const viewportHeight = scrollElement?.clientHeight ?? window.innerHeight;
      const top = root.getBoundingClientRect().top - viewportTop;
      const span = (start - finish) * viewportHeight;
      setProgress(span > 0 ? clamp((start * viewportHeight - top) / span) : 1);
    };

    let frame = 0;
    const scheduleMeasure = () => {
      if (frame) {
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    const scrollElement = scrollRoot?.current ?? null;
    if (seen) {
      (scrollElement ?? window).addEventListener('scroll', scheduleMeasure, { passive: true });
    }
    window.addEventListener('resize', scheduleMeasure);
    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scheduleMeasure);
    observer?.observe(root);
    scheduleMeasure();

    return () => {
      if (seen) {
        (scrollElement ?? window).removeEventListener('scroll', scheduleMeasure);
      }
      window.removeEventListener('resize', scheduleMeasure);
      observer?.disconnect();
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [scrollRoot, start, finish, image, seen]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    setPalette([
      readCssColor(root, '--dither-paper'),
      readCssColor(root, 'color-mix(in oklch, var(--dither-ink) 42%, var(--dither-paper))'),
      readCssColor(root, '--dither-ink'),
    ]);
  }, []);

  const revealProgress = prefersReducedMotion ? 1 : progress;
  const ditherProgress = clamp(revealProgress / DITHER_END);
  const photoProgress = end === 'photo'
    ? clamp((revealProgress - DITHER_END) / (1 - DITHER_END))
    : 0;
  const factor = Math.max(1, Math.round(coarsest * (1 - ditherProgress) ** 2));
  const aspectRatio = ratio ?? (image ? image.naturalWidth / image.naturalHeight : 16 / 9);

  useEffect(() => {
    const canvas = canvasRef.current;
    const loadedImage = imageRef.current;
    if (!(canvas && loadedImage && width > 0 && palette)) {
      return;
    }

    try {
      const height = Math.max(1, Math.round(width / aspectRatio));
      const columns = Math.max(1, Math.ceil(width / (CELL_SIZE * factor)));
      const rows = Math.max(1, Math.ceil(height / (CELL_SIZE * factor)));
      const source = document.createElement('canvas');
      source.width = columns;
      source.height = rows;
      const colorCanvas = document.createElement('canvas');
      colorCanvas.width = 1;
      colorCanvas.height = 1;
      const sourceContext = source.getContext('2d', { willReadFrequently: true });
      const colorContext = colorCanvas.getContext('2d', { willReadFrequently: true });
      const context = canvas.getContext('2d');
      if (!(sourceContext && colorContext && context)) {
        throw new Error('Canvas 2D context is unavailable.');
      }

      sourceContext.imageSmoothingQuality = 'high';
      sourceContext.drawImage(loadedImage, 0, 0, columns, rows);
      const pixels = sourceContext.getImageData(0, 0, columns, rows);
      const colors = palette.map((color) => colorChannels(colorContext, color));
      const output = context.createImageData(columns, rows);

      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const offset = (y * columns + x) * 4;
          const tone = (
            0.2126 * pixels.data[offset]
            + 0.7152 * pixels.data[offset + 1]
            + 0.0722 * pixels.data[offset + 2]
          ) / 255;
          const scaledTone = tone * (colors.length - 1);
          const lowerTone = Math.floor(scaledTone);
          const nextTone = lowerTone + (
            scaledTone - lowerTone > thresholdAt('blue-noise', x, y) ? 1 : 0
          );
          const color = colors[Math.min(colors.length - 1, nextTone)];
          if (!color) {
            continue;
          }
          output.data[offset] = color[0];
          output.data[offset + 1] = color[1];
          output.data[offset + 2] = color[2];
          output.data[offset + 3] = 255;
        }
      }

      canvas.width = columns;
      canvas.height = rows;
      context.putImageData(output, 0, 0);
      setRenderError(false);
      setPainted(true);
    } catch (error) {
      console.error(`Unable to render blog image "${src}" with dithercn:`, error);
      setRenderError(true);
    }
  }, [aspectRatio, factor, image, palette, src, width]);

  const decorative = alt === '';

  return (
    <span
      ref={rootRef}
      className="blog-reveal-image"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative ? true : undefined}
      data-state={imageError || renderError ? 'error' : image ? 'ready' : 'loading'}
      data-painted={painted}
      data-stage={imageError || renderError || (end === 'photo' && photoProgress >= 1)
        ? 'photo'
        : ditherProgress >= 1 ? 'fine' : 'coarse'}
      style={{ aspectRatio }}
    >
      {!imageError && !renderError && (
        <canvas
          ref={canvasRef}
          className="blog-reveal-image-canvas"
          aria-hidden="true"
        />
      )}
      {(imageError || renderError || (end === 'photo' && photoProgress > 0)) && (
        <img
          className="blog-reveal-image-photo"
          src={src}
          alt=""
          aria-hidden="true"
          style={{
            ...(!imageError && !renderError ? ditherMaskStyle(photoProgress, { matrix: 'bayer4', cell: CELL_SIZE }) : {}),
            opacity: imageError || renderError ? 1 : undefined,
          }}
        />
      )}
    </span>
  );
};

export default ScrollRevealImage;
