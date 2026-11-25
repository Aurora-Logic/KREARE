<section class="sec on-white">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow><h2 class="h1 title split">{{ str_replace('{count}', ucfirst(\Illuminate\Support\Number::spell($disciplines->count())), $x['title']) }}</h2></div>
      @if ($x['note'])<span class="note tr rv d2">@br($x['note'])<x-arrow-down style="width:30px;height:60px;left:-42px;top:26px" /></span>@endif
    </div>
    <ol class="disc">
      @foreach ($disciplines as $d)
        <li @class(['rv', 'd1' => $loop->even])><small>{{ sprintf('%02d', $loop->iteration) }}</small><span>{{ $d->title }}</span>@if ($d->aside)<em>{{ $d->aside }}</em>@endif</li>
      @endforeach
    </ol>
  </div>
</section>
