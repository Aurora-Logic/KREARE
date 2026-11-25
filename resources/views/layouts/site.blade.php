<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $seo['title'] }}</title>
<meta name="description" content="{{ $seo['description'] }}">
@unless ($seo['index'])<meta name="robots" content="noindex, nofollow">@endunless
<meta name="theme-color" content="#8C1919">
<link rel="canonical" href="{{ url('/') }}">
<meta property="og:type" content="website">
<meta property="og:url" content="{{ url('/') }}">
<meta property="og:site_name" content="KREARE">
<meta property="og:title" content="{{ $seo['shareTitle'] }}">
<meta property="og:description" content="{{ $seo['shareDescription'] }}">
<meta property="og:image" content="{{ $seo['shareImage'] }}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{ $seo['shareTitle'] }}">
<meta name="twitter:description" content="{{ $seo['shareDescription'] }}">
<meta name="twitter:image" content="{{ $seo['shareImage'] }}">
<meta name="csrf-token" content="{{ csrf_token() }}">
<link rel="icon" href="{{ $seo['favicon'] }}">
<link rel="apple-touch-icon" href="{{ $seo['favicon'] }}">
{{-- JSON_HEX_TAG keeps admin-entered text from closing the script element. --}}
<script type="application/ld+json">{!! json_encode($seo['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) !!}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Nanum+Pen+Script&family=Mrs+Saint+Delafield&display=swap" rel="stylesheet">
@vite(['resources/css/app.css', 'resources/js/app.js'])
{{-- Without JS the reveal animations never fire, so show everything as-is. --}}
<noscript><style>
.loader,.cur,.cur-ring{display:none}
.rv,.split .w>span,.hero h1 .w>span{opacity:1!important;transform:none!important}
.pad .done{opacity:1;pointer-events:auto}
body.lock{overflow:auto}
</style></noscript>
</head>
<body class="lock">
<a class="skip" href="#who">Skip to content</a>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs>
</svg>

<div class="loader" id="loader" aria-hidden="true">
  <div class="lm"><img src="{{ \App\Content\Media::url($s['logo_red']) }}" alt=""></div>
  <div class="ln">KREARE <span class="ll"><i id="lbar"></i></span> <b id="lnum">0</b></div>
  <div class="lmsg" id="lmsg" data-msgs="{{ json_encode($c['header']['loaderMessages']) }}">{{ $c['header']['loaderMessages'][0] ?? '' }}</div>
</div>
<div class="prog" id="prog"></div>
<div class="cur" id="cur"></div>
<div class="cur-ring" id="ring"><span id="ringT">VIEW</span></div>

@php
    $h = $c['header'];
@endphp

<nav class="nav" id="nav" aria-label="Main">
  <a href="#top" class="brand" aria-label="KREARE home"><img src="{{ $logo }}" alt=""><b>KREARE</b></a>
  <ul id="navl">
    @foreach ($nav as $id => $text)
      <li><a href="#{{ $id }}">{{ $text }}</a></li>
    @endforeach
  </ul>
  <div class="nav-r">
    <span class="clock"><i></i>{{ $h['clockCity'] }} <span id="time">--:--</span></span>
    <a class="pill" href="#contact">{{ $h['navCta'] }}</a>
  </div>
  <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
</nav>
{{-- Same destinations as the desktop nav, plus Contact, so mobile visitors can reach Founder too. --}}
<div class="menu" id="menu">
  @foreach ($nav + ['contact' => $h['navContact']] as $id => $text)
    <a class="big" href="#{{ $id }}">{{ $text }}</a>
  @endforeach
  <div class="meta">{{ $s['phone'] }}<br>{{ $s['email'] }}<br>{{ '@'.$s['instagram'] }}</div>
</div>

<main>
@yield('content')
</main>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Talent photo">
  <button class="lbx" id="lbx">Close</button>
  <button class="lbn prev" id="lbp" aria-label="Previous">←</button>
  <img id="lbi" src="" alt="">
  <button class="lbn next" id="lbn" aria-label="Next">→</button>
  <div class="c" id="lbc"></div>
</div>

@php $f = $c['footer']; @endphp
<footer>
  <img class="crop" src="{{ \App\Content\Media::url($s['logo_red']) }}" alt="" aria-hidden="true" loading="lazy">
  <div class="foot-big">
    @if ($f['note'])<p class="note w rv tl">@br($f['note'])</p>@endif
    <p class="disp rv">{{ $f['statement'] }}<span class="dot">.</span></p>
    <div class="rv d2 sig-wrap"><span class="sig">{{ $f['signature'] }}</span></div>
  </div>
  <nav class="flinks" aria-label="Footer">
    @foreach ($nav + ($show['faq'] ? ['faq' => $h['navFaq']] : []) as $id => $text)
      <a href="#{{ $id }}">{{ $text }}</a>
    @endforeach
    <a href="https://instagram.com/{{ $s['instagram'] }}" target="_blank" rel="noopener">Instagram ↗</a>
  </nav>
  <div class="foot"><span class="wm">KREARE</span><span>{{ $f['tagline'] }}</span><span>© {{ now()->year }} {{ $f['copyright'] }}</span><button class="top-btn" id="topb">Back to top ↑</button></div>
</footer>
</body>
</html>
