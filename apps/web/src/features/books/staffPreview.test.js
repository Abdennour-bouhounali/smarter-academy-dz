import { describe, expect, it } from 'vitest';
import { STAFF_DEVICE_KEY, previewPath } from './staffPreview';
import { earlyPageViewScript } from './metaPixel';

describe('staffPreview', () => {
  it('ajoute ?apercu=1 (ou &apercu=1) à l’adresse ouverte depuis le tableau de bord', () => {
    expect(previewPath('/books/smart-protocol')).toBe('/books/smart-protocol?apercu=1');
    expect(previewPath('/?x=1')).toBe('/?x=1&apercu=1');
  });

  it('le script du <head> ne part pas pour une visite du personnel', () => {
    const script = earlyPageViewScript('smart-protocol');
    expect(script).toContain('apercu=1');
    expect(script).toContain(STAFF_DEVICE_KEY);
    // La garde vient AVANT l'envoi de PageView.
    expect(script.indexOf(STAFF_DEVICE_KEY)).toBeLessThan(script.indexOf("'PageView'"));
  });
});
