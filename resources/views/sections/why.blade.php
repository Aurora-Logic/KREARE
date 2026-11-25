@php
    $principles = [
        ['Curiosity first', 'We look at every launch the way no one has yet.', 'we will ask "why?" at least five times. sorry, not sorry.'],
        ['One team, start to finish', 'Idea, shoot, edit and rollout, under one roof.', 'no "that\'s another department." there is no other department.'],
        ['An eye for now', "Modern visuals made for how today's audience scrolls and stops.", "we've watched more reels than we'd like to admit. for research."],
        ['Built to scale', "From a single launch to a brand's whole creative year.", 'one post or one whole year. same energy.'],
    ];
@endphp
<section class="sec why on-red glow-black">
  <div class="meet" data-a="0.05,0.15,0.95,0.9" data-b="0.7,0,0.35,1"></div>
  <div class="wrap">
    <div class="why-top">
      <div><x-eyebrow num="03">Principles</x-eyebrow><h2 class="disp title split">Why KREARE</h2></div>
      <p class="rv">Four things we never trade away, on any brief.<br><span class="note tr">pick a favourite<x-arrow-down style="width:30px;height:60px;right:-36px;top:14px" /></span></p>
    </div>
    <div class="why-grid">
      @foreach ($principles as $i => [$title, $body, $fine])
        <div @class(['wc', 'rv', 'd'.$i => $i > 0])><span class="n">{{ sprintf('%02d', $i + 1) }}</span><div><h3>{{ $title }}</h3><p>{{ $body }}</p><span class="fine">{{ $fine }}</span></div></div>
      @endforeach
    </div>
  </div>
</section>
