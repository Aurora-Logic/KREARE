<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Discipline;
use App\Models\Faq;
use App\Models\Service;
use App\Models\Setting;
use App\Models\TalentPhoto;
use Illuminate\Database\Seeder;

/**
 * The launch copy from the client's prototype. Safe to re-run: each table
 * is only filled when empty, so edits made in the admin are never undone.
 */
class ContentSeeder extends Seeder
{
    public function run(): void
    {
        if (Setting::query()->doesntExist()) {
            Setting::put(Setting::DEFAULTS);
        }

        $this->fill(Service::class, [
            ['title' => 'Product', 'description' => 'Launches, shoots and campaigns that make people stop scrolling.', 'aside' => 'launch day, minus the panic.', 'tags' => ['Product shoots', 'Launch films', 'Ad campaigns']],
            ['title' => 'Brand', 'description' => 'Identities and content systems that feel the same on every screen.', 'aside' => 'recognised before anyone reads your name.', 'tags' => ['Branding', 'Strategy', 'Digital marketing']],
            ['title' => 'Artist', 'description' => 'Stories, visuals and collaborations that build an image people remember.', 'aside' => 'fans first. followers follow.', 'tags' => ['Talent management', 'PR', 'Experiences']],
        ]);

        $this->fill(Discipline::class, [
            ['title' => 'Branding', 'aside' => 'logos with personality, not a clip-art past'],
            ['title' => 'Strategy', 'aside' => 'the thinking before the pretty'],
            ['title' => 'Digital marketing', 'aside' => 'thumb-stopping, on purpose'],
            ['title' => 'Content production', 'aside' => 'lights, camera, extra snacks'],
            ['title' => 'Talent management', 'aside' => 'the right face, on time, happy'],
            ['title' => 'Influencer marketing', 'aside' => 'real creators. zero bot farms.'],
            ['title' => 'PR', 'aside' => "headlines you'd actually frame"],
            ['title' => 'Entertainment & experiences', 'aside' => 'what people text their friends about'],
        ]);

        $this->fill(Client::class, [
            ['name' => 'Cadini', 'logo' => 'img/cadini.png'],
            ['name' => 'Lenskart', 'logo' => 'img/lenskart.png'],
            ['name' => 'Mamaearth', 'logo' => 'img/mamaearth.png'],
            ['name' => 'GIVA', 'logo' => 'img/giva.png'],
            ['name' => 'Nature Crusade', 'logo' => 'img/naturecrusade.png'],
            ['name' => 'Wellwith', 'logo' => 'img/wellwith.png'],
            ['name' => 'Indulge Beyond Concierge', 'logo' => 'img/indulge2.png'],
            ['name' => 'HNT Foods', 'logo' => 'img/hntfoods.png'],
            ['name' => 'HNT Infra', 'logo' => 'img/hntinfra.png'],
            ['name' => 'Kosha', 'logo' => 'img/kosha.png'],
        ]);

        // Two rows drift in opposite directions; the order matches the prototype.
        $this->fill(TalentPhoto::class, [
            ...array_map(fn ($n) => ['image' => "img/t{$n}.jpg", 'row' => 1], [3, 10, 6, 16, 2, 15]),
            ...array_map(fn ($n) => ['image' => "img/t{$n}.jpg", 'row' => 2], [4, 7, 1, 11, 5]),
        ]);

        $this->fill(Faq::class, [
            ['question' => 'Can you make it go viral?', 'answer' => 'We make things worth sharing. Virality has commitment issues, but it does keep showing up for good ideas.'],
            ['question' => 'Can you do "just a quick logo"?', 'answer' => 'We can do the logo. "Quick" is a big word for something you\'ll live with for ten years. We are fast, though. Promise.'],
            ['question' => 'Why "CREATED BY HUMANS."?', 'answer' => 'Because a person put every frame, every word and every full stop where it is. Tools help. Taste doesn\'t come as a plugin.'],
            ['question' => 'What does 360° actually mean?', 'answer' => 'Strategy, shoot, edit, talent, launch and PR, done by one team from start to finish. You get one group chat, not seven.'],
            ['question' => 'How do we start?', 'answer' => 'You tell us what you\'re making. We ask slightly too many questions. Then we make something nobody has seen yet.'],
            ['question' => 'Will there be chai?', 'answer' => 'There is always chai.', 'note' => "(see live counter above. we're not joking.)"],
        ]);
    }

    /** @param class-string<\Illuminate\Database\Eloquent\Model> $model */
    private function fill(string $model, array $rows): void
    {
        if ($model::query()->exists()) {
            return;
        }

        foreach ($rows as $i => $row) {
            $model::query()->create([...$row, 'sort' => $i + 1]);
        }
    }
}
