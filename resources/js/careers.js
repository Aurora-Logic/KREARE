// The careers page: the site's menu, cursor and reveals, the roles
// accordion, and the application form. The home page's loader, canvas and
// reel are not on this page, so their script is not loaded here.
(() => {
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const fine = matchMedia('(pointer:fine)').matches;

/* split headings rise word by word, as on the home page */
$$('.split').forEach((el) => {
  [...el.childNodes].forEach((ch) => {
    if (ch.nodeType !== 3) return;
    const f = document.createDocumentFragment();
    ch.textContent.split(/(\s+)/).forEach((w) => {
      if (!w) return;
      if (/^\s+$/.test(w)) { f.append(' '); return; }
      const o = document.createElement('span'); o.className = 'w';
      const i = document.createElement('span'); i.textContent = w; o.append(i); f.append(o);
    });
    ch.replaceWith(f);
  });
  el.querySelectorAll('.w>span').forEach((s, i) => (s.style.transitionDelay = i * 0.08 + 's'));
});

/* two lines meet */
const buildMeet = () => $$('.meet').forEach((m) => {
  const w = m.clientWidth, h = m.clientHeight; if (!w || !h) return;
  const a = m.dataset.a.split(',').map(Number), b = m.dataset.b.split(',').map(Number);
  const A = [a[0] * w, a[1] * h, a[2] * w, a[3] * h], B = [b[0] * w, b[1] * h, b[2] * w, b[3] * h];
  const d = (A[0] - A[2]) * (B[1] - B[3]) - (A[1] - A[3]) * (B[0] - B[2]);
  const t = ((A[0] - B[0]) * (B[1] - B[3]) - (A[1] - B[1]) * (B[0] - B[2])) / d;
  m.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><line x1="${A[0]}" y1="${A[1]}" x2="${A[2]}" y2="${A[3]}"/><line x1="${B[0]}" y1="${B[1]}" x2="${B[2]}" y2="${B[3]}"/><circle cx="${A[0] + t * (A[2] - A[0])}" cy="${A[1] + t * (A[3] - A[1])}" r="5"/></svg>`;
});
buildMeet();
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(buildMeet, 150); });

/* reveals */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
$$('.rv,.split,.meet').forEach((el) => io.observe(el));

/* menu, clock, nav on scroll, progress */
const nav = $('#nav'), menu = $('#menu'), bg = $('#burger'), prog = $('#prog');
const setMenu = (o) => { menu.classList.toggle('open', o); bg.classList.toggle('x', o); bg.setAttribute('aria-expanded', o); document.body.classList.toggle('lock', o); };
bg.onclick = () => setMenu(!menu.classList.contains('open'));
$$('#menu a').forEach((a) => (a.onclick = () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); bg.focus(); } });
const clock = () => { try { $('#time').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { /* old browsers keep --:-- */ } };
clock(); setInterval(clock, 20000);
let last = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, down = y > last; last = y;
  nav.classList.toggle('solid', y > 40);
  nav.classList.toggle('hide', down && y > innerHeight * 0.8 && !menu.classList.contains('open'));
  prog.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
}, { passive: true });
$('#topb').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

/* cursor */
if (fine) {
  const c = $('#cur'), ring = $('#ring'); let x = 0, y = 0, rx = 0, ry = 0;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY; c.style.transform = `translate(${x - 3}px,${y - 3}px)`;
    const el = document.elementFromPoint(x, y); document.body.classList.toggle('cw', !!(el && el.closest('.on-white')));
  });
  (function loop() { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; const s = ring.offsetWidth / 2; ring.style.transform = `translate(${rx - s}px,${ry - s}px)`; requestAnimationFrame(loop); })();
  $$('a,button,select').forEach((el) => { el.addEventListener('mouseenter', () => ring.classList.add('link')); el.addEventListener('mouseleave', () => ring.classList.remove('link')); });
}

/* roles: one open at a time; "Apply for this role" picks it in the form */
$$('#faqL li').forEach((li) => li.querySelector('button').addEventListener('click', () => {
  const open = li.classList.contains('open');
  $$('#faqL li').forEach((x) => { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
  if (!open) { li.classList.add('open'); li.querySelector('button').setAttribute('aria-expanded', 'true'); }
}));
const role = $('#af-role');
$$('.role-apply').forEach((a) => a.addEventListener('click', () => { role.value = a.dataset.role; setTimeout(() => $('#af-name').focus({ preventScroll: true }), 700); }));
// A link straight to a role (#role-3) opens it.
const hashRole = location.hash.match(/^#role-(\d+)$/);
if (hashRole) $(`#role-${hashRole[1]} button`)?.click();

/* the application */
const af = $('#af'), card = $('#applyCard'), ferr = $('#aferr'), send = $('#afsend');
const errs = (o) => $$('#af .err').forEach((s) => (s.textContent = (o[s.dataset.for] || [])[0] || ''));
af.addEventListener('submit', async (e) => {
  e.preventDefault(); errs({}); ferr.textContent = '';
  // The static copy of the site before its server is live has nowhere to send this.
  if (!af.getAttribute('action')) { ferr.textContent = 'Applications open here soon. Until then, email us; the address is in the footer.'; return; }
  send.disabled = true; const label = send.textContent; send.textContent = 'Sending…';
  try {
    const r = await fetch(af.action, { method: 'POST', body: new FormData(af), headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    const body = await r.json().catch(() => ({}));
    if (r.ok) { card.classList.add('thanked'); af.reset(); return; }
    if (r.status === 422) { errs(body.errors || {}); const first = Object.keys(body.errors || {})[0]; af.querySelector(`[name="${first}"]`)?.focus(); }
    else if (r.status === 429) ferr.textContent = 'That was a lot of sending. Give it a minute and try again.';
    else if (r.status === 419) ferr.textContent = 'This page has been open a while. Refresh it and send again.';
    else ferr.textContent = 'Something broke on our side. Email us instead; the address is in the footer.';
  } catch { ferr.textContent = 'We couldn’t reach the server. Check your connection and try again.'; }
  finally { send.disabled = false; send.textContent = label; }
});
})();
