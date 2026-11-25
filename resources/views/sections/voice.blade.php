<section class="sec on-white">
  <div class="wrap">
    <x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow>
    <h2 class="traits rv"><x-joined :words="$x['traits']" /></h2>
    @if ($x['note'])<div class="traits-note"><span class="note tr rv">{{ $x['note'] }}</span></div>@endif
    <div class="voice-grid">
      <span class="label">{{ $x['sayLabel'] }}</span><span class="label">{{ $x['notLabel'] }}</span>
      @foreach ($x['pairs'] as $pair)
        <div class="say rv">“{{ $pair['say'] }}”</div><div class="not rv d1"><span class="scrib">“{{ $pair['not'] }}”<svg class="dd" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 18 C 40 8, 80 24, 120 14 S 200 6, 240 16 S 288 22, 298 10"/></svg></span></div>
      @endforeach
    </div>
  </div>
</section>
