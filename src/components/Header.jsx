import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ButtonLink } from './ui/button';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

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
              {Array.from('david chicas').map((character, index) => (
                character === ' '
                  ? ' '
                  : <span className="home-link-key" key={index}>{character}</span>
              ))}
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
