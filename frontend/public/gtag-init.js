// Google Analytics (gtag.js) setup. Kept as a file, not an inline script, for the Content Security Policy.
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
window.gtag = gtag;
gtag('js', new Date());
gtag('config', 'G-0ZCYT1P7E6');

// The page view above waits in dataLayer. Starting the library (about 185 KB) can freeze a slow phone
// for a second or more, so it waits for the visitor's first interaction (or 5 seconds after the page has
// loaded) and then for a pause of 1.5 seconds, so it never interrupts scrolling. 15 seconds at most.
(function () {
  var events = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'];
  var loaded = false;
  var pause;
  var limit;
  function load() {
    if (loaded) return;
    loaded = true;
    window.clearTimeout(pause);
    window.clearTimeout(limit);
    events.forEach(function (type) { window.removeEventListener(type, wait); });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-0ZCYT1P7E6';
    document.head.appendChild(script);
  }
  function wait() {
    window.clearTimeout(pause);
    pause = window.setTimeout(load, 1500);
    if (!limit) limit = window.setTimeout(load, 15000);
  }
  events.forEach(function (type) { window.addEventListener(type, wait, { passive: true }); });
  function schedule() { window.setTimeout(function () { if (!limit) load(); }, 5000); }
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule);
})();
