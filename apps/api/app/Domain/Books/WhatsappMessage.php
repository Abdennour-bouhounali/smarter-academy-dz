<?php

namespace App\Domain\Books;

use App\Models\PlatformSetting;
use App\Models\User;

/**
 * Le texte du message WhatsApp que la librairie envoie À LA MAIN à chaque client — UN seul,
 * modifiable par l'administrateur et le gestionnaire. Rangé dans `platform_settings` sous
 * KEY (`values = { text }`). Les variables entre accolades ({الاسم}, {الكتاب}) sont
 * remplacées par le NAVIGATEUR : le serveur garde le texte tel quel.
 */
class WhatsappMessage
{
    public const KEY = 'book_whatsapp_message';

    public const DEFAULT = "السلام عليكم {الاسم}،\nمعكم Smarter Academy. نتمنّى أن يكون كتاب «{الكتاب}» قد وصلكم في أحسن حال.\nرأيكم يهمّنا، وشكرًا على ثقتكم.";

    /** Le texte enregistré, sinon le défaut. */
    public static function text(): string
    {
        $stored = self::stored();

        return $stored ?? self::DEFAULT;
    }

    public static function save(string $text, User $by): void
    {
        $row = PlatformSetting::firstOrNew(['key' => self::KEY]);
        $row->values = ['text' => $text];
        $row->updated_by = $by->id;
        $row->save();
    }

    /** `{ text, isDefault, updatedAt }` — la forme rendue par l'API. */
    public static function present(): array
    {
        $row = PlatformSetting::where('key', self::KEY)->first();
        $stored = self::textOf($row);

        return [
            'text' => $stored ?? self::DEFAULT,
            'isDefault' => $stored === null,
            'updatedAt' => $stored === null ? null : $row->updated_at?->toIso8601String(),
        ];
    }

    private static function stored(): ?string
    {
        return self::textOf(PlatformSetting::where('key', self::KEY)->first());
    }

    private static function textOf(?PlatformSetting $row): ?string
    {
        $values = $row?->values;
        $values = is_string($values) ? json_decode($values, true) : $values;
        $text = is_array($values) ? ($values['text'] ?? null) : null;

        return is_string($text) && trim($text) !== '' ? $text : null;
    }
}
