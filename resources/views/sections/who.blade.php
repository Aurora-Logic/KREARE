<section class="sec who on-dark" id="who">
  <div class="wrap">
    <x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow>
    {{-- The brand name keeps its spaced capitals wherever the editor puts it. --}}
    <h2 class="big" id="mf">{!! preg_replace('/\bKREARE\b/', '<b>KREARE</b>', e($x['headline'])) !!}</h2>
    <div class="who-row">
      <p class="rv">{{ $x['body'] }}</p>
      <div class="pair rv d1"><x-joined :words="$x['pair']" /></div>
    </div>
    <div class="stats">
      <div class="rv"><b data-count="{{ $x['stat1Value'] }}" data-suf="{{ $x['stat1Suffix'] }}">0{{ $x['stat1Suffix'] }}</b><small>{{ $x['stat1Label'] }}</small></div>
      <div class="rv d1"><b data-count="{{ $disciplines->count() }}">0</b><small>{{ $x['disciplinesLabel'] }}</small></div>
      <div class="rv d3 chai"><b id="chai">0</b><small>{{ $x['chaiLabel'] }}</small></div>
      <div class="rv d2 team"><b data-count="{{ $x['teamValue'] }}">0</b><small>{{ $x['teamLabel'] }}</small>@if ($x['teamNote'])<span class="note tl">@br($x['teamNote'])</span>@endif</div>
    </div>
  </div>
</section>
