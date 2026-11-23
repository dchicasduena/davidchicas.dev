import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
import { DitherPageTransition } from './components/dithercn/page-transition';

test('renders the home page and navigation links to section pages', () => {
  const { container } = render(<App />);

  expect(screen.getByRole('heading', { name: /david chicas/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'david chicas' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about');
  expect(screen.getByRole('link', { name: /projects/i })).toHaveAttribute('href', '/projects');
  expect(screen.getByRole('link', { name: 'read' })).toHaveAttribute('href', '/blog');
  expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact');
  expect(screen.getByRole('link', { name: 'david chicas' }))
    .toHaveAttribute('data-view-transition', 'false');
  expect(screen.getByRole('link', { name: /about/i }))
    .toHaveAttribute('data-view-transition', 'false');
  expect(screen.getByRole('link', { name: /projects/i }))
    .toHaveAttribute('data-view-transition', 'false');
  expect(screen.getByRole('link', { name: 'read' }))
    .toHaveAttribute('data-view-transition', 'false');
  expect(screen.getByRole('link', { name: /contact/i }))
    .toHaveAttribute('data-view-transition', 'false');
  for (const link of screen.getAllByRole('link', { name: /david chicas|about|projects|read|contact/i })) {
    expect(link).toHaveAttribute('data-no-click-ripple', 'true');
  }
  expect(container.querySelector('[data-page-transition]'))
    .toHaveAttribute('data-page-transition', 'idle');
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

test('shows a dither overlay when the route changes', () => {
  const { container, rerender } = render(<DitherPageTransition routeKey="/" />);

  expect(container.querySelector('[data-page-transition]'))
    .toHaveAttribute('data-page-transition', 'idle');

  rerender(<DitherPageTransition routeKey="/about" />);

  expect(container.querySelector('[data-page-transition]'))
    .toHaveAttribute('data-page-transition', 'active');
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
  ['/about', /^about me\.$/i],
  ['/projects', /^projects$/i],
  ['/blog', /^log book\.$/i],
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
  if (path === '/blog') {
    expect(container.querySelector('.App')).toHaveClass('App--blog');
  }
});

test('places a dither divider between the About paragraphs and language list', () => {
  window.history.pushState({}, '', '/about');
  const { container } = render(<App />);
  const paragraphs = container.querySelectorAll('.about-page .legacy-paragraph');
  const divider = container.querySelector('.about-page [data-slot="divider"]');

  expect(paragraphs).toHaveLength(3);
  expect(paragraphs[1].nextElementSibling).toBe(divider);
  expect(divider.nextElementSibling).toBe(paragraphs[2]);
});

test('enables cursor interaction on the 404 background without click ripples', () => {
  window.history.pushState({}, '', '/not-a-page');
  const { container } = render(<App />);

  expect(screen.getByRole('heading', { name: 'sorry something went wrong' }))
    .toBeInTheDocument();
  expect(container.querySelector('.not-found-dither')).toBeInTheDocument();
  expect(container.querySelector('.page-background'))
    .toHaveAttribute('data-mouse-interactive', 'true');
  expect(container.querySelector('.page-background'))
    .toHaveAttribute('data-click-ripple', 'false');
});

test('scrambles the email on page load but does not restart on hover', () => {
  window.history.pushState({}, '', '/contact');
  vi.useFakeTimers();
  try {
    const { container } = render(<App />);
    const email = container.querySelector('.contact-link');
    const feedback = container.querySelector('.contact-copy-feedback');
    expect(feedback).toHaveAttribute('data-active', 'false');
    expect(feedback).toHaveAttribute('data-copied', 'false');
    expect(feedback.querySelector('.contact-copy-icon--copy svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');

    const firstRun = container.querySelector('.contact-link .scramble-text');
    expect(firstRun).toHaveAttribute('data-mode', 'glyphs');
    expect(container.querySelector('.scramble-final.is-hidden')).toBeInTheDocument();

    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    expect(feedback).toHaveAttribute('data-active', 'true');

    act(() => vi.advanceTimersByTime(1500));
    expect(container.querySelector('.scramble-final.is-hidden')).not.toBeInTheDocument();
    expect(container.querySelector('.contact-link .scramble-text')).toBe(firstRun);

    fireEvent.pointerLeave(email, { pointerType: 'mouse' });
    expect(feedback).toHaveAttribute('data-active', 'false');
    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    expect(container.querySelector('.contact-link .scramble-text')).toBe(firstRun);
    expect(container.querySelector('.scramble-final.is-hidden')).not.toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

test('copies from the glyph and returns to the hover-aware copy icon', async () => {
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
    const copyButton = screen.getByRole('button', { name: 'Copy email address' });
    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    fireEvent.click(email);
    await act(async () => Promise.resolve());

    const feedback = container.querySelector('.contact-copy-feedback');
    expect(writeText).toHaveBeenCalledWith('contact@davidchicas.me');
    expect(feedback).toHaveAttribute('data-copied', 'true');
    expect(feedback.querySelector('.contact-copy-icon--copied svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');
    expect(container.querySelector('.contact-copy-status-text'))
      .toHaveTextContent('Email copied to clipboard');

    fireEvent.pointerLeave(email, { pointerType: 'mouse' });
    expect(feedback).toHaveAttribute('data-copied', 'true');
    expect(feedback).toHaveAttribute('data-active', 'false');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600);
    });
    expect(feedback).toHaveAttribute('data-copied', 'false');
    expect(feedback).toHaveAttribute('data-active', 'false');
    expect(feedback.querySelector('.contact-copy-icon--copy svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');

    fireEvent.pointerEnter(email, { pointerType: 'mouse' });
    expect(feedback).toHaveAttribute('data-copied', 'false');
    expect(feedback).toHaveAttribute('data-active', 'true');
    expect(feedback.querySelector('.contact-copy-icon--copy svg'))
      .toHaveAttribute('viewBox', '0 0 24 24');

    fireEvent.pointerLeave(email, { pointerType: 'mouse' });
    fireEvent.pointerEnter(copyButton, { pointerType: 'mouse' });
    expect(copyButton).toHaveAttribute('data-active', 'true');
    fireEvent.click(copyButton);
    await act(async () => Promise.resolve());
    expect(writeText).toHaveBeenNthCalledWith(2, 'contact@davidchicas.me');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600);
    });
    expect(feedback).toHaveAttribute('data-copied', 'false');
    expect(feedback).toHaveAttribute('data-active', 'true');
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
  expect(screen.getByRole('navigation', { name: '404 page navigation' }))
    .toHaveTextContent(/^go back$/);
  expect(screen.getByRole('link', { name: 'go back' })).toHaveAttribute('href', '/');
});

test('opens the About dialog with profile links and closes it', () => {
  window.history.pushState({}, '', '/about');
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'outside work' }));

  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('heading', { name: 'originally from el salvador' }))
    .toBeInTheDocument();
  expect(within(dialog).getByRole('heading', { name: 'currently living in canada' }))
    .toBeInTheDocument();
  expect(within(dialog).getByRole('link', { name: 'spotify' }))
    .toHaveAttribute('href', 'https://open.spotify.com/user/davidchicas164');
  expect(within(dialog).getByRole('link', { name: 'letterboxd' }))
    .toHaveAttribute('href', 'https://letterboxd.com/dech89');

  fireEvent.click(screen.getByRole('button', { name: 'close' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
