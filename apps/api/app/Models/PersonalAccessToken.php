<?php

namespace App\Models;

use Laravel\Sanctum\PersonalAccessToken as SanctumPersonalAccessToken;

/**
 * Le jeton Sanctum, sans une ÉCRITURE à chaque requête.
 *
 * Sanctum met `last_used_at` à jour à chaque appel authentifié : un UPDATE sur
 * `personal_access_tokens` pour chaque page, chaque cloche de notifications,
 * chaque sauvegarde de progression. Rien ne lit cette date à la seconde près
 * (aucun écran ne l'affiche) : on ne l'écrit que si la valeur connue a plus de
 * cinq minutes. Enregistré par AppServiceProvider (Sanctum::usePersonalAccessTokenModel).
 */
class PersonalAccessToken extends SanctumPersonalAccessToken
{
    public const LAST_USED_RESOLUTION_SECONDS = 300;

    /** Les comptes du tableau de bord (téléphone installé) : session GLISSANTE. */
    public const SLIDING_ROLES = [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER];

    /** Jours SANS UTILISATION au bout desquels un jeton du tableau de bord meurt. */
    public const SLIDING_DAYS = 30;

    /**
     * La session du tableau de bord (owner, 2026-11-29 : « il ne se déconnecte jamais, sauf après
     * un mois sans ouvrir l'application ») : pour un administrateur ou un « مسؤول المبيعات », le jeton
     * vit tant qu'il SERT au moins une fois tous les 30 jours — compté depuis sa dernière utilisation
     * (`last_used_at`, sur le serveur), pas depuis sa création. Les autres comptes (élèves,
     * enseignants, parents) gardent la règle de Sanctum : 30 jours après la création.
     * Branché par AppServiceProvider (`Sanctum::authenticateAccessTokensUsing`).
     */
    public static function stillAlive(SanctumPersonalAccessToken $token, bool $isValid): bool
    {
        $user = $token->tokenable;
        if (! $user instanceof User || ! in_array($user->role, self::SLIDING_ROLES, true)) {
            return $isValid;
        }
        if ($token->expires_at && $token->expires_at->isPast()) {
            return false;
        }

        return ($token->last_used_at ?? $token->created_at)->gt(now()->subDays(self::SLIDING_DAYS));
    }

    public function save(array $options = [])
    {
        if ($this->exists && array_keys($this->getDirty()) === ['last_used_at']) {
            $previous = $this->getOriginal('last_used_at');
            if ($previous !== null && $this->asDateTime($previous)->gt(now()->subSeconds(self::LAST_USED_RESOLUTION_SECONDS))) {
                // Rien à écrire : on oublie la modification, comme si elle était enregistrée.
                $this->syncOriginalAttribute('last_used_at');

                return true;
            }
        }

        return parent::save($options);
    }
}
