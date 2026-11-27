{{-- Words joined by the brand's ×, spaced so a line can break on either side of it. --}}
@props(['words'])
{!! collect($words)->map(fn ($w) => e($w))->implode(' <span class="x">×</span> ') !!}
