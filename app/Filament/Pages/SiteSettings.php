<?php

namespace App\Filament\Pages;

use App\Models\Setting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

/**
 * @property-read Schema $form
 */
class SiteSettings extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 9;

    protected static ?string $title = 'Site settings';

    /** @var array<string, mixed> */
    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(Setting::allValues());
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->statePath('data')
            ->components([
                Section::make('Contact')
                    ->description('Shown in the contact section, the mobile menu and the footer.')
                    ->columns(2)
                    ->schema([
                        TextInput::make('email')->label('Public email')->email()->required(),
                        TextInput::make('phone')->required()->maxLength(40),
                        TextInput::make('instagram')->label('Instagram handle')->prefix('@')->required()
                            ->regex('/^[A-Za-z0-9._]{1,30}$/')
                            ->dehydrateStateUsing(fn (?string $state) => ltrim((string) $state, '@')),
                        TextInput::make('notify_email')->label('Send new enquiries to')->email()->required()
                            ->helperText('Can differ from the public address.'),
                        Textarea::make('address')->label('Studio address')->required()->rows(2)->columnSpanFull(),
                    ]),
                Section::make('Founder')
                    ->description('“10 × Founder” on the homepage.')
                    ->schema([
                        TextInput::make('founder_name')->label('Name')->required()->maxLength(40)
                            ->helperText('Also used for the handwritten signature.'),
                        Textarea::make('founder_bio')->label('Bio')->required()->rows(4)->maxLength(700),
                        Textarea::make('founder_quote')->label('Pull quote')->required()->rows(2)->maxLength(200)
                            ->helperText('Without quotation marks; they are added for you.'),
                    ]),
            ]);
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])
                ->id('form')
                ->livewireSubmitHandler('save')
                ->footer([
                    Actions::make([Action::make('save')->label('Save changes')->submit('save')->keyBindings(['mod+s'])]),
                ]),
        ]);
    }

    public function save(): void
    {
        Setting::put($this->form->getState());

        Notification::make()->title('Saved. The website is updated.')->success()->send();
    }
}
