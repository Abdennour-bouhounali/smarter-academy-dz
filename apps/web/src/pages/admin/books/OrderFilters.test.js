import { describe, expect, it } from 'vitest';
import { algiersDay, periodOf, periodRange } from './OrderFilters';

// 13 décembre 2026, 23 h 30 UTC = déjà le 14 à Alger (UTC+1) : les périodes suivent le jour d'Alger.
const NOW = new Date('2026-12-13T23:30:00Z');

describe('the period filter of the orders list', () => {
  it('reads the day in Algiers, not in UTC', () => {
    expect(algiersDay(NOW)).toBe('2026-12-14');
  });

  it('turns each one-click period into from/to days', () => {
    expect(periodRange('today', NOW)).toEqual({ from: '2026-12-14', to: '2026-12-14' });
    expect(periodRange('yesterday', NOW)).toEqual({ from: '2026-12-13', to: '2026-12-13' });
    expect(periodRange('7d', NOW)).toEqual({ from: '2026-12-08', to: '2026-12-14' });
    expect(periodRange('30d', NOW)).toEqual({ from: '2026-11-15', to: '2026-12-14' });
    expect(periodRange('all', NOW)).toEqual({ from: undefined, to: undefined });
  });

  it('recognises a one-click period from the URL, anything else is custom', () => {
    expect(periodOf(undefined, undefined, NOW)).toBe('all');
    expect(periodOf('2026-12-08', '2026-12-14', NOW)).toBe('7d');
    expect(periodOf('2026-12-01', '2026-12-05', NOW)).toBe('custom');
    expect(periodOf('2026-12-01', undefined, NOW)).toBe('custom');
  });
});
