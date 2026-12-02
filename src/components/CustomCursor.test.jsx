import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import CustomCursor from './CustomCursor';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove('has-custom-cursor');
  vi.restoreAllMocks();
});

const mockFinePointer = () => {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: query === FINE_POINTER_QUERY,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false;
    },
  }));
};

test('follows the pointer over the footer content', () => {
  mockFinePointer();
  const { container } = render(
    <>
      <CustomCursor />
      <footer>
        <span data-testid="footer-area">footer space</span>
      </footer>
    </>,
  );
  const cursor = container.querySelector('.custom-cursor');

  fireEvent.pointerMove(screen.getByTestId('footer-area'), {
    clientX: 400,
    clientY: 300,
    pointerType: 'mouse',
  });

  expect(document.documentElement).toHaveClass('has-custom-cursor');
  expect(cursor).toHaveAttribute('data-visible', 'true');
  expect(cursor).toHaveAttribute('data-mode', 'normal');
  expect(cursor.style.transform).toBe('translate3d(398px, 299px, 0)');
});

test('restores the system cursor near the bottom edge', () => {
  mockFinePointer();
  const { container } = render(
    <>
      <CustomCursor />
      <footer>
        <span data-testid="footer-area">footer space</span>
      </footer>
    </>,
  );
  const cursor = container.querySelector('.custom-cursor');
  const footerArea = screen.getByTestId('footer-area');

  fireEvent.pointerMove(footerArea, {
    clientX: 400,
    clientY: window.innerHeight - 16,
    pointerType: 'mouse',
  });
  expect(document.documentElement).not.toHaveClass('has-custom-cursor');
  expect(document.documentElement.style.cursor).toBe('auto');
  expect(cursor).toHaveAttribute('data-visible', 'false');

  fireEvent.pointerMove(footerArea, {
    clientX: 400,
    clientY: window.innerHeight - 17,
    pointerType: 'mouse',
  });
  expect(document.documentElement).toHaveClass('has-custom-cursor');
  expect(document.documentElement.style.cursor).toBe('');
  expect(cursor).toHaveAttribute('data-visible', 'true');
});

test('switches cursor art for links and editable text fields', () => {
  mockFinePointer();
  const { container } = render(
    <>
      <CustomCursor />
      <a href="/">link</a>
      <span aria-label="text field" role="textbox" contentEditable="true" />
      <span data-clickable="true" data-testid="clickable-orb" />
    </>,
  );
  const cursor = container.querySelector('.custom-cursor');

  fireEvent.pointerMove(screen.getByRole('link'), {
    clientX: 400,
    clientY: 300,
    pointerType: 'mouse',
  });
  expect(cursor).toHaveAttribute('data-mode', 'link');
  expect(cursor.style.transform).toBe('translate3d(398px, 297px, 0)');

  fireEvent.pointerMove(screen.getByRole('textbox'), {
    clientX: 400,
    clientY: 300,
    pointerType: 'mouse',
  });
  expect(cursor).toHaveAttribute('data-mode', 'text');
  expect(cursor).toHaveAttribute('data-visible', 'true');
  expect(cursor.style.transform).toBe('translate3d(394px, 292px, 0)');

  fireEvent.pointerMove(screen.getByTestId('clickable-orb'), {
    clientX: 400,
    clientY: 300,
    pointerType: 'mouse',
  });
  expect(cursor).toHaveAttribute('data-mode', 'link');
  expect(cursor.style.transform).toBe('translate3d(398px, 297px, 0)');
});

test('uses a filled accent cursor over project hero images', () => {
  mockFinePointer();
  const { container } = render(
    <>
      <CustomCursor />
      <section className="project-dialog-hero" data-has-image="true">
        <span data-testid="project-hero-image">image</span>
      </section>
      <span data-testid="outside-hero">outside</span>
    </>,
  );
  const cursor = container.querySelector('.custom-cursor');

  fireEvent.pointerMove(screen.getByTestId('project-hero-image'), {
    clientX: 400,
    clientY: 300,
    pointerType: 'mouse',
  });
  expect(cursor).toHaveAttribute('data-mode', 'accent');
  expect(cursor).toHaveAttribute('data-visible', 'true');
  expect(cursor.style.transform).toBe('translate3d(398px, 299px, 0)');

  fireEvent.pointerMove(screen.getByTestId('outside-hero'), {
    clientX: 400,
    clientY: 300,
    pointerType: 'mouse',
  });
  expect(cursor).toHaveAttribute('data-mode', 'normal');
});
