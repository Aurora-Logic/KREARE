<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEnquiryRequest;
use App\Mail\NewEnquiry;
use App\Models\Enquiry;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class EnquiryController extends Controller
{
    public function store(StoreEnquiryRequest $request): JsonResponse|RedirectResponse
    {
        // Bots fill every field; people never see this one. Pretend it worked
        // so the bot has no signal to adapt to.
        if (filled($request->input('website'))) {
            return $this->sent($request->expectsJson(), '000');
        }

        $signaturePath = null;
        if ($png = $request->signaturePng()) {
            $signaturePath = 'signatures/'.Str::uuid().'.png';
            Storage::disk('local')->put($signaturePath, $png);
        }

        $enquiry = Enquiry::query()->create([
            ...$request->safe()->only(['name', 'email', 'phone', 'message']),
            'signature_path' => $signaturePath,
            'ip' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 490, ''),
        ]);

        // The enquiry is already saved and visible in the admin; a mail outage
        // must not turn into an error for the visitor or a lost lead.
        try {
            Mail::to(Setting::value('notify_email'))->send(new NewEnquiry($enquiry));
        } catch (Throwable $e) {
            report($e);
        }

        return $this->sent($request->expectsJson(), $enquiry->reference);
    }

    /** Signatures are private files; only signed-in admins can view them. */
    public function signature(Enquiry $enquiry): StreamedResponse
    {
        abort_unless(auth()->check(), 403);
        abort_unless($enquiry->signature_path && Storage::disk('local')->exists($enquiry->signature_path), 404);

        return Storage::disk('local')->response($enquiry->signature_path, headers: ['Cache-Control' => 'private, max-age=3600']);
    }

    private function sent(bool $json, string $reference): JsonResponse|RedirectResponse
    {
        return $json
            ? response()->json(['ok' => true, 'reference' => $reference], 201)
            : redirect()->to(url('/').'#contact')->with('enquiry_ref', $reference);
    }
}
