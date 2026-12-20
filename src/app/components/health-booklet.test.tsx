import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../i18n';
import { bookletKind, VaccinationGrid } from './HealthBooklet';

describe('bookletKind', () => {
  it('gives children under five the Road to Health booklet', () => {
    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
    expect(bookletKind(twoYearsAgo.toISOString().slice(0, 10))).toBe('child');
    expect(bookletKind('1987-03-12')).toBe('adult');
  });
});

describe('VaccinationGrid', () => {
  const today = new Date('2026-12-20');

  it('puts each dose of a vaccine in its own column, oldest first', () => {
    render(
      <VaccinationGrid
        today={today}
        vaccinations={[
          { id: '2', vaccine: 'Hepatitis B', dose: 'Dose 2', date: '2025-01-10' },
          { id: '1', vaccine: 'Hepatitis B', dose: 'Dose 1', date: '2024-11-27' },
        ]}
      />
    );
    const cells = screen.getByRole('row', { name: /Hepatitis B/ }).querySelectorAll('td');
    expect(cells[0].textContent).toBe('2024-11-27');
    expect(cells[1].textContent).toBe('2025-01-10');
  });

  it('flags a next dose whose date has passed', () => {
    render(
      <VaccinationGrid
        today={today}
        vaccinations={[
          {
            id: '1',
            vaccine: 'Influenza',
            dose: 'Dose 1',
            date: '2025-04-16',
            nextDue: '2026-04-16',
          },
        ]}
      />
    );
    expect(screen.getByText('Overdue since 2026-04-16')).toBeInTheDocument();
  });
});
