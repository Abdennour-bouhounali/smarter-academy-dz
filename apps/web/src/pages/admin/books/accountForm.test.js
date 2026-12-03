import { describe, expect, it } from 'vitest';
import {
  adPayerBody, adPayerValid, historyRows, ownerRest, ruleLabel, shareOf, shareRuleBody, shareRuleErrors, shareRuleForm,
  sideNames, toInt, wayLabel,
} from './accountForm';

const TODAY = '2026-12-03';

describe('les deux côtés', () => {
  it('donne le vrai nom quand un côté a une seule personne', () => {
    expect(sideNames([{ id: 1, name: 'أ', side: 'owner' }, { id: 2, name: 'ب', side: 'seller' }])).toEqual({ owner: 'أ', seller: 'ب' });
    expect(sideNames([{ id: 1, name: 'أ', side: 'owner' }, { id: 2, name: 'ب', side: 'seller' }, { id: 3, name: 'ج', side: 'seller' }])).toEqual({ owner: 'أ', seller: null });
    expect(sideNames()).toEqual({ owner: null, seller: null });
  });

  it('la part d’un côté, null sur un total nul', () => {
    expect(shareOf(25, 100)).toBe(0.25);
    expect(shareOf(0, 0)).toBeNull();
  });
});

describe('les manières de vendre', () => {
  it('nomme le site, les canaux connus, garde un texte libre', () => {
    expect(wayLabel({ type: 'ads', channel: null })).toBe('الإعلانات');
    expect(wayLabel({ type: 'direct', channel: 'hand' })).toBe('يدًا بيد');
    expect(wayLabel({ type: 'direct', channel: 'bookshop' })).toBe('مكتبة (بائع كتب)');
    expect(wayLabel({ type: 'direct', channel: 'سوق الأحد' })).toBe('سوق الأحد');
    expect(ruleLabel('wholesale')).toBe('جملة');
    expect(ruleLabel('agreed')).toBe('بالمفاهمة');
  });

  it('un historique vide devient « منذ البداية »', () => {
    expect(historyRows([], { sellerPercent: 100 })).toEqual([{ id: 'start', effectiveFrom: null, sellerPercent: 100 }]);
    expect(historyRows([{ id: 4 }], {})).toEqual([{ id: 4 }]);
  });
});

describe('l’accord daté', () => {
  const current = { capitalPercent: 65, sellerPercent: 40, wholesalePercent: 50, wholesaleAbove: 80 };

  it('se préremplit avec les termes d’aujourd’hui et envoie des nombres', () => {
    const form = shareRuleForm(current, TODAY);
    expect(form).toEqual({ effectiveFrom: TODAY, capitalPercent: '65', sellerPercent: '40', wholesalePercent: '50', wholesaleAbove: '80' });
    expect(shareRuleErrors(form)).toEqual({});
    expect(shareRuleBody({ ...form, sellerPercent: '٣٥' })).toEqual({ effectiveFrom: TODAY, capitalPercent: 65, sellerPercent: 35, wholesalePercent: 50, wholesaleAbove: 80 });
  });

  it('refuse un % hors de 0..100, un seuil nul, une date vide', () => {
    const form = shareRuleForm(current, TODAY);
    expect(shareRuleErrors({ ...form, capitalPercent: '101' })).toEqual({ capitalPercent: true });
    expect(shareRuleErrors({ ...form, sellerPercent: '' })).toEqual({ sellerPercent: true });
    expect(shareRuleErrors({ ...form, wholesalePercent: '12.5' })).toEqual({ wholesalePercent: true });
    expect(shareRuleErrors({ ...form, wholesaleAbove: '0' })).toEqual({ wholesaleAbove: true });
    expect(shareRuleErrors({ ...form, effectiveFrom: '' })).toEqual({ effectiveFrom: true });
  });
});

describe('qui paie Meta', () => {
  it('le reste de l’administrateur se calcule en tapant', () => {
    expect(ownerRest('30')).toBe(70);
    expect(ownerRest('100')).toBe(0);
    expect(ownerRest('120')).toBeNull();
    expect(ownerRest('')).toBeNull();
  });

  it('valide et envoie', () => {
    expect(adPayerValid({ effectiveFrom: TODAY, sellerPercent: '50' })).toBe(true);
    expect(adPayerValid({ effectiveFrom: '', sellerPercent: '50' })).toBe(false);
    expect(adPayerBody({ effectiveFrom: TODAY, sellerPercent: ' 50 ' })).toEqual({ effectiveFrom: TODAY, sellerPercent: 50 });
    expect(toInt('١٢')).toBe(12);
  });
});
