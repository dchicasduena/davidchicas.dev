import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AboutMe from '../AboutMe';

vi.mock('@/lib/dither', async (importOriginal) => {
  const actual = await importOriginal();
  const { createElement } = await import('react');
  const DitherShader = ({ getUniforms }) => createElement('div', {
      'data-testid': 'dither-shader',
      ref: (node) => {
        if (node) {
          node.getDitherUniforms = getUniforms;
        }
      },
    });
  return { ...actual, DitherShader };
});

vi.mock('@/lib/dither/motion', () => ({
  usePrefersReducedMotion: () => false,
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('pulses the shader morph from 0 to 2.5 and back after a click', () => {
  const { container } = render(<AboutMe />);
  const orb = container.querySelector('.about-dither-orb');
  const shader = screen.getByTestId('dither-shader');
  const now = vi.spyOn(performance, 'now').mockReturnValue(1000);

  expect(orb).toHaveAttribute('data-clickable', 'true');
  expect(shader.getDitherUniforms()).toBeUndefined();
  fireEvent.click(orb);

  now.mockReturnValue(1175);
  expect(shader.getDitherUniforms().orbMorph).toBeCloseTo(1.325);
  now.mockReturnValue(1350);
  expect(shader.getDitherUniforms().orbMorph).toBeCloseTo(2.65);
  now.mockReturnValue(1425);
  expect(shader.getDitherUniforms().orbMorph).toBeCloseTo(2.575);
  now.mockReturnValue(1500);
  expect(shader.getDitherUniforms().orbMorph).toBeCloseTo(2.5);
  now.mockReturnValue(1825);
  expect(shader.getDitherUniforms().orbMorph).toBeCloseTo(1.25);
  now.mockReturnValue(2150);
  expect(shader.getDitherUniforms()).toEqual({ orbMorph: 0 });
  expect(shader.getDitherUniforms()).toBeUndefined();
});
