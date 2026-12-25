// Google Analytics, only after the visitor accepts it. Kept as a file, not an inline script, for the
// Content Security Policy. The notice itself is src/components/common/CookieNotice.jsx.
(function () {
  var ID = 'G-0ZCYT1P7E6';
  var KEY = 'dc_cookie_choice'; // "accepted" or "declined"
  var OFF = 'ga-disable-' + ID; // Google's own switch: true stops all measurement
  var started = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };

  function read() {
    try { return window.localStorage.getItem(KEY); } catch { return null; }
  }

  function clearCookies() {
    var parts = window.location.hostname.split('.');
    document.cookie.split('; ').forEach(function (item) {
      var name = item.split('=')[0];
      if (!/^_ga(_|$)/.test(name)) return;
      var gone = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = gone;
      for (var i = 0; i < parts.length - 1; i += 1) document.cookie = gone + '; domain=.' + parts.slice(i).join('.');
    });
  }

  // Starting the library (about 185 KB) can freeze a slow phone for a second or more, so it waits for the
  // visitor's first interaction (or 5 seconds after the page has loaded) and then for a pause of
  // 1.5 seconds, so it never interrupts scrolling. 15 seconds at most.
  function start() {
    window[OFF] = false;
    if (started) return;
    started = true;
    window.gtag('js', new Date());
    window.gtag('config', ID);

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
      if (window[OFF]) { started = false; window.dataLayer.length = 0; return; } // declined while waiting
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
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
  }

  function stop() {
    window[OFF] = true;
    clearCookies();
  }

  window.dcCookies = {
    choice: read,
    choose: function (accepted) {
      try { window.localStorage.setItem(KEY, accepted ? 'accepted' : 'declined'); } catch { /* private mode: applies to this page only */ }
      if (accepted) start(); else stop();
    },
  };

  if (read() === 'accepted') start(); else stop();
})();
