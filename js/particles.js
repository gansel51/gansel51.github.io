/*
 * Lightweight interactive particle field.
 * Replaces the old jquery.particleground plugin: HiDPI-aware, pointer
 * repulsion + "constellation" cursor, click bursts, colour drift,
 * pauses when hidden, and honours prefers-reduced-motion.
 */
(function () {
  'use strict';

  var THEMES = {
    teal:    { from: [92, 189, 170],  to: [232, 57, 81] },   // default drift
    red:     { from: [232, 57, 81],   to: [255, 140, 120] },
    matrix:  { from: [0, 255, 70],    to: [0, 160, 40] },
    ocean:   { from: [60, 140, 255],  to: [92, 189, 170] },
    rainbow: { rainbow: true }
  };

  function hexToRgb(hex) {
    var n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function create(container, opts) {
    opts = Object.assign({
      density: 11000,      // one particle per n CSS pixels
      radius: 3,
      proximity: 110,
      maxSpeed: 0.45,
      pointerRadius: 130,
      driftPeriod: 30000   // ms for a full colour cycle
    }, opts || {});

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var canvas = document.createElement('canvas');
    canvas.className = 'pg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.insertBefore(canvas, container.firstChild);
    var ctx = canvas.getContext('2d');

    var w = 0, h = 0, dpr = 1;
    var particles = [];
    var sparks = [];
    var pointer = { x: -9999, y: -9999, active: false };
    var theme = THEMES.teal;
    var raf = null;
    var running = false;
    var start = performance.now();

    function rand(a, b) { return a + Math.random() * (b - a); }

    function makeParticle() {
      return {
        x: rand(0, w), y: rand(0, h),
        vx: rand(-opts.maxSpeed, opts.maxSpeed) || 0.1,
        vy: rand(-opts.maxSpeed, opts.maxSpeed) || 0.1,
        ox: 0, oy: 0 // pointer displacement, eased back to 0
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = container.clientWidth;
      h = container.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var target = Math.round((w * h) / opts.density);
      while (particles.length < target) particles.push(makeParticle());
      if (particles.length > target) particles.length = target;
      particles.forEach(function (p) {
        if (p.x > w) p.x = rand(0, w);
        if (p.y > h) p.y = rand(0, h);
      });
      if (!running) frame(performance.now());
    }

    function currentColor(t) {
      if (theme.rainbow) {
        return 'hsl(' + ((t / 40) % 360) + ', 85%, 62%)';
      }
      var k = (1 - Math.cos(((t - start) / opts.driftPeriod) * Math.PI * 2)) / 2;
      // stay mostly near "from": ease the mix so the accent is a visit, not a home
      k = k * k * 0.85;
      var c = theme.from.map(function (v, i) { return Math.round(v + (theme.to[i] - v) * k); });
      return 'rgb(' + c.join(',') + ')';
    }

    function step() {
      var pr = opts.pointerRadius;
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) { p.vx *= -1; p.x = Math.max(0, Math.min(w, p.x)); }
        if (p.y < 0 || p.y > h) { p.vy *= -1; p.y = Math.max(0, Math.min(h, p.y)); }

        if (pointer.active) {
          var dx = p.x + p.ox - pointer.x, dy = p.y + p.oy - pointer.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < pr && d > 0.01) {
            var f = (1 - d / pr) * 6;
            p.ox += (dx / d) * f;
            p.oy += (dy / d) * f;
          }
        }
        p.ox *= 0.92; p.oy *= 0.92;
      }
      for (var j = sparks.length - 1; j >= 0; j--) {
        var s = sparks[j];
        s.x += s.vx; s.y += s.vy;
        s.vx *= 0.96; s.vy *= 0.96;
        s.life -= 0.018;
        if (s.life <= 0) sparks.splice(j, 1);
      }
    }

    function draw(t) {
      var color = currentColor(t);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;

      var prox = opts.proximity, prox2 = prox * prox;
      for (var i = 0; i < particles.length; i++) {
        var a = particles[i], ax = a.x + a.ox, ay = a.y + a.oy;
        for (var j = i + 1; j < particles.length; j++) {
          var b = particles[j], dx = ax - (b.x + b.ox), dy = ay - (b.y + b.oy);
          var d2 = dx * dx + dy * dy;
          if (d2 < prox2) {
            ctx.globalAlpha = 1 - Math.sqrt(d2) / prox;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(b.x + b.ox, b.y + b.oy);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          var px = ax - pointer.x, py = ay - pointer.y, pd = Math.sqrt(px * px + py * py);
          if (pd < opts.pointerRadius * 1.4) {
            ctx.globalAlpha = (1 - pd / (opts.pointerRadius * 1.4)) * 0.6;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      for (var k = 0; k < particles.length; k++) {
        var p = particles[k];
        ctx.beginPath();
        ctx.arc(p.x + p.ox, p.y + p.oy, opts.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      for (var m = 0; m < sparks.length; m++) {
        var s = sparks[m];
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color || color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, opts.radius * s.life + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      if (running) step();
      draw(t);
      if (running) raf = requestAnimationFrame(frame);
    }

    function play() {
      if (running || reduced.matches || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }
    function pause() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    function burst(x, y, n, rainbow) {
      if (!running) return; // no animation loop (reduced motion / hidden): skip
      n = n || 14;
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + rand(-0.2, 0.2);
        var sp = rand(1.5, 4.5);
        sparks.push({
          x: x, y: y,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          life: 1,
          color: rainbow ? 'hsl(' + Math.round(rand(0, 360)) + ',90%,65%)' : null
        });
      }
    }

    function setTheme(name) {
      if (!THEMES[name]) return false;
      theme = THEMES[name];
      start = performance.now();
      if (!running) draw(start);
      return true;
    }

    function setColor(hex) {
      var c = hexToRgb(hex);
      theme = { from: c, to: c };
      if (!running) draw(performance.now());
    }

    // ---- events ----
    function toLocal(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    window.addEventListener('pointermove', function (e) {
      var l = toLocal(e);
      pointer.x = l.x; pointer.y = l.y; pointer.active = true;
    }, { passive: true });
    document.addEventListener('pointerleave', function () { pointer.active = false; });
    window.addEventListener('blur', function () { pointer.active = false; });
    container.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a, button, input, #terminal')) return;
      var l = toLocal(e);
      burst(l.x, l.y);
    });
    window.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'touch') pointer.active = false;
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 100);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pause(); else play();
    });
    var onMotionChange = function () { if (reduced.matches) { pause(); draw(performance.now()); } else play(); };
    if (reduced.addEventListener) reduced.addEventListener('change', onMotionChange);

    resize();
    play();

    return {
      burst: burst,
      setTheme: setTheme,
      setColor: setColor,
      themes: Object.keys(THEMES),
      pause: pause,
      play: play,
      size: function () { return { w: w, h: h }; }
    };
  }

  window.createParticles = create;
})();
