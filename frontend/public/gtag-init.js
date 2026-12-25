// Google Analytics (gtag.js) setup. Kept as a file, not an inline script, for the Content Security Policy.
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
window.gtag = gtag;
gtag('js', new Date());
gtag('config', 'G-0ZCYT1P7E6');

// The page view above waits in dataLayer. The library itself (about 185 KB) downloads on the
// visitor's first interaction, or 5 seconds after the page has loaded, so it never slows the first view.
(function () {
  var events = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'];
  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    events.forEach(function (type) { window.removeEventListener(type, load); });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-0ZCYT1P7E6';
    document.head.appendChild(script);
  }
  events.forEach(function (type) { window.addEventListener(type, load, { passive: true }); });
  function schedule() { window.setTimeout(load, 5000); }
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule);
})();
