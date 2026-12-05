import { describe, expect, it } from 'vitest';
import { deskText } from './deskText';
import { matchesFixed } from './orderScope';

describe('deskText', () => {
  it('met un bureau en lignes, sans les champs vides', () => {
    const desk = { code: 'ALG1', name: 'Agence Bab Azzouar', address: 'Cité 5 juillet', commune: 'Bab Azzouar', phone: '', map: 'https://maps.google.com/?q=1' };
    expect(deskText(desk)).toBe('Agence Bab Azzouar\nCité 5 juillet\nBab Azzouar\nhttps://maps.google.com/?q=1');
  });
});

describe('matchesFixed', () => {
  it('lit le colis null comme « none » et compare chaque filtre fixe', () => {
    expect(matchesFixed({ callStatus: 'cancelled', deliveryStatus: null }, { callStatus: 'cancelled' })).toBe(true);
    expect(matchesFixed({ callStatus: 'no_answer', deliveryStatus: null }, { callStatus: 'cancelled' })).toBe(false);
    expect(matchesFixed({ deliveryStatus: 'delivered' }, { deliveryStatus: 'delivered' })).toBe(true);
    expect(matchesFixed({ deliveryStatus: null }, { deliveryStatus: 'none' })).toBe(true);
    expect(matchesFixed({ deliveryStatus: 'returned' }, undefined)).toBe(true);
  });
});
