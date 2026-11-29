/**
 * Quand une session se FERME (owner, 2026-11-29) : seulement sur un refus du SERVEUR (401 / 403).
 * Une coupure réseau, un 5xx, un délai — le téléphone qui se réveille — ne jettent jamais le
 * jeton : la prochaine ouverture réessaie.
 */
export const sessionRefused = (error) => error?.type === 'AUTHENTICATION_ERROR' || error?.type === 'AUTHORIZATION_ERROR';

/** Les comptes du tableau de bord : session glissante de 30 jours, notifications sur le téléphone. */
export const isDashboardRole = (role) => role === 'admin' || role === 'book_manager';
