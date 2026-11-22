import React from 'react';
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import Home from './Home';

it('renders David Chicas as a plain page heading', () => {
  render(<Home />);
  const heading = screen.getByRole('heading', { level: 1, name: 'David Chicas' });

  expect(heading).toHaveAttribute('id', 'page-title');
  expect(heading).not.toHaveAttribute('data-fill');
  expect(heading).toHaveClass('introduction-title');
});

it('renders the intro description as regular text', () => {
  render(<Home />);
  const description = screen.getByText(/Software developer in Newfoundland, Canada/);

  expect(description.tagName).toBe('P');
  expect(description).toHaveClass('intro-detail');
  expect(description.querySelector('.project-number')).toBeNull();
});
