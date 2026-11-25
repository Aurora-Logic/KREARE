// Runs before the first paint (a file, because the content policy forbids
// inline scripts): the saved or system theme, so the first frame is never the
// wrong one.
(function () {
  try {
    var t = localStorage.getItem('kreare-admin:theme') || 'system';
    var dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.add(dark ? 'dark' : 'light');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
