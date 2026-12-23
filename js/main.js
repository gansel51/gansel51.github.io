// Bootstraps the particle field, typewriter tagline, terminal and email link.
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Particles
  var host = document.getElementById('particles');
  if (host && window.createParticles && document.createElement('canvas').getContext) {
    window.siteParticles = window.createParticles(host);
  }

  // Email: assembled at runtime to keep naive scrapers away
  var mail = document.getElementById('email-link');
  if (mail) mail.href = 'mailto:' + mail.dataset.user + '@' + mail.dataset.domain;

  // Typewriter tagline
  var typed = document.getElementById('typed');
  var phrases = [
    'Cloud infrastructure engineer',
    'Founder @ Oakland Labs',
    'MIT CS + Economics',
    'Builder of mobile apps',
    'Former Oakland A\'s baseball ops'
  ];
  if (typed && !reduced) {
    var pi = 0, ci = phrases[0].length, deleting = true;
    var tick = function () {
      if (deleting) {
        ci--;
        if (ci <= 0) { deleting = false; pi = (pi + 1) % phrases.length; }
      } else {
        ci++;
      }
      typed.textContent = phrases[pi].slice(0, Math.max(0, ci));
      var delay = deleting ? 35 : 70;
      if (!deleting && ci >= phrases[pi].length) { deleting = true; delay = 2200; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2600);
  }

  // Terminal
  if (window.siteTerminal) window.siteTerminal.init();

  // Hello, fellow engineer
  if (window.console) {
    console.log(
      '%c👋 Hey there, curious engineer.%c\nPress T on the page for a terminal. Source: https://github.com/gansel51/gansel51.github.io',
      'color:#E83951;font-size:16px;font-weight:bold;',
      'color:#5cbdaa;font-size:12px;'
    );
  }
});
