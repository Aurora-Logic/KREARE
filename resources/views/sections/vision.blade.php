<section class="sec vision glow-red">
  <h2 class="sr">{{ $x['visionEyebrow'] }} and {{ \Illuminate\Support\Str::lower($x['missionEyebrow']) }}</h2>
  <div class="pebbles" id="pebbles" aria-hidden="true"><i class="pb"></i><i class="pb"></i><i class="pb"></i><i class="pb"></i></div>
  <div class="wrap vm">
    <div class="rv"><x-eyebrow :num="$n">{{ $x['visionEyebrow'] }}</x-eyebrow><h3 class="disp">{{ $x['visionTitle'] }}</h3><p>{{ $x['visionBody'] }}</p></div>
    <div class="rv d2"><x-eyebrow :num="$n + 1">{{ $x['missionEyebrow'] }}</x-eyebrow><h3 class="disp">{{ $x['missionTitle'] }}</h3><p>{{ $x['missionBody'] }}</p></div>
  </div>
</section>
