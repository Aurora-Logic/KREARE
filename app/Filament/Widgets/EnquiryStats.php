<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Enquiries\EnquiryResource;
use App\Models\Enquiry;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class EnquiryStats extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $list = EnquiryResource::getUrl('index');

        return [
            Stat::make('New enquiries', Enquiry::query()->where('status', 'new')->count())
                ->description('Waiting for a reply')
                ->color('danger')
                ->url($list.'?'.http_build_query(['filters' => ['status' => ['value' => 'new']]])),
            Stat::make('This month', Enquiry::query()->where('created_at', '>=', now()->startOfMonth())->count())
                ->description(now()->format('F Y')),
            Stat::make('Won', Enquiry::query()->where('status', 'won')->count())
                ->description('All time')
                ->color('success'),
        ];
    }
}
