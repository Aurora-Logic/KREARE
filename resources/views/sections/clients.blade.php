<section class="sec on-white" id="clients">
  <div class="wrap">
    <div class="head">
      <div><x-eyebrow num="07">Clients</x-eyebrow><h2 class="h1 title split">Brands we've worked with.</h2></div>
      <p class="rv">Beauty, eyewear, fine jewellery and lifestyle names that trust us with how they meet the world.</p>
    </div>
    <div class="brands">
      @foreach ($clients as $client)
        @php $delay = $loop->index % 4; @endphp
        <div @class(['rv', 'd'.$delay => $delay > 0])>
          @if ($client->url)
            <a href="{{ $client->url }}" target="_blank" rel="noopener"><img src="{{ $client->logo_url }}" alt="{{ $client->name }}" loading="lazy"></a>
          @else
            <img src="{{ $client->logo_url }}" alt="{{ $client->name }}" loading="lazy">
          @endif
        </div>
      @endforeach
    </div>
    <div class="more"><a href="#contact" class="note tr rv">your logo here next? →</a></div>
  </div>
</section>
