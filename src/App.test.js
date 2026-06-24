import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('shows the Romanian authentication screen', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Autentificare' })).toBeInTheDocument();
  expect(screen.getByText('Dealership Management')).toBeInTheDocument();
});

test('validates login fields before calling the API', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Conectare in cont' }));
  expect(screen.getByText('Introdu o adresa de email valida.')).toBeInTheDocument();
});

test('shows a custom not found page for unknown routes', () => {
  window.history.pushState({}, '', '/necunoscut');
  render(<App />);
  expect(screen.getByText('Pagina nu a fost gasita')).toBeInTheDocument();
  expect(screen.getByText('404')).toBeInTheDocument();
});
