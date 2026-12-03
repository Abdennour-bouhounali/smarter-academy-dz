<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Books\WhatsappMessage;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

/**
 * Le texte du message WhatsApp de la librairie (WhatsappMessage) : le lire, le changer.
 * L'administrateur ET le gestionnaire (porte `books`).
 */
class AdminBookWhatsappController extends Controller
{
    public function show()
    {
        return response()->json(WhatsappMessage::present());
    }

    public function update(Request $request)
    {
        $request->merge(['text' => is_string($request->input('text')) ? trim($request->input('text')) : $request->input('text')]);
        $data = $request->validate(['text' => 'required|string|max:2000']);
        WhatsappMessage::save($data['text'], $request->user());

        return response()->json(WhatsappMessage::present());
    }
}
