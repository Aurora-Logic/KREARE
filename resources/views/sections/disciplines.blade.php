<section class="sec on-white">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow num="05">Disciplines</x-eyebrow><h2 class="h1 title split">{{ ucfirst(\Illuminate\Support\Number::spell($disciplines->count())) }} disciplines. One team.</h2></div>
      <span class="note tr rv d2">all under one roof.<br>(it's a big roof.)<x-arrow-down style="width:30px;height:60px;left:-42px;top:26px" /></span>
    </div>
    <ol class="disc">
      @foreach ($disciplines as $d)
        <li @class(['rv', 'd1' => $loop->even])><small>{{ sprintf('%02d', $loop->iteration) }}</small><span>{{ $d->title }}</span>@if ($d->aside)<em>{{ $d->aside }}</em>@endif</li>
      @endforeach
    </ol>
  </div>
</section>
