import { describe, expect, it } from 'vitest';
import { isEnded, orderScope, shown } from './orderScope';

describe('orderScope', () => {
  it('range chaque commande sur sa page', () => {
    expect(orderScope({ kind: 'order', callStatus: 'new', deliveryStatus: null })).toBe('active');
    expect(orderScope({ kind: 'order', callStatus: 'confirmed', deliveryStatus: 'in_transit' })).toBe('active');
    expect(orderScope({ kind: 'order', callStatus: 'confirmed', deliveryStatus: 'delivered' })).toBe('ended');
    expect(orderScope({ kind: 'order', callStatus: 'confirmed', deliveryStatus: 'returned' })).toBe('ended');
    expect(orderScope({ kind: 'order', callStatus: 'cancelled', deliveryStatus: null })).toBe('ended');
    expect(orderScope({ kind: 'incomplete', callStatus: 'cancelled', deliveryStatus: null })).toBe('incomplete');
    // Une réponse sans `kind` (ancienne API) est une commande.
    expect(orderScope({ callStatus: 'new', deliveryStatus: null })).toBe('active');
  });

  it('isEnded suit la règle du serveur', () => {
    expect(isEnded({ callStatus: 'no_answer', deliveryStatus: 'shipped' })).toBe(false);
    expect(isEnded({ callStatus: 'cancelled', deliveryStatus: 'shipped' })).toBe(true);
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
