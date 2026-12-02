import { render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, expect, it } from 'vitest';
import Footer from './Footer';

const accentProperties = ['--purple', '--primary', '--ring', '--dither-color-purple'];
const initialAccentValues = accentProperties.map((property) => (
  document.documentElement.style.getPropertyValue(property)
));

afterEach(() => {
  accentProperties.forEach((property, index) => {
    const value = initialAccentValues[index];
    if (value) {
      document.documentElement.style.setProperty(property, value);
    } else {
      document.documentElement.style.removeProperty(property);
    }
  });
});

it('renders footer links with external-link indicators, without the info link or assistant', () => {
  const { container } = render(<Footer />);

  const linkedin = screen.getByRole('link', { name: 'linkedin' });
  const github = screen.getByRole('link', { name: 'github' });
  const resume = screen.getByRole('link', { name: 'resume' });

  expect(linkedin).toHaveAttribute(
    'href',
    'https://ca.linkedin.com/in/davidchicas',
  );
  expect(github).toHaveAttribute(
    'href',
    'https://github.com/dchicasduena',
  );
  expect(resume).toHaveAttribute(
    'href',
    'https://davidchicas.dev/assets/resume.pdf',
  );
  [linkedin, github, resume].forEach((link) => {
    expect(link.querySelector('.footer-link-label')).toHaveTextContent(
      link.textContent.replace('↗', '').trim(),
    );
    expect(link.querySelector('.footer-link-label').nextElementSibling)
      .toBe(link.querySelector('.footer-link-indicator'));
    expect(link.querySelector('.footer-link-indicator')).toHaveTextContent('↗');
    expect(link.querySelector('.footer-link-indicator').tagName).toBe('SPAN');
  });
  expect(screen.queryByRole('link', { name: 'info' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Email' })).not.toBeInTheDocument();
  expect(container.querySelectorAll('i')).toHaveLength(0);
  expect(screen.queryByRole('region', { name: 'Portfolio assistant' })).not.toBeInTheDocument();
  expect(container.querySelector('input, textarea')).not.toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Accent color hex code' }))
    .toHaveTextContent('#7386d5');
});

it('updates the accent variables when a valid hex color is entered', () => {
  const { getByRole } = render(<Footer />);
  const editor = getByRole('textbox', { name: 'Accent color hex code' });

  editor.focus();
  editor.textContent = '#12AB34';
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  editor.blur();

  expect(editor).toHaveTextContent('#12ab34');
  expect(document.documentElement.style.getPropertyValue('--purple')).toBe('#12ab34');
  expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#12ab34');
  expect(document.documentElement.style.getPropertyValue('--ring')).toBe('#12ab34');
  expect(document.documentElement.style.getPropertyValue('--dither-color-purple'))
    .toBe('#12ab34');
});

it('keeps the selected accent when the footer remounts between pages', () => {
  const { getByRole, unmount } = render(<Footer />);
  const editor = getByRole('textbox', { name: 'Accent color hex code' });

  editor.focus();
  editor.textContent = '#12ab34';
  editor.blur();
  unmount();

  render(<Footer />);
  expect(screen.getByRole('textbox', { name: 'Accent color hex code' }))
    .toHaveTextContent('#12ab34');
});

it('ignores invalid accent input without changing the displayed color', () => {
  const { getByRole } = render(<Footer />);
  const editor = getByRole('textbox', { name: 'Accent color hex code' });

  editor.focus();
  editor.textContent = 'red; background: url(https://example.com)';
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  editor.blur();

  expect(editor).toHaveTextContent('#7386d5');
  expect(document.documentElement.style.getPropertyValue('--purple')).toBe('');
});
