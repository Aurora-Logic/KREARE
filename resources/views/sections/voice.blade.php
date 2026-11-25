@php
    $voice = [
        ["Let's make something nobody has seen yet.", 'We leverage synergies to maximise engagement.'],
        ["Here's the idea. Here's why it works.", 'Our holistic 360° solutions deliver best-in-class results.'],
        ["Let's build this together.", 'Our team will execute your deliverables.'],
    ];
@endphp
<section class="sec on-white">
  <div class="wrap">
    <x-eyebrow num="11">How we talk</x-eyebrow>
    <h2 class="traits rv">Human<span class="x">×</span><wbr>Bold<span class="x">×</span><wbr>Collaborative<span class="x">×</span><wbr>Restless</h2>
    <div class="traits-note"><span class="note tr rv">we'd rather be weird than boring.</span></div>
    <div class="voice-grid">
      <span class="label">We say</span><span class="label">We don't say</span>
      @foreach ($voice as [$say, $not])
        <div class="say rv">“{{ $say }}”</div><div class="not rv d1"><span class="scrib">“{{ $not }}”<svg class="dd" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 18 C 40 8, 80 24, 120 14 S 200 6, 240 16 S 288 22, 298 10"/></svg></span></div>
      @endforeach
    </div>
  </div>
</section>
