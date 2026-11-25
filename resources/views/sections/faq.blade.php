<section class="sec on-white" id="faq">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow :num="$n">{{ $x['eyebrow'] }}</x-eyebrow><h2 class="h1 title split">{{ $x['title'] }}</h2></div>
      @if ($x['note'])<span class="note tr rv d2">@br($x['note'])</span>@endif
    </div>
    <ul class="faq" id="faqL">
      @foreach ($faqs as $faq)
        <li>
          <h3><button aria-expanded="false" aria-controls="faq-{{ $faq->id }}">{{ $faq->question }}<i aria-hidden="true"></i></button></h3>
          <div class="a" id="faq-{{ $faq->id }}"><div><p>{{ $faq->answer }}</p>@if ($faq->note)<span class="note">{{ $faq->note }}</span>@endif</div></div>
        </li>
      @endforeach
    </ul>
  </div>
</section>
