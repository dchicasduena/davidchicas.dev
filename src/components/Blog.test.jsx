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
  expect(newerPost.querySelector('.blog-post-date')).toHaveAttribute(
    'aria-label',
    'january 15, 2026',
  );
  expect(newerPost.querySelector('.blog-post-date-full')).toHaveTextContent('january 15, 2026');
  expect(newerPost.querySelector('.blog-post-date-compact')).toHaveTextContent('jan 15, 2026');
  expect(olderPost).toHaveAttribute('href', '/blog/older-note');
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Newer note');
});

test('shows the dither loader while fetching the blog list', async () => {
  let resolvePosts;
  vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => {
    resolvePosts = resolve;
  })));
  render(<MemoryRouter><Blog /></MemoryRouter>);

  expect(screen.getByRole('heading', { name: 'log book.' })).toBeInTheDocument();
  expect(await screen.findByRole('status', { name: 'Loading posts' }))
    .toHaveClass('blog-list-loader');
  expect(screen.queryByText('Loading posts...')).not.toBeInTheDocument();

  resolvePosts(jsonResponse(posts));
  expect(await screen.findByRole('link', { name: /newer note/i })).toBeInTheDocument();
});

test.each(['sd', 'example-post/sdf'])('shows the 404 page for unknown post paths: %s', async (slug) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(posts)));
  render(<MemoryRouter><Blog slug={slug} /></MemoryRouter>);

  expect(await screen.findByRole('heading', { name: 'sorry something went wrong' }))
    .toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'try again' })).not.toBeInTheDocument();
});

test('shows the dither loader while checking whether a post exists', async () => {
  let resolvePosts;
  vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => {
    resolvePosts = resolve;
  })));
  render(<MemoryRouter><Blog slug="missing-post" /></MemoryRouter>);

  expect(await screen.findByRole('status', { name: 'Loading post' }))
    .toHaveClass('blog-post-loader');
  expect(screen.queryByText('Loading posts...')).not.toBeInTheDocument();

  resolvePosts(jsonResponse(posts));
  expect(await screen.findByRole('heading', { name: 'sorry something went wrong' }))
    .toBeInTheDocument();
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

test('shows the dither loader while fetching a selected post', async () => {
  let resolvePost;
  vi.stubGlobal('fetch', vi.fn((url) => {
    if (url.endsWith('/index.json')) {
      return Promise.resolve(jsonResponse(posts));
    }

    return new Promise((resolve) => {
      resolvePost = resolve;
    });
  }));
  render(<MemoryRouter><Blog slug="newer-note" /></MemoryRouter>);

  expect(await screen.findByRole('heading', { name: 'Newer note' })).toBeInTheDocument();
  expect(await screen.findByRole('status', { name: 'Loading post' }))
    .toHaveClass('blog-post-loader');
  expect(screen.queryByText('Loading post...')).not.toBeInTheDocument();

  resolvePost({
    ok: true,
    text: async () => 'Post loaded.',
  });
  expect(await screen.findByText('Post loaded.')).toBeInTheDocument();
});
