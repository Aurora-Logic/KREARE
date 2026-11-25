<x-mail::message>
# Project No. {{ $enquiry->reference }}

**{{ $enquiry->name }}** signed the card on the website.

- **Email:** {{ $enquiry->email }}
@if ($enquiry->phone)
- **Phone:** {{ $enquiry->phone }}
@endif

**What they're making**

{{ $enquiry->message }}

<x-mail::button :url="url('/admin/enquiries/'.$enquiry->id)" color="error">
Open in admin
</x-mail::button>

Reply to this email to answer them directly.
</x-mail::message>
