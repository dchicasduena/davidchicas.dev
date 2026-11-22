import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { vi } from 'vitest';

vi.mock('react-router-dom', () => ({
  createBrowserRouter: (routes) => routes[0].element,
  RouterProvider: ({ router }) => router,
  useLocation: () => ({ pathname: globalThis.location.pathname }),
  Link: ({ to, children, viewTransition, ...props }) => (
    <a href={to} data-view-transition={viewTransition} {...props}>{children}</a>
  ),
}));

import App from './App';

test('renders the home page and navigation links to section pages', () => {
  const { container } = render(<App />);

  expect(screen.getByRole('heading', { name: /david chicas/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'david chicas' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about');
  expect(screen.getByRole('link', { name: /projects/i })).toHaveAttribute('href', '/projects');
  expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact');
  expect(screen.getByRole('link', { name: 'david chicas' }))
    .toHaveAttribute('data-view-transition', 'true');
  expect(screen.getByRole('link', { name: /about/i }))
    .toHaveAttribute('data-view-transition', 'true');
  expect(screen.getByRole('link', { name: /projects/i }))
    .toHaveAttribute('data-view-transition', 'true');
  expect(screen.getByRole('link', { name: /contact/i }))
    .toHaveAttribute('data-view-transition', 'true');
  expect(screen.queryByRole('heading', { name: /^about$/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /projects/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /contact/i })).not.toBeInTheDocument();
  const background = container.querySelector('[data-dither-fallback]')?.parentElement;
  expect(background).toHaveClass('page-background');
  expect(background.parentElement).toHaveClass('App');
  expect(background).not.toHaveClass('fixed');
  expect(background).toHaveAttribute('aria-hidden', 'true');
  expect(background).toHaveAttribute('data-mouse-interactive', 'true');
  expect(background).toHaveAttribute('data-click-ripple', 'true');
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
  expect(container.querySelector('.page-background'))
    .toHaveAttribute('data-mouse-interactive', 'true');
  expect(container.querySelector('.page-background'))
    .toHaveAttribute('data-click-ripple', 'false');

  if (path === '/contact') {
    expect(screen.queryByRole('heading', { name: heading })).not.toBeInTheDocument();
  } else {
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
  }
  expect(screen.queryByRole('heading', { name: /david chicas/i })).not.toBeInTheDocument();
  if (path === '/contact') {
    expect(container.querySelector('.contact-callout-signature'))
      .toHaveTextContent('get in touch.');
    expect(screen.queryByText('Ways to get in touch:')).not.toBeInTheDocument();
    const contactPage = container.querySelector('.contact-page');
    expect(contactPage.querySelector('br + br + .contact-email-row')).toBeInTheDocument();
    expect(contactPage).not.toHaveTextContent(/dech89|dchicasduena|discord/i);
    expect(contactPage.querySelector('.contact-link')).toHaveTextContent('contact@davidchicas.me');
    expect(screen.getByRole('button', {
      name: 'Copy contact@davidchicas.me to clipboard',
    })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'contact@davidchicas.me' }))
      .not.toBeInTheDocument();
    const contactLinkedin = contactPage.querySelector(
      'a[href="https://ca.linkedin.com/in/davidchicas"]',
    );
    const contactGithub = contactPage.querySelector(
      'a[href="https://github.com/dchicasduena"]',
    );
    expect(contactLinkedin).toHaveTextContent('linkedin');
    expect(contactLinkedin.querySelector('[aria-hidden="true"]').tagName).toBe('SUP');
    expect(contactLinkedin.querySelector('[aria-hidden="true"]')).toHaveTextContent('↗');
    expect(contactGithub).toHaveTextContent('github');
    expect(contactGithub.querySelector('[aria-hidden="true"]').tagName).toBe('SUP');
    expect(contactGithub.querySelector('[aria-hidden="true"]')).toHaveTextContent('↗');
    const footer = container.querySelector('.footer');
    expect(footer.querySelector('a[href="https://github.com/dchicasduena"]'))
      .not.toBeInTheDocument();
    expect(footer.querySelector('a[href="https://ca.linkedin.com/in/davidchicas"]'))
      .not.toBeInTheDocument();
    expect(footer.querySelector('a[href="https://davidchicas.me/assets/resume.pdf"]'))
      .toBeInTheDocument();
  }
  if (path === '/projects') {
    expect(container.querySelector('.App')).toHaveClass('App--projects');
  }
});

test('finishes the email scramble after pointer leave and restarts on a later hover', () => {
  window.history.pushState({}, '', '/contact');
  const { container } = render(<App />);

  const email = container.querySelector('.contact-link');
  vi.useFakeTimers();
  try {
    fireEvent.pointerEnter(email, { pointerType: 'mouse' });

    const firstRun = container.querySelector('.contact-link .scramble-text');
    expect(firstRun).toHaveAttribute('data-mode', 'glyphs');
    expect(firstRun.querySelector('.scramble-caret')).not.toBeInTheDocument();
    const feedback = container.querySelector('.contact-copy-feedback');
    expect(feedback).toHaveAttribute('data-visible', 'true');
    expect(feedback.querySelector('.contact-copy-icon--copy svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');

    fireEvent.pointerLeave(email, { pointerType: 'mouse' });
    expect(firstRun).toBeInTheDocument();
    expect(feedback).toHaveAttribute('data-visible', 'false');
    act(() => vi.advanceTimersByTime(1500));
    expect(container.querySelector('.scramble-final.is-hidden')).not.toBeInTheDocument();

    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    const nextRun = container.querySelector('.contact-link .scramble-text');
    expect(nextRun).not.toBe(firstRun);
    expect(nextRun.querySelector('.scramble-final.is-hidden')).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

test('keeps the check after pointer leave until timeout, then hides it', async () => {
  window.history.pushState({}, '', '/contact');
  const writeText = vi.fn().mockResolvedValue();
  const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
  vi.useFakeTimers();

  try {
    const { container } = render(<App />);
    const email = screen.getByRole('button', {
      name: 'Copy contact@davidchicas.me to clipboard',
    });
    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    fireEvent.click(email);
    await act(async () => Promise.resolve());

    const feedback = container.querySelector('.contact-copy-feedback');
    expect(writeText).toHaveBeenCalledWith('contact@davidchicas.me');
    expect(feedback).toHaveAttribute('data-copied', 'true');
    expect(feedback.querySelector('.contact-copy-icon--copied svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');
    expect(feedback.querySelector('.contact-copy-status-text'))
      .toHaveTextContent('Email copied to clipboard');

    fireEvent.pointerLeave(email, { pointerType: 'mouse' });
    expect(feedback).toHaveAttribute('data-copied', 'true');
    expect(feedback).toHaveAttribute('data-visible', 'true');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600);
    });
    expect(feedback).toHaveAttribute('data-copied', 'true');
    expect(feedback).toHaveAttribute('data-visible', 'false');

    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    expect(feedback).toHaveAttribute('data-copied', 'false');
    expect(feedback).toHaveAttribute('data-visible', 'true');
    expect(feedback.querySelector('.contact-copy-icon--copy svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');

    fireEvent.click(email);
    await act(async () => Promise.resolve());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600);
    });
    expect(feedback).toHaveAttribute('data-copied', 'false');
    expect(feedback).toHaveAttribute('data-visible', 'true');
  } finally {
    vi.useRealTimers();
    if (clipboardDescriptor) {
      Object.defineProperty(navigator, 'clipboard', clipboardDescriptor);
    } else {
      delete navigator.clipboard;
    }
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
