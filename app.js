(function () {
  'use strict';

  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────────── جهوزية الخطوط ───────────── */
  var ready = false;
  function markReady() {
    if (ready) return;
    ready = true;
    body.classList.add('ready');
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { requestAnimationFrame(markReady); });
    setTimeout(markReady, 1500);
  } else {
    setTimeout(markReady, 400);
  }

  /* ───────────── غبار وذهب ───────────── */
  (function dust() {
    var c = document.getElementById('dust');
    if (!c || reduce) return;
    var ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, parts = [];
    var px = 0, py = 0, tx = 0, ty = 0;

    function size() {
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(42, (w * h) / 14000));
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * w, y: Math.random() * h,
          r: 0.5 + Math.random() * 1.5,
          vy: -(0.08 + Math.random() * 0.28),
          vx: (Math.random() - 0.5) * 0.12,
          a: 0.04 + Math.random() * 0.18,
          p: Math.random() * Math.PI * 2
        });
      }
    }

    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      px += (tx - px) * 0.045; py += (ty - py) * 0.045;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y += p.vy; p.x += p.vx + Math.sin(t / 3200 + p.p) * 0.14;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6; if (p.x > w + 6) p.x = -6;
        var ox = px * (p.r * 3), oy = py * (p.r * 3);
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(240,220,174,' + p.a + ')';
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    size();
    window.addEventListener('resize', size, { passive: true });
    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    requestAnimationFrame(frame);
  })();

  /* ───────────── صوت (بعد لمسة بس) ───────────── */
  var Sound = (function () {
    var ctx = null, master = null, chordTimer = null, bellTimer = null, on = false, idx = 0;
    var chords = [
      [174.61, 220.00, 261.63, 329.63],
      [146.83, 174.61, 220.00, 261.63],
      [116.54, 146.83, 174.61, 220.00],
      [130.81, 164.81, 196.00, 246.94]
    ];
    var bells = [523.25, 587.33, 698.46, 783.99, 880.00];

    function chord() {
      var t = ctx.currentTime, notes = chords[idx % chords.length];
      idx++;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 780; lp.Q.value = 0.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.10, t + 3.2);
      g.gain.exponentialRampToValueAtTime(0.055, t + 6.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 10.5);
      lp.connect(g); g.connect(master);
      notes.forEach(function (f, i) {
        var o = ctx.createOscillator();
        o.type = i === 0 ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.detune.value = (i - 1.5) * 4;
        var og = ctx.createGain(); og.gain.value = i === 0 ? 0.5 : 0.32;
        o.connect(og); og.connect(lp);
        o.start(t); o.stop(t + 11);
      });
    }

    function bell() {
      var t = ctx.currentTime + Math.random() * 1.5;
      var f = bells[Math.floor(Math.random() * bells.length)];
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 3.6);
      bellTimer = setTimeout(bell, 3200 + Math.random() * 3600);
    }

    function start() {
      if (on) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 2.5);
      chord(); chordTimer = setInterval(chord, 9000);
      bellTimer = setTimeout(bell, 2200);
      on = true;
    }

    function stop() {
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      clearInterval(chordTimer); clearTimeout(bellTimer);
      on = false;
    }

    return { start: start, stop: stop, isOn: function () { return on; } };
  })();

  var soundBtn = document.getElementById('sound');
  soundBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (Sound.isOn()) { Sound.stop(); soundBtn.classList.remove('on'); soundBtn.setAttribute('aria-pressed', 'false'); }
    else { Sound.start(); soundBtn.classList.add('on'); soundBtn.setAttribute('aria-pressed', 'true'); }
  });

  /* ───────────── الباب ───────────── */
  var entry = document.getElementById('entry');
  var doorway = document.getElementById('doorway');
  var tapHint = document.getElementById('tapHint');
  var walk = document.getElementById('walk');
  var opened = false;

  function flash() {
    var f = document.createElement('div');
    f.className = 'flash';
    document.body.appendChild(f);
    requestAnimationFrame(function () { f.classList.add('on'); });
    setTimeout(function () { f.classList.remove('on'); }, 520);
    setTimeout(function () { f.remove(); }, 1200);
  }

  function openDoor() {
    if (opened) return;
    opened = true;
    doorway.classList.add('open');
    tapHint.classList.add('hide');
    body.classList.remove('locked');
    Sound.start();
    soundBtn.classList.add('on');
    soundBtn.setAttribute('aria-pressed', 'true');
    setTimeout(function () {
      flash();
      var top = walk.offsetTop;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(function () { walkHint.classList.add('show'); }, 900);
    }, 1150);
  }

  body.classList.add('locked');
  entry.addEventListener('click', openDoor);
  entry.addEventListener('touchstart', function (e) { if (e.target.closest('#sound')) return; }, { passive: true });
  window.addEventListener('keydown', function (e) {
    if (!opened && (e.key === 'Enter' || e.key === ' ')) openDoor();
  });

  /* ───────────── الممر ───────────── */
  var world = document.getElementById('gallery');
  var walkHint = document.getElementById('walkHint');
  var wallIn = document.getElementById('wallIn');
  var pool = document.getElementById('pool');
  var grid = document.getElementById('grid');
  var railFill = document.getElementById('railFill');
  var cNow = document.getElementById('cNow');
  var lastIdx = 0;
  var exs = [].slice.call(document.querySelectorAll('.ex'));
  var N = exs.length;
  var swayX = 0, swayY = 0, tSwayX = 0, tSwayY = 0;
  var lastP = -1;

  function smooth(t) { return t * t * (3 - 2 * t); }

  function walkTick() {
    requestAnimationFrame(walkTick);
    var rect = walk.getBoundingClientRect();
    if (rect.bottom < -240 || rect.top > window.innerHeight + 240) return;
    var total = walk.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -rect.top / (total || 1)));

    swayX += (tSwayX - swayX) * 0.05;
    swayY += (tSwayY - swayY) * 0.05;

    var LEAD = 0.06;
    var pp = Math.max(0, (p - LEAD) / (1 - LEAD));
    var q = Math.min(N - 1, pp * (N - 1));   // أي معرض في البؤرة
    for (var i = 0; i < N; i++) {
      var d = q - i;                 // المسافة عن البؤرة
      var ad = Math.abs(d);
      var el = exs[i];
      if (ad > 1.12) { el.style.opacity = '0'; continue; }
      var e = Math.min(1, ad);
      var x = d * 240 + swayY * 12 * (1 - e);
      var y = -Math.abs(d) * 40 + Math.sin(p * 9 + i) * 3 + swayX * -9 * (1 - e);
      var z = -smooth(e) * 720;
      var rot = -d * 26;
      el.style.transform = 'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,' +
        y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + rot.toFixed(2) + 'deg)';
      el.style.opacity = (1 - 0.96 * smooth(Math.min(1, ad * 1.5))).toFixed(3);
      el.style.zIndex = String(100 - Math.round(ad * 10));
    }

    if (wallIn) wallIn.style.transform = 'translateX(' + (p * -14).toFixed(1) + '%)';
    if (pool) pool.style.transform = 'translate3d(' + (swayY * 18).toFixed(1) + 'px,' +
      (Math.sin(p * 4) * 14).toFixed(1) + 'px,0)';
    if (grid) grid.style.transform = 'translateY(' + (p * 2400).toFixed(0) + 'px)';
    if (railFill) railFill.style.width = (p * 100).toFixed(1) + '%';
    if (cNow) {
      var idx = Math.min(N - 1, Math.max(0, Math.round(q))) + 1;
      if (idx !== lastIdx) { cNow.textContent = idx < 10 ? '0' + idx : String(idx); lastIdx = idx; }
    }
    if (p > 0.03) walkHint.classList.remove('show');
    lastP = p;
  }
  requestAnimationFrame(walkTick);

  window.addEventListener('pointermove', function (e) {
    tSwayX = (e.clientX / window.innerWidth - 0.5) * 2;
    tSwayY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null || e.beta == null) return;
    tSwayY = Math.max(-1, Math.min(1, e.gamma / 35));
    tSwayX = Math.max(-1, Math.min(1, (e.beta - 45) / 45));
  }, { passive: true });

  /* ───────────── السؤال ───────────── */
  var ask = document.getElementById('ask');
  var yes = document.getElementById('yes');
  var no = document.getElementById('no');
  var tease = document.getElementById('tease');
  var escapes = 0;
  var teaseLines = [
    'الزرار ده بيهرب',
    'مش هينفع',
    'بصي هو مشي',
    'خلاص بقى',
    ''
  ];

  function escape(e) {
    if (e) e.preventDefault();
    escapes++;
    var r = no.getBoundingClientRect();
    var parent = document.getElementById('btns').getBoundingClientRect();
    var maxX = Math.max(10, parent.width - r.width - 10);
    var maxY = Math.max(10, parent.height - r.height - 10);
    var x = (Math.random() - 0.5) * maxX;
    var y = (Math.random() - 0.6) * maxY * 0.8;
    var s = Math.max(0.55, 1 - escapes * 0.09);
    no.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px) scale(' + s.toFixed(2) + ')';
    var nr = no.getBoundingClientRect(), pr = document.getElementById('btns').getBoundingClientRect();
    var dx = 0, dy = 0;
    if (nr.left < pr.left + 4) dx = pr.left + 4 - nr.left;
    if (nr.right > pr.right - 4) dx = pr.right - 4 - nr.right;
    if (nr.top < pr.top + 2) dy = pr.top + 2 - nr.top;
    if (nr.bottom > pr.bottom - 2) dy = pr.bottom - 2 - nr.bottom;
    if (dx || dy) no.style.transform = 'translate(' + (x + dx).toFixed(0) + 'px,' + (y + dy).toFixed(0) + 'px) scale(' + s.toFixed(2) + ')';
    yes.classList.add('big');
    tease.textContent = teaseLines[Math.min(escapes - 1, teaseLines.length - 1)];
    tease.classList.add('show');
    if (escapes >= 5) {
      no.style.opacity = '0';
      no.style.pointerEvents = 'none';
      tease.textContent = 'مفيش غير ايوه';
    }
  }
  ['pointerdown', 'mouseenter', 'touchstart'].forEach(function (ev) {
    no.addEventListener(ev, escape, { passive: false });
  });

  var answered = false;
  function answer() {
    if (answered) return;
    answered = true;
    flash();
    setTimeout(function () {
      document.getElementById('close').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 260);
    setTimeout(function () { card.classList.add('in'); }, 1400);
  }
  yes.addEventListener('click', answer);

  /* ───────────── الختام ───────────── */
  var card = document.getElementById('card');
  var count = document.getElementById('count');
  (function countdown() {
    var target = new Date(2027, 2, 13, 0, 0, 0);
    function tick() {
      var now = new Date();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var days = Math.round((target - today) / 86400000);
      if (days > 1) count.textContent = 'فاضل ' + days + ' يوم';
      else if (days === 1) count.textContent = 'فاضل يوم واحد';
      else if (days === 0) count.textContent = 'النهاردة';
      else count.textContent = '';
    }
    tick();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  })();

  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { card.classList.add('in'); cio.disconnect(); }
    });
  }, { threshold: 0.25 });
  cio.observe(document.getElementById('close'));

  /* منع القفزة الأولى لو الصفحة اتفتحت في نصها */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (window.scrollY > 10) window.scrollTo(0, 0);
})();
