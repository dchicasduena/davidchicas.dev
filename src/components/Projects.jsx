import React, { useEffect, useRef, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import ScrollRevealImage from './dithercn/scroll-reveal-image';
import { MeshGradient } from './dithercn/mesh-gradient';
import { usePrefersReducedMotion } from '@/lib/dither/motion';
import { loadImage } from '@/lib/image-cache';
import tfmmHeroImage from '../assets/projects/tfmm/hero.jpg';
import genrifyHeroImage from '../assets/projects/genrify/hero.jpg';
import automataHeroImage from '../assets/projects/automata/hero.jpg';
import sandwichHeroImage from '../assets/projects/sandwich/hero.jpg';
import cardbinderHeroImage from '../assets/projects/cardbinder/hero.jpg';

const PROJECT_DIALOG_PALETTE = [
  '#0A0A0A',
  '#141414',
  '#141414',
  '#141414',
  '#141414',
];

const projects = [
  {
    id: 'tfmm',
    name: 'thirty five mm',
    description: 'photography portfolio centered on images shot on 35mm film',
    overview: 'thirty Five mm is a small photography portfolio for sharing images shot mostly on 35mm film. the site was also a place to practice building and presenting work for the web.',
    heroImage: tfmmHeroImage,
    site: 'https://dchicasduena.github.io/thirty-five-mm/',
    technologies: ['bootstrap', 'html', 'css', 'github pages'],
    images: [],
    links: [
      { label: 'source code', href: 'https://github.com/dchicasduena/thirty-five-mm' },
      { label: 'visit site', href: 'https://dchicasduena.github.io/thirty-five-mm/' },
    ],
  },
  {
    id: 'genrify',
    name: 'genrify',
    description: 'generate spotify playlists from music genres and sub-genres',
    overview: 'genrify turns genre and sub-genre selections into spotify playlists, built as a full-stack project around the spotify api, with an mvc structure and mongodb-backed data.',
    heroImage: genrifyHeroImage,
    site: 'https://genrify-app.herokuapp.com',
    technologies: ['spotify api', 'node.js', 'mongodb', 'bootstrap', 'mvc'],
    images: [],
    links: [
      { label: 'source code', href: 'https://github.com/dchicasduena/genrify' },
      { label: 'open the app', href: 'https://genrify-app.herokuapp.com' },
    ],
  },
  {
    id: 'automata',
    name: 'automata',
    description: 'discord bot built for the mun computer science society',
    overview: "automata is a discord bot created for the memorial university computer science society, using discord's api and built with python and docker.",
    heroImage: automataHeroImage,
    technologies: ['discord api', 'python', 'docker'],
    images: [],
    links: [
      { label: 'source code', href: 'https://github.com/MUNComputerScienceSociety/Automata' },
    ],
  },
  {
    id: 'sandwich',
    name: 'sandwich repository',
    description: 'small recipe site for collecting and revisiting favorites',
    overview: 'sandwich repository is a personal collection of recipes designed to make it simple to keep and revisit them, the site is built with jekyll and hosted on github pages.',
    heroImage: sandwichHeroImage,
    site: 'https://dchicasduena.github.io/sandwich-repository/',
    technologies: ['jekyll', 'github pages'],
    images: [],
    links: [
      { label: 'visit site', href: 'https://dchicasduena.github.io/sandwich-repository/' },
    ],
  },
  {
    id: 'cardbinder',
    name: 'card binder',
    description: 'pokémon tcg binder builder, now retired because its card api is no longer available',
    overview: 'card binder was a react app for searching pokémon cards by name or set, arranging them into binder pages, and downloading an image of the finished layout. it has been deprecated because its card api is no longer available.',
    heroImage: cardbinderHeroImage,
    site: 'https://card-binder.netlify.app/',
    technologies: ['react', 'pokémon tcg api'],
    images: [],
    links: [
      { label: 'source code', href: 'https://github.com/dchicasduena/card.binder' },
      { label: 'open the app', href: 'https://card-binder.netlify.app/' },
    ],
  },
];

const ProjectArrow = () => (
  <sup className="link-indicator" aria-hidden="true">↗</sup>
);

const ProjectPreviewArrow = () => (
  <span aria-hidden="true">↗</span>
);

const PROJECT_TITLE_OVERFLOW = 16;
const PROJECT_TITLE_SPRING = { mass: 1, stiffness: 100, damping: 10 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const advanceSpring = (position, velocity, force, delta) => {
  const { mass, stiffness, damping } = PROJECT_TITLE_SPRING;
  const acceleration = (force - position * stiffness - velocity * damping) / mass;
  const nextVelocity = velocity + acceleration * delta;

  return {
    position: position + nextVelocity * delta,
    velocity: nextVelocity,
    acceleration,
  };
};

const ProjectHero = ({ project, preloadedImage }) => {
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const hero = heroRef.current;
    const title = titleRef.current;
    if (!hero || !title || !project.heroImage || prefersReducedMotion) {
      return undefined;
    }

    let x = 0;
    let y = 0;
    let velocityX = 0;
    let velocityY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let pointerActive = false;
    let heroWidth = 0;
    let heroHeight = 0;
    let titleWidth = 0;
    let titleHeight = 0;
    let titleLeft = 0;
    let titleTop = 0;
    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let maxY = 0;
    let lastDirectionX = 0;
    let lastDirectionY = -1;
    let previousFrameTime = null;
    let animationFrame = null;

    const renderPosition = () => {
      title.style.transform = `translate3d(${x}px, ${y}px, 0px)`;
    };

    const animatePosition = (time) => {
      animationFrame = null;
      const delta =
        previousFrameTime === null
          ? 1 / 60
          : Math.min(Math.max((time - previousFrameTime) / 1000, 0), 1 / 30);
      previousFrameTime = time;

      let directionX = lastDirectionX;
      let directionY = lastDirectionY;
      let influence = 0;

      if (pointerActive) {
        const titleCenterX = titleLeft + x + titleWidth / 2;
        const titleCenterY = titleTop + y + titleHeight / 2;
        const awayX = titleCenterX - pointerX;
        const awayY = titleCenterY - pointerY;
        const distance = Math.hypot(awayX, awayY);

        influence = 1 - clamp(distance / Math.hypot(heroWidth, heroHeight), 0, 1);
        if (distance > 0.5) {
          directionX = lastDirectionX = awayX / distance;
          directionY = lastDirectionY = awayY / distance;
        }
      }

      const maxOffsetX = directionX < 0 ? -minX : maxX;
      const maxOffsetY = directionY < 0 ? -minY : maxY;
      const forceX =
        PROJECT_TITLE_SPRING.stiffness * directionX * influence * maxOffsetX;
      const forceY =
        PROJECT_TITLE_SPRING.stiffness * directionY * influence * maxOffsetY;
      const nextX = advanceSpring(x, velocityX, forceX, delta);
      const nextY = advanceSpring(y, velocityY, forceY, delta);
      const clampedX = clamp(nextX.position, minX, maxX);
      const clampedY = clamp(nextY.position, minY, maxY);
      const blockedX = clampedX !== nextX.position;
      const blockedY = clampedY !== nextY.position;
      const accelerationX =
        blockedX &&
        ((clampedX === minX && nextX.acceleration < 0) ||
          (clampedX === maxX && nextX.acceleration > 0))
          ? 0
          : nextX.acceleration;
      const accelerationY =
        blockedY &&
        ((clampedY === minY && nextY.acceleration < 0) ||
          (clampedY === maxY && nextY.acceleration > 0))
          ? 0
          : nextY.acceleration;

      x = clampedX;
      y = clampedY;
      velocityX = blockedX ? 0 : nextX.velocity;
      velocityY = blockedY ? 0 : nextY.velocity;
      renderPosition();

      if (
        Math.abs(velocityX) < 0.1 &&
        Math.abs(velocityY) < 0.1 &&
        Math.abs(accelerationX) < 0.1 &&
        Math.abs(accelerationY) < 0.1
      ) {
        velocityX = 0;
        velocityY = 0;
        previousFrameTime = null;
        renderPosition();
        return;
      }

      animationFrame = window.requestAnimationFrame(animatePosition);
    };

    const schedulePosition = () => {
      if (animationFrame === null) {
        animationFrame = window.requestAnimationFrame(animatePosition);
      }
    };

    const resetPosition = () => {
      pointerActive = false;
      schedulePosition();
    };

    const onPointerMove = (event) => {
      if (event.pointerType !== 'mouse') {
        return;
      }

      const heroBounds = hero.getBoundingClientRect();
      const titleBounds = title.getBoundingClientRect();
      const titleContainerBounds = title.parentElement.getBoundingClientRect();
      heroWidth = hero.clientWidth || heroBounds.width;
      heroHeight = hero.clientHeight || heroBounds.height;
      const scaleX = hero.clientWidth ? heroBounds.width / hero.clientWidth : 1;
      const scaleY = hero.clientHeight ? heroBounds.height / hero.clientHeight : 1;
      titleWidth = title.offsetWidth || titleBounds.width / scaleX;
      titleHeight = title.offsetHeight || titleBounds.height / scaleY;

      if (!heroBounds.width || !heroBounds.height || !titleWidth || !titleHeight) {
        return;
      }

      titleLeft = (titleContainerBounds.left - heroBounds.left) / scaleX + title.offsetLeft;
      titleTop = (titleContainerBounds.top - heroBounds.top) / scaleY + title.offsetTop;
      minX = -PROJECT_TITLE_OVERFLOW - titleLeft;
      maxX = Math.max(minX, heroWidth + PROJECT_TITLE_OVERFLOW - titleLeft - titleWidth);
      minY = -PROJECT_TITLE_OVERFLOW - titleTop;
      maxY = Math.max(minY, heroHeight + PROJECT_TITLE_OVERFLOW - titleTop - titleHeight);

      pointerX = clamp((event.clientX - heroBounds.left) / scaleX, 0, heroWidth);
      pointerY = clamp((event.clientY - heroBounds.top) / scaleY, 0, heroHeight);
      pointerActive = true;
      schedulePosition();
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', resetPosition);
    window.addEventListener('blur', resetPosition);

    return () => {
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', resetPosition);
      window.removeEventListener('blur', resetPosition);
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
      title.style.transform = '';
    };
  }, [prefersReducedMotion, project.heroImage]);

  return (
    <section
      ref={heroRef}
      className="project-dialog-hero"
      data-has-image={Boolean(project.heroImage)}
    >
      {project.heroImage && (
        <ScrollRevealImage
          className="project-dialog-hero-image"
          src={project.heroImage}
          end="dither"
          fit="cover"
          bloom="off"
          photoFallback
          preloadedImage={preloadedImage}
        />
      )}
      <Dialog.Title className="project-dialog-title">
        <span ref={titleRef} className="project-dialog-title-text">
          {project.name}
        </span>
      </Dialog.Title>
    </section>
  );
};

const ProjectDialogDither = () => (
  <div className="project-dialog-dither-layer" aria-hidden="true">
    <MeshGradient
      blobs={2}
      size={0.5}
      interactive
      palette={PROJECT_DIALOG_PALETTE}
      matrix="bayer8"
      cell={2}
      className="project-dialog-mesh"
    />
  </div>
);

const ProjectDetails = ({ project }) => {
  const [open, setOpen] = useState(false);
  const [preloadedImage, setPreloadedImage] = useState(null);

  const prepareHero = () => {
    if (project.heroImage) {
      loadImage(project.heroImage).catch((error) => {
        console.error(`Unable to preload project image "${project.heroImage}":`, error);
      });
    }
  };

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      setOpen(false);
      return;
    }
    if (!project.heroImage) {
      setOpen(true);
      return;
    }

    loadImage(project.heroImage).then(
      (image) => {
        setPreloadedImage(image);
        setOpen(true);
      },
      () => setOpen(true),
    );
  };

  return (
  <Dialog.Root open={open} onOpenChange={handleOpenChange}>
    <article className="project-entry" id={`project-${project.id}`}>
      <Dialog.Trigger
        className="project-preview-trigger"
        onPointerEnter={prepareHero}
        onFocus={prepareHero}
      >
        <span className="project-preview-name">{project.name}</span>
        <span className="project-preview-description">{project.description}</span>
      </Dialog.Trigger>
      <div className="project-preview-footer">
        <span className="project-preview-technologies">
          {project.technologies.slice(0, 3).join(' · ')}
        </span>
        <div className="project-preview-actions">
          {project.site && (
            <a
              className="project-preview-link"
              href={project.site}
              target="_blank"
              rel="noopener noreferrer"
            >
              view site <ProjectPreviewArrow />
            </a>
          )}
          <Dialog.Trigger
            className="project-preview-link"
            onPointerEnter={prepareHero}
            onFocus={prepareHero}
          >
            view project <ProjectPreviewArrow />
          </Dialog.Trigger>
        </div>
      </div>
    </article>
    <Dialog.Portal>
      <Dialog.Backdrop className="project-dialog-backdrop" />
      <Dialog.Popup className="project-dialog-popup">
        <ProjectDialogDither />
        <div className="project-dialog-content">
          <div className="project-dialog-overview">
            <ProjectHero project={project} preloadedImage={preloadedImage} />

            <section className="project-dialog-description-section">
              <Dialog.Description className="project-dialog-description">
                {project.overview || project.description}
              </Dialog.Description>
            </section>
          </div>

          {project.images?.length > 0 && (
            <div className="project-image-gallery" aria-label={`${project.name} images`}>
              {project.images.map((image) => (
                <figure className="project-image" key={image.src}>
                  <img src={image.src} alt={image.alt} />
                  {image.caption && <figcaption>{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          <div className="project-dialog-meta">
            <section className="project-dialog-section" aria-label="Project technologies">
              <ul className="project-dialog-technologies">
                {project.technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </section>

            {project.links?.length > 0 && (
              <nav
                className="contact-social-links project-dialog-links"
                aria-label={`${project.name} links`}
              >
                {project.links.map((link) => (
                  <a
                    key={`${link.label}:${link.href}`}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.label} <ProjectArrow />
                  </a>
                ))}
              </nav>
            )}
          </div>

          <Dialog.Close
            className="about-dialog-close project-dialog-close"
            aria-label={`Close ${project.name} details`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              height="24px"
              width="24px"
              fill="currentColor"
              focusable="false"
              aria-hidden="true"
            >
              <path
                d="M6.4,19L5,17.6L10.6,12L5,6.4L6.4,5L12,10.6L17.6,5L19,6.4L13.4,12L19,17.6L17.6,19L12,13.4L6.4,19Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1"
              />
            </svg>
          </Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  );
};

const Projects = () => {
  useEffect(() => {
    projects.forEach((project) => {
      if (!project.heroImage) {
        return;
      }

      loadImage(project.heroImage).catch((error) => {
        console.error(`Unable to preload project image "${project.heroImage}":`, error);
      });
    });
  }, []);

  return (
    <section id="projects" className="text-section projects-page">
      <h1 className="section-title about-title projects-title" id="projects-heading">
        <span className="projects-title-line">my</span>{' '}
        <span className="projects-title-line">work.</span>
      </h1>
      <div
        className="project-list"
        role="region"
        aria-labelledby="projects-heading"
        tabIndex={0}
      >
        {projects.map((project) => (
          <ProjectDetails key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
};

export default Projects;
