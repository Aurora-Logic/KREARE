@php
    $sent = session('enquiry_ref');
    // A no-JS submission that failed validation comes back here with the form open.
    $formOpen = $sent || $errors->any();
@endphp
<section class="cta glow-red" id="contact">
  <div class="meet" data-a="0,0.85,1,0.2" data-b="0.25,0,0.6,1"></div>
  <div class="wrap">
    <div class="cta-grid">
      <div>
        <x-eyebrow num="13">Contact</x-eyebrow>
        <h2 class="rv">KREARE <span class="x">×</span><br><span class="rot" id="rot2"><b>You</b></span></h2>
        <p class="sub-h rv">Every great idea starts where two lines meet.</p>
        <p class="lead rv d1">Ours starts with a signature. Leave yours, and we'll take it from there.</p>
        <span class="note tr rv d2 pad-arrow">yes, with your finger.<br>we're old-school like that.<svg class="dd" style="width:100px;height:50px;right:-124px;top:8px" viewBox="0 0 120 60" aria-hidden="true"><path pathLength="1" d="M5 8 C 40 2, 82 18, 106 48"/><path pathLength="1" d="M90 44 L106 48 L103 32"/></svg></span>
      </div>
      <div @class(['pad', 'rv', 'd1', 'signed' => $formOpen, 'sent' => $formOpen, 'thanked' => $sent]) id="pad">
        <x-stamp href="#top" label="Back to top" filled />
        <div class="pad-top"><span>Project No. <span id="pno">{{ $sent ?? sprintf('%03d', random_int(100, 999)) }}</span></span><span>CREATED BY HUMANS.</span></div>
        <canvas id="sig" aria-label="Signature pad"></canvas>
        <div class="hint" aria-hidden="true">sign here</div>
        <div class="pad-bot"><span class="sx" aria-hidden="true">×</span><div class="lab-row"><button type="button" id="clr">Clear</button><button type="button" class="go" id="send">Let's create →</button></div></div>

        <div class="done" id="done">
          <p class="hi">Welcome, human.</p>
          <p class="hi-sub">(robots can't sign like that. we checked.) now tell us what you're making:</p>
          <form class="ef" id="ef" method="post" action="{{ route('enquiries.store') }}" novalidate>
            @csrf
            <input type="hidden" name="signature" id="sigdata">
            <div class="hp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
            <div>
              <label for="ef-name">Name</label>
              <input id="ef-name" name="name" autocomplete="name" required maxlength="120" value="{{ old('name') }}" placeholder="Your name">
              <span class="err" data-for="name">@error('name'){{ $message }}@enderror</span>
            </div>
            <div>
              <label for="ef-email">Email</label>
              <input id="ef-email" name="email" type="email" autocomplete="email" required maxlength="190" value="{{ old('email') }}" placeholder="you@brand.com">
              <span class="err" data-for="email">@error('email'){{ $message }}@enderror</span>
            </div>
            <div class="full">
              <label for="ef-phone">Phone <small>(optional)</small></label>
              <input id="ef-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" value="{{ old('phone') }}" placeholder="+91">
              <span class="err" data-for="phone">@error('phone'){{ $message }}@enderror</span>
            </div>
            <div class="full">
              <label for="ef-message">What are you making?</label>
              <textarea id="ef-message" name="message" rows="3" required maxlength="3000" placeholder="A launch, a brand, an artist, a wild idea…">{{ old('message') }}</textarea>
              <span class="err" data-for="message">@error('message'){{ $message }}@enderror</span>
            </div>
            <div class="ferr" id="ferr" role="alert"></div>
            <div class="ef-bot">
              <button type="button" class="back" id="resign">← Sign again</button>
              <button type="submit" class="send" id="efsend">Send it →</button>
            </div>
          </form>
          <div class="thanks" role="status">
            <div class="note w ty">Got it. Thank you.</div>
            <p>Project No. <span id="ref">{{ $sent }}</span> is on our desk. We'll write back soon. Can't wait?</p>
            <b>{{ $s['email'] }}</b>
            <p>{{ $s['phone'] }}</p>
            <button type="button" class="copy" id="copy" data-email="{{ $s['email'] }}">Copy email</button>
          </div>
        </div>
      </div>
    </div>
    <div class="contact">
      <div class="rv"><small>Phone</small><a href="tel:{{ preg_replace('/[^\d+]/', '', $s['phone']) }}">{{ $s['phone'] }}</a></div>
      <div class="rv d1"><small>Email</small><a href="mailto:{{ $s['email'] }}">{{ $s['email'] }}</a></div>
      <div class="rv d2"><small>Instagram</small><a href="https://instagram.com/{{ $s['instagram'] }}" target="_blank" rel="noopener">{{ '@'.$s['instagram'] }}</a></div>
      <div class="rv d3"><small>Studio</small><address>{{ $s['address'] }}</address></div>
    </div>
  </div>
</section>
