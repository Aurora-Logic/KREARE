<section class="sec on-dark" id="services">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow num="04">Services</x-eyebrow><h2 class="disp title split">What we do</h2></div>
      <p class="rv">Three kinds of partners. One goal: work people can't scroll past.<br><span class="note tl below">or all three, if you're greedy :)</span></p>
    </div>
    <p class="make rv">We make brands <span class="rot" id="rot"><b>the main character.</b></span></p>
    <ul class="svc-list" id="svc">
      @foreach ($services as $service)
        <li><span class="n">{{ sprintf('%02d', $loop->iteration) }}</span><h3 class="disp">{{ $service->title }}</h3><div><p>{{ $service->description }}</p>@if ($service->aside)<span class="aside">{{ $service->aside }}</span>@endif<div class="tags">@foreach ($service->tags ?? [] as $tag)<span>{{ $tag }}</span>@endforeach</div></div><span class="ar" aria-hidden="true">→</span></li>
      @endforeach
    </ul>
  </div>
</section>
