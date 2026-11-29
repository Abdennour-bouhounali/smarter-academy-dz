import { describe, expect, it } from 'vitest';
import { isDashboardRole, sessionRefused } from './sessionRules';

describe('sessionRefused', () => {
  it('ferme la session sur un refus du serveur seulement', () => {
    expect(sessionRefused({ type: 'AUTHENTICATION_ERROR' })).toBe(true);
    expect(sessionRefused({ type: 'AUTHORIZATION_ERROR' })).toBe(true);
    expect(sessionRefused({ type: 'NETWORK_ERROR' })).toBe(false);
    expect(sessionRefused({ type: 'SERVER_ERROR' })).toBe(false);
    expect(sessionRefused(undefined)).toBe(false);
  });
});

describe('isDashboardRole', () => {
  it('ne couvre que l’administration et la librairie', () => {
    expect(isDashboardRole('admin')).toBe(true);
    expect(isDashboardRole('book_manager')).toBe(true);
    expect(isDashboardRole('student')).toBe(false);
    expect(isDashboardRole('teacher')).toBe(false);
  });
});
