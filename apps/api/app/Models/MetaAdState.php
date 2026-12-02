<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * L'état du branchement à Meta (UNE ligne) : le compte publicitaire tel que Meta le décrit
 * (nom, devise, fuseau), la dernière lecture réussie, la dernière erreur (effacée au succès).
 * BOOKS_STORE.md §6sexies b.
 */
class MetaAdState extends Model
{
    protected $fillable = ['account_id', 'account_name', 'currency', 'timezone', 'account_status', 'synced_at', 'last_error', 'last_error_at'];

    protected function casts(): array
    {
        return [
            'account_status' => 'integer',
            'synced_at' => 'datetime',
            'last_error_at' => 'datetime',
        ];
    }

    /** La ligne unique (pas encore enregistrée tant qu'aucune lecture n'a eu lieu). */
    public static function current(): self
    {
        return self::query()->oldest('id')->first() ?? new self;
    }
}
