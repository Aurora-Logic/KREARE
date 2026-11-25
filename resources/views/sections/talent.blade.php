<section class="sec bxt on-red" id="talent">
  <div class="meet" data-a="0,0.3,1,0.75" data-b="0.62,0,0.48,1"></div>
  <div class="wrap">
    <x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow>
    <h2 class="rv">{{ $x['titleLeft'] }} <span class="x">×</span><span class="t">{{ $x['titleRight'] }}</span></h2>
    <p class="intro rv d1">{{ $x['intro'] }}</p>
    @if ($x['note'])<span class="note tl rv d2">@br($x['note'])<x-arrow-down style="width:34px;height:70px;right:-48px;top:18px" /></span>@endif
  </div>
  {{-- One set per row is rendered here; the script repeats it to fill the screen for the endless drift. --}}
  @if ($talent->isNotEmpty())
  <div class="reel">
    @foreach ([1, 2] as $row)
      <div class="row" id="row{{ $row }}">
        @foreach ($talent as $i => $photo)
          @continue($photo->row !== $row)
          <figure data-i="{{ $i }}"><img src="{{ $photo->image_url }}" alt="{{ $photo->alt }}" draggable="false" loading="lazy"></figure>
        @endforeach
      </div>
    @endforeach
  </div>
  @endif
  <div class="wrap bxt-cap">
    <p class="rv">{{ $x['caption'] }}</p>
    <a href="#contact" class="pill rv d1">{{ $x['button'] }}</a>
  </div>
</section>

@if ($x['tickerPhrases'])
<div class="ticker alt" aria-hidden="true"><div class="track" id="tk2">
  @foreach ([1, 2] as $_)
    @foreach ($x['tickerPhrases'] as $phrase)<span>{{ $phrase }}</span>@endforeach
  @endforeach
</div></div>
@endif
