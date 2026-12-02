import { describe, expect, it } from 'vitest';
import { draftPayload, newDraftToken, restoreForm } from './orderDraft';

const form = { customerName: '', phone: '', email: '', wilayaId: '', commune: '', stopdeskCode: '', customerNote: '', quantity: 1, deliveryMode: 'home', website: '' };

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
      draftToken: 'tok-1234567890abcdef', phone: '0555123456', customerName: 'Samir', wilayaId: null, commune: null,
      stopdeskCode: null, email: null, customerNote: null, quantity: 1, deliveryMode: 'home',
    });
    expect(payload).not.toHaveProperty('website');
    expect(draftPayload({ ...form, phone: '0555123456', quantity: 40 }, 't').quantity).toBe(10);
  });

  it('un courriel à moitié tapé ne part pas (il ferait refuser tout le brouillon)', () => {
    expect(draftPayload({ ...form, phone: '0555123456', email: 'samir@' }, 't').email).toBeNull();
    expect(draftPayload({ ...form, phone: '0555123456', email: ' samir@mail.dz ' }, 't').email).toBe('samir@mail.dz');
  });

  it('porte la source du dernier clic d’annonce seulement quand elle existe', () => {
    const source = { utmSource: 'facebook', utmMedium: 'paid', utmCampaign: '1', utmTerm: '2', utmContent: '3', metaClick: true };
    expect(draftPayload({ ...form, phone: '0555123456' }, 't', source).source).toEqual(source);
    expect(draftPayload({ ...form, phone: '0555123456' }, 't', null)).not.toHaveProperty('source');
  });

  it('envoie le numéro de la wilaya, la commune du transporteur, et le bureau seulement au bureau', () => {
    const filled = { ...form, phone: '0555123456', wilayaId: 16, commune: 'Bab Ezzouar', stopdeskCode: '16L' };
    expect(draftPayload(filled, 't')).toMatchObject({ wilayaId: 16, commune: 'Bab Ezzouar', stopdeskCode: null, deliveryMode: 'home' });
    expect(draftPayload({ ...filled, deliveryMode: 'desk' }, 't')).toMatchObject({ stopdeskCode: '16L', deliveryMode: 'desk' });
    expect(draftPayload({ ...filled, deliveryMode: null }, 't')).toMatchObject({ deliveryMode: null, stopdeskCode: null });
  });
});

describe('restoreForm', () => {
  it('relit un brouillon de l’ancien formulaire sans casser : la wilaya-libellé est oubliée', () => {
    const old = { customerName: 'Samir', phone: '0555123456', wilaya: 'الجزائر - Alger', commune: 'باب الزوار', quantity: 2, deliveryMode: 'desk', draftToken: 'tok-1234567890abcdef' };
    const restored = restoreForm(old, form);
    expect(restored).not.toHaveProperty('wilaya');
    expect(restored).toMatchObject({ customerName: 'Samir', wilayaId: '', commune: 'باب الزوار', quantity: 2, deliveryMode: 'desk', draftToken: 'tok-1234567890abcdef' });
  });

  it('garde un brouillon du nouveau formulaire et rejette les valeurs de mauvais type', () => {
    expect(restoreForm({ wilayaId: 16, stopdeskCode: '16L', quantity: 40 }, form)).toMatchObject({ wilayaId: 16, stopdeskCode: '16L', quantity: 10 });
    expect(restoreForm({ wilayaId: '16', customerName: 5 }, form)).toMatchObject({ wilayaId: '', customerName: '' });
    expect(restoreForm(null, form)).toEqual(form);
    expect(restoreForm('garbage', form)).toEqual(form);
  });
});

describe('newDraftToken', () => {
  it('est accepté par le serveur (16–64, lettres, chiffres, tirets) et change à chaque appel', () => {
    const a = newDraftToken();
    expect(a).toMatch(/^[A-Za-z0-9-]{16,64}$/);
    expect(newDraftToken()).not.toBe(a);
  });
});
