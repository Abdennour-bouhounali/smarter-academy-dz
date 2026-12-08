import { describe, expect, it, vi } from 'vitest';
import { algiersDay, exportFilename, exportRange, saveBlob } from './orderExport';

describe('« تنزيل CSV » — la période et le fichier', () => {
  it('lit le jour à Alger, pas en UTC', () => {
    // 23:30 UTC le 1er décembre = 00:30 le 2 à Alger.
    expect(algiersDay(new Date('2026-12-01T23:30:00Z'))).toBe('2026-12-02');
    expect(exportFilename(new Date('2026-12-01T23:30:00Z'))).toBe('commandes-livres-2026-12-02.csv');
  });

  it('tout l’historique par défaut, sinon les n derniers jours aujourd’hui compris', () => {
    const now = new Date('2026-12-08T10:00:00Z');
    expect(exportRange('all', now)).toEqual({});
    expect(exportRange('30', now)).toEqual({ from: '2026-11-09' });
    expect(exportRange('90', now)).toEqual({ from: '2026-09-10' });
    expect(exportRange('n’importe quoi', now)).toEqual({});
  });

  it('enregistre le Blob par un lien temporaire, puis libère son adresse', () => {
    vi.useFakeTimers();
    const click = vi.fn();
    const link = { style: {}, click, remove: vi.fn() };
    const doc = { createElement: () => link, body: { appendChild: vi.fn() } };
    const url = { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() };

    saveBlob(new Blob(['a']), 'commandes.csv', doc, url);
    expect(link.href).toBe('blob:x');
    expect(link.download).toBe('commandes.csv');
    expect(click).toHaveBeenCalledOnce();
    expect(link.remove).toHaveBeenCalledOnce();
    vi.runAllTimers();
    expect(url.revokeObjectURL).toHaveBeenCalledWith('blob:x');
    vi.useRealTimers();
  });
});
