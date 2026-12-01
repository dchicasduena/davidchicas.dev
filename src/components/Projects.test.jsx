import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Projects from './Projects';

afterEach(() => {
  vi.unstubAllGlobals();
});

const stubImagesThatLoad = () => {
  const images = [];
  class MockImage {
    constructor() {
      images.push(this);
    }

    set src(value) {
      this.source = value;
      queueMicrotask(() => this.onload?.());
    }

    decode() {
      return Promise.resolve();
    }
  }
  vi.stubGlobal('Image', MockImage);
  return images;
};

it('preloads every project image on mount and waits for the image before opening', async () => {
  const images = [];
  class ControlledImage {
    constructor() {
      images.push(this);
    }

    set src(value) {
      this.source = value;
    }

    decode() {
      return Promise.resolve();
    }
  }
  vi.stubGlobal('Image', ControlledImage);

  render(<Projects />);

  expect(images.map((image) => image.source)).toEqual([
    '/images/projects/tfmm/hero.jpg',
    '/images/projects/genrify/hero.jpg',
    '/images/projects/automata/hero.jpg',
    '/images/projects/sandwich/hero.jpg',
    '/images/projects/cardbinder/hero.jpg',
  ]);
  const trigger = screen.getByRole('button', { name: /thirty five mm/i });
  fireEvent.pointerEnter(trigger);
  expect(images).toHaveLength(5);

  fireEvent.click(trigger);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  await act(async () => {
    images[0].onload();
    await Promise.resolve();
    await Promise.resolve();
  });

  expect(await screen.findByRole('dialog')).toBeInTheDocument();

  await act(async () => {
    images.slice(1).forEach((image) => image.onload());
    await Promise.resolve();
    await Promise.resolve();
  });
  vi.unstubAllGlobals();
});

