/* Quiz engine: practice mode (instant feedback) and exam mode (timer, flags, results). */
(function () {
  var ACTIVE_KEY = 'apd01:active';
  var LEVEL_KEY = 'apd01:level-active';
  function keyFor(mode) { return mode === 'level' ? LEVEL_KEY : ACTIVE_KEY; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function range(n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; }
  function text(s) { return APD.inline(s).replace(/\n/g, '<br>'); }
  function sameSet(a, b) { if (a.length !== b.length) return false; var s = a.slice().sort().join(','); return s === b.slice().sort().join(','); }

  /* Choose questions with priority: unseen > last wrong > seen correct (lower streak first). */
  function pick(pool, count, strategy) {
    var ans = APD.store.get().answers;
    var scored = pool.map(function (q) {
      var a = ans[q.id];
      var p;
      if (strategy === 'random') p = 0;
      else if (strategy === 'wrong') p = !a ? 50 : (a.last ? 100 + (a.streak || 0) : 0);
      else p = !a ? 0 : (a.last ? 10 + (a.streak || 0) * 5 : 1);
      return { q: q, p: p + Math.random() * 3 };
    });
    scored.sort(function (x, y) { return x.p - y.p; });
    return scored.slice(0, count).map(function (x) { return x.q; });
  }

  /* Exam blueprint: questions per domain proportional to official weights (50 → 9/21/11/9). */
  function examSet(total) {
    var alloc = APD.DOMAINS.map(function (d) { return { d: d.id, n: Math.round(total * d.weight / 100) }; });
    var diff = total - alloc.reduce(function (a, x) { return a + x.n; }, 0);
    alloc[1].n += diff; // adjust on the heaviest domain
    var out = [];
    alloc.forEach(function (x) {
      var pool = APD.db.domainQuestions(x.d);
      out = out.concat(pick(pool, Math.min(x.n, pool.length), 'smart'));
    });
    return shuffle(out);
  }

  function Quiz(opts) {
    this.mode = opts.mode; // 'practice' | 'exam' | 'level' (diagnostic: no timer, no feedback, "No lo sé")
    this.variant = opts.variant || '';
    this.title = opts.title || '';
    this.items = (opts.items || opts.questions.map(function (q) {
      return { id: q.id, perm: shuffle(range(q.options.length)), sel: [], checked: false, flag: false, dk: false };
    }));
    this.idx = opts.idx || 0;
    this.started = opts.started || Date.now();
    this.limitMs = opts.limitMs || 0;
    this.finished = false;
    this.onExit = opts.onExit;
    this.timer = null;
  }

  Quiz.prototype.q = function (i) { return APD.db.qById[this.items[i].id]; };

  Quiz.prototype.persist = function () {
    if (this.mode === 'practice' || this.finished) return;
    localStorage.setItem(keyFor(this.mode), JSON.stringify({
      mode: this.mode, variant: this.variant, title: this.title, items: this.items, idx: this.idx, started: this.started, limitMs: this.limitMs
    }));
  };
  Quiz.clearActive = function (mode) { localStorage.removeItem(keyFor(mode || 'exam')); };
  Quiz.loadActive = function (mode) {
    try {
      var s = JSON.parse(localStorage.getItem(keyFor(mode || 'exam')) || 'null');
      if (!s || !s.items || !s.items.every(function (it) { return APD.db.qById[it.id]; })) return null;
      return s;
    } catch (e) { return null; }
  };

  Quiz.prototype.isCorrect = function (i) {
    var it = this.items[i], q = this.q(i);
    var given = it.sel.map(function (k) { return it.perm[k]; });
    return sameSet(given, q.answer);
  };

  Quiz.prototype.mount = function (root) {
    this.root = root;
    var self = this;
    if (this.mode !== 'practice') {
      if (this.limitMs) this.timer = setInterval(function () { self.tick(); }, 1000);
      this._vis = function () { self.persist(); };
      window.addEventListener('beforeunload', this._vis);
    }
    this.render();
  };

  Quiz.prototype.destroy = function () {
    if (this.timer) clearInterval(this.timer);
    if (this._vis) window.removeEventListener('beforeunload', this._vis);
  };

  Quiz.prototype.remaining = function () { return Math.max(0, this.limitMs - (Date.now() - this.started)); };

  Quiz.prototype.tick = function () {
    if (this.finished || !this.limitMs) return;
    var el = this.root.querySelector('#qTimer');
    var r = this.remaining();
    if (el) {
      var m = Math.floor(r / 60000), s = Math.floor((r % 60000) / 1000);
      el.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      el.classList.toggle('warn', r < 10 * 60000);
    }
    if (r <= 0) { APD.toast('Tiempo agotado: se corrige el simulacro.'); this.finish(); }
    else if (Math.floor(r / 1000) % 15 === 0) this.persist();
  };

  Quiz.prototype.render = function () {
    if (this.finished) return this.renderResults();
    var self = this, i = this.idx, it = this.items[i], q = this.q(i);
    var multi = q.type === 'multi';
    var need = q.answer.length;
    var obj = APD.OBJECTIVES.find(function (o) { return o.id === q.objective; });
    var reveal = this.mode === 'practice' && it.checked;

    var head = '<div class="quiz-head">' +
      '<div><span class="tag">' + q.objective + '</span> <span class="muted small">' + APD.esc(obj ? obj.es : '') + '</span></div>' +
      '<div class="quiz-meta">' +
        (this.mode === 'exam' ? '<span class="timer" id="qTimer">--:--</span>' : '') +
        '<span class="muted">' + (i + 1) + ' / ' + this.items.length + '</span>' +
      '</div></div>' +
      '<div class="progress thin"><span style="width:' + Math.round((i + 1) / this.items.length * 100) + '%"></span></div>';

    var opts = it.perm.map(function (orig, k) {
      var sel = it.sel.indexOf(k) !== -1;
      var cls = 'opt' + (sel ? ' sel' : '');
      if (reveal) {
        var isAns = q.answer.indexOf(orig) !== -1;
        if (isAns) cls += ' right';
        else if (sel) cls += ' wrong';
      }
      return '<button class="' + cls + '" data-k="' + k + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + sel + '"' + (reveal ? ' disabled' : '') + '>' +
        '<span class="opt-mark">' + String.fromCharCode(65 + k) + '</span><span class="opt-text">' + text(q.options[orig]) + '</span></button>';
    }).join('');

    var body = '<article class="card question">' +
      '<p class="q-text">' + text(q.question) + '</p>' +
      (multi ? '<p class="hint">Selecciona ' + need + ' respuestas.</p>' : '') +
      '<div class="opts" role="' + (multi ? 'group' : 'radiogroup') + '">' + opts + '</div>';

    if (reveal) {
      var ok = this.isCorrect(i);
      body += '<div class="feedback ' + (ok ? 'ok' : 'ko') + '"><strong>' + (ok ? '¡Correcto!' : 'Incorrecto') + '</strong>' +
        (ok ? '' : ' · Respuesta correcta: ' + q.answer.map(function (a) { return '<b>' + String.fromCharCode(65 + it.perm.indexOf(a)) + '</b>'; }).join(', ')) + '</div>' +
        '<div class="explain">' + APD.md(q.explanation_es || '') + '</div>' + sourcesHtml(q);
    }
    body += '</article>';

    if (this.mode === 'level') {
      body = body.replace('</article>', (it.dk ? '<p class="dk-note">Marcada como «No lo sé».</p>' : '') + '</article>');
    }
    var nav = '<div class="quiz-nav">';
    if (this.mode === 'practice') {
      nav += '<button class="btn btn-ghost" data-act="exit">Salir</button>';
      if (!it.checked) nav += '<button class="btn btn-primary" data-act="check"' + (it.sel.length ? '' : ' disabled') + '>Comprobar</button>';
      else nav += '<button class="btn btn-primary" data-act="next">' + (i === this.items.length - 1 ? 'Ver resultado' : 'Siguiente') + '</button>';
    } else {
      nav += '<button class="btn btn-ghost" data-act="prev"' + (i === 0 ? ' disabled' : '') + '>← Anterior</button>' +
        (this.mode === 'level'
          ? '<button class="btn btn-ghost dk' + (it.dk ? ' on' : '') + '" data-act="dk" title="Mejor que adivinar: así el diagnóstico es fiable">No lo sé</button>'
          : '<button class="btn btn-ghost flag' + (it.flag ? ' on' : '') + '" data-act="flag">⚑ ' + (it.flag ? 'Marcada' : 'Marcar') + '</button>') +
        (i < this.items.length - 1 ? '<button class="btn btn-primary" data-act="next">Siguiente →</button>'
                                   : '<button class="btn btn-primary" data-act="review">Revisar y entregar</button>');
    }
    nav += '</div>';

    var grid = '';
    if (this.mode !== 'practice') {
      grid = '<details class="navgrid-wrap"' + (this._gridOpen ? ' open' : '') + '><summary>Mapa de preguntas</summary><div class="navgrid">' +
        this.items.map(function (x, k) {
          return '<button class="' + (k === i ? 'cur ' : '') + (x.sel.length || x.dk ? 'ans ' : '') + (x.flag || x.dk ? 'flg' : '') + '" data-go="' + k + '">' + (k + 1) + '</button>';
        }).join('') + '</div></details>';
    }

    this.root.innerHTML = '<div class="quiz">' + head + body + nav + grid + '</div>';
    this.bind();
    if (this.mode === 'exam') this.tick();
  };

  function sourcesHtml(q) {
    if (!q.sources || !q.sources.length) return '';
    return '<div class="sources"><span class="muted small">Fuentes:</span> ' + q.sources.map(function (s) {
      return '<a href="' + APD.esc(s.url) + '" target="_blank" rel="noopener">' + APD.esc(s.title || s.url) + '</a>';
    }).join(' · ') + '</div>';
  }
  Quiz.sourcesHtml = sourcesHtml;

  Quiz.prototype.bind = function () {
    var self = this, root = this.root;
    root.querySelectorAll('.opt').forEach(function (b) {
      b.addEventListener('click', function () { self.select(+b.dataset.k); });
    });
    root.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () { self.act(b.dataset.act); });
    });
    root.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { self._gridOpen = true; self.idx = +b.dataset.go; self.render(); });
    });
    var det = root.querySelector('.navgrid-wrap');
    if (det) det.addEventListener('toggle', function () { self._gridOpen = det.open; });
    this._key && document.removeEventListener('keydown', this._key);
    this._key = function (e) {
      if (!document.body.contains(root) || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      var k = e.key.toUpperCase();
      if (k >= 'A' && k <= 'E' && k.length === 1) { var n = k.charCodeAt(0) - 65; if (n < self.items[self.idx].perm.length) self.select(n); }
      else if (k >= '1' && k <= '5' && k.length === 1) { var m = +k - 1; if (m < self.items[self.idx].perm.length) self.select(m); }
      else if (e.key === 'Enter') {
        var p = root.querySelector('.quiz-nav .btn-primary');
        if (p && !p.disabled) { e.preventDefault(); p.click(); }
      }
    };
    document.addEventListener('keydown', this._key);
  };

  Quiz.prototype.select = function (k) {
    var it = this.items[this.idx], q = this.q(this.idx);
    if (this.mode === 'practice' && it.checked) return;
    if (q.type === 'multi') {
      var p = it.sel.indexOf(k);
      if (p === -1) it.sel.push(k); else it.sel.splice(p, 1);
    } else it.sel = [k];
    it.dk = false;
    this.persist();
    this.render();
  };

  Quiz.prototype.act = function (a) {
    var self = this;
    if (a === 'check') {
      var it = this.items[this.idx], q = this.q(this.idx);
      if (q.type === 'multi' && it.sel.length !== q.answer.length) {
        APD.toast('Esta pregunta pide ' + q.answer.length + ' respuestas.');
        return;
      }
      it.checked = true;
      APD.store.recordAnswer(q.id, this.isCorrect(this.idx));
      this.render();
    } else if (a === 'next') {
      if (this.idx < this.items.length - 1) { this.idx++; this.render(); window.scrollTo(0, 0); }
      else { this.finished = true; this.render(); }
    } else if (a === 'prev') {
      if (this.idx > 0) { this.idx--; this.render(); }
    } else if (a === 'dk') {
      var cur = this.items[this.idx];
      cur.dk = !cur.dk; if (cur.dk) cur.sel = [];
      this.persist();
      if (cur.dk && this.idx < this.items.length - 1) { this.idx++; window.scrollTo(0, 0); }
      this.render();
    } else if (a === 'flag') {
      this.items[this.idx].flag = !this.items[this.idx].flag; this.persist(); this.render();
    } else if (a === 'exit') {
      var answered = this.items.filter(function (x) { return x.checked; }).length;
      if (answered) { this.finished = true; this.render(); } else if (this.onExit) this.onExit();
    } else if (a === 'review') {
      this.renderReview();
    }
  };

  Quiz.prototype.renderReview = function () {
    var self = this;
    var lvl = this.mode === 'level';
    var un = this.items.filter(function (x) { return !x.sel.length && !x.dk; }).length;
    var fl = this.items.filter(function (x) { return lvl ? x.dk : x.flag; }).length;
    this.root.innerHTML = '<div class="quiz"><div class="quiz-head"><h2>Revisión antes de entregar</h2>' + (lvl ? '' : '<span class="timer" id="qTimer">--:--</span>') + '</div>' +
      '<div class="card"><p>Sin responder: <b>' + un + '</b> · ' + (lvl ? '«No lo sé»' : 'Marcadas para revisar') + ': <b>' + fl + '</b></p>' +
      '<div class="navgrid">' + this.items.map(function (x, k) {
        return '<button class="' + (x.sel.length || x.dk ? 'ans ' : '') + (x.flag || x.dk ? 'flg' : '') + '" data-go="' + k + '">' + (k + 1) + '</button>';
      }).join('') + '</div>' +
      '<p class="muted small">' + (lvl ? 'Las que dejes sin responder cuentan como «No lo sé». En la prueba de nivel es mejor reconocer que no lo sabes que adivinar.'
                                      : 'En el examen real no se penalizan los fallos: no dejes ninguna en blanco.') + '</p></div>' +
      '<div class="quiz-nav"><button class="btn btn-ghost" data-go="' + (this.items.length - 1) + '">Volver</button>' +
      '<button class="btn btn-primary" id="submitExam">' + (lvl ? 'Ver mi diagnóstico' : 'Entregar examen') + '</button></div></div>';
    this.root.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { self.idx = +b.dataset.go; self.render(); });
    });
    this.root.querySelector('#submitExam').addEventListener('click', function () { self.finish(); });
    this.tick();
  };

  Quiz.prototype.finish = function () {
    if (this.finished) return;
    var self = this;
    this.finished = true;
    this.destroy();
    Quiz.clearActive(this.mode);
    if (this.mode === 'level') {
      var mins = Math.round((Date.now() - this.started) / 60000);
      var items = this.items.map(function (it, k) {
        var q = self.q(k), ok = !it.dk && it.sel.length > 0 && self.isCorrect(k);
        APD.store.recordAnswer(q.id, ok);
        return { id: q.id, o: q.objective, d: q.domain, diff: q.difficulty || 2, ok: ok, dk: it.dk || !it.sel.length,
                 given: it.sel.map(function (s) { return it.perm[s]; }) };
      });
      this.levelRec = { at: Date.now(), mins: mins, variant: this.variant, items: items };
      APD.store.addLevel(this.levelRec);
      this.render();
      window.scrollTo(0, 0);
      return;
    }
    var byDomain = {};
    APD.DOMAINS.forEach(function (d) { byDomain[d.id] = [0, 0]; });
    var correct = 0;
    var recItems = this.items.map(function (it, k) {
      var q = self.q(k), ok = self.isCorrect(k);
      if (ok) correct++;
      byDomain[q.domain][1]++; if (ok) byDomain[q.domain][0]++;
      APD.store.recordAnswer(q.id, ok);
      return { id: q.id, given: it.sel.map(function (s) { return it.perm[s]; }), ok: ok };
    });
    APD.store.addExam({
      at: Date.now(), mins: Math.round((Date.now() - this.started) / 60000),
      total: this.items.length, correct: correct, byDomain: byDomain, items: recItems
    });
    this.render();
    window.scrollTo(0, 0);
  };

  Quiz.prototype.renderResults = function () {
    var self = this;
    if (this.mode === 'level') {
      if (this.levelRec) return APD.renderLevelReport(this.root, this.levelRec, { fresh: true });
      return this.onExit && this.onExit();
    }
    var done = this.items.map(function (it, k) { return { it: it, k: k, q: self.q(k) }; })
      .filter(function (x) { return self.mode === 'exam' || x.it.checked; });
    var ok = done.filter(function (x) { return self.isCorrect(x.k); }).length;
    var pct = done.length ? ok / done.length : 0;
    var byDomain = {};
    done.forEach(function (x) {
      var d = x.q.domain; byDomain[d] = byDomain[d] || [0, 0]; byDomain[d][1]++; if (self.isCorrect(x.k)) byDomain[d][0]++;
    });
    var verdict = pct >= 0.8 ? ['ok', 'Muy buen resultado'] : pct >= 0.7 ? ['mid', 'Cerca: refuerza los dominios más flojos'] : ['ko', 'Aún no: repasa el temario de los dominios en rojo'];

    var html = '<div class="quiz"><h1>' + (this.mode === 'exam' ? 'Resultado del simulacro' : 'Resultado de la práctica') + '</h1>' +
      '<div class="card result ' + verdict[0] + '"><div class="big">' + Math.round(pct * 100) + '%</div>' +
      '<div><b>' + ok + ' / ' + done.length + '</b> correctas · ' + verdict[1] +
      (this.mode === 'exam' ? '<p class="muted small">El examen real usa una escala de 200 a 800 (aprobado = 600) que no equivale directamente a un porcentaje. Objetivo prudente: ≥ 80 % de forma constante en los simulacros.</p>' : '') +
      '</div></div>' +
      '<div class="card"><h3>Por dominio</h3>' + APD.DOMAINS.filter(function (d) { return byDomain[d.id]; }).map(function (d) {
        var v = byDomain[d.id], p = v[0] / v[1];
        return '<div class="bar-row"><span>' + d.name + ' <span class="muted small">(' + d.weight + '%)</span></span>' +
          '<div class="progress"><span class="' + (p >= 0.8 ? 'good' : p >= 0.7 ? 'mid' : 'bad') + '" style="width:' + Math.round(p * 100) + '%"></span></div>' +
          '<b>' + v[0] + '/' + v[1] + '</b></div>';
      }).join('') + '</div>' +
      '<div class="quiz-nav"><button class="btn btn-ghost" data-act="exit2">Terminar</button>' +
      (done.some(function (x) { return !self.isCorrect(x.k); }) ? '<button class="btn btn-primary" data-act="retry">Practicar las falladas</button>' : '') + '</div>' +
      '<h2>Revisión detallada</h2>' +
      done.map(function (x) { return reviewCard(x.q, x.it, self.isCorrect(x.k)); }).join('') + '</div>';
    this.root.innerHTML = html;
    var exit = this.root.querySelector('[data-act="exit2"]');
    exit.addEventListener('click', function () { self.onExit && self.onExit(); });
    var retry = this.root.querySelector('[data-act="retry"]');
    if (retry) retry.addEventListener('click', function () {
      var wrong = done.filter(function (x) { return !self.isCorrect(x.k); }).map(function (x) { return x.q; });
      APD.startPractice(wrong, 'Repaso de falladas');
    });
  };

  function reviewCard(q, it, ok) {
    var given = it.sel.map(function (s) { return it.perm[s]; });
    return '<details class="card review ' + (ok ? 'ok' : 'ko') + '"><summary><span class="dot"></span>' +
      '<span class="tag">' + q.objective + '</span> ' + APD.inline(q.question.length > 140 ? q.question.slice(0, 140) + '…' : q.question) + '</summary>' +
      '<p class="q-text">' + text(q.question) + '</p><ul class="rev-opts">' +
      q.options.map(function (o, k) {
        var isA = q.answer.indexOf(k) !== -1, isG = given.indexOf(k) !== -1;
        return '<li class="' + (isA ? 'right' : isG ? 'wrong' : '') + '">' + (isA ? '✔ ' : isG ? '✘ ' : '') + text(o) + (isG ? ' <span class="muted small">(tu respuesta)</span>' : '') + '</li>';
      }).join('') + '</ul><div class="explain">' + APD.md(q.explanation_es || '') + '</div>' + sourcesHtml(q) + '</details>';
  }
  Quiz.reviewCard = reviewCard;

  APD.Quiz = Quiz;
  APD.pick = pick;
  APD.examSet = examSet;
  APD.shuffle = shuffle;
})();
