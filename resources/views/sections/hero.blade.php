@php $x = $c['hero']; @endphp
<header class="hero" id="top">
  <canvas id="fp" aria-hidden="true"></canvas>
  <div class="hero-c">
    <div class="mark"><img src="{{ $logo }}" alt="KREARE"></div>
    <h1 class="disp" aria-label="{{ $x['title'] }}">
      @foreach (preg_split('/\s+/', trim($x['title'])) as $word)
      <span class="w"><span style="animation-delay:{{ 1.3 + $loop->index * 0.15 }}s">{{ $word }}</span></span>
      @endforeach
    </h1>
    <p class="sub">{{ $x['tagline'] }}</p>
  </div>
  @if ($x['note'])<p class="hero-note"><span class="note w tl">{{ $x['note'] }}</span></p>@endif
  @if ($x['scrawl'])<div class="hero-scrawl" id="scrawl"><span class="note w tr">@br($x['scrawl'])<svg class="dd" style="width:90px;height:45px;left:-96px;top:44px" viewBox="0 0 120 60" aria-hidden="true"><path pathLength="1" d="M115 8 C 80 2, 38 18, 14 48"/><path pathLength="1" d="M30 44 L14 48 L17 32"/></svg></span></div>@endif
  <x-stamp href="#who" label="Scroll to content" :text="$x['stamp']" :logo="$logo" />
</header>

{{-- The ticker repeats the disciplines, so it stays in sync with that list. --}}
<div class="ticker" aria-hidden="true"><div class="track" id="tk">
  @foreach ([1, 2] as $_)
    @foreach ($disciplines as $d)<span>{{ $d->title }}</span>@endforeach
  @endforeach
</div></div>
