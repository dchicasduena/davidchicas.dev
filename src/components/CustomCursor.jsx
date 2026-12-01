import { useLayoutEffect, useRef } from 'react';

const TEXT_TARGET_SELECTOR = 'input:not([type="button"], [type="submit"], [type="checkbox"], [type="radio"], [type="range"]), textarea, [contenteditable]:not([contenteditable="false"])';
const INTERACTIVE_TARGET_SELECTOR = 'a[href], button:not([disabled]), [role="button"], [data-clickable="true"]';
const ACCENT_CURSOR_TARGET_SELECTOR = '.project-dialog-hero[data-has-image="true"]';
const CURSOR_EDGE_ZONE = 16;

const CustomCursor = () => {
  const cursorRef = useRef(null);

  useLayoutEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }

    const root = document.documentElement;
    const cursor = cursorRef.current;
    if (!cursor) {
      return undefined;
    }

    root.classList.add('has-custom-cursor');
    const previousCursor = root.style.cursor;

    const moveCursor = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const accentTarget = target?.closest(ACCENT_CURSOR_TARGET_SELECTOR);

      if (event.clientY >= window.innerHeight - CURSOR_EDGE_ZONE && !accentTarget) {
        root.classList.remove('has-custom-cursor');
        root.style.cursor = 'auto';
        cursor.dataset.visible = 'false';
        return;
      }

      root.style.cursor = previousCursor;
      root.classList.add('has-custom-cursor');

      const textTarget = target?.closest(TEXT_TARGET_SELECTOR);
      const interactiveTarget = target?.closest(INTERACTIVE_TARGET_SELECTOR);
      const mode = accentTarget
        ? 'accent'
        : textTarget
          ? 'text'
          : interactiveTarget
            ? 'link'
            : 'normal';
      const [hotspotX, hotspotY] = mode === 'text'
        ? [6, 8]
        : mode === 'link'
          ? [2, 3]
          : mode === 'accent'
            ? [16, 16]
            : [2, 1];

      cursor.dataset.mode = mode;
      cursor.dataset.visible = 'true';
      cursor.style.transform = `translate3d(${event.clientX - hotspotX}px, ${event.clientY - hotspotY}px, 0)`;
    };

    const hideCursor = () => {
      cursor.dataset.visible = 'false';
    };

    window.addEventListener('pointermove', moveCursor, { passive: true });
    window.addEventListener('blur', hideCursor);
    root.addEventListener('pointerleave', hideCursor);

    return () => {
      window.removeEventListener('pointermove', moveCursor);
      window.removeEventListener('blur', hideCursor);
      root.removeEventListener('pointerleave', hideCursor);
      root.classList.remove('has-custom-cursor');
      root.style.cursor = previousCursor;
    };
  }, []);

  return (
    <span
      ref={cursorRef}
      className="custom-cursor"
      data-mode="normal"
      data-visible="false"
      aria-hidden="true"
    />
  );
};

export default CustomCursor;
