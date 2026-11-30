import { describe, expect, it } from 'vitest';
import { draftPayload, newDraftToken } from './orderDraft';

const form = { customerName: '', phone: '', email: '', wilaya: '', commune: '', customerNote: '', quantity: 1, deliveryMode: 'home', website: '' };

describe('draftPayload', () => {
  it('ne part pas sans téléphone valide', () => {
    expect(draftPayload(form, 'tok-1234567890abcdef')).toBeNull();
    expect(draftPayload({ ...form, customerName: 'Samir', phone: '0555' }, 'tok-1234567890abcdef')).toBeNull();
    expect(draftPayload({ ...form, phone: '0555123456' }, '')).toBeNull();
  });

  it('ne part pas quand le pot de miel est rempli', () => {
    expect(draftPayload({ ...form, phone: '0555123456', website: 'http://spam' }, 'tok-1234567890abcdef')).toBeNull();
  });

  it('normalise le téléphone, vide → null, quantité bornée', () => {
    const payload = draftPayload({ ...form, phone: '٠٥٥٥ 12 34 56', customerName: '  Samir ', quantity: '' }, 'tok-1234567890abcdef');
    expect(payload).toEqual({
      draftToken: 'tok-1234567890abcdef', phone: '0555123456', customerName: 'Samir', wilaya: null, commune: null,
      email: null, customerNote: null, quantity: 1, deliveryMode: 'home',
    });
    expect(payload).not.toHaveProperty('website');
    expect(draftPayload({ ...form, phone: '0555123456', quantity: 40 }, 't').quantity).toBe(10);
  });

  it('un courriel à moitié tapé ne part pas (il ferait refuser tout le brouillon)', () => {
    expect(draftPayload({ ...form, phone: '0555123456', email: 'samir@' }, 't').email).toBeNull();
    expect(draftPayload({ ...form, phone: '0555123456', email: ' samir@mail.dz ' }, 't').email).toBe('samir@mail.dz');
  });
});

describe('newDraftToken', () => {
  it('est accepté par le serveur (16–64, lettres, chiffres, tirets) et change à chaque appel', () => {
    const a = newDraftToken();
    expect(a).toMatch(/^[A-Za-z0-9-]{16,64}$/);
    expect(newDraftToken()).not.toBe(a);
  });
});
