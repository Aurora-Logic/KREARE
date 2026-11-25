<?php

namespace App\Filament\Resources\Clients;

use App\Filament\Resources\Clients\Pages\ManageClients;
use App\Models\Client;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use UnitEnum;

class ClientResource extends Resource
{
    protected static ?string $model = Client::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBuildingStorefront;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 3;

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')->required()->maxLength(80)->helperText('Used as the logo’s alt text.'),
            TextInput::make('url')->label('Website')->url()->maxLength(255)->placeholder('https://'),
            FileUpload::make('logo')->required()->image()->disk('public')->directory('clients')
                ->maxSize(2048)->imageEditor()->imageAspectRatio('16:9')->automaticallyCropImagesToAspectRatio()
                ->helperText('Shown in a 16:9 tile, greyscale until hovered. 660 × 332 px PNG is ideal.')
                ->columnSpanFull(),
            Toggle::make('is_active')->label('Show on website')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('sort')
            ->defaultSort('sort')
            ->description('“07 × Clients” logo grid. Drag rows to reorder.')
            ->columns([
                ImageColumn::make('logo_url')->label('Logo')->height(40),
                TextColumn::make('name')->weight('bold')->searchable(),
                TextColumn::make('url')->label('Website')->color('gray')->limit(40),
                ToggleColumn::make('is_active')->label('Live'),
            ])
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->paginated(false);
    }

    public static function getPages(): array
    {
        return ['index' => ManageClients::route('/')];
    }
}
