/* Castle Rock Transparency — first-party analytics (data stays on this server; see /api/collect.php)
   Tracks: page views, new vs returning visitors, sessions, referrers + UTM tags, device/screen/language/timezone,
           scroll depth, active reading time, which story sections were reached, finishing the story,
           clicks on links / part cards, opening the full text. */
(function () {
  var URL_ = '/api/collect.php';
  function rid() { var a = new Uint8Array(8); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* visitor (persistent) and session (30-minute inactivity window) */
  var vid = ls('crt-vid'), isNew = !vid;
  if (!vid) { vid = rid(); ls('crt-vid', vid); }
  var now = Date.now(), sid = ls('crt-sid'), last = Number(ls('crt-slast') || 0);
  if (!sid || now - last > 30 * 60 * 1000) { sid = rid(); ls('crt-sid', sid); }
  ls('crt-slast', String(now));
  var pid = rid();

  function send(obj) {
    obj.p = pid; obj.v = vid; obj.s = sid;
    var body = JSON.stringify(obj);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(URL_, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }); } catch (e) {}
  }
  function ev(name, label, value) { send({ t: 'ev', name: name, label: label || null, value: value || null }); }
  window.crtTrack = ev;   // for future custom events

  /* ---- page view ---- */
  var qs = new URLSearchParams(location.search), utm = {};
  ['source', 'medium', 'campaign', 'content', 'term'].forEach(function (k) { var v = qs.get('utm_' + k); if (v) utm[k] = v; });
  if (!utm.source && qs.get('fbclid')) utm.source = 'facebook';
  if (!utm.source && qs.get('gclid')) utm.source = 'google-ads';
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  send({ t: 'pv', new: isNew, path: location.pathname, part: Number(document.body.getAttribute('data-part')) || null,
    title: document.title, ref: document.referrer || null, utm: utm, lang: navigator.language, tz: tz,
    sw: screen.width, sh: screen.height, vw: innerWidth, vh: innerHeight, dpr: window.devicePixelRatio || 1 });

  /* ---- engagement: scroll depth, active time, sections ---- */
  var maxScroll = 0, active = 0, lastAct = Date.now(), seen = [], done = false, dirty = true;
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var pct = h > 0 ? Math.min(100, Math.round(scrollY / h * 100)) : 100;
    if (pct > maxScroll) { maxScroll = pct; dirty = true; }
    [25, 50, 75, 100].forEach(function (m) { if (pct >= m && !onScroll['m' + m]) { onScroll['m' + m] = 1; ev('scroll', m + '%'); } });
  }
  addEventListener('scroll', function () { lastAct = Date.now(); onScroll(); }, { passive: true });
  ['pointerdown', 'keydown', 'touchstart', 'mousemove'].forEach(function (t) { addEventListener(t, function () { lastAct = Date.now(); }, { passive: true }); });
  setInterval(function () {   // count a second only while the tab is visible and the reader was active in the last 30s
    if (document.visibilityState === 'visible' && Date.now() - lastAct < 30000) { active += 1000; dirty = true; }
  }, 1000);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var name = e.target.getAttribute('data-track');
        io.unobserve(e.target);
        if (seen.indexOf(name) < 0) { seen.push(name); dirty = true; ev('section', name); }
        if (e.target.hasAttribute('data-track-end') && !done) { done = true; ev('complete', document.body.getAttribute('data-part')); }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('[data-track]').forEach(function (el) { io.observe(el); });
  }

  function flush() {
    if (!dirty) return; dirty = false;
    ls('crt-slast', String(Date.now()));
    send({ t: 'eng', scr: maxScroll, act: active, sec: seen, done: done });
  }
  setInterval(flush, 15000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  addEventListener('pagehide', flush);

  /* ---- clicks and interactions ---- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var external = a.host && a.host !== location.host;
    if (a.classList.contains('ep')) ev('part_card', a.querySelector('.n') ? a.querySelector('.n').textContent : href, href);
    else ev(external ? 'outbound' : 'link', (a.textContent || '').trim().slice(0, 120), a.href);
  }, true);
  document.querySelectorAll('details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) ev('fulltext_open', document.body.getAttribute('data-part')); });
  });
  addEventListener('beforeprint', function () { ev('print'); });
  document.addEventListener('copy', function () { ev('copy', String(getSelection()).slice(0, 200)); });
})();
