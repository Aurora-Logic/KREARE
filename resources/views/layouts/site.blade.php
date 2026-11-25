<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>KREARE — CREATED BY HUMANS.</title>
<meta name="description" content="KREARE brings brands, artists and creative possibilities together. A premium 360° media and marketing agency in Mumbai. Content · Branding · Production.">
<meta name="theme-color" content="#8C1919">
<link rel="canonical" href="{{ url('/') }}">
<meta property="og:type" content="website">
<meta property="og:url" content="{{ url('/') }}">
<meta property="og:title" content="KREARE — CREATED BY HUMANS.">
<meta property="og:description" content="Not a conventional agency. Content · Branding · Production.">
<meta property="og:image" content="{{ asset('img/og.jpg') }}">
<meta name="twitter:card" content="summary_large_image">
<meta name="csrf-token" content="{{ csrf_token() }}">
<link rel="icon" href="{{ asset('img/icon.png') }}">
<link rel="apple-touch-icon" href="{{ asset('img/icon.png') }}">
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
  <div class="lm"><img src="{{ asset('img/mark-red.png') }}" alt="" width="445" height="350"></div>
  <div class="ln">KREARE <span class="ll"><i id="lbar"></i></span> <b id="lnum">0</b></div>
  <div class="lmsg" id="lmsg">sharpening pencils…</div>
</div>
<div class="prog" id="prog"></div>
<div class="cur" id="cur"></div>
<div class="cur-ring" id="ring"><span id="ringT">VIEW</span></div>

@php
    $navLinks = ['who' => 'Studio', 'services' => 'Services', 'talent' => 'Talent', 'clients' => 'Clients', 'founder' => 'Founder'];
@endphp

<nav class="nav" id="nav" aria-label="Main">
  <a href="#top" class="brand" aria-label="KREARE home"><img src="{{ asset('img/mark.png') }}" alt="" width="445" height="350"><b>KREARE</b></a>
  <ul id="navl">
    @foreach ($navLinks as $id => $text)
      <li><a href="#{{ $id }}">{{ $text }}</a></li>
    @endforeach
  </ul>
  <div class="nav-r">
    <span class="clock"><i></i>Mumbai <span id="time">--:--</span></span>
    <a class="pill" href="#contact">Let's create</a>
  </div>
  <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
</nav>
{{-- Same destinations as the desktop nav, plus Contact, so mobile visitors can reach Founder too. --}}
<div class="menu" id="menu">
  @foreach ($navLinks + ['contact' => 'Contact'] as $id => $text)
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

<footer>
  <img class="crop" src="{{ asset('img/mark-red.png') }}" alt="" aria-hidden="true" loading="lazy">
  <div class="foot-big">
    <p class="note w rv tl">you scrolled all the way down. that's commitment.<br>we like that in a partner.</p>
    <p class="disp rv">Now, go create<span class="dot">.</span></p>
    <div class="rv d2 sig-wrap"><span class="sig">— the humans at KREARE</span></div>
  </div>
  <nav class="flinks" aria-label="Footer">
    @foreach ($navLinks + ['faq' => 'FAQ'] as $id => $text)
      <a href="#{{ $id }}">{{ $text }}</a>
    @endforeach
    <a href="https://instagram.com/{{ $s['instagram'] }}" target="_blank" rel="noopener">Instagram ↗</a>
  </nav>
  <div class="foot"><span class="wm">KREARE</span><span>CREATED BY HUMANS.</span><span>© {{ now()->year }} KREARE · Mumbai</span><button class="top-btn" id="topb">Back to top ↑</button></div>
</footer>
</body>
</html>
