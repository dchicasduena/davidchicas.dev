import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import ScrollRevealImage from './scroll-reveal-image';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('supports ending on fine dither or the original photo', () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });

  const { container, rerender } = render(
    <ScrollRevealImage src="/image.jpg" alt="Example image" />,
  );
  const reveal = container.querySelector('.blog-reveal-image');
  expect(reveal).toHaveAttribute('data-stage', 'fine');
  expect(container.querySelector('.blog-reveal-image-photo')).not.toBeInTheDocument();

  rerender(<ScrollRevealImage src="/image.jpg" alt="Example image" end="photo" />);
  expect(container.querySelector('.blog-reveal-image')).toHaveAttribute('data-stage', 'photo');
  expect(container.querySelector('.blog-reveal-image-photo')).toBeInTheDocument();
});

test('shows fine dither without scroll reveal when disabled', () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: false,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });

  const { container } = render(
    <ScrollRevealImage src="/image.jpg" alt="Example image" />,
  );
  expect(container.querySelector('.blog-reveal-image')).toHaveAttribute('data-stage', 'fine');
});

test('supports cover-cropped dither images with high bloom', () => {
  const { container } = render(
    <ScrollRevealImage
      src="/image.jpg"
      className="project-dialog-hero-image"
      fit="cover"
      bloom="high"
    />,
  );
  const image = container.querySelector('.project-dialog-hero-image');
  const canvas = container.querySelector('.blog-reveal-image-canvas');

  expect(image.style.aspectRatio).toBe('auto');
  expect(canvas.style.filter).toContain('drop-shadow');
});
