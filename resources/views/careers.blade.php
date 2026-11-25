@extends('layouts.site')

@section('content')
@php $applied = session('applied'); @endphp

<header class="sec careers-hero glow-red on-dark" id="careers">
  <div class="meet" data-a="0,0.8,1,0.3" data-b="0.3,0,0.7,1"></div>
  <div class="wrap">
    <span class="label">{{ $x['eyebrow'] }}</span>
    <h1 class="disp statement split">{{ $x['title'] }}</h1>
    <p class="careers-lead rv">{{ $x['intro'] }}</p>
    <div class="careers-cta rv d1">
      <a class="pill fill" href="#roles">{{ $x['rolesTitle'] }} ↓</a>
      @if ($x['note'])<span class="note tl">{{ $x['note'] }}</span>@endif
    </div>
  </div>
</header>

@if ($x['perks'])
<section class="sec why on-red glow-black" aria-labelledby="perks-title">
  <div class="wrap">
    <div class="why-top">
      <div><h2 class="disp title split" id="perks-title">{{ $x['perksTitle'] }}</h2></div>
    </div>
    <div class="why-grid">
      @foreach ($x['perks'] as $i => $perk)
        <div @class(['wc', 'rv', 'd'.($i % 4) => $i % 4 > 0])><span class="n">{{ sprintf('%02d', $i + 1) }}</span><div><h3>{{ $perk['title'] }}</h3><p>{{ $perk['body'] }}</p>@if (filled($perk['aside'] ?? null))<span class="fine">{{ $perk['aside'] }}</span>@endif</div></div>
      @endforeach
    </div>
  </div>
</section>
@endif

<section class="sec on-white" id="roles">
  <div class="wrap">
    <div class="head">
      <div><h2 class="h1 title split">{{ $x['rolesTitle'] }}</h2></div>
      @if ($openings->isNotEmpty())<p class="rv">{{ $openings->count() }} {{ \Illuminate\Support\Str::plural('role', $openings->count()) }} open. Tap one to read more.</p>@endif
    </div>
    @if ($openings->isEmpty())
      <div class="roles-empty rv">
        <p class="h2">{{ $x['emptyTitle'] }}</p>
        <p>{{ $x['emptyBody'] }}</p>
        <a class="pill" href="#apply">{{ $x['formTitle'] }} →</a>
      </div>
    @else
      <ul class="faq roles" id="faqL">
        @foreach ($openings as $o)
          <li id="role-{{ $o->id }}">
            <h3><button aria-expanded="false" aria-controls="role-body-{{ $o->id }}"><span class="role-t">{{ $o->title }}<small>{{ collect([$o->team, $o->typeLabel(), $o->location])->filter()->implode(' · ') }}</small></span><i aria-hidden="true"></i></button></h3>
            <div class="a" id="role-body-{{ $o->id }}"><div>
              <p class="role-sum">{{ $o->summary }}</p>
              <p>@br($o->description)</p>
              <a class="pill role-apply" href="#apply" data-role="{{ $o->id }}">Apply for this role →</a>
            </div></div>
          </li>
        @endforeach
      </ul>
    @endif
  </div>
</section>

<section class="cta glow-red" id="apply">
  <div class="meet" data-a="0,0.85,1,0.2" data-b="0.25,0,0.6,1"></div>
  <div class="wrap">
    <div class="cta-grid">
      <div>
        <span class="label">{{ $x['eyebrow'] }}</span>
        <h2 class="rv apply-title">{{ $x['formTitle'] }}</h2>
        <p class="lead rv d1">{{ $x['formLead'] }}</p>
      </div>
      <div @class(['apply-card', 'rv', 'd1', 'thanked' => $applied]) id="applyCard">
        <form class="ef" id="af" method="post" action="{{ \App\Content\Site::formUrl('apply') }}" novalidate>
          @csrf
          <div class="hp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
          <div class="full">
            <label for="af-role">Role</label>
            <select id="af-role" name="opening_id">
              <option value="">General application</option>
              @foreach ($openings as $o)
                <option value="{{ $o->id }}" @selected((string) old('opening_id') === (string) $o->id)>{{ $o->title }}</option>
              @endforeach
            </select>
            <span class="err" data-for="opening_id">@error('opening_id'){{ $message }}@enderror</span>
          </div>
          <div>
            <label for="af-name">Name</label>
            <input id="af-name" name="name" autocomplete="name" required maxlength="120" value="{{ old('name') }}" placeholder="Your name">
            <span class="err" data-for="name">@error('name'){{ $message }}@enderror</span>
          </div>
          <div>
            <label for="af-email">Email</label>
            <input id="af-email" name="email" type="email" autocomplete="email" required maxlength="190" value="{{ old('email') }}" placeholder="you@studio.com">
            <span class="err" data-for="email">@error('email'){{ $message }}@enderror</span>
          </div>
          <div>
            <label for="af-phone">Phone <small>(optional)</small></label>
            <input id="af-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" value="{{ old('phone') }}" placeholder="+91">
            <span class="err" data-for="phone">@error('phone'){{ $message }}@enderror</span>
          </div>
          <div>
            <label for="af-work">Your work <small>(link, optional)</small></label>
            <input id="af-work" name="portfolio_url" type="url" inputmode="url" maxlength="500" value="{{ old('portfolio_url') }}" placeholder="https://">
            <span class="err" data-for="portfolio_url">@error('portfolio_url'){{ $message }}@enderror</span>
          </div>
          <div class="full">
            <label for="af-message">About you</label>
            <textarea id="af-message" name="message" rows="4" required maxlength="3000" placeholder="What you make, what you want to make next, and why here.">{{ old('message') }}</textarea>
            <span class="err" data-for="message">@error('message'){{ $message }}@enderror</span>
          </div>
          <div class="ferr" id="aferr" role="alert"></div>
          <div class="ef-bot">
            <span class="note w">made by a human, read by one.</span>
            <button type="submit" class="send" id="afsend">Send application →</button>
          </div>
        </form>
        <div class="thanks" role="status">
          <div class="note w ty">{{ $x['thanksTitle'] }}</div>
          <p>{{ $x['thanksBody'] }}</p>
          <p>{{ $s['email'] }}</p>
        </div>
      </div>
    </div>
  </div>
</section>
@endsection
