<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_home_page_renders_its_launch_copy(): void
    {
        $this->seed();

        $this->get('/')
            ->assertOk()
            ->assertSee('CREATED BY HUMANS.')
            ->assertSee('<span class="label">Who we are</span>', false);
    }
}
