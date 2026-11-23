import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, vi } from 'vitest';
import Header from './Header';

afterEach(() => vi.restoreAllMocks());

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

test('stagger the name letters in a randomized order', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);

  const { container } = render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  );
  const delays = Array.from(container.querySelectorAll('.home-link-key'))
    .map((key) => key.style.getPropertyValue('--home-link-key-delay'));

  expect(new Set(delays).size).toBe(delays.length);
  expect(delays).not.toEqual([...delays].sort());
});
