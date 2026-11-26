<?php

namespace Tests\Feature;

use App\Models\PageSection;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class WebsiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function editor(): User
    {
        return User::factory()->create(['role' => 'editor', 'is_active' => true]);
    }

    public function test_hiding_a_section_takes_it_off_the_page_and_closes_the_numbering(): void
    {
        PageSection::query()->create(['key' => 'positioning', 'is_visible' => false]);

        $this->get('/')
            ->assertDontSee('class="sec pos', false)
            ->assertSee('02 × Principles', false);
    }

    public function test_careers_is_in_the_top_menu_until_the_page_is_hidden(): void
    {
        $menu = fn (string $html) => \Illuminate\Support\Str::between($html, '<ul id="navl">', '</ul>');

        $this->assertStringContainsString('href="'.url('/careers').'"', $menu($this->get('/')->getContent()));
        $this->assertStringContainsString('aria-current="page"', $menu($this->get('/careers')->getContent()));

        PageSection::query()->create(['key' => 'careers', 'is_visible' => false]);
        \Illuminate\Support\Facades\Cache::flush();
        $this->assertStringNotContainsString('/careers', $menu($this->get('/')->getContent()));
    }

    public function test_an_editor_can_save_a_section_and_the_page_shows_it(): void
    {
        $this->actingAs($this->editor())
            ->put('/admin/page/principles', ['title' => 'Why us'])
            ->assertSessionHasNoErrors();

        $this->get('/')->assertSee('>Why us<', false);
    }

    public function test_a_section_save_is_refused_at_the_nested_field(): void
    {
        $this->actingAs($this->editor())
            ->put('/admin/page/principles', ['cards' => [['title' => '', 'body' => 'x']]])
            ->assertSessionHasErrors('cards.0.title');
    }

    public function test_reorder_saves_the_whole_order_and_refuses_a_stale_one(): void
    {
        $ids = Service::query()->ordered()->pluck('id')->all();
        $user = $this->editor();

        $this->actingAs($user)->post('/admin/services/reorder', ['ids' => array_reverse($ids)])->assertSessionHasNoErrors();
        $this->assertSame(array_reverse($ids), Service::query()->ordered()->pluck('id')->all());

        // A missing row, a duplicate or a stranger's id means the page was stale: nothing changes.
        foreach ([array_slice($ids, 1), [$ids[0], $ids[0], $ids[1]], [...$ids, 999]] as $bad) {
            $this->actingAs($user)->post('/admin/services/reorder', ['ids' => $bad])->assertSessionHasErrors('ids');
        }
        $this->assertSame(array_reverse($ids), Service::query()->ordered()->pluck('id')->all());
    }

    public function test_the_admin_needs_an_active_account(): void
    {
        $this->get('/admin/page')->assertRedirect('/admin/login');

        $off = User::factory()->create(['role' => 'admin', 'is_active' => false]);
        $this->actingAs($off)->get('/admin/page')->assertForbidden();
    }

    public function test_the_static_export_points_at_the_site_and_never_at_this_machine(): void
    {
        config(['site.url' => 'https://kreare.example', 'site.backend_url' => 'https://api.kreare.example']);
        $dir = storage_path('framework/testing/export');

        $pages = app(\App\Site\Exporter::class)->export($dir);

        $this->assertSame(['/', '/careers'], $pages);
        $home = File::get($dir.'/index.html');
        $this->assertStringContainsString('https://kreare.example/build/', $home);
        $this->assertStringContainsString('action="https://api.kreare.example/api/public/enquiries"', $home);
        $this->assertStringNotContainsString('csrf-token', $home);
        $this->assertStringNotContainsString('127.0.0.1', $home);
        $this->assertFileExists($dir.'/careers/index.html');
        $this->assertFileExists($dir.'/vercel.json');
        $this->assertStringContainsString('Sitemap: https://kreare.example/sitemap.xml', File::get($dir.'/robots.txt'));
        File::deleteDirectory($dir);
    }

    public function test_without_a_public_backend_the_exported_forms_have_nowhere_to_post(): void
    {
        config(['site.url' => 'https://kreare.example', 'site.backend_url' => '']);
        $dir = storage_path('framework/testing/export');

        app(\App\Site\Exporter::class)->export($dir);

        $this->assertStringContainsString('id="ef" method="post" action=""', File::get($dir.'/index.html'));
        File::deleteDirectory($dir);
    }

    public function test_the_public_form_api_allows_only_the_site_origin(): void
    {
        config(['cors.allowed_origins' => ['https://kreare.example']]);
        $body = ['name' => 'Asha', 'email' => 'asha@example.com', 'message' => 'A launch for a new label.'];

        $this->postJson('/api/public/enquiries', $body, ['Origin' => 'https://kreare.example'])
            ->assertCreated()
            ->assertHeader('Access-Control-Allow-Origin', 'https://kreare.example');

        // Another site is answered with the site's own origin, so its script cannot read the reply.
        $other = $this->postJson('/api/public/enquiries', $body, ['Origin' => 'https://evil.example']);
        $this->assertNotSame('https://evil.example', $other->headers->get('Access-Control-Allow-Origin'));
    }
}
