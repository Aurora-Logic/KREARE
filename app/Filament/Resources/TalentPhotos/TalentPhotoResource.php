<?php

namespace App\Filament\Resources\TalentPhotos;

use App\Filament\Resources\TalentPhotos\Pages\ManageTalentPhotos;
use App\Models\TalentPhoto;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Radio;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class TalentPhotoResource extends Resource
{
    protected static ?string $model = TalentPhoto::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhoto;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 4;

    protected static ?string $navigationLabel = 'Talent photos';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            FileUpload::make('image')->required()->image()->disk('public')->directory('talent')
                ->maxSize(4096)->imageEditor()->imageAspectRatio('3:5.6')->automaticallyCropImagesToAspectRatio()
                ->helperText('Portrait, roughly 3:5.6. About 440 × 820 px is plenty.')
                ->columnSpanFull(),
            TextInput::make('alt')->label('Description')->required()->maxLength(160)
                ->default('Talent KREARE has worked with')
                ->helperText('Read aloud by screen readers. Name the person if you can.'),
            Radio::make('row')->options([1 => 'Top row (drifts left)', 2 => 'Bottom row (drifts right)'])->default(1)->required(),
            Toggle::make('is_active')->label('Show on website')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('sort')
            ->defaultSort('sort')
            ->description('“06 × Talent” reel. Drag rows to reorder within a row.')
            ->columns([
                ImageColumn::make('image_url')->label('Photo')->height(72),
                TextColumn::make('alt')->label('Description')->limit(50),
                TextColumn::make('row')->badge()->formatStateUsing(fn (int $state) => $state === 1 ? 'Top' : 'Bottom'),
                ToggleColumn::make('is_active')->label('Live'),
            ])
            ->filters([SelectFilter::make('row')->options([1 => 'Top', 2 => 'Bottom'])])
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->paginated(false);
    }

    public static function getPages(): array
    {
        return ['index' => ManageTalentPhotos::route('/')];
    }
}
