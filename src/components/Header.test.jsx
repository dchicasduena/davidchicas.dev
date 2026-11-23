import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import Header from './Header';

const CurrentPath = () => {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
};

test('navigates to sections without reloading the document', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Header />
      <CurrentPath />
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole('link', { name: 'projects' }));

  expect(screen.getByTestId('current-path')).toHaveTextContent('/projects');
});

test('randomizes the header name letter animation order', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);

  try {
    const { container } = render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    const delays = Array.from(container.querySelectorAll('.home-link-key'))
      .map((key) => key.style.getPropertyValue('--home-link-key-delay'));

    expect(delays).not.toEqual([
      '0ms', '30ms', '60ms', '90ms', '120ms', '150ms',
      '180ms', '210ms', '240ms', '270ms', '300ms',
    ]);
    expect([...delays].sort((a, b) => parseInt(a, 10) - parseInt(b, 10))).toEqual([
      '0ms', '30ms', '60ms', '90ms', '120ms', '150ms',
      '180ms', '210ms', '240ms', '270ms', '300ms',
    ]);
  } finally {
    vi.restoreAllMocks();
  }
});
