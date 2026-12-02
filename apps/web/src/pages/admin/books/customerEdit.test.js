import { describe, it, expect } from 'vitest';
import { customerErrors, customerPatch } from './customerEdit';

const order = { kind: 'order', customerName: 'سمير بن علي', phone: '0555123456', wilaya: 'الجزائر - Alger', commune: 'باب الزوار', address: null, quantity: 2 };
const draftRow = { kind: 'incomplete', customerName: null, phone: '0661223344', wilaya: null, commune: null, address: null, quantity: 1 };

describe('customerEdit', () => {
  it('une commande ne perd ni nom, ni téléphone, ni wilaya, ni commune', () => {
    expect(customerErrors(order, false)).toEqual({});
    expect(customerErrors({ ...order, customerName: '  ', commune: '', wilaya: null }, false)).toEqual({ customerName: 'name', wilaya: 'wilaya', commune: 'commune' });
    expect(customerErrors({ ...order, phone: '0555' }, false)).toEqual({ phone: 'phone' });
  });

  it('une ligne incomplète se complète peu à peu : seul le téléphone doit rester valide', () => {
    expect(customerErrors(draftRow, true)).toEqual({});
    expect(customerErrors({ ...draftRow, phone: '12' }, true)).toEqual({ phone: 'phone' });
  });

  it('une commande n’envoie que ce qui a réellement changé, nettoyé', () => {
    expect(customerPatch(order, {}, false)).toBeNull();
    // Retaper la même valeur, avec des espaces ou un autre format de numéro, n'est pas un changement.
    expect(customerPatch(order, { customerName: ' سمير بن علي ', phone: '0555 12 34 56', quantity: '2', address: '  ' }, false)).toBeNull();
    expect(customerPatch(order, { phone: '+213 661 22 33 44', quantity: 3, address: ' حي 5 جويلية ' }, false))
      .toEqual({ phone: '0661223344', quantity: 3, address: 'حي 5 جويلية' });
    expect(customerPatch({ ...order, address: 'x' }, { address: '' }, false)).toEqual({ address: null });
    expect(customerPatch(order, { quantity: 99 }, false)).toEqual({ quantity: 10 });
  });

  it('une ligne incomplète envoie tout — et une ligne déjà complète part d’un seul appui', () => {
    expect(customerPatch(draftRow, {}, true)).toBeNull();
    expect(customerPatch(draftRow, { customerName: 'سمير' }, true))
      .toEqual({ customerName: 'سمير', wilaya: null, commune: null, address: null, phone: '0661223344', quantity: 1 });
    const complete = { ...draftRow, customerName: 'سمير', wilaya: 'الجزائر - Alger', commune: 'باب الزوار' };
    expect(customerPatch(complete, {}, true)).toMatchObject({ customerName: 'سمير', commune: 'باب الزوار' });
  });
});
