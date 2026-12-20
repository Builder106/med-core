import { describe, expect, it } from 'vitest';
import { patients, rel, vaccinations } from './mock-data';

const DAY = 1000 * 60 * 60 * 24;

describe('rel', () => {
  it('moves a date-only value and keeps its format', () => {
    expect(rel('2026-04-10', 30 * DAY)).toBe('2026-05-10');
  });

  it('moves a timestamp and keeps it a timestamp', () => {
    expect(rel('2026-04-10T09:15:00Z', DAY)).toBe('2026-04-11T09:15:00.000Z');
  });
});

describe('sample data', () => {
  it('keeps the flu shot overdue whatever today is', () => {
    const flu = vaccinations.find(v => v.id === 'VAX-001');
    expect(flu?.nextDue && new Date(flu.nextDue) < new Date()).toBe(true);
  });

  it('does not move birth dates', () => {
    expect(patients.find(p => p.id === 'PAT-001')?.dob).toBe('1988-03-15');
  });
});
