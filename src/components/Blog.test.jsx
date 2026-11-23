import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';
import Blog from './Blog';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const posts = {
  posts: [
    { slug: 'older-note', title: 'Older note', date: '2025-05-01' },
    { slug: 'newer-note', title: 'Newer note', date: '2026-01-15' },
  ],
};

const jsonResponse = (data) => ({
  ok: true,
  json: async () => data,
});

test('lists external posts newest first with detail links', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(posts)));
  render(<MemoryRouter><Blog /></MemoryRouter>);

  const newerPost = await screen.findByRole('link', { name: /newer note/i });
  const olderPost = screen.getByRole('link', { name: /older note/i });

  expect(screen.getByRole('heading', { name: 'log book.' })).toHaveClass('about-title');
  expect(screen.getByRole('region', { name: 'log book.' })).toHaveClass('blog-scroll-region');
  expect(newerPost).toHaveAttribute('href', '/blog/newer-note');
  expect(newerPost).toHaveTextContent('january 15, 2026');
  expect(olderPost).toHaveAttribute('href', '/blog/older-note');
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Newer note');
});

test('loads and renders a selected Markdown post', async () => {
  vi.stubGlobal('fetch', vi.fn((url) => {
    if (url.endsWith('/index.json')) {
      return Promise.resolve(jsonResponse(posts));
    }

    return Promise.resolve({
      ok: true,
      text: async () => '---\ntitle: Newer note\ndate: 2026-01-15\n---\n\n## A thought\n\nThis is **Markdown** and [a link](https://example.com).\n\n![A test image](https://example.com/image.jpg)',
    });
  }));
  render(<MemoryRouter><Blog slug="newer-note" /></MemoryRouter>);

  expect(await screen.findByRole('heading', { name: 'Newer note' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'A thought' })).toBeInTheDocument();
  expect(screen.getByText('Markdown').tagName).toBe('STRONG');
  const markdownLink = screen.getByRole('link', { name: 'a link' });
  expect(markdownLink).toHaveAttribute('href', 'https://example.com');
  expect(markdownLink.querySelector('sup')).toHaveTextContent('↗');
  expect(markdownLink.querySelector('sup')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByRole('img', { name: 'A test image' }))
    .toHaveClass('blog-reveal-image');
  const backLink = screen.getByRole('link', { name: 'go back to blog' });
  expect(backLink).toHaveAttribute('href', '/blog');
  expect(backLink.closest('.blog-article-header')).toBeInTheDocument();
  expect(backLink.querySelector('svg path')).toHaveAttribute(
    'd',
    'M7.83,13l5.6,5.6L12,20L4,12l8-8l1.43,1.4L7.83,11H20v2H7.83Z',
  );
  expect(screen.getByRole('region', { name: 'Newer note content' }))
    .toHaveClass('blog-scroll-region');
});
