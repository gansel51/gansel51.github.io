/*
 * Hidden terminal. Open with T (or `), or the Open terminal button. Close with Esc.
 * All the content lives in CONTENT below: edit freely.
 */
(function () {
  'use strict';

  var EMAIL = ['griffin.ansel', 'gmail.com'].join('@');

  var CONTENT = {
    whoami: [
      '<span class="accent">Griffin S. Ansel</span>',
      'Cloud infrastructure engineer @ Valon. Founder @ Oakland Labs.',
      'MIT S.B. in Computer Science, Economics & Data Science.',
      'Python, cloud, data & ML infra by day; mobile apps by night.'
    ],
    files: {
      'about.txt': [
        'Engineer who likes building things people actually use.',
        '',
        '  * Built a cloud platform at Valon that keeps production databases',
        '    safe with backpressure, rate and concurrency limits.',
        '  * 5+ years at Anheuser-Busch: data ingestion for $20B+ in',
        '    transactions and Python packages used daily by 500+ engineers.',
        '  * Worked on Ford BlueCruise mapping tech as an intern.',
        '  * Built player-evaluation models for the Oakland A\'s.',
        '  * Eagle Scout. Congressional Gold Medal. Fluent in Spanish.'
      ],
      'experience.txt': [
        '2025-now   Cloud Infrastructure Engineer    Valon Technologies',
        '2020-2025  Senior Software Engineer         Anheuser-Busch',
        '2019       Software Engineering Intern      Ford Motor Company',
        '2017-2019  Baseball Operations Intern       Oakland Athletics',
        '2017-2022  S.B. CS, Econ & Data Science     MIT'
      ],
      'skills.txt': [
        'languages:  Python, TypeScript/React, Java, SQL, R, Bash, Julia',
        'infra:      Kubernetes, Terraform, Airflow, Argo, Azure, GCP, Databricks',
        'spoken:     English, Spanish'
      ]
    },
    projects: [
      '<span class="accent">Oakland Labs</span>: mobile app studio  <a href="https://oaklandlabs.app" target="_blank" rel="noopener">oaklandlabs.app</a>',
      '  Provenant: track your sports memorabilia collection (iOS + Android)',
      '',
      'More on GitHub: <a href="https://github.com/gansel51" target="_blank" rel="noopener">github.com/gansel51</a>'
    ]
  };

  var term, out, input, form, toggle, lastFocus;
  var history = [];
  var hIndex = 0;
  var greeted = false;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function print(lines, cls) {
    var div = document.createElement('div');
    if (cls) div.className = cls;
    div.innerHTML = [].concat(lines).join('\n');
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function particles() { return window.siteParticles; }

  function openUrl(url, label) {
    print('opening ' + label + '...', 'dim');
    window.open(url, '_blank', 'noopener');
  }

  var COMMANDS = {
    help: {
      desc: 'list commands',
      run: function () {
        var rows = Object.keys(COMMANDS).filter(function (k) { return !COMMANDS[k].hidden; }).map(function (k) {
          return '  <span class="ok">' + (k + '            ').slice(0, 12) + '</span>' + COMMANDS[k].desc;
        });
        print(['available commands:'].concat(rows));
      }
    },
    whoami: { desc: 'about me', run: function () { print(CONTENT.whoami); } },
    ls: {
      desc: 'list files',
      run: function () { print(Object.keys(CONTENT.files).join('   ') + '   resume.pdf'); }
    },
    cat: {
      desc: 'read a file, e.g. cat about.txt',
      run: function (args) {
        var f = args[0];
        if (!f) return print('usage: cat &lt;file&gt;. try <span class="ok">ls</span>');
        if (f === 'resume.pdf') return print('binary file. try <span class="ok">resume</span> instead');
        if (!CONTENT.files[f]) return print('cat: ' + esc(f) + ': No such file or directory');
        print(CONTENT.files[f]);
      }
    },
    projects: { desc: 'things I\'ve built', run: function () { print(CONTENT.projects); } },
    resume: { desc: 'open my resume (PDF)', run: function () { openUrl('GriffinAnselResume.pdf', 'resume.pdf'); } },
    contact: {
      desc: 'how to reach me',
      run: function () {
        print([
          'email:     <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>',
          'linkedin:  <a href="https://www.linkedin.com/in/griffinansel" target="_blank" rel="noopener">linkedin.com/in/griffinansel</a>',
          'github:    <a href="https://github.com/gansel51" target="_blank" rel="noopener">github.com/gansel51</a>'
        ]);
      }
    },
    email: { desc: 'compose an email', run: function () { print('opening mail client...', 'dim'); window.location.href = 'mailto:' + EMAIL; } },
    linkedin: { desc: 'open LinkedIn', run: function () { openUrl('https://www.linkedin.com/in/griffinansel', 'linkedin'); } },
    github: { desc: 'open GitHub', run: function () { openUrl('https://github.com/gansel51', 'github'); } },
    theme: {
      desc: 'recolor the particles: theme &lt;name&gt;',
      run: function (args) {
        var p = particles();
        var names = p ? p.themes.join(' | ') : '';
        if (!p) return print('particles are offline');
        if (!args[0]) return print('usage: theme &lt;' + names + '&gt;');
        if (/^#[0-9a-f]{6}$/i.test(args[0])) { p.setColor(args[0]); return print('custom color applied', 'ok'); }
        var ok = p.setTheme(args[0]);
        print(ok ? 'theme set to ' + esc(args[0]) : 'unknown theme. options: ' + names + ' (or a hex like #ff8800)', ok ? 'ok' : '');
      }
    },
    party: {
      desc: 'celebrate',
      run: function () {
        var p = particles();
        if (!p) return print('no party today');
        p.setTheme('rainbow');
        var s = p.size(), i = 0;
        var t = setInterval(function () {
          p.burst(Math.random() * s.w, Math.random() * s.h * 0.8, 18, true);
          if (++i >= 10) clearInterval(t);
        }, 160);
        print('🎉 party mode. <span class="dim">(theme teal to calm down)</span>');
      }
    },
    sudo: {
      desc: 'try it',
      hidden: true,
      run: function (args) {
        if (args.join(' ') === 'hire-me' || args.join(' ') === 'hire me') {
          print([
            '<span class="ok">[sudo] permission granted.</span>',
            'Excellent decision. Let\'s talk: <a href="mailto:' + EMAIL + '?subject=Let%27s%20work%20together">' + EMAIL + '</a>'
          ]);
          var p = particles();
          if (p) { var s = p.size(); p.burst(s.w / 2, s.h / 2, 40, true); }
        } else {
          print('guest is not in the sudoers file. This incident will be reported.<br><span class="dim">(hint: sudo hire-me)</span>');
        }
      }
    },
    date: { desc: 'current date', hidden: true, run: function () { print(new Date().toString()); } },
    echo: { desc: 'echo', hidden: true, run: function (args) { print(esc(args.join(' '))); } },
    pwd: { desc: 'pwd', hidden: true, run: function () { print('/home/guest'); } },
    rm: { desc: 'rm', hidden: true, run: function () { print('nice try.'); } },
    vim: { desc: 'vim', hidden: true, run: function () { print('you are now trapped forever. (just kidding: type <span class="ok">exit</span>)'); } },
    clear: { desc: 'clear the screen', run: function () { out.innerHTML = ''; } },
    exit: { desc: 'close the terminal', run: function () { close(); } }
  };

  function greet() {
    print([
      '<span class="accent">griffinansel.com</span> shell v2.0',
      'type <span class="ok">help</span> to see what you can do. Esc to close.',
      ''
    ]);
  }

  function run(raw) {
    var line = raw.trim();
    print('<span class="term-prompt">guest@ga:~$</span> ' + esc(line), 'cmd');
    if (!line) return;
    history.push(line);
    hIndex = history.length;
    var parts = line.split(/\s+/);
    var name = parts[0].toLowerCase();
    var cmd = COMMANDS[name];
    if (!cmd) return print('command not found: ' + esc(name) + '. try <span class="ok">help</span>');
    cmd.run(parts.slice(1));
  }

  function complete() {
    var v = input.value;
    var parts = v.split(/\s+/);
    var pool, prefix;
    if (parts.length <= 1) {
      pool = Object.keys(COMMANDS).filter(function (k) { return !COMMANDS[k].hidden; });
      prefix = parts[0];
    } else if (parts[0] === 'cat') {
      pool = Object.keys(CONTENT.files).concat('resume.pdf');
      prefix = parts[1];
    } else if (parts[0] === 'theme' && particles()) {
      pool = particles().themes;
      prefix = parts[1];
    } else return;
    var hits = pool.filter(function (k) { return k.indexOf(prefix) === 0; });
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0];
      input.value = parts.join(' ') + (parts.length === 1 ? ' ' : '');
    } else if (hits.length > 1) {
      print(hits.join('   '), 'dim');
    }
  }

  function setMode(mode) {
    term.classList.remove('minimized', 'maximized');
    if (mode) term.classList.add(mode);
    var max = term.querySelector('[data-action="maximize"]');
    var min = term.querySelector('[data-action="minimize"]');
    max.setAttribute('aria-label', mode === 'maximized' ? 'Restore terminal size' : 'Maximize terminal');
    min.setAttribute('aria-label', mode === 'minimized' ? 'Restore terminal' : 'Minimize terminal');
    if (mode === 'minimized') { if (term.contains(document.activeElement)) document.activeElement.blur(); }
    else { input.focus(); out.scrollTop = out.scrollHeight; }
  }

  function open() {
    if (!term.hidden) { if (term.classList.contains('minimized')) setMode(''); return; }
    lastFocus = document.activeElement;
    term.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    if (!greeted) { greet(); greeted = true; }
    input.focus();
  }

  function close() {
    if (term.hidden) return;
    term.hidden = true;
    term.classList.remove('minimized', 'maximized');
    toggle.setAttribute('aria-expanded', 'false');
    if (term.contains(document.activeElement)) document.activeElement.blur();
    // return focus to whatever opened it; fall back to the launcher button
    var back = lastFocus && lastFocus !== document.body && document.contains(lastFocus) ? lastFocus : toggle;
    back.focus({ preventScroll: true });
  }

  function init() {
    term = document.getElementById('terminal');
    out = document.getElementById('term-output');
    input = document.getElementById('term-input');
    form = document.getElementById('term-form');
    toggle = document.getElementById('term-toggle');
    if (!term) return;

    toggle.addEventListener('click', open);
    term.querySelector('.term-close').addEventListener('click', close);
    term.querySelector('[data-action="close"]').addEventListener('click', close);
    term.querySelector('[data-action="minimize"]').addEventListener('click', function (e) {
      e.stopPropagation();
      setMode(term.classList.contains('minimized') ? '' : 'minimized');
    });
    term.querySelector('[data-action="maximize"]').addEventListener('click', function (e) {
      e.stopPropagation();
      setMode(term.classList.contains('maximized') ? '' : 'maximized');
    });
    // clicking the title bar of a minimized terminal restores it
    term.querySelector('.term-bar').addEventListener('click', function (e) {
      if (term.classList.contains('minimized') && !e.target.closest('button')) setMode('');
    });
    term.querySelector('.term-bar').addEventListener('dblclick', function (e) {
      if (!e.target.closest('button') && !term.classList.contains('minimized')) {
        setMode(term.classList.contains('maximized') ? '' : 'maximized');
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      run(input.value);
      input.value = '';
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (hIndex > 0) input.value = history[--hIndex];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (hIndex < history.length - 1) input.value = history[++hIndex];
        else { hIndex = history.length; input.value = ''; }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        complete();
      } else if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        out.innerHTML = '';
      }
    });

    // clicking anywhere in the output focuses the prompt (unless selecting / clicking a link)
    out.addEventListener('mouseup', function (e) {
      if (!e.target.closest('a') && !window.getSelection().toString()) input.focus();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      // T opens the terminal; ` / ~ (matched by physical key, so dead-key layouts work) too
      var isToggleKey = e.code === 'Backquote' || e.key === '`' || e.key === '~' || e.key === 't' || e.key === 'T' || e.key === 'Dead' && e.code === 'Backquote';
      if (isToggleKey && !e.repeat && (term.hidden || term.classList.contains('minimized')) && !e.metaKey && !e.ctrlKey && !e.altKey &&
          !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) {
        e.preventDefault();
        open();
        return;
      }
      // simple focus trap while open
      if (e.key === 'Tab' && !term.hidden && document.activeElement !== input) {
        var f = term.querySelectorAll('button, input, a[href]');
        if (!term.contains(document.activeElement)) { e.preventDefault(); input.focus(); }
        else if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      }
    });
  }

  window.siteTerminal = { init: init, open: open, close: close };
})();
