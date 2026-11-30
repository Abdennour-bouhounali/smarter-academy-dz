import { describe, expect, it } from 'vitest';
import { suggestCommune } from './carrierMatch';

const dz = { 16: [['باب الزوار', 'Bab Ezzouar'], ['الجزائر الوسطى', 'Alger Centre']], 19: [['سطيف', 'Sétif']] };
const carrier = [{ name: 'Alger Centre' }, { name: 'Bab-Ezzouar' }, { name: 'Setif' }];

describe('suggestCommune', () => {
  it('passe de la commune arabe de la commande au libellé du transporteur', () => {
    expect(suggestCommune('باب الزوار', 16, dz, carrier)).toBe('Bab-Ezzouar');
  });
  it('ignore la casse, les accents et les tirets', () => {
    expect(suggestCommune('سطيف', 19, dz, carrier)).toBe('Setif');
    expect(suggestCommune('alger centre', 16, dz, carrier)).toBe('Alger Centre');
  });
  it('ne devine jamais : rien trouvé, rien proposé', () => {
    expect(suggestCommune('الحراش', 16, dz, carrier)).toBe('');
    expect(suggestCommune('', 16, dz, carrier)).toBe('');
    expect(suggestCommune('باب الزوار', 16, dz, [{ name: 'Bab El Oued' }])).toBe('');
  });
});
