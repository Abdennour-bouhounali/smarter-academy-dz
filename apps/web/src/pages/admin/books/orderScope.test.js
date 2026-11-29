import { describe, expect, it } from 'vitest';
import { isEnded, missingFields, orderScope, shown } from './orderScope';

describe('orderScope', () => {
  it('range chaque ligne sur sa page, quel que soit son genre', () => {
    expect(orderScope({ kind: 'order', callStatus: 'new', deliveryStatus: null })).toBe('active');
    expect(orderScope({ kind: 'order', callStatus: 'confirmed', deliveryStatus: 'in_transit' })).toBe('active');
    expect(orderScope({ kind: 'order', callStatus: 'confirmed', deliveryStatus: 'delivered' })).toBe('ended');
    expect(orderScope({ kind: 'order', callStatus: 'confirmed', deliveryStatus: 'returned' })).toBe('ended');
    expect(orderScope({ kind: 'order', callStatus: 'cancelled', deliveryStatus: null })).toBe('ended');
    expect(orderScope({ kind: 'incomplete', callStatus: 'contacted', deliveryStatus: null })).toBe('active');
    expect(orderScope({ kind: 'incomplete', callStatus: 'cancelled', deliveryStatus: null })).toBe('ended');
  });

  it('isEnded suit la règle du serveur', () => {
    expect(isEnded({ callStatus: 'no_answer', deliveryStatus: 'shipped' })).toBe(false);
    expect(isEnded({ callStatus: 'cancelled', deliveryStatus: 'shipped' })).toBe(true);
  });
});

describe('missingFields', () => {
  it('nomme ce qui manque avant qu’un colis parte', () => {
    expect(missingFields({ customerName: null, wilaya: '', commune: ' ' })).toEqual(['customerName', 'wilaya', 'commune']);
    expect(missingFields({ customerName: 'Samir', wilaya: 'الجزائر - Alger', commune: null })).toEqual(['commune']);
    expect(missingFields({ customerName: 'Samir', wilaya: 'الجزائر - Alger', commune: 'Bab Ezzouar' })).toEqual([]);
  });
});

describe('shown', () => {
  it('écrit « — » pour un champ vide', () => {
    expect(shown(null)).toBe('—');
    expect(shown(undefined)).toBe('—');
    expect(shown('  ')).toBe('—');
    expect(shown('Samir')).toBe('Samir');
    expect(shown(0)).toBe(0);
  });
});
