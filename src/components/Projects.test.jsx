import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import Projects from './Projects';

it('puts the projects in a keyboard-accessible scroll region', () => {
  render(<Projects />);

  const projectList = screen.getByRole('region', { name: 'my work.' });

  expect(projectList).toHaveClass('project-list');
  expect(projectList).toHaveAttribute('tabindex', '0');
  expect(within(projectList).getAllByRole('article')).toHaveLength(5);
  const firstProject = within(projectList).getAllByRole('article')[0];
  const projectPreview = within(firstProject).getByRole('button', { name: /thirty five mm/i });
  expect(projectPreview)
    .toHaveTextContent(/photography portfolio centered on images shot on 35mm film/i);
  const viewSite = within(firstProject).getByRole('link', { name: /view site/ });
  expect(viewSite).toHaveAttribute('href', 'https://dchicasduena.github.io/thirty-five-mm/');
  expect(viewSite.querySelector('sup')).toBeNull();
  expect(within(firstProject).getByRole('button', { name: /view project/ })
    .querySelector('sup')).toBeNull();
  fireEvent.click(projectPreview);
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});

it('opens project details with the overview, technologies, and links', () => {
  render(<Projects />);

  const genrifyRow = screen.getByRole('button', { name: /Genrify/i }).closest('article');
  fireEvent.click(within(genrifyRow).getByRole('button', { name: /view project/ }));

  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('heading', { name: /Genrify/i })).toBeInTheDocument();
  expect(dialog).toHaveTextContent('turns genre and sub-genre selections into Spotify playlists');
  const technologyList = within(dialog).getByRole('region', { name: 'Project technologies' });
  expect(within(technologyList).getByText('spotify API')).toBeInTheDocument();
  const appLink = within(dialog).getByRole('link', { name: /open the app/ });
  expect(appLink).toHaveAttribute('href', 'https://genrify-app.herokuapp.com');
  expect(appLink.querySelector('sup')).toBeInTheDocument();

  fireEvent.click(within(dialog).getByRole('button', { name: /Close genrify details/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
