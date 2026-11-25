<x-mail::message>
@if ($enquiry->isApplication())
# Application: {{ $enquiry->role }}

**{{ $enquiry->name }}** applied through the careers page.
@else
# Project No. {{ $enquiry->reference }}

**{{ $enquiry->name }}** signed the card on the website.
@endif

- **Email:** {{ $enquiry->email }}
@if ($enquiry->phone)
- **Phone:** {{ $enquiry->phone }}
@endif
@if ($enquiry->portfolio_url)
- **Work:** {{ $enquiry->portfolio_url }}
@endif

**{{ $enquiry->isApplication() ? 'About them' : "What they're making" }}**

{{ $enquiry->message }}

<x-mail::button :url="url('/admin/enquiries/'.$enquiry->id)" color="error">
Open in admin
</x-mail::button>

Reply to this email to answer them directly.
</x-mail::message>
