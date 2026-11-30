import React from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { DitherGlow } from './dithercn/dither-glow';
import { Divider } from './dithercn/divider';

const ABOUT_GLOW_PALETTE = [
  'var(--night)',
  'color-mix(in srgb, var(--dither-color-grey, oklch(0.6 0 0)) 35%, var(--night))',
  'grey',
];
const SHOW_MORE_ABOUT_ME = false;

const AboutMe = () => {
  return (
    <section id="about" className="text-section about-page">
      <h2 className="section-title about-title">
        <span>about</span>{' '}
        <span className="about-title-me">me.</span>
      </h2>
      <Card className="legacy-card">
        <CardContent className="legacy-card-content">
          <p className="legacy-paragraph">
            currently working for{' '}
            <a
              className="inline-text-link"
              href="https://www.strongdata.ca/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <strong>strong data automation</strong>
            </a> making scaling software better and waste management easier
          </p>
          <p className="legacy-paragraph">
            interested in frontend design and backend development, multimedia programming, and user
            interface design
          </p>
          <Divider
            className="about-divider"
            thickness={2}
            fade={0.2}
            fill="solid"
          />
          <p className="legacy-paragraph">
            <Badge variant="ghost" className="legacy-badge">
              <strong>languages &amp; tools:</strong>
            </Badge>{' '}
            react, node.js, express, javascript, python, c, c++, c#,
            java, ruby, git, mongodb, sql,
            pandas, vite and .net architecture
          </p>
        </CardContent>
      </Card>
      {SHOW_MORE_ABOUT_ME && (
        <Dialog.Root>
          <div className="about-more">
            <Dialog.Trigger className="about-more-trigger">outside work</Dialog.Trigger>
          </div>
          <Dialog.Portal>
            <Dialog.Backdrop className="about-dialog-backdrop" />
            <Dialog.Popup className="about-dialog-popup">
              <DitherGlow
                position={[0.8, 0.5]}
                radius={0.55}
                intensity={0.9}
                palette={ABOUT_GLOW_PALETTE}
                matrix="bayer8"
                interactive
                className="absolute inset-0 z-0 about-dialog-glow"
              />
              <div className="about-dialog-content">
                <Dialog.Title className="about-dialog-title">
                  originally from <span className="about-dialog-accent">el salvador</span>
                </Dialog.Title>
                <Dialog.Title className="about-dialog-title">
                  currently living in <span className="about-dialog-accent">canada</span>
                </Dialog.Title>
                <br />
                <Dialog.Description className="about-dialog-description">
                  more info here
                </Dialog.Description>
                <nav className="about-dialog-social-links" aria-label="Social profiles">
                  <a
                    href="https://open.spotify.com/user/davidchicas164"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    spotify <sup className="link-indicator" aria-hidden="true">↗</sup>
                  </a>
                  <a
                    href="https://letterboxd.com/dech89"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    letterboxd <sup className="link-indicator" aria-hidden="true">↗</sup>
                  </a>
                </nav>
                <Dialog.Close className="about-dialog-close" aria-label="close">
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
      )}
    </section>
  );
};

export default AboutMe;
