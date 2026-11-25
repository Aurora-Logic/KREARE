<?php

namespace App\Mail;

use App\Models\Enquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Attachment;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewEnquiry extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Enquiry $enquiry) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->enquiry->email, $this->enquiry->name)],
            subject: $this->enquiry->isApplication()
                ? "Application for {$this->enquiry->role} from {$this->enquiry->name}"
                : "New enquiry #{$this->enquiry->reference} from {$this->enquiry->name}",
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.new-enquiry');
    }

    public function attachments(): array
    {
        return $this->enquiry->signature_path
            ? [Attachment::fromStorageDisk('local', $this->enquiry->signature_path)->as('signature.png')->withMime('image/png')]
            : [];
    }
}
