import { render, screen } from '@testing-library/react';
import React from 'react';
import { expect, it } from 'vitest';
import Footer from './Footer';

it('renders text footer links without icons, the info link, or the portfolio assistant', () => {
  const { container } = render(<Footer />);

  expect(screen.getByRole('link', { name: 'linkedin' })).toHaveAttribute(
    'href',
    'https://ca.linkedin.com/in/davidchicas',
  );
  expect(screen.getByRole('link', { name: 'github' })).toHaveAttribute(
    'href',
    'https://github.com/dchicasduena',
  );
  expect(screen.getByRole('link', { name: 'resume' })).toHaveAttribute(
    'href',
    'https://davidchicas.me/assets/resume.pdf',
  );
  expect(screen.queryByRole('link', { name: 'info' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Email' })).not.toBeInTheDocument();
  expect(container.querySelectorAll('i')).toHaveLength(0);
  expect(screen.queryByRole('region', { name: 'Portfolio assistant' })).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
});
