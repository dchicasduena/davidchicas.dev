import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { vi } from 'vitest';

vi.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }) => <>{children}</>,
  useLocation: () => ({ pathname: globalThis.location.pathname }),
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
}));

import App from './App';

test('renders the home page and navigation links to section pages', () => {
  const { container } = render(<App />);

  expect(screen.getByRole('heading', { name: /david chicas/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'david chicas' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about');
  expect(screen.getByRole('link', { name: /projects/i })).toHaveAttribute('href', '/projects');
  expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact');
  expect(screen.queryByRole('heading', { name: /^about$/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /projects/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /contact/i })).not.toBeInTheDocument();
  const background = container.querySelector('[data-dither-fallback]')?.parentElement;
  expect(background).toHaveClass('page-background');
  expect(background.parentElement).toHaveClass('App');
  expect(background).not.toHaveClass('fixed');
  expect(background).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('.crt-screen-effects')).not.toBeInTheDocument();
});

test('uses the accent color in the home background only', () => {
  window.history.pushState({}, '', '/');
  const home = render(<App />);
  const homeBackground = home.container.querySelector('[data-dither-fallback] > div');

  expect(homeBackground.style.backgroundColor).toBe('rgb(10, 10, 10)');
  expect(homeBackground.style.backgroundImage).toContain('#141414');
  expect(homeBackground.style.backgroundImage).toContain('var(--purple)');
  expect(homeBackground.style.backgroundImage.match(/radial-gradient/g)).toHaveLength(6);

  home.unmount();
  window.history.pushState({}, '', '/about');
  const about = render(<App />);
  const aboutBackground = about.container.querySelector('[data-dither-fallback] > div');

  expect(aboutBackground.style.backgroundImage).not.toContain('var(--purple)');
});

test('mobile menu button expands and collapses the section links', () => {
  render(<App />);

  const menuButton = screen.getByRole('button', { name: 'menu' });
  const sectionLinks = document.getElementById('primary-navigation');

  expect(sectionLinks.parentElement).toHaveClass('section-nav');
  expect(sectionLinks.previousElementSibling).toHaveClass('header-brand');
  expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  expect(sectionLinks).not.toHaveClass('is-open');

  fireEvent.click(menuButton);
  expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  expect(sectionLinks).toHaveClass('is-open');

  fireEvent.click(menuButton);
  expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  expect(sectionLinks).not.toHaveClass('is-open');
});

test.each([
  ['/about', /^about$/i],
  ['/projects', /^projects$/i],
  ['/contact', /^contact$/i],
])('renders only the %s section page', (path, heading) => {
  window.history.pushState({}, '', path);
  const { container } = render(<App />);

  expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /david chicas/i })).not.toBeInTheDocument();
  if (path === '/projects') {
    expect(container.querySelector('.App')).toHaveClass('App--projects');
  }
});

test('keeps legacy project URLs and shows their project entry', () => {
  window.history.pushState({}, '', '/cardBinder');
  render(<App />);

  expect(window.location.pathname).toBe('/cardBinder');
  expect(screen.getByRole('heading', { name: /card binder/i })).toBeInTheDocument();
});

test('shows the original 404 styling with the dither effect for unknown routes', () => {
  window.history.pushState({}, '', '/missing-page');
  render(<App />);

  expect(screen.getByRole('heading', { name: /sorry something went wrong/i })).toBeInTheDocument();
  expect(document.querySelector('.not-found-dither-canvas')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /go back/i })).toHaveAttribute('href', '/');
});
