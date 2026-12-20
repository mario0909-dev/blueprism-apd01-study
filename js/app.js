/* App shell: router, theme, install prompt, service worker. */
window.APP_VERSION = '1.1.0';
(function () {
  var main = document.getElementById('main');
  var sidebar = document.getElementById('sidebar');
  var scrim = document.getElementById('scrim');
  var menuBtn = document.getElementById('menuBtn');

  APD.toast = function (msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  APD.applyTheme = function () {
    var t = APD.store.setting('theme') || 'auto';
    if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    document.querySelector('meta[name=theme-color]').setAttribute('content', t === 'dark' ? '#0f1726' : '#0b5cab');
  };
  document.getElementById('themeBtn').addEventListener('click', function () {
    var cur = document.documentElement.dataset.theme;
    APD.store.setting('theme', cur === 'dark' ? 'light' : 'dark');
    APD.applyTheme();
  });

  APD.refreshPill = function () {
    if (!APD.db.questions.length) return;
    var r = APD.db.readiness().overall;
    var p = document.getElementById('readinessPill');
    p.textContent = 'Listo ' + Math.round(r * 100) + '%';
    p.className = 'pill ' + (r >= 0.8 ? 'good' : r >= 0.6 ? 'mid' : 'bad');
  };

  function closeMenu() { document.body.classList.remove('menu-open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open); scrim.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
  });
  scrim.addEventListener('click', closeMenu);

  APD.startPractice = function (questions, title) {
    if (!questions.length) { APD.toast('No hay preguntas.'); return; }
    if (APD.currentQuiz) APD.currentQuiz.destroy();
    var host = document.createElement('div');
    main.innerHTML = ''; main.appendChild(host);
    var back = location.hash || '#/';
    var qz = new APD.Quiz({ mode: 'practice', title: title, questions: questions, onExit: function () { APD.currentQuiz = null; APD.route(back); } });
    APD.currentQuiz = qz;
    qz.mount(host);
    window.scrollTo(0, 0);
  };

  APD.route = function (forceHash) {
    if (forceHash && forceHash !== location.hash) { location.hash = forceHash; return; }
    if (APD.currentQuiz) {
      if (APD.currentQuiz.mode !== 'practice' && !APD.currentQuiz.finished) APD.currentQuiz.persist();
      APD.currentQuiz.destroy(); APD.currentQuiz = null;
    }
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean).map(decodeURIComponent);
    var name = parts[0] || 'home';
    var view = APD.views[name] || APD.views.home;
    sidebar.querySelectorAll('a[data-route]').forEach(function (a) {
      a.classList.toggle('active', a.dataset.route === (APD.views[name] ? name : 'home'));
    });
    closeMenu();
    main.innerHTML = '';
    view(main, parts.slice(1));
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    APD.refreshPill();
  };
  window.addEventListener('hashchange', function () { APD.route(); });

  // Install prompt (Chrome/Edge/Android). On iOS: Share → Add to Home Screen.
  var deferred = null;
  var installBtn = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; installBtn.hidden = false; });
  installBtn.addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; installBtn.hidden = true; });
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        nw && nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) APD.toast('Contenido actualizado: recarga para ver la nueva versión.');
        });
      });
    }).catch(function (e) { console.warn('SW', e); });
  }

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', APD.applyTheme);
  APD.applyTheme();
  APD.db.load().then(function () { APD.route(); });
})();
