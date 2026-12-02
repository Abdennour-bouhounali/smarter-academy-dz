import { describe, it, expect } from 'vitest';
import { customerErrors, customerPatch } from './customerEdit';

const order = { kind: 'order', customerName: 'سمير بن علي', phone: '0555123456', wilaya: 'Alger', wilayaId: 16, commune: 'Bab Ezzouar', address: null, quantity: 2, deliveryMode: 'home', stopdesk: null };
const draftRow = { kind: 'incomplete', customerName: null, phone: '0661223344', wilaya: null, wilayaId: null, commune: null, address: null, quantity: 1, deliveryMode: 'home', stopdesk: null };

describe('customerEdit', () => {
  it('une commande ne perd ni nom, ni téléphone, ni wilaya, ni commune', () => {
    expect(customerErrors(order, false)).toEqual({});
    expect(customerErrors({ ...order, customerName: '  ', commune: '', wilayaId: null, wilaya: null }, false)).toEqual({ customerName: 'name', wilaya: 'wilaya', commune: 'commune' });
    expect(customerErrors({ ...order, phone: '0555' }, false)).toEqual({ phone: 'phone' });
    // Une ancienne commande sans numéro de wilaya garde sa wilaya écrite.
    expect(customerErrors({ ...order, wilayaId: null, wilaya: 'الجزائر - Alger' }, false)).toEqual({});
  });

  it('une ligne incomplète se complète peu à peu : seul le téléphone doit rester valide', () => {
    expect(customerErrors(draftRow, true)).toEqual({});
    expect(customerErrors({ ...draftRow, phone: '12' }, true)).toEqual({ phone: 'phone' });
  });

  it('une commande n’envoie que ce qui a réellement changé, nettoyé', () => {
    expect(customerPatch(order, {}, false)).toBeNull();
    // Retaper la même valeur, avec des espaces ou un autre format de numéro, n'est pas un changement.
    expect(customerPatch(order, { customerName: ' سمير بن علي ', phone: '0555 12 34 56', quantity: '2', address: '  ', wilayaId: 16 }, false)).toBeNull();
    expect(customerPatch(order, { phone: '+213 661 22 33 44', quantity: 3, address: ' حي 5 جويلية ' }, false))
      .toEqual({ phone: '0661223344', quantity: 3, address: 'حي 5 جويلية' });
    expect(customerPatch({ ...order, address: 'x' }, { address: '' }, false)).toEqual({ address: null });
    expect(customerPatch(order, { quantity: 99 }, false)).toEqual({ quantity: 10 });
  });

  it('une autre wilaya part en numéro, avec sa commune du transporteur', () => {
    expect(customerPatch(order, { wilayaId: 31, commune: 'Oran' }, false)).toEqual({ wilayaId: 31, commune: 'Oran' });
  });

  it('le bureau ne part que sur une commande au bureau, et seulement s’il change', () => {
    const desk = { ...order, deliveryMode: 'desk', stopdesk: { code: '16L', name: 'Alger - Draria' } };
    expect(customerPatch(desk, {}, false)).toBeNull();
    expect(customerPatch(desk, { stopdeskCode: '16L' }, false)).toBeNull();
    expect(customerPatch(desk, { stopdeskCode: '16A' }, false)).toEqual({ stopdeskCode: '16A' });
    expect(customerPatch(desk, { wilayaId: 31, commune: '', stopdeskCode: '' }, false)).toEqual({ wilayaId: 31, commune: null, stopdeskCode: null });
    expect(customerPatch(order, { stopdeskCode: '16A' }, false)).toBeNull();
  });

  it('une ligne incomplète envoie tout — et une ligne déjà complète part d’un seul appui', () => {
    expect(customerPatch(draftRow, {}, true)).toBeNull();
    expect(customerPatch(draftRow, { customerName: 'سمير' }, true))
      .toEqual({ customerName: 'سمير', commune: null, address: null, phone: '0661223344', quantity: 1 });
    const complete = { ...draftRow, customerName: 'سمير', wilaya: 'Alger', wilayaId: 16, commune: 'Bab Ezzouar' };
    expect(customerPatch(complete, {}, true)).toMatchObject({ customerName: 'سمير', wilayaId: 16, commune: 'Bab Ezzouar' });
  });
});
