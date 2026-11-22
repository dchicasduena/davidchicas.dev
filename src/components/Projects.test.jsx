import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import Projects from './Projects';

it('puts the projects in a keyboard-accessible scroll region', () => {
  render(<Projects />);

  const projectList = screen.getByRole('region', { name: 'PROJECTS' });

  expect(projectList).toHaveClass('project-list');
  expect(projectList).toHaveAttribute('tabindex', '0');
  expect(within(projectList).getAllByRole('article')).toHaveLength(5);
});
