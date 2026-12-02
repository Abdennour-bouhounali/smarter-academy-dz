import { describe, expect, it } from 'vitest';
import { isValidPhone, normalizePhone, validateOrder } from './orderValidation';

describe('normalizePhone', () => {
  it('accepts the ways an Algerian mobile number is written', () => {
    expect(normalizePhone('05 55 12 34 56')).toBe('0555123456');
    expect(normalizePhone('0555-12.34.56')).toBe('0555123456');
    expect(normalizePhone('+213 555 12 34 56')).toBe('0555123456');
    expect(normalizePhone('00213555123456')).toBe('0555123456');
    expect(normalizePhone('٠٦٦٠ ١٢ ٣٤ ٥٦')).toBe('0660123456');
    expect(normalizePhone('555123456')).toBe('0555123456');
  });

  // Trois façons courantes de taper l'indicatif étaient refusées (owner, 2026-12-02).
  it.each(['+2130555123456', '213555123456', '2130555123456', '+213 (0) 555 12 34 56', '00213 0555 12 34 56'])('accepts the country code as %s', (n) => {
    expect(normalizePhone(n)).toBe('0555123456');
    expect(isValidPhone(n)).toBe(true);
  });

  it('never turns a landline or a short number into a mobile', () => {
    for (const n of ['021 23 45 67', '+213 21 23 45 67', '213 55 12 34', '0213555123456']) expect(isValidPhone(n)).toBe(false);
  });
});

describe('isValidPhone — same rule as the server', () => {
  it.each(['0555123456', '0661 23 45 67', '07 70 12 34 56', '+213770123456'])('accepts %s', (n) => {
    expect(isValidPhone(n)).toBe(true);
  });
  it.each(['', '021 23 45 67', '0855123456', '055512345', '05551234567', 'xx xx xx xx xx'])('refuses %s', (n) => {
    expect(isValidPhone(n)).toBe(false);
  });
});

describe('validateOrder', () => {
  const ok = { customerName: 'سمير بن علي', phone: '0555123456', wilayaId: 16, commune: 'Bab Ezzouar', deliveryMode: 'home', stopdeskCode: '' };
  const places = {
    communes: [{ name: 'Bab Ezzouar', deliverable: true }, { name: 'Rais Hamidou', deliverable: false }],
    stopdesks: [{ code: '16L', name: 'Alger - Draria', commune: 'Draria' }, { code: '16A', name: 'Alger - Bab Ezzouar', commune: 'Bab Ezzouar' }],
  };

  it('is empty when the four required fields are good', () => {
    expect(validateOrder(ok)).toEqual({});
    expect(validateOrder(ok, places)).toEqual({});
  });

  it('names every missing field, and tells an empty phone from a wrong one', () => {
    expect(validateOrder({})).toEqual({ customerName: 'name', phone: 'phoneEmpty', wilayaId: 'wilaya', commune: 'commune' });
    expect(validateOrder({ ...ok, phone: '0123' })).toEqual({ phone: 'phone' });
  });

  it('requires a stop-desk at the desk when the wilaya has some (or before the list is known)', () => {
    const desk = { ...ok, deliveryMode: 'desk' };
    expect(validateOrder(desk, places)).toEqual({ stopdeskCode: 'stopdesk' });
    expect(validateOrder(desk)).toEqual({ stopdeskCode: 'stopdesk' });
    expect(validateOrder({ ...desk, stopdeskCode: '16L' }, places)).toEqual({});
    // A wilaya with no desk at all: the server lets it pass, so do we.
    expect(validateOrder(desk, { ...places, stopdesks: [] })).toEqual({});
    // No desk is asked at home, nor before a wilaya is chosen.
    expect(validateOrder(ok, places)).toEqual({});
    expect(validateOrder({ ...desk, wilayaId: '' }, places)).toEqual({ wilayaId: 'wilaya' });
  });

  it('refuses at home a commune the carrier does not deliver, accepts it at the desk', () => {
    expect(validateOrder({ ...ok, commune: 'Rais Hamidou' }, places)).toEqual({ commune: 'communeHome' });
    expect(validateOrder({ ...ok, commune: 'Rais Hamidou', deliveryMode: 'desk', stopdeskCode: '16L' }, places)).toEqual({});
  });
});
