import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Home from './Home';

afterEach(() => {
  vi.useRealTimers();
});

it('renders the split name and role as the page heading', () => {
  render(<Home />);
  const heading = screen.getByRole('heading', {
    level: 1,
    name: /david chicas software\s+developer/,
  });

  expect(heading).toHaveAttribute('id', 'page-title');
  expect(heading).toHaveClass('introduction-title');
  expect(heading.querySelectorAll('[data-mode="glyphs"]')).toHaveLength(1);
  expect(heading.querySelectorAll('.scramble-word')).toHaveLength(2);
  expect(heading.querySelectorAll('.scramble-caret')).toHaveLength(1);
  expect(heading.querySelector('.introduction-name-first')).toHaveTextContent('david');
  expect(heading.querySelector('.introduction-name-last')).toHaveTextContent('chicas');
});

it('keeps the caret visible and blinking after the role scramble completes', () => {
  vi.useFakeTimers();
  render(<Home />);

  act(() => {
    vi.advanceTimersByTime(1500);
  });

  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading.querySelector('.scramble-final')).not.toHaveClass('is-hidden');
  expect(heading.querySelector('.scramble-caret')).toHaveClass('is-blinking');
});

it('rotates through the configured titles with their line breaks', () => {
  vi.useFakeTimers();
  render(<Home />);

  act(() => {
    vi.advanceTimersByTime(30000);
  });

  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading).toHaveAttribute('aria-label', 'david chicas front-end\ndesigner');
  expect(heading.querySelector('.introduction-role-current').textContent).toContain('\n');

  act(() => {
    vi.advanceTimersByTime(30000);
  });

  expect(heading).toHaveAttribute('aria-label', 'david chicas web craft\nenthusiast');
  expect(heading.querySelector('.introduction-role-current').textContent).toContain('\n');

  act(() => {
    vi.advanceTimersByTime(30000);
  });

  expect(heading).toHaveAttribute('aria-label', 'david chicas music\nnerd');
  expect(heading.querySelector('.introduction-role-current').textContent).toContain('\n');

  act(() => {
    vi.advanceTimersByTime(30000);
  });

  expect(heading).toHaveAttribute('aria-label', 'david chicas software\ndeveloper');
  expect(heading.querySelector('.introduction-role-current').textContent).toContain('\n');

  act(() => {
    vi.advanceTimersByTime(30000);
  });

  expect(heading).toHaveAttribute('aria-label', 'david chicas front-end\ndesigner');
});

it('renders the intro description as regular text', () => {
  const { container } = render(<Home />);
  const description = container.querySelector('.intro-detail');

  expect(description.tagName).toBe('P');
  expect(description).toHaveClass('intro-detail');
  expect(description.querySelector('.project-number')).toBeNull();
  expect(description).toHaveTextContent(
    "based out of st. john's, newfoundland creating cool websites and focusing on the little details",
  );
});
