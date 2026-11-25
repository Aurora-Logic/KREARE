<section class="sec bxt on-red" id="talent">
  <div class="meet" data-a="0,0.3,1,0.75" data-b="0.62,0,0.48,1"></div>
  <div class="wrap">
    <x-eyebrow num="06">Talent</x-eyebrow>
    <h2 class="rv">Brands <span class="x">×</span><span class="t">Talent</span></h2>
    <p class="intro rv d1">We bring brands and talent together to create what neither could create alone.</p>
    <span class="note tl rv d2">real faces. real stories.<br>zero stock photos.<x-arrow-down style="width:34px;height:70px;right:-48px;top:18px" /></span>
  </div>
  {{-- One set per row is rendered here; the script repeats it to fill the screen for the endless drift. --}}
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
  <div class="wrap bxt-cap">
    <p class="rv">Actors, creators, musicians and on-screen personalities we've cast, directed and produced with.</p>
    <a href="#contact" class="pill rv d1">Work with our talent →</a>
  </div>
</section>

<div class="ticker alt" aria-hidden="true"><div class="track" id="tk2">
  @foreach ([1, 2] as $_)
    <span>no jargon</span><span>no templates</span><span>no "let's circle back"</span><span>no stock photos</span><span>no boring</span><span>just ideas that make you go "wait, what?"</span>
  @endforeach
</div></div>
