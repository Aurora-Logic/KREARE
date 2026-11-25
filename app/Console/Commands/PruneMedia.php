<?php

namespace App\Console\Commands;

use App\Content\Media;
use App\Models\Client;
use App\Models\PageSection;
use App\Models\Setting;
use App\Models\TalentPhoto;
use Illuminate\Console\Attributes\AsCommand;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

/**
 * Uploads go up before the form that uses them is saved, and a replaced
 * image is never deleted on the spot (another field may use the same file).
 * This sweeps what nothing points at any more, once it is a day old, so an
 * upload sitting in an unsaved form is never pulled out from under it.
 */
#[AsCommand(name: 'media:prune', description: 'Delete uploaded images that nothing on the site uses')]
class PruneMedia extends Command
{
    protected $signature = 'media:prune {--dry-run : List what would go, delete nothing}';

    public function handle(): int
    {
        $used = collect()
            ->merge(Setting::query()->pluck('value'))
            ->merge(Client::query()->pluck('logo'))
            ->merge(TalentPhoto::query()->pluck('image'))
            ->merge(PageSection::query()->pluck('content')->flatMap(fn ($c) => $this->strings($c)))
            ->filter(fn ($v) => is_string($v) && str_starts_with($v, Media::UPLOADS.'/'))
            ->flip();

        $disk = Storage::disk('public');
        $cutoff = now()->subDay()->getTimestamp();
        $gone = 0;
        foreach ($disk->allFiles(Media::UPLOADS) as $file) {
            if ($used->has($file) || $disk->lastModified($file) > $cutoff) {
                continue;
            }
            $this->line(($this->option('dry-run') ? 'would delete ' : 'deleted ').$file);
            if (! $this->option('dry-run')) {
                $disk->delete($file);
            }
            $gone++;
        }
        $this->info($gone.' unused '.str('image')->plural($gone).($this->option('dry-run') ? ' found.' : ' removed.'));

        return self::SUCCESS;
    }

    /** @return list<string> every string anywhere in a section's content */
    private function strings(mixed $value): array
    {
        if (is_string($value)) {
            return [$value];
        }

        return is_array($value) ? array_merge([], ...array_map(fn ($v) => $this->strings($v), array_values($value))) : [];
    }
}
