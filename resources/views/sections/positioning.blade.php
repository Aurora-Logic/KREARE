@php
    [$first, $rest] = array_pad(preg_split('/\s+/', trim($x['headline']), 2), 2, '');
    $roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
@endphp
<section class="sec pos on-white">
  <div class="peb-edge" aria-hidden="true"><i class="pb"></i><i class="pb"></i><i class="pb"></i><i class="pb"></i></div>
  <div class="wrap">
    <x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow>
    <h2 class="h1 statement rv"><span class="circ">{{ $first }}<svg class="dd" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M104 8 C 44 2, 6 20, 8 42 C 10 68, 72 78, 124 72 C 176 66, 198 46, 192 28 C 186 10, 136 2, 70 10"/></svg></span> {{ $rest }}</h2>
    @if ($x['note'])<span class="note tl rv d2 lead-note">{{ $x['note'] }}<svg class="dd" style="left:0;bottom:-14px;width:100%;height:14px" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 12 C 30 4, 50 18, 80 10 S 130 4, 160 12 S 190 14, 197 6"/></svg></span>@endif
    <div class="pos-grid">
      @foreach ($x['pillars'] as $i => $p)
        <div @class(['rv', 'd'.$i => $i > 0])><span class="num">{{ $roman[$i] ?? $i + 1 }}</span><h3>{{ $p['title'] }}</h3><p>{{ $p['body'] }}</p></div>
      @endforeach
    </div>
  </div>
</section>
