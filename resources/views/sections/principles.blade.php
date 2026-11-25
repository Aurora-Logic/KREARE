<section class="sec why on-red glow-black">
  <div class="meet" data-a="0.05,0.15,0.95,0.9" data-b="0.7,0,0.35,1"></div>
  <div class="wrap">
    <div class="why-top">
      <div><x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow><h2 class="disp title split">{{ $x['title'] }}</h2></div>
      <p class="rv">{{ $x['intro'] }}@if ($x['note'])<br><span class="note tr">{{ $x['note'] }}<x-arrow-down style="width:30px;height:60px;right:-36px;top:14px" /></span>@endif</p>
    </div>
    <div class="why-grid">
      @foreach ($x['cards'] as $i => $card)
        <div @class(['wc', 'rv', 'd'.($i % 4) => $i % 4 > 0])><span class="n">{{ sprintf('%02d', $i + 1) }}</span><div><h3>{{ $card['title'] }}</h3><p>{{ $card['body'] }}</p>@if (filled($card['aside'] ?? null))<span class="fine">{{ $card['aside'] }}</span>@endif</div></div>
      @endforeach
    </div>
  </div>
</section>
