import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import Projects from './Projects';

it('preloads each unique project image with anonymous CORS', () => {
  const requestedImages = [];
  class PreloadedImage {
    set src(value) {
      requestedImages.push({
        src: value,
        crossOrigin: this.crossOrigin,
        decoding: this.decoding,
      });
    }
  }
  vi.stubGlobal('Image', PreloadedImage);

  try {
    render(<Projects />);

    expect(requestedImages).toEqual([{
      src: 'https://dchicasduena.github.io/thirty-five-mm/assets/pictures/image-edited-06.jpg',
      crossOrigin: 'anonymous',
      decoding: 'async',
    }]);
  } finally {
    vi.unstubAllGlobals();
  }
});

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

  const dialog = screen.getByRole('dialog');
  const hero = dialog.querySelector('.project-dialog-hero');
  const description = dialog.querySelector('.project-dialog-description-section');
  const meta = dialog.querySelector('.project-dialog-meta');
  const links = within(meta).getByRole('navigation', { name: 'thirty five mm links' });

  expect(dialog).not.toHaveTextContent(/project 01/i);
  expect(hero).toHaveAttribute('data-has-image', 'true');
  expect(hero.querySelector('.project-dialog-hero-image')).toBeInTheDocument();
  expect(description.compareDocumentPosition(meta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(within(meta).getByRole('region', { name: 'Project technologies' })).toBeInTheDocument();
  expect(links).toHaveClass('contact-social-links');
  const projectLinks = within(links).getAllByRole('link');
  expect(projectLinks[0]).toHaveTextContent('source code');
  expect(projectLinks[0]).toHaveAttribute('href', 'https://github.com/dchicasduena/thirty-five-mm');
  expect(projectLinks[1]).toHaveTextContent('visit site');
});

it('opens project details with the overview, technologies, and links', () => {
  render(<Projects />);

  const genrifyRow = screen.getByRole('button', { name: /Genrify/i }).closest('article');
  fireEvent.click(within(genrifyRow).getByRole('button', { name: /view project/ }));

  const dialog = screen.getByRole('dialog');
  expect(dialog.querySelector('.project-dialog-hero'))
    .toHaveAttribute('data-has-image', 'true');
  expect(within(dialog).getByRole('heading', { name: /Genrify/i })).toBeInTheDocument();
  expect(dialog).toHaveTextContent('turns genre and sub-genre selections into Spotify playlists');
  const technologyList = within(dialog).getByRole('region', { name: 'Project technologies' });
  expect(within(technologyList).getByText('spotify API')).toBeInTheDocument();
  const projectLinks = within(dialog).getByRole('navigation', { name: 'genrify links' });
  expect(within(projectLinks).getAllByRole('link')[0]).toHaveTextContent('source code');
  const appLink = within(dialog).getByRole('link', { name: /open the app/ });
  expect(appLink).toHaveAttribute('href', 'https://genrify-app.herokuapp.com');
  expect(appLink.querySelector('sup')).toBeInTheDocument();
  expect(appLink.closest('.project-dialog-links')).toHaveClass('contact-social-links');

  fireEvent.click(within(dialog).getByRole('button', { name: /Close genrify details/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
