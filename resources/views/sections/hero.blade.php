<header class="hero" id="top">
  <canvas id="fp" aria-hidden="true"></canvas>
  <div class="hero-c">
    <div class="mark"><img src="{{ asset('img/mark.png') }}" alt="KREARE" width="445" height="350"></div>
    <h1 class="disp" aria-label="CREATED BY HUMANS.">
      <span class="w"><span style="animation-delay:1.3s">CREATED</span></span>
      <span class="w"><span style="animation-delay:1.45s">BY</span></span>
      <span class="w"><span style="animation-delay:1.6s">HUMANS.</span></span>
    </h1>
    <p class="sub">Content · Branding · Production</p>
  </div>
  <p class="hero-note"><span class="note w tl">go on, touch it.</span></p>
  <div class="hero-scrawl" id="scrawl"><span class="note w tr">made by people,<br>not presets<svg class="dd" style="width:90px;height:45px;left:-96px;top:44px" viewBox="0 0 120 60" aria-hidden="true"><path pathLength="1" d="M115 8 C 80 2, 38 18, 14 48"/><path pathLength="1" d="M30 44 L14 48 L17 32"/></svg></span></div>
  <x-stamp href="#who" label="Scroll to content" />
</header>

{{-- The ticker repeats the disciplines, so it stays in sync with the admin list. --}}
<div class="ticker" aria-hidden="true"><div class="track" id="tk">
  @foreach ([1, 2] as $_)
    @foreach ($disciplines as $d)<span>{{ $d->title }}</span>@endforeach
  @endforeach
</div></div>