it('puts the projects in a keyboard-accessible scroll region', async () => {
  stubImagesThatLoad();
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

  const dialog = await screen.findByRole('dialog');
  const ditherLayer = dialog.querySelector('.project-dialog-dither-layer');
  const ditherBackground = dialog.querySelector('.project-dialog-mesh');
  const hero = dialog.querySelector('.project-dialog-hero');
  const description = dialog.querySelector('.project-dialog-description-section');
  const meta = dialog.querySelector('.project-dialog-meta');
  const links = within(meta).getByRole('navigation', { name: 'thirty five mm links' });

  expect(dialog).not.toHaveTextContent(/project 01/i);
  expect(ditherLayer).toHaveAttribute('aria-hidden', 'true');
  expect(ditherBackground).toHaveAttribute('data-mouse-interactive', 'true');
  expect(ditherBackground).toHaveAttribute('data-click-ripple', 'false');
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

it('opens project details with the overview, technologies, and links', async () => {
  stubImagesThatLoad();
  render(<Projects />);

  const genrifyRow = screen.getByRole('button', { name: /Genrify/i }).closest('article');
  fireEvent.click(within(genrifyRow).getByRole('button', { name: /view project/ }));

  const dialog = await screen.findByRole('dialog');
  expect(dialog.querySelector('.project-dialog-hero'))
    .toHaveAttribute('data-has-image', 'true');
  expect(within(dialog).getByRole('heading', { name: /Genrify/i })).toBeInTheDocument();
  expect(dialog).toHaveTextContent('turns genre and sub-genre selections into spotify playlists');
  const technologyList = within(dialog).getByRole('region', { name: 'Project technologies' });
  expect(technologyList).not.toHaveTextContent(/built with/i);
  expect(within(technologyList).getByText('spotify api')).toBeInTheDocument();
  const projectLinks = within(dialog).getByRole('navigation', { name: 'genrify links' });
  expect(within(projectLinks).getAllByRole('link')[0]).toHaveTextContent('source code');
  const appLink = within(dialog).getByRole('link', { name: /open the app/ });
  expect(appLink).toHaveAttribute('href', 'https://genrify-app.herokuapp.com');
  expect(appLink.querySelector('sup')).toBeInTheDocument();
  expect(appLink.closest('.project-dialog-links')).toHaveClass('contact-social-links');

  fireEvent.click(within(dialog).getByRole('button', { name: /Close genrify details/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('keeps the decoded hero photo beneath the dither canvas while it paints', async () => {
  stubImagesThatLoad();
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) {
      this.callback = callback;
    }

    observe(target) {
      this.callback([{ isIntersecting: true, target }]);
    }

    disconnect() {}
  });
  render(<Projects />);

  const projectRow = screen.getByRole('button', { name: /thirty five mm/i }).closest('article');
  fireEvent.click(within(projectRow).getByRole('button', { name: /view project/ }));

  const dialog = await screen.findByRole('dialog');
  const heroImage = dialog.querySelector('.project-dialog-hero-image');
  await waitFor(() => {
    expect(heroImage.querySelector('.blog-reveal-image-photo'))
      .toHaveAttribute('src', '/images/projects/tfmm/hero.jpg');
  });
  expect(heroImage).toHaveAttribute('data-painted', 'false');
});

it('repels the project title from a nearby pointer and returns as it moves away', async () => {
  stubImagesThatLoad();
  const makeRect = (left, top, width, height) => ({
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
  });
  let heroSize = { width: 350, height: 260 };
  const frames = [];
  let nextFrameId = 0;
  let time = 0;

  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    frames.push(callback);
    nextFrameId += 1;
    return nextFrameId;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(vi.fn());

  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function getBounds() {
    if (this.classList.contains('project-dialog-hero')) {
      return makeRect(0, 0, heroSize.width, heroSize.height);
    }
    if (this.classList.contains('project-dialog-title')) {
      return makeRect(20, heroSize.height - 70, 300, 50);
    }
    if (this.classList.contains('project-dialog-title-text')) {
      const transform = this.style.transform.match(
        /translate3d\((-?[\d.]+)px, (-?[\d.]+)px, 0(?:px)?\)/,
      );
      const x = transform ? Number(transform[1]) : 0;
      const y = transform ? Number(transform[2]) : 0;
      return makeRect(20 + x, heroSize.height - 70 + y, 100, 50);
    }
    return makeRect(0, 0, 0, 0);
  });

  const advanceFrames = (count) => {
    for (let index = 0; index < count; index += 1) {
      const callbacks = frames.splice(0, frames.length);
      if (callbacks.length === 0) {
        return;
      }

      time += 1000 / 60;
      callbacks.forEach((callback) => callback(time));
    }
  };
  const getPosition = (element) => {
    const transform = element.style.transform.match(
      /translate3d\((-?[\d.]+)px, (-?[\d.]+)px, 0(?:px)?\)/,
    );
    return {
      x: transform ? Number(transform[1]) : 0,
      y: transform ? Number(transform[2]) : 0,
    };
  };

  render(<Projects />);
  const projectRow = screen.getByRole('button', { name: /thirty five mm/i }).closest('article');
  fireEvent.click(within(projectRow).getByRole('button', { name: /view project/ }));
  const dialog = await screen.findByRole('dialog');
  act(() => {
    advanceFrames(10);
  });

  const hero = dialog.querySelector('.project-dialog-hero');
  const title = hero.querySelector('.project-dialog-title-text');

  act(() => {
    fireEvent.pointerMove(hero, { clientX: 120, clientY: 215, pointerType: 'mouse' });
    advanceFrames(1);
  });
  expect(getPosition(title).x).toBeLessThan(0);

  act(() => advanceFrames(120));
  const nearPosition = getPosition(title);
  expect(nearPosition.x).toBeLessThan(-20);
  expect(20 + nearPosition.x).toBeLessThan(0);
  expect(20 + nearPosition.x).toBeGreaterThanOrEqual(-16);

  act(() => {
    fireEvent.pointerMove(hero, { clientX: 350, clientY: 0, pointerType: 'mouse' });
    advanceFrames(120);
  });
  const farPosition = getPosition(title);
  expect(Math.abs(farPosition.x)).toBeLessThan(Math.abs(nearPosition.x));

  act(() => {
    fireEvent.pointerMove(hero, { clientX: 0, clientY: 215, pointerType: 'mouse' });
    advanceFrames(120);
  });
  const leftPosition = getPosition(title);
  expect(leftPosition.x).toBeGreaterThan(100);

  act(() => {
    fireEvent.pointerMove(hero, { clientX: 180, clientY: 215, pointerType: 'mouse' });
    advanceFrames(1);
  });
  expect(getPosition(title).x).toBeGreaterThan(leftPosition.x);
  act(() => advanceFrames(120));

  heroSize = { width: 500, height: 400 };
  act(() => {
    fireEvent.pointerMove(hero, { clientX: 500, clientY: 400, pointerType: 'mouse' });
    advanceFrames(120);
  });
  const resizedPosition = getPosition(title);
  expect(20 + resizedPosition.x).toBeGreaterThanOrEqual(-16);
  expect(20 + resizedPosition.x + 100).toBeLessThanOrEqual(516);
  expect(heroSize.height - 70 + resizedPosition.y).toBeGreaterThanOrEqual(-16);
  expect(heroSize.height - 70 + resizedPosition.y + 50).toBeLessThanOrEqual(416);

  const positionBeforeTouch = title.style.transform;
  act(() => {
    fireEvent.pointerMove(hero, { clientX: 0, clientY: 0, pointerType: 'touch' });
  });
  expect(title.style.transform).toBe(positionBeforeTouch);

  act(() => {
    fireEvent.pointerLeave(hero);
    advanceFrames(120);
  });
  const resetPosition = getPosition(title);
  expect(Math.abs(resetPosition.x)).toBeLessThan(0.1);
  expect(Math.abs(resetPosition.y)).toBeLessThan(0.1);
});
