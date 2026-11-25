<?php

namespace App\Filament\Resources\Services;

use App\Filament\Resources\Services\Pages\ManageServices;
use App\Models\Service;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use UnitEnum;

class ServiceResource extends Resource
{
    protected static ?string $model = Service::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSparkles;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 1;

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required()->maxLength(40)
                ->helperText('Shown huge, in capitals. One word works best.'),
            TextInput::make('aside')->maxLength(80)
                ->helperText('The handwritten line that appears on hover.'),
            Textarea::make('description')->required()->maxLength(200)->rows(2)->columnSpanFull(),
            TagsInput::make('tags')->placeholder('Add a tag')->columnSpanFull(),
            Toggle::make('is_active')->label('Show on website')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('sort')
            ->defaultSort('sort')
            ->description('“04 × Services” on the homepage. Drag rows to reorder.')
            ->columns([
                TextColumn::make('title')->weight('bold')->searchable(),
                TextColumn::make('description')->limit(60)->color('gray'),
                TextColumn::make('tags')->badge(),
                ToggleColumn::make('is_active')->label('Live'),
            ])
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->paginated(false);
    }

    public static function getPages(): array
    {
        return ['index' => ManageServices::route('/')];
    }
}
