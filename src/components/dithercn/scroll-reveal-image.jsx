import { useEffect, useRef, useState } from 'react';
import { ditherMaskStyle } from '@/lib/dither/pattern';
import { thresholdAt } from '@/lib/dither/matrices';
import { usePrefersReducedMotion } from '@/lib/dither/motion';
import { bloomStyle } from '@/lib/dither/style';
import { loadImage } from '@/lib/image-cache';

const DITHER_END = 0.78;
const SCROLL_REVEAL_ENABLED = false;
const CELL_SIZE = 2;
const CHANNEL_LEVELS = 8;
const clamp = (value) => Math.min(1, Math.max(0, value));

const ScrollRevealImage = ({
  src,
  alt = '',
  scrollRoot,
  end = 'dither',
  start = 1,
  finish = 0.1,
  coarsest = 16,
  ratio,
  className = '',
  fit = 'contain',
  bloom = 'off',
  photoFallback = false,
  preloadedImage = null,
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const imageRef = useRef(preloadedImage);
  const [image, setImage] = useState(preloadedImage);
  const [imageError, setImageError] = useState(false);
  const [renderError, setRenderError] = useState(false);
  const [painted, setPainted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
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
    if (preloadedImage) {
      imageRef.current = preloadedImage;
      setImage(preloadedImage);
      setImageError(false);
      setRenderError(false);
      return () => {
        cancelled = true;
      };
    }
    imageRef.current = null;
    setImage(null);
    setImageError(false);
    setRenderError(false);
    setPainted(false);
    loadImage(src).then((loadedImage) => {
      if (!cancelled) {
        imageRef.current = loadedImage;
        setImage(loadedImage);
        setImageError(false);
      }
    }, (error) => {
      if (!cancelled) {
        console.error(`Unable to load dithered image "${src}":`, error);
        setImageError(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [preloadedImage, seen, src]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }

    const measure = () => {
      const { width: nextWidth, height: nextHeight } = root.getBoundingClientRect();
      setWidth(Math.round(nextWidth));
      setHeight(Math.round(nextHeight));

      if (SCROLL_REVEAL_ENABLED) {
        const scrollElement = scrollRoot?.current ?? null;
        const viewportTop = scrollElement?.getBoundingClientRect().top ?? 0;
        const viewportHeight = scrollElement?.clientHeight ?? window.innerHeight;
        const top = root.getBoundingClientRect().top - viewportTop;
        const span = (start - finish) * viewportHeight;
        setProgress(span > 0 ? clamp((start * viewportHeight - top) / span) : 1);
      }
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
    if (seen && SCROLL_REVEAL_ENABLED) {
      (scrollElement ?? window).addEventListener('scroll', scheduleMeasure, { passive: true });
    }
    window.addEventListener('resize', scheduleMeasure);
    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scheduleMeasure);
    observer?.observe(root);
    scheduleMeasure();

    return () => {
      if (seen && SCROLL_REVEAL_ENABLED) {
        (scrollElement ?? window).removeEventListener('scroll', scheduleMeasure);
      }
      window.removeEventListener('resize', scheduleMeasure);
      observer?.disconnect();
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [scrollRoot, start, finish, image, seen]);

  const revealProgress = prefersReducedMotion
    ? 1
    : SCROLL_REVEAL_ENABLED ? progress : DITHER_END;
  const ditherProgress = clamp(revealProgress / DITHER_END);
  const photoProgress = end === 'photo'
    ? clamp((revealProgress - DITHER_END) / (1 - DITHER_END))
    : 0;
  const factor = Math.max(1, Math.round(coarsest * (1 - ditherProgress) ** 2));
  const aspectRatio = ratio ?? (image ? image.naturalWidth / image.naturalHeight : 16 / 9);

  useEffect(() => {
    const canvas = canvasRef.current;
    const loadedImage = imageRef.current;
    if (!(canvas && loadedImage && width > 0 && (fit !== 'cover' || height > 0))) {
      return;
    }

    try {
      const outputHeight = Math.max(
        1,
        Math.round(fit === 'cover' ? height : width / aspectRatio),
      );
      const columns = Math.max(1, Math.ceil(width / (CELL_SIZE * factor)));
      const rows = Math.max(1, Math.ceil(outputHeight / (CELL_SIZE * factor)));
      const source = document.createElement('canvas');
      source.width = columns;
      source.height = rows;
      const sourceContext = source.getContext('2d', { willReadFrequently: true });
      const context = canvas.getContext('2d');
      if (!(sourceContext && context)) {
        throw new Error('Canvas 2D context is unavailable.');
      }

      sourceContext.imageSmoothingQuality = 'high';
      if (fit === 'cover') {
        const sourceRatio = loadedImage.naturalWidth / loadedImage.naturalHeight;
        const targetRatio = width / outputHeight;
        const sourceWidth = sourceRatio > targetRatio
          ? loadedImage.naturalHeight * targetRatio
          : loadedImage.naturalWidth;
        const sourceHeight = sourceRatio > targetRatio
          ? loadedImage.naturalHeight
          : loadedImage.naturalWidth / targetRatio;
        const sourceX = (loadedImage.naturalWidth - sourceWidth) / 2;
        const sourceY = (loadedImage.naturalHeight - sourceHeight) / 2;
        sourceContext.drawImage(
          loadedImage,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0,
          0,
          columns,
          rows,
        );
      } else {
        sourceContext.drawImage(loadedImage, 0, 0, columns, rows);
      }
      const pixels = sourceContext.getImageData(0, 0, columns, rows);
      const output = context.createImageData(columns, rows);

      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const offset = (y * columns + x) * 4;
          const threshold = thresholdAt('blue-noise', x, y);
          for (let channel = 0; channel < 3; channel += 1) {
            const scaled = (pixels.data[offset + channel] / 255) * (CHANNEL_LEVELS - 1);
            const lower = Math.floor(scaled);
            const level = lower + (scaled - lower > threshold ? 1 : 0);
            output.data[offset + channel] = Math.round(
              (level / (CHANNEL_LEVELS - 1)) * 255,
            );
          }
          output.data[offset + 3] = pixels.data[offset + 3];
        }
      }

      canvas.width = columns;
      canvas.height = rows;
      context.putImageData(output, 0, 0);
      setRenderError(false);
      setPainted(true);
    } catch (error) {
      console.error(`Unable to render image "${src}" with dithercn:`, error);
      setRenderError(true);
    }
  }, [aspectRatio, factor, fit, height, image, src, width]);

  const decorative = alt === '';
  const showPhoto =
    imageError ||
    renderError ||
    (end === 'photo' && photoProgress > 0) ||
    (photoFallback && Boolean(image));

  return (
    <span
      ref={rootRef}
      className={`blog-reveal-image ${className}`.trim()}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative ? true : undefined}
      data-state={imageError || renderError ? 'error' : image ? 'ready' : 'loading'}
      data-painted={painted}
      data-stage={imageError || renderError || (end === 'photo' && photoProgress >= 1)
        ? 'photo'
        : ditherProgress >= 1 ? 'fine' : 'coarse'}
      style={{ aspectRatio: fit === 'cover' ? 'auto' : aspectRatio }}
    >
      {!imageError && !renderError && (
        <canvas
          ref={canvasRef}
          className="blog-reveal-image-canvas"
          aria-hidden="true"
          style={bloomStyle('var(--text)', bloom)}
        />
      )}
      {showPhoto && (
        <img
          className="blog-reveal-image-photo"
          src={src}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          style={{
            ...(!imageError && !renderError && end === 'photo' && photoProgress > 0
              ? ditherMaskStyle(photoProgress, { matrix: 'bayer4', cell: CELL_SIZE })
              : {}),
            opacity: imageError || renderError ? 1 : undefined,
          }}
        />
      )}
    </span>
  );
};

export default ScrollRevealImage;
