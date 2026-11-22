import React, { useState } from 'react';
import { ButtonLink } from './ui/button';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="masthead">
      <nav className="section-nav" aria-label="Site navigation">
        <div className="header-brand">
          <ButtonLink className="home-link legacy-link" size="sm" href="/">
            david chicas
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
          <ButtonLink className="legacy-link" size="sm" href="/about">about</ButtonLink>
          <ButtonLink className="legacy-link" size="sm" href="/projects">projects</ButtonLink>
          <ButtonLink className="legacy-link" size="sm" href="/contact">contact</ButtonLink>
        </div>
      </nav>
    </header>
  );
};

export default Header;
