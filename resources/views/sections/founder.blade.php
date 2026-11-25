<section class="founder on-dark" id="founder">
  <div class="ph"><img id="fimg" src="{{ \App\Content\Media::url($x['photo']) }}" alt="{{ $x['photoAlt'] }}" loading="lazy">@if ($x['photoNote'])<span class="note w tr ph-note rv">@br($x['photoNote'])</span>@endif</div>
  <div class="txt">
    <x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow>
    <h2 class="disp title split">{{ $x['name'] }}</h2>
    <p class="rv">{{ $x['bio'] }}</p>
    <blockquote class="rv d1">“{{ $x['quote'] }}”<cite>{{ $x['cite'] }}</cite></blockquote>
    <div class="rv d2"><span class="sig">{{ $x['name'] }}</span></div>
  </div>
</section>
