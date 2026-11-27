<section class="sec on-white" id="clients">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow>{{ $x['eyebrow'] }}</x-eyebrow><h2 class="h1 title split">{{ $x['title'] }}</h2></div>
      <p class="rv">{{ $x['intro'] }}</p>
    </div>
    <div class="brands">
      @foreach ($clients as $client)
        @php $delay = $loop->index % 4; @endphp
        <div @class(['rv', 'd'.$delay => $delay > 0])>
          @if ($client->url)
            <a href="{{ $client->url }}" target="_blank" rel="noopener"><img src="{{ $client->logo_url }}" alt="{{ $client->name }}" loading="lazy"></a>
          @else
            <img src="{{ $client->logo_url }}" alt="{{ $client->name }}" loading="lazy">
          @endif
        </div>
      @endforeach
    </div>
    @if ($x['more'])<div class="more"><a href="#contact" class="note tl rv logo-next">{{ $x['more'] }}<svg class="dd" viewBox="0 0 120 40" aria-hidden="true"><path pathLength="1" d="M4 22 C 34 12, 70 30, 108 18"/><path pathLength="1" d="M94 8 L110 18 L96 30"/></svg></a></div>@endif
  </div>
</section>
