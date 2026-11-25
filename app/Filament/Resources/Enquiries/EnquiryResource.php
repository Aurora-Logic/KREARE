<?php

namespace App\Filament\Resources\Enquiries;

use App\Filament\Resources\Enquiries\Pages\ListEnquiries;
use App\Filament\Resources\Enquiries\Pages\ViewEnquiry;
use App\Models\Enquiry;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class EnquiryResource extends Resource
{
    protected static ?string $model = Enquiry::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedInboxArrowDown;

    protected static ?int $navigationSort = -1;

    protected static ?string $recordTitleAttribute = 'name';

    public static function getNavigationBadge(): ?string
    {
        $new = Enquiry::query()->where('status', 'new')->count();

        return $new > 0 ? (string) $new : null;
    }

    public static function getNavigationBadgeTooltip(): ?string
    {
        return 'New, not yet contacted';
    }

    public static function statusColor(string $status): string
    {
        return match ($status) {
            'new' => 'danger',
            'contacted', 'in_progress' => 'warning',
            'won' => 'success',
            default => 'gray',
        };
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Enquiry')
                ->columns(2)
                ->columnSpan(2)
                ->schema([
                    TextEntry::make('reference')->label('Project No.')->prefix('#'),
                    TextEntry::make('status')->badge()
                        ->formatStateUsing(fn (string $state) => Enquiry::STATUSES[$state] ?? $state)
                        ->color(fn (string $state) => static::statusColor($state)),
                    TextEntry::make('name'),
                    TextEntry::make('email')->copyable()->url(fn (Enquiry $record) => "mailto:{$record->email}"),
                    TextEntry::make('phone')->placeholder('Not given')->copyable()
                        ->url(fn (Enquiry $record) => $record->phone ? 'tel:'.preg_replace('/[^\d+]/', '', $record->phone) : null),
                    TextEntry::make('created_at')->label('Received')->since()->dateTimeTooltip(),
                    TextEntry::make('message')->label('What they’re making')->columnSpanFull()->prose(),
                ]),
            Section::make('Signature')
                ->columnSpan(1)
                ->schema([
                    ImageEntry::make('signature_path')->hiddenLabel()
                        ->state(fn (Enquiry $record) => $record->signature_path ? route('enquiries.signature', $record) : null)
                        ->imageWidth('100%')->imageHeight('auto')
                        ->placeholder('Sent without a signature'),
                    TextEntry::make('ip')->label('IP address')->color('gray')->placeholder('—'),
                    TextEntry::make('user_agent')->label('Browser')->color('gray')->limit(80)->placeholder('—'),
                ]),
        ])->columns(3);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('id')->label('No.')->formatStateUsing(fn (Enquiry $record) => '#'.$record->reference)->sortable(),
                TextColumn::make('name')->weight('bold')->searchable()->description(fn (Enquiry $record) => $record->email),
                TextColumn::make('message')->limit(60)->color('gray')->searchable(),
                SelectColumn::make('status')->options(Enquiry::STATUSES)->selectablePlaceholder(false),
                TextColumn::make('created_at')->label('Received')->since()->dateTimeTooltip()->sortable(),
            ])
            ->filters([SelectFilter::make('status')->options(Enquiry::STATUSES)])
            ->recordActions([ViewAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListEnquiries::route('/'),
            'view' => ViewEnquiry::route('/{record}'),
        ];
    }
}
