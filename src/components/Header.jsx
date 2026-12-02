import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ButtonLink } from './ui/button';

const createRandomizedKeyDelays = () => {
  const delays = Array.from({ length: 11 }, (_, index) => index * 30);

  for (let index = delays.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [delays[index], delays[randomIndex]] = [delays[randomIndex], delays[index]];
  }

  return delays;
};

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const keyDelays = useMemo(createRandomizedKeyDelays, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  let keyIndex = 0;

  return (
    <header className="masthead">
      <nav className="section-nav" aria-label="Site navigation">
        <div className="header-brand">
          <ButtonLink
            className="home-link legacy-link"
            size="sm"
            to="/"
            viewTransition={false}
            data-no-click-ripple="true"
            aria-label="david chicas"
          >
            <span className="home-link-label" aria-hidden="true">
              {Array.from('david chicas').map((character, index) => {
                if (character === ' ') {
                  return ' ';
                }

                const delay = keyDelays[keyIndex];
                keyIndex += 1;
                return (
                  <span
                    className="home-link-key"
                    key={index}
                    style={{ '--home-link-key-delay': `${delay}ms` }}
                  >
                    {character}
                  </span>
                );
              })}
            </span>
          </ButtonLink>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          >
            menu
          </button>
        </div>
        <div
          className={`section-links${isMenuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
        >
          <ButtonLink
            className="legacy-link"
            size="sm"
            to="/about"
            viewTransition={false}
            data-no-click-ripple="true"
          >
            about
          </ButtonLink>
          <ButtonLink
            className="legacy-link"
            size="sm"
            to="/projects"
            viewTransition={false}
            data-no-click-ripple="true"
          >
            projects
          </ButtonLink>
          <ButtonLink
            className="legacy-link"
            size="sm"
            to="/blog"
            viewTransition={false}
            data-no-click-ripple="true"
          >
            read
          </ButtonLink>
          <ButtonLink
            className="legacy-link"
            size="sm"
            to="/contact"
            viewTransition={false}
            data-no-click-ripple="true"
          >
            contact
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
};

export default Header;
