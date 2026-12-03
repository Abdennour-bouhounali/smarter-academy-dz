import { describe, expect, it } from 'vitest';
import { WHATSAPP_VARIABLES, fillWhatsappMessage, whatsappLink, whatsappNumber } from './whatsappMessage';

const order = {
  kind: 'order',
  reference: 'SA-0042',
  customerName: 'سمير بن علي',
  phone: '0555123456',
  wilaya: 'وهران',
  commune: 'بئر الجير',
  book: { title: 'رياضيات الرابعة' },
};

describe('WHATSAPP_VARIABLES', () => {
  it('nomme les six variables dans l’ordre des puces', () => {
    expect(WHATSAPP_VARIABLES.map((v) => v.token)).toEqual([
      '{الاسم}',
      '{الهاتف}',
      '{الولاية}',
      '{البلدية}',
      '{الكتاب}',
      '{رقم الطلب}',
    ]);
  });
});

describe('fillWhatsappMessage', () => {
  it('remplace chaque variable, partout', () => {
    const text = fillWhatsappMessage(
      'مرحبًا {الاسم}، طلبك {رقم الطلب} ({الكتاب}) إلى {الولاية} - {البلدية}. {الاسم}',
      order,
    );
    expect(text).toBe('مرحبًا سمير بن علي، طلبك SA-0042 (رياضيات الرابعة) إلى وهران - بئر الجير. سمير بن علي');
    expect(fillWhatsappMessage('{الهاتف}', order)).toBe('0555123456');
  });

  it('une valeur absente devient vide, et le texte est rangé', () => {
    const text = fillWhatsappMessage('مرحبًا {الاسم} ، شكرًا  لك\nطلب {رقم الطلب} \nإلى {البلدية}', {
      ...order,
      customerName: null,
      commune: undefined,
    });
    expect(text).toBe('مرحبًا، شكرًا لك\nطلب SA-0042\nإلى');
  });

  it('pas de numéro pour une ligne incomplète (DRAFT-… est interne)', () => {
    expect(fillWhatsappMessage('طلب {رقم الطلب} شكرًا', { ...order, kind: 'incomplete', reference: 'DRAFT-12' })).toBe(
      'طلب شكرًا',
    );
  });

  it('laisse une variable inconnue telle quelle, et tolère un livre absent', () => {
    expect(fillWhatsappMessage('{السعر} {الكتاب}', { ...order, book: null })).toBe('{السعر}');
  });
});

describe('whatsappNumber', () => {
  it('passe au format international sans « + »', () => {
    expect(whatsappNumber('0555123456')).toBe('213555123456');
    expect(whatsappNumber('0661 12 34 56')).toBe('213661123456');
    expect(whatsappNumber('213770123456')).toBe('213770123456');
    expect(whatsappNumber('+213 770 12 34 56')).toBe('213770123456');
    expect(whatsappNumber('00213555123456')).toBe('213555123456');
    expect(whatsappNumber('+2130555123456')).toBe('213555123456');
  });

  it('null quand ce n’est pas un mobile algérien', () => {
    expect(whatsappNumber('021123456')).toBeNull();
    expect(whatsappNumber('0455123456')).toBeNull();
    expect(whatsappNumber('12345')).toBeNull();
    expect(whatsappNumber('')).toBeNull();
    expect(whatsappNumber(null)).toBeNull();
  });
});

describe('whatsappLink', () => {
  it('ouvre wa.me sur le numéro, le message encodé', () => {
    expect(whatsappLink(order, 'مرحبًا {الاسم}')).toBe(
      `https://wa.me/213555123456?text=${encodeURIComponent('مرحبًا سمير بن علي')}`,
    );
  });

  it('sans message, le lien seul ; sans numéro valide, rien', () => {
    expect(whatsappLink(order, '')).toBe('https://wa.me/213555123456');
    expect(whatsappLink({ ...order, phone: '021123456' }, 'مرحبًا')).toBeNull();
  });
});
