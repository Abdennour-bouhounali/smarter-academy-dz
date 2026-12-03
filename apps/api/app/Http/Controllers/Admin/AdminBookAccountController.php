<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\BookAccount;
use App\Domain\Books\ExpenseAnalytics;
use App\Domain\Books\SalesAnalytics;
use App\Http\Controllers\Controller;
use App\Models\BookAdPayer;
use App\Models\BookShareRule;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

/**
 * « الحساب بيننا » (BOOKS_STORE.md §6decies) : la part de chacun dans ce qui est vendu ENSEMBLE — lue par
 * l'administrateur ET le gestionnaire (`can:books`). La règle de qui paie les annonces Meta ne se change que
 * par l'administrateur (`can:admin`, `POST /admin/book-ad-payer`), comme l'accord de partage lui-même
 * (`POST /admin/book-share-rule`).
 */
class AdminBookAccountController extends Controller
{
    public function __construct(private ActivityLogger $logger) {}

    public function show(Request $request)
    {
        $data = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
            'all' => 'nullable|boolean',
        ]);
        $all = ! empty($data['all']);
        // Le premier jour SANS les ventes personnelles : la période ne doit rien en laisser deviner.
        [$from, $to] = SalesAnalytics::period($data['from'] ?? null, $data['to'] ?? null, $all, $all ? ExpenseAnalytics::first(false) : null, ExpenseAnalytics::MAX_DAYS);

        return response()->json(BookAccount::build($from, $to));
    }

    /** À partir de `effectiveFrom`, le gestionnaire paie `sellerPercent` % des annonces Meta. Un jour déjà réglé est corrigé. */
    public function adPayer(Request $request)
    {
        $data = $request->validate([
            'effectiveFrom' => 'required|date_format:Y-m-d',
            'sellerPercent' => 'required|integer|min:0|max:100',
        ]);
        $rule = BookAdPayer::query()->whereDate('effective_from', $data['effectiveFrom'])->first();
        $before = $rule ? ['effective_from' => $data['effectiveFrom'], 'seller_percent' => $rule->seller_percent] : null;
        $rule ??= new BookAdPayer(['effective_from' => $data['effectiveFrom']]);
        $rule->fill(['seller_percent' => (int) $data['sellerPercent'], 'changed_by' => $request->user()?->id])->save();
        $this->logger->log($request->user(), ActivityLogger::BOOK_AD_PAYER_CHANGED, 'book_ad_payer', $rule->id, $before,
            ['effective_from' => $data['effectiveFrom'], 'seller_percent' => $rule->seller_percent]);

        $today = CarbonImmutable::now(SalesAnalytics::TZ)->toDateString();

        return response()->json(['sellerPercent' => BookAdPayer::percentOn(BookAdPayer::rules(), $today)]);
    }

    /**
     * L'accord de partage à partir de `effectiveFrom` (owner : « the shares could be edited later after 1000 sold copies ») :
     * les ventes d'avant gardent le leur. Un jour déjà réglé est corrigé.
     */
    public function shareRule(Request $request)
    {
        $data = $request->validate([
            'effectiveFrom' => 'required|date_format:Y-m-d',
            'capitalPercent' => 'required|integer|min:0|max:100',
            'sellerPercent' => 'required|integer|min:0|max:100',
            'wholesalePercent' => 'required|integer|min:0|max:100',
            'wholesaleAbove' => 'required|integer|min:1|max:100000',
        ]);
        $rule = BookShareRule::query()->whereDate('effective_from', $data['effectiveFrom'])->first();
        $before = $rule ? ['effective_from' => $data['effectiveFrom']] + $rule->terms() : null;
        $rule ??= new BookShareRule(['effective_from' => $data['effectiveFrom']]);
        $rule->fill([
            'capital_percent' => (int) $data['capitalPercent'], 'seller_percent' => (int) $data['sellerPercent'],
            'wholesale_percent' => (int) $data['wholesalePercent'], 'wholesale_above' => (int) $data['wholesaleAbove'],
            'changed_by' => $request->user()?->id,
        ])->save();
        $this->logger->log($request->user(), ActivityLogger::BOOK_SHARE_RULE_CHANGED, 'book_share_rule', $rule->id, $before,
            ['effective_from' => $data['effectiveFrom']] + $rule->terms());

        return response()->json(['rule' => BookShareRule::termsOn(BookShareRule::rules(), CarbonImmutable::now(SalesAnalytics::TZ)->toDateString())]);
    }
}
