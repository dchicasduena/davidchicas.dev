import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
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
