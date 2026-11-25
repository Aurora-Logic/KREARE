{{-- Words joined by the brand's ×, with a line break allowed after each one. --}}
@props(['words'])
{!! collect($words)->map(fn ($w) => e($w))->implode('<span class="x">×</span><wbr>') !!}
