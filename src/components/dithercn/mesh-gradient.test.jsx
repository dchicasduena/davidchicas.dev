import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MeshGradient } from './mesh-gradient';

vi.mock('@/lib/dither', async (importOriginal) => {
  const actual = await importOriginal();
  const { createElement, forwardRef } = await import('react');
  const DitherShader = forwardRef(({ getUniforms, ...props }, ref) => (
    createElement('div', {
      ...props,
      ref: (node) => {
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
        if (node) {
          node.getDitherUniforms = getUniforms;
        }
      },
    })
  ));
  return { ...actual, DitherShader };
});

vi.mock('@/lib/dither/motion', () => ({
  usePrefersReducedMotion: () => false,
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('creates a touch ripple without activating mouse darkening', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  vi.spyOn(performance, 'now').mockReturnValue(1000);
  const { container } = render(<MeshGradient interactive clickRipple />);
  const shader = container.querySelector('[data-mouse-interactive="true"]');

  vi.spyOn(shader, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 200,
    bottom: 100,
    width: 200,
    height: 100,
  });
  fireEvent.pointerDown(shader, {
    pointerType: 'touch',
    clientX: 60,
    clientY: 25,
  });

  const uniforms = shader.getDitherUniforms();
  expect(uniforms.mouseRipple0).toEqual([0.3, 0.75, 0, 1]);
  expect(uniforms.mousePresence).toBe(0);
});

it('keeps mouse darkening active on devices that support hover', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
  vi.spyOn(performance, 'now').mockReturnValue(1000);
  const { container } = render(<MeshGradient interactive clickRipple />);
  const shader = container.querySelector('[data-mouse-interactive="true"]');

  vi.spyOn(shader, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 200,
    bottom: 100,
    width: 200,
    height: 100,
  });
  fireEvent.pointerMove(shader, {
    pointerType: 'mouse',
    clientX: 60,
    clientY: 25,
  });

  expect(shader.getDitherUniforms().mousePresence).toBeGreaterThan(0);
});

it('does not create touch ripples on buttons or links', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  vi.spyOn(performance, 'now').mockReturnValue(1000);
  const { container } = render(
    <>
      <button type="button">menu</button>
      <a href="#footer">footer</a>
      <MeshGradient interactive clickRipple />
    </>,
  );
  const shader = container.querySelector('[data-mouse-interactive="true"]');

  vi.spyOn(shader, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 200,
    bottom: 100,
    width: 200,
    height: 100,
  });
  fireEvent.pointerDown(screen.getByRole('button', { name: 'menu' }), {
    pointerType: 'touch',
    clientX: 60,
    clientY: 25,
  });
  fireEvent.pointerDown(screen.getByRole('link', { name: 'footer' }), {
    pointerType: 'touch',
    clientX: 60,
    clientY: 25,
  });

  const uniforms = shader.getDitherUniforms();
  expect(uniforms.mouseRipple0).toEqual([0, 0, 0, 0]);
  expect(uniforms.mouseRipple1).toEqual([0, 0, 0, 0]);
});
