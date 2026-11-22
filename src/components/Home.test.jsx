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
    name: 'david chicas software developer',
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

  const heading = screen.getByRole('heading', {
    level: 1,
    name: 'david chicas software developer',
  });
  expect(heading.querySelectorAll('.scramble-caret')).toHaveLength(1);
  expect(heading.querySelector('.scramble-caret')).toHaveClass('is-blinking');
});

it('rotates between the configured titles', () => {
  vi.useFakeTimers();
  render(<Home />);

  act(() => {
    vi.advanceTimersByTime(29999);
  });

  expect(
    screen.getByRole('heading', { level: 1, name: 'david chicas software developer' }),
  ).toBeInTheDocument();

  act(() => {
    vi.advanceTimersByTime(1);
  });

  expect(
    screen.getByRole('heading', { level: 1, name: 'david chicas software developer 2' }),
  ).toBeInTheDocument();
});

it('renders the intro description as regular text', () => {
  render(<Home />);
  const description = screen.getByText(/Software developer in Newfoundland, Canada/);

  expect(description.tagName).toBe('P');
  expect(description).toHaveClass('intro-detail');
  expect(description.querySelector('.project-number')).toBeNull();
});
