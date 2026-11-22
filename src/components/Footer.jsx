import React from 'react';
import { ButtonLink } from './ui/button';

const Footer = () => (
  <footer className="footer" role="contentinfo">
    <div className="footer-content">
      <nav className="social-links" aria-label="External links">
        <ButtonLink className="legacy-link"
          href="https://ca.linkedin.com/in/davidchicas"
          target="_blank"
          rel="noopener noreferrer"
        >
          linkedin
        </ButtonLink>
        <ButtonLink className="legacy-link"
          href="https://github.com/dchicasduena"
          target="_blank"
          rel="noopener noreferrer"
        >
          github
        </ButtonLink>
        <ButtonLink className="legacy-link"
          href="https://davidchicas.me/assets/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          resume
        </ButtonLink>
      </nav>
    </div>
  </footer>
);

export default Footer;
