/* As the Rock Tumbles — shared behaviour (requires /assets/vendor/anime.min.js, loaded first)
   - Scroll-triggered fly-ins with anime.js       data-reveal="up|left|right|zoom|drop"  data-delay="ms"
   - Named "scenes" that choreograph a sequence   data-scene="petition|dots|offer|tree|phone"
   - Count-up numbers                             data-count="48"
   - Episode list, drawer, motion toggle, progress bar */
(function () {
  var root = document.documentElement;
  var A = window.anime;                       // anime.js v3 global
  root.classList.add('js');
  if (A) root.classList.add('anim');          // only hide things if we can animate them back in

  /* ---------- Motion preference: ON by default for every device; reader may switch to calm ---------- */
  var KEY = 'crt-motion';
  function getPref() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setPref(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function calm() { return root.classList.contains('calm'); }
  function applyMotion() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    root.classList.remove('calm');
    document.querySelectorAll('[data-motion-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!calm()));
      b.querySelector('span').textContent = calm() ? 'Motion: off' : 'Motion: on';
    });
    if (heroLoop) { calm() ? heroLoop.pause() : heroLoop.play(); }
  }

  /* ---------- Fly-in presets ---------- */
  var FROM = {
    up:    { translateY: [56, 0] },
    left:  { translateX: [-90, 0] },
    right: { translateX: [90, 0] },
    zoom:  { scale: [0.8, 1] },
    drop:  { translateY: [-70, 0], rotate: [-8, 0] }
  };
  function flyIn(el) {
    var kind = el.getAttribute('data-reveal');
    var delay = Number(el.getAttribute('data-delay') || 0);
    if (A) A.set(el, { opacity: 0 });         // hold hidden through any delay, no one-frame flash
    el.classList.add('in');
    if (!A) return;
    var props = calm() ? {} : Object.assign({}, FROM[kind] || FROM.up);
    props.targets = el;
    props.opacity = [0, 1];
    props.duration = calm() ? 500 : 1000;
    props.delay = delay;
    props.easing = kind === 'zoom' || kind === 'drop' ? 'easeOutBack' : 'easeOutExpo';
    A(props);
  }

  /* ---------- Count-up ---------- */
  function countUp(el) {
    var to = Number(el.getAttribute('data-count'));
    if (!A || calm()) { el.textContent = to; return; }
    var o = { v: 0 };
    A({ targets: o, v: to, round: 1, duration: 1600, easing: 'easeOutExpo',
        delay: Number(el.getAttribute('data-delay') || 0),
        update: function () { el.textContent = o.v; } });
  }

  /* ---------- Scenes: choreographed sequences ---------- */
  var SCENES = {
    /* 48 meeting dots; light up the 4 that met */
    dots: function (host) {
      var grid = host.querySelector('.dots');
      var total = Number(grid.getAttribute('data-total'));
      var picks = grid.getAttribute('data-picks').split(',').map(Number);
      if (!grid.children.length) for (var i = 0; i < total; i++) grid.appendChild(document.createElement('span'));
      var spans = grid.children, lit = picks.map(function (i) { return spans[i]; });
      if (!A || calm()) { lit.forEach(function (s) { s.classList.add('met'); }); return; }
      A.timeline({ easing: 'easeOutExpo' })
        .add({ targets: spans, scale: [0, 1], opacity: [0, 1], duration: 500, delay: A.stagger(18, { grid: [12, 4], from: 'first' }) })
        .add({ targets: lit, scale: [1, 1.6, 1.15], backgroundColor: ['rgba(0,0,0,0)', '#e07a4b'], borderColor: '#e07a4b',
               duration: 700, delay: A.stagger(380), easing: 'easeOutElastic(1, .6)',
               begin: function () { lit.forEach(function (s) { s.classList.add('met'); }); } }, '+=200');
    },

    /* Petition: signatures write themselves, then INVALID stamps slam down */
    petition: function (host) {
      var paths = host.querySelectorAll('.sig path');
      var small = host.querySelectorAll('.stamp.s1, .stamp.s2');
      var big = host.querySelector('.stamp.big');
      var tally = host.querySelectorAll('.tally > div');
      if (!A || calm()) { tally.forEach(function (t) { t.style.opacity = 1; }); return; }
      A.set([small, big], { opacity: 0 });
      A.set(tally, { opacity: 0 });
      A.timeline({ easing: 'easeInOutSine' })
        .add({ targets: paths, strokeDashoffset: [A.setDashoffset, 0], duration: 900, delay: A.stagger(450) })
        .add({ targets: small, opacity: [0, .92], scale: [2.6, 1], rotate: [-25, -10], duration: 420,
               delay: A.stagger(450), easing: 'easeOutBack' }, '+=250')
        .add({ targets: host.querySelector('.petition'), translateX: [0, -7, 7, -4, 4, 0], duration: 380, easing: 'linear' }, '-=200')
        .add({ targets: big, opacity: [0, .95], scale: [3.2, 1], rotate: [-30, -14], duration: 520, easing: 'easeOutBack' }, '+=350')
        .add({ targets: host.querySelector('.petition'), translateX: [0, -10, 10, -6, 6, 0], duration: 420, easing: 'linear' }, '-=250')
        .add({ targets: tally, opacity: [0, 1], translateY: [30, 0], duration: 700, delay: A.stagger(150), easing: 'easeOutExpo' }, '-=100');
    },

    /* The offer: two cards slide together, swap arrows spin */
    offer: function (host) {
      var sides = host.querySelectorAll('.side'), swap = host.querySelector('.swap svg');
      if (!A || calm()) return;
      A.timeline({ easing: 'easeOutExpo', duration: 900 })
        .add({ targets: sides[0], translateX: [-120, 0], opacity: [0, 1] })
        .add({ targets: sides[1], translateX: [120, 0], opacity: [0, 1] }, '-=800')
        .add({ targets: swap, rotate: [-360, 0], scale: [0, 1], duration: 1200, easing: 'easeOutElastic(1, .7)' }, '-=500');
    },

    /* Poisoned tree: tree grows, poisoned fruit pops on */
    tree: function (host) {
      var trunk = host.querySelectorAll('.grow'), fruit = host.querySelectorAll('.fruit');
      if (!A || calm()) return;
      A.timeline({ easing: 'easeOutExpo' })
        .add({ targets: trunk, strokeDashoffset: [A.setDashoffset, 0], duration: 1100, delay: A.stagger(120) })
        .add({ targets: host.querySelector('.canopy'), scale: [0, 1], opacity: [0, 1], duration: 800, easing: 'easeOutBack' }, '-=500')
        .add({ targets: fruit, scale: [0, 1], opacity: [0, 1], duration: 600, delay: A.stagger(160), easing: 'easeOutElastic(1, .5)' }, '-=300');
    },

    /* Phone call: phone rings with ripples, then the message bubbles pop in one by one */
    phone: function (host) {
      var icon = host.querySelector('.phone svg'), rings = host.querySelectorAll('.ripple'), bubbles = host.querySelectorAll('.bubble');
      if (!A || calm()) { A && A.set(bubbles, { opacity: 1 }); return; }
      A.set(bubbles, { opacity: 0 });
      A({ targets: rings, scale: [1, 1.9], opacity: [.8, 0], duration: 1500, easing: 'easeOutQuad', delay: A.stagger(450), loop: 3 });
      A.timeline()
        .add({ targets: icon, rotate: [0, -16, 16, -16, 16, -10, 10, 0], duration: 1100, easing: 'easeInOutSine' })
        .add({ targets: icon, rotate: [0, -16, 16, -16, 16, -10, 10, 0], duration: 1100, easing: 'easeInOutSine' }, '+=300')
        .add({ targets: bubbles, opacity: [0, 1], translateX: [-40, 0], scale: [.85, 1], duration: 650,
               delay: A.stagger(700), easing: 'easeOutBack' }, 600);
    }
  };

  function onReveal(el) {
    if (el.hasAttribute('data-reveal')) flyIn(el);
    var scene = el.getAttribute('data-scene');
    if (scene && SCENES[scene]) { el.classList.add('in'); SCENES[scene](el); }
    el.querySelectorAll('[data-count]').forEach(countUp);
    if (el.hasAttribute('data-count')) countUp(el);
  }

  function setupReveals() {
    var els = document.querySelectorAll('[data-reveal],[data-scene]');
    if (!('IntersectionObserver' in window) || !A) { els.forEach(onReveal); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.unobserve(en.target); onReveal(en.target); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Hero: title letters tumble in, rock rolls down the slope on a loop ---------- */
  var heroLoop = null;
  function setupHero() {
    var title = document.querySelector('.hero h1');
    if (!A || !title) return;
    title.querySelectorAll('span').forEach(function (line) {
      line.innerHTML = line.textContent.split(' ').map(function (w) {          // keep each word unbreakable
        return '<span class="w">' + w.replace(/\S/g, '<i class="ch" style="display:inline-block;font-style:normal">$&</i>') + '</span>';
      }).join(' ');
    });
    var others = document.querySelectorAll('.hero .kicker, .hero .part-badge, .hero .sub, .scroll-cue');
    if (calm()) return;
    A.set(others, { opacity: 0 });
    A.timeline({ easing: 'easeOutExpo' })
      .add({ targets: '.hero .kicker', opacity: [0, 1], translateY: [-20, 0], duration: 700 })
      .add({ targets: '.hero h1 .ch', opacity: [0, 1], translateY: [-120, 0], rotate: function () { return [A.random(-70, 70), 0]; },
             duration: 1300, delay: A.stagger(45), easing: 'easeOutBounce' }, '-=300')
      .add({ targets: '.hero .part-badge', opacity: [0, 1], scale: [2.5, 1], duration: 600, easing: 'easeOutBack' }, '-=400')
      .add({ targets: '.hero .sub', opacity: [0, 1], translateY: [20, 0], duration: 800 }, '-=200')
      .add({ targets: '.scroll-cue', opacity: [0, 1], duration: 800 }, '-=400');

    var rock = document.querySelector('.rock-roll');
    if (rock) {
      heroLoop = A({ targets: rock, keyframes: [
          { translateX: -160, translateY: -24, rotate: 0, opacity: 0, duration: 1 },
          { opacity: 1, duration: 200 },
          { translateX: 1300, translateY: 195, rotate: 900, duration: 4200, easing: 'easeInQuad' },
          { opacity: 0, duration: 200 }
        ], loop: true, delay: 1200, endDelay: 1600 });
    }
  }

  /* ---------- Episode list (from /assets/episodes.js) ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function renderEpisodes() {
    var eps = window.EPISODES || [], next = window.NEXT_EPISODE;
    var current = Number(document.body.getAttribute('data-part'));
    document.querySelectorAll('[data-episodes]').forEach(function (host) {
      var html = eps.map(function (e) {
        var isNow = e.n === current;
        return '<a class="ep" href="' + esc(e.url) + '"' + (isNow ? ' aria-current="page"' : '') + '>' +
          (isNow ? '<span class="now">Reading</span>' : '') +
          '<div class="n">Part ' + e.n + '</div><div class="t">' + esc(e.title) + '</div>' +
          '<div class="x">' + esc(e.teaser) + '</div></a>';
      }).join('');
      if (next && !eps.some(function (e) { return e.n === next.n; })) {
        html += '<div class="ep soon"><div class="n">Part ' + next.n + '</div><div class="t">' + esc(next.label) +
          '</div><div class="x">Stay tuned for the next chapter of As the Rock Tumbles.</div></div>';
      }
      host.innerHTML = html;
    });
  }

  /* ---------- Drawer ---------- */
  function setupDrawer() {
    var drawer = document.getElementById('drawer'), opener = document.querySelector('[data-open-drawer]');
    if (!drawer) return;
    function open() {
      drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); drawer.querySelector('button').focus();
      if (A && !calm()) A({ targets: drawer.querySelectorAll('.ep'), opacity: [0, 1], translateX: [60, 0], delay: A.stagger(70, { start: 150 }), duration: 600, easing: 'easeOutExpo' });
    }
    function close() { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); if (opener) opener.focus(); }
    if (opener) opener.addEventListener('click', open);
    drawer.addEventListener('click', function (e) { if (e.target === drawer || e.target.closest('[data-close-drawer]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) close(); });
  }

  /* ---------- Reading progress bar ---------- */
  function setupProgress() {
    var bar = document.querySelector('.progress'), ticking = false;
    if (!bar) return;
    function update() {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      ticking = false;
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function init() {
    applyMotion();
    document.querySelectorAll('[data-motion-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { setPref(calm() ? 'full' : 'calm'); applyMotion(); });
    });
    renderEpisodes();
    setupDrawer();
    setupHero();
    setupReveals();
    setupProgress();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
