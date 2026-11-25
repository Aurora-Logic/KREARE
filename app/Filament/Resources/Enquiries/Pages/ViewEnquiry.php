<?php

namespace App\Filament\Resources\Enquiries\Pages;

use App\Filament\Resources\Enquiries\EnquiryResource;
use App\Models\Enquiry;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Forms\Components\Select;
use Filament\Resources\Pages\ViewRecord;
use Filament\Support\Icons\Heroicon;

class ViewEnquiry extends ViewRecord
{
    protected static string $resource = EnquiryResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('reply')
                ->label('Reply by email')
                ->icon(Heroicon::OutlinedEnvelope)
                ->url(fn (Enquiry $record) => 'mailto:'.$record->email.'?subject='.rawurlencode("Re: Project No. {$record->reference} with KREARE")),
            Action::make('status')
                ->label('Change status')
                ->icon(Heroicon::OutlinedTag)
                ->color('gray')
                ->fillForm(fn (Enquiry $record) => ['status' => $record->status])
                ->schema([Select::make('status')->options(Enquiry::STATUSES)->required()])
                ->action(fn (Enquiry $record, array $data) => $record->update(['status' => $data['status']]))
                ->successNotificationTitle('Status updated'),
            DeleteAction::make(),
        ];
    }
}
