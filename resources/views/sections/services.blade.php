<section class="sec on-dark" id="services">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow><h2 class="disp title split">{{ $x['title'] }}</h2></div>
      <p class="rv">{{ $x['intro'] }}@if ($x['note'])<br><span class="note tl below">{{ $x['note'] }}</span>@endif</p>
    </div>
    <p class="make rv">{{ $x['rotatorPrefix'] }} <span class="rot" id="rot" data-words="{{ json_encode($x['rotatorWords']) }}"><b>{{ $x['rotatorWords'][0] ?? '' }}</b></span></p>
    <ul class="svc-list" id="svc">
      @foreach ($services as $service)
        <li><span class="n">{{ sprintf('%02d', $loop->iteration) }}</span><h3 class="disp">{{ $service->title }}</h3><div><p>{{ $service->description }}</p>@if ($service->aside)<span class="aside">{{ $service->aside }}</span>@endif<div class="tags">@foreach ($service->tags ?? [] as $tag)<span>{{ $tag }}</span>@endforeach</div></div><span class="ar" aria-hidden="true">→</span></li>
      @endforeach
    </ul>
  </div>
</section>
