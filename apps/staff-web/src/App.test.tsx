import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { App } from './App';
it('renders the branch dashboard', () => { render(<MemoryRouter initialEntries={['/dashboard']}><App /></MemoryRouter>); expect(screen.getByRole('heading', { name: /branch dashboard/i })).toBeInTheDocument(); });
