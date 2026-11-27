import React from 'react';
import { Dialog } from '@base-ui/react/dialog';

const projects = [
  {
    id: 'tfmm',
    name: 'thirty five mm',
    description: 'photography portfolio centered on images shot on 35mm film',
    overview: 'thirty Five mm is a small photography portfolio for sharing images I shot mostly on 35mm film. The site was also a place to practice building and presenting work for the web.',
    site: 'https://dchicasduena.github.io/thirty-five-mm/',
    technologies: ['bootstrap', 'html', 'css', 'github pages'],
    images: [],
    links: [{ label: 'visit site', href: 'https://dchicasduena.github.io/thirty-five-mm/' }],
  },
  {
    id: 'genrify',
    name: 'genrify',
    description: 'generate spotify playlists from music genres and sub-genres',
    overview: 'Genrify turns genre and sub-genre selections into Spotify playlists. It was built as a full-stack project around the Spotify API, with an MVC structure and MongoDB-backed data.',
    site: 'https://genrify-app.herokuapp.com',
    technologies: ['spotify API', 'node.js', 'mongodb', 'bootstrap', 'mvc'],
    images: [],
    links: [
      { label: 'open the app', href: 'https://genrify-app.herokuapp.com' },
      { label: 'source code', href: 'https://github.com/dchicasduena/genrify' },
    ],
  },
  {
    id: 'automata',
    name: 'automata',
    description: 'discord bot built for the memorial university computer science society',
    overview: "Automata is a Discord bot created for the Memorial University Computer Science Society, using Discord's API and built with Python and Docker.",
    technologies: ['discord API', 'python', 'docker'],
    images: [],
    links: [
      { label: 'source code', href: 'https://github.com/MUNComputerScienceSociety/Automata' },
    ],
  },
  {
    id: 'sandwich',
    name: 'sandwich repository',
    description: 'small recipe site for collecting and revisiting favorites',
    overview: 'Sandwich Repository is a personal collection of recipes designed to make it simple to keep and revisit them. The site is built with Jekyll and hosted on GitHub Pages.',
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
    overview: 'Card Binder was a React app for searching Pokémon cards by name or set, arranging them into binder pages, and downloading an image of the finished layout. It has been deprecated because its card API is no longer available.',
    site: 'https://card-binder.netlify.app/',
    technologies: ['react', 'pokémon tcg API'],
    images: [],
    links: [
      { label: 'open the app', href: 'https://card-binder.netlify.app/' },
      { label: 'source code', href: 'https://github.com/dchicasduena/card.binder' },
    ],
  },
];

const ProjectArrow = () => (
  <sup className="project-link-indicator" aria-hidden="true">↗</sup>
);

const ProjectPreviewArrow = () => (
  <span aria-hidden="true">↗</span>
);

const ProjectDetails = ({ project, index, total }) => (
  <Dialog.Root>
    <article className="project-entry" id={`project-${project.id}`}>
      <Dialog.Trigger className="project-preview-trigger">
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
          <Dialog.Trigger className="project-preview-link">
            view project <ProjectPreviewArrow />
          </Dialog.Trigger>
        </div>
      </div>
    </article>
    <Dialog.Portal>
      <Dialog.Backdrop className="project-dialog-backdrop" />
      <Dialog.Popup className="project-dialog-popup">
        <div className="project-dialog-content">
          <header className="project-dialog-header">
            <p className="project-dialog-index">
              project {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <Dialog.Close
              className="about-dialog-close"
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
          </header>

          <div className="project-dialog-intro">
            <Dialog.Title className="project-dialog-title">{project.name}</Dialog.Title>
            <Dialog.Description className="project-dialog-description">
              {project.overview || project.description}
            </Dialog.Description>
          </div>

          <section className="project-dialog-section" aria-label="Project technologies">
            <h3 className="project-dialog-section-title">built with</h3>
            <ul className="project-dialog-technologies">
              {project.technologies.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
          </section>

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

          {project.links?.length > 0 && (
            <nav className="project-dialog-links" aria-label={`${project.name} links`}>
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
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
);

const Projects = () => (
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
      {projects.map((project, index) => (
        <ProjectDetails
          key={project.id}
          project={project}
          index={index}
          total={projects.length}
        />
      ))}
    </div>
  </section>
);

export default Projects;
