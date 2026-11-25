@extends('layouts.site')

@section('content')
    @include('sections.hero')
    @foreach (['who', 'positioning', 'principles', 'services', 'disciplines', 'talent', 'clients', 'vision', 'founder', 'voice', 'faq', 'contact'] as $key)
        @if ($show[$key])
            @include('sections.'.$key, ['x' => $c[$key], 'n' => $num[$key] ?? null])
        @endif
    @endforeach
@endsection
