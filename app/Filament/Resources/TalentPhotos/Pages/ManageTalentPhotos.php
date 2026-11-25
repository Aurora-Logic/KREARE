<?php

namespace App\Filament\Resources\TalentPhotos\Pages;

use App\Filament\Resources\TalentPhotos\TalentPhotoResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageTalentPhotos extends ManageRecords
{
    protected static string $resource = TalentPhotoResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
