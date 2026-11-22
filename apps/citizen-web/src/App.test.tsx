import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { App } from './App';

it('renders the citizen service landing page', () => {
  render(<MemoryRouter><App /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1, name: 'Water services, without the wait.' })).toBeInTheDocument();
  expect(screen.getAllByText(/new water connection/i).length).toBeGreaterThan(0);
});
