/* إحصائيات الزيارات (GA4) وإشعار الزيارة.
   تعمل على الموقع المنشور فقط، فلا تُسجَّل المعاينات المحلية زيارات حقيقية. */
(function () {
  'use strict';
  if (location.hostname.toLowerCase() !== 'aahmed339.github.io') return;

  /* الإحصائيات: كل زيارة تُسجَّل فور فتح الصفحة، كما كانت */
  var GA = 'G-41FK0J9Z5J';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date()); window.gtag('config', GA);
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(s);

  /* الإشعار: مرة كل 12 ساعة للمتصفح الواحد، وبعد تفاعل حقيقي و5 ثوانٍ من المشاهدة.
     الحماية الأساسية في السكربت نفسه (visit-notifier/Code.gs)، لأن أي رابط هنا مكشوف. */
  var HOOK = 'https://script.google.com/macros/s/AKfycbyYfve3V9kBVBmK1t2DjwSOll5lD8aRRqsJz7b8fdqHzp0Q89ZVdhUimW3-gsW8rT3gyA/exec', KEY = 'aj-visit-sent', EVERY = 12 * 36e5, NEED = 5000;
  if (navigator.webdriver || !window.crypto || !crypto.getRandomValues) return;
  var read = function (st) { try { return Number(window[st].getItem(KEY)) || 0; } catch (_) { return 0; } };
  var last = Math.max(read('localStorage'), read('sessionStorage'));
  if (Date.now() - last < EVERY) return;

  var acted = false, seen = 0, done = false, kinds = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'];
  var act = function (e) { if (e.isTrusted) { acted = true; kinds.forEach(function (k) { removeEventListener(k, act, true); }); } };
  kinds.forEach(function (k) { addEventListener(k, act, { capture: true, passive: true }); });

  var timer = setInterval(function () {
    if (document.visibilityState === 'visible') seen += 500;
    if (done || !acted || seen < NEED) return;
    done = true; clearInterval(timer);
    var now = Date.now(), b = crypto.getRandomValues(new Uint8Array(16));
    var id = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    try { localStorage.setItem(KEY, String(now)); } catch (_) {}
    try { sessionStorage.setItem(KEY, String(now)); } catch (_) {}
    fetch(HOOK + '?event=visit&v=3&t=' + now + '&id=' + id, { method: 'GET', mode: 'no-cors', credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' }).catch(function () {});
  }, 500);
})();
