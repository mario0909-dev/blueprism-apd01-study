/* Route views. Each view receives the <main> element and route params. */
(function () {
  var E = APD.esc, DB = function () { return APD.db; };
  var DAY = 86400000;

  function pct(x) { return Math.round((x || 0) * 100) + '%'; }
  function bar(p, cls) {
    var c = cls || (p >= 0.8 ? 'good' : p >= 0.6 ? 'mid' : p > 0 ? 'bad' : '');
    return '<div class="progress"><span class="' + c + '" style="width:' + Math.round(p * 100) + '%"></span></div>';
  }
  function obj(id) { return APD.OBJECTIVES.find(function (o) { return o.id === id; }); }
  function dom(id) { return APD.DOMAINS.find(function (d) { return d.id === id; }); }
  function fmtDate(ts) { return new Date(ts).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function daysTo(dateStr) {
    if (!dateStr) return null;
    var t = new Date(dateStr + 'T09:00:00').getTime();
    return Math.ceil((t - Date.now()) / DAY);
  }
  function wrongQuestions() {
    var st = APD.store.get().answers;
    return DB().questions.filter(function (q) { return st[q.id] && !st[q.id].last; });
  }
  function dueCards() { return DB().cards.filter(function (c) { return APD.store.cardDue(c.key); }); }
  function emptyContent() {
    return '<div class="card empty"><p>El contenido todavía no está cargado. Si acabas de instalar la app, revisa tu conexión y recarga.</p></div>';
  }

  /* ---------------- Study plan ---------------- */
  function objWeight(id) {
    var d = dom(obj(id).d);
    var n = APD.OBJECTIVES.filter(function (o) { return o.d === d.id; }).length;
    return d.weight / n;
  }
  function buildPlan() {
    var date = APD.store.setting('examDate');
    var days = daysTo(date);
    var weeks = days && days > 0 ? Math.max(1, Math.ceil(days / 7)) : 8;
    var reviewWeeks = weeks >= 6 ? 2 : weeks >= 2 ? 1 : 0;
    var studyWeeks = Math.max(1, weeks - reviewWeeks);
    var total = APD.STUDY_ORDER.reduce(function (a, id) { return a + objWeight(id); }, 0);
    var per = total / studyWeeks;
    var plan = [], cur = [], acc = 0, wk = 0;
    APD.STUDY_ORDER.forEach(function (id) {
      cur.push(id); acc += objWeight(id);
      if (acc >= per * (wk + 1) - 0.01 && wk < studyWeeks - 1) { plan.push({ type: 'study', objs: cur }); cur = []; wk++; }
    });
    if (cur.length) plan.push({ type: 'study', objs: cur });
    while (plan.length < studyWeeks) plan.push({ type: 'study', objs: [] });
    for (var r = 0; r < reviewWeeks; r++) plan.push({ type: r === reviewWeeks - 1 ? 'final' : 'review', objs: [] });
    var start = days && days > 0 ? Date.now() : null;
    plan.forEach(function (w, i) {
      w.n = i + 1;
      if (start) { w.from = start + i * 7 * DAY; w.to = Math.min(start + (i + 1) * 7 * DAY - DAY, new Date(date + 'T09:00:00').getTime()); }
    });
    return { weeks: plan, hasDate: !!start, days: days };
  }
  APD.buildPlan = buildPlan;

  function currentWeek(plan) {
    if (!plan.hasDate) {
      // without a date: first week with an unfinished objective
      for (var i = 0; i < plan.weeks.length; i++) {
        var w = plan.weeks[i];
        if (w.type !== 'study' || w.objs.some(function (id) { return !DB().objectiveProgress(id).done; })) return w;
      }
      return plan.weeks[plan.weeks.length - 1];
    }
    var now = Date.now();
    return plan.weeks.find(function (w) { return now >= w.from && now <= w.to + DAY; }) || plan.weeks[0];
  }

  /* ---------------- Views ---------------- */
  var V = {};

  V.home = function (el) {
    var db = DB();
    if (!db.questions.length) { el.innerHTML = '<h1>Inicio</h1>' + emptyContent(); return; }
    var r = db.readiness();
    var days = daysTo(APD.store.setting('examDate'));
    var plan = buildPlan(), wk = currentWeek(plan);
    var nextObj = wk.objs.find(function (id) { return !db.objectiveProgress(id).done; });
    var wrong = wrongQuestions().length, due = dueCards().length;
    var exams = APD.store.get().exams, last = exams[exams.length - 1];
    var streak = APD.store.streakDays();

    el.innerHTML =
      '<section class="hero card">' +
        '<div class="ring" style="--p:' + Math.round(r.overall * 100) + '"><span>' + pct(r.overall) + '</span></div>' +
        '<div><h1>Tu preparación para el APD01</h1>' +
        '<p class="muted">Estimación ponderada por el peso oficial de cada dominio (dominio dominado = lo has visto y aciertas en tu último intento).</p>' +
        '<div class="chips">' +
          (days !== null && days >= 0 ? '<span class="chip">📅 ' + days + ' días para el examen</span>' : '<a class="chip" href="#/plan">📅 Fija la fecha del examen</a>') +
          '<span class="chip">🔥 Racha: ' + streak + ' día' + (streak === 1 ? '' : 's') + '</span>' +
          '<span class="chip">❓ ' + db.questions.length + ' preguntas</span>' +
          (function () {
            var lv = APD.store.get().levels || [], l = lv[lv.length - 1];
            if (!l) return '<a class="chip chip-cta" href="#/nivel">🎯 Haz la prueba de nivel</a>';
            return '<a class="chip" href="#/nivel/informe/' + (lv.length - 1) + '">🎯 Nivel: ' + pct(APD.levelAnalyse(l).overall) + ' (' + fmtDate(l.at) + ')</a>';
          })() +
        '</div></div>' +
      '</section>' +
      '<div class="grid3">' +
        '<a class="card action" href="' + (nextObj ? '#/temario/' + nextObj : '#/simulacro') + '"><span class="k">Hoy te toca</span>' +
          '<b>' + (nextObj ? nextObj + ' · ' + E(obj(nextObj).es) : (wk.type === 'study' ? 'Semana completada: haz un simulacro' : 'Simulacros y repaso')) + '</b>' +
          '<span class="muted small">Semana ' + wk.n + ' de ' + plan.weeks.length + ' del plan</span></a>' +
        '<a class="card action" href="#/flashcards"><span class="k">Flashcards pendientes</span><b>' + due + '</b><span class="muted small">Repaso espaciado (Leitner)</span></a>' +
        '<a class="card action" href="#/fallos"><span class="k">Preguntas falladas</span><b>' + wrong + '</b><span class="muted small">Se van al acertarlas de nuevo</span></a>' +
      '</div>' +
      '<div class="grid2">' +
        '<section class="card"><h2>Dominios del examen</h2>' + r.parts.map(function (p) {
          return '<div class="bar-row"><span><b>' + p.d.name + '</b> <span class="muted small">' + p.d.weight + '% · visto ' + pct(p.s.coverage) + '</span></span>' + bar(p.score) + '<b>' + pct(p.score) + '</b></div>';
        }).join('') + '</section>' +
        '<section class="card"><h2>Último simulacro</h2>' + (last
          ? '<p class="bigstat">' + Math.round(last.correct / last.total * 100) + '% <span class="muted small">(' + last.correct + '/' + last.total + ', ' + last.mins + ' min, ' + fmtDate(last.at) + ')</span></p>' +
            '<p class="muted small">Media de los 3 últimos: ' + pct(db.recentExamAvg(3)) + '. Objetivo: ≥ 80 % de forma constante.</p>'
          : '<p class="muted">Aún no has hecho ningún simulacro. Cuando hayas repasado varios temas, haz uno completo: 50 preguntas en 75 minutos.</p>') +
          '<div class="row"><a class="btn btn-primary" href="#/simulacro">Simulacro</a><a class="btn btn-ghost" href="#/practica">Práctica libre</a></div></section>' +
      '</div>';
  };

  V.temario = function (el, params) {
    var db = DB();
    if (params[0]) return V.objective(el, params[0]);
    el.innerHTML = '<h1>Temario y resúmenes</h1><p class="muted">Temario oficial del nuevo APD01 (Handbook rev. 4.0). Marca cada resumen como estudiado y practica cada objetivo hasta dominarlo.</p>' +
      APD.DOMAINS.map(function (d) {
        var objs = APD.OBJECTIVES.filter(function (o) { return o.d === d.id; });
        return '<section class="card domain"><div class="domain-head"><h2><span class="dbadge" style="background:' + d.color + '">' + d.n + '</span> ' + d.name + '</h2><span class="weight">' + d.weight + '%</span></div>' +
          '<p class="muted small">' + d.es + '</p><ul class="objlist">' + objs.map(function (o) {
            var p = db.objectiveProgress(o.id), bo = db.byObjective[o.id];
            return '<li><a href="#/temario/' + o.id + '"><span class="tag">' + o.id + '</span><span class="ot">' + E(o.es) + '</span>' +
              '<span class="om">' + (p.done ? '<span class="okmark">✔</span>' : '') + '<span class="muted small">' + bo.questions.length + ' preg. · dominio ' + pct(p.stats.mastery * p.stats.coverage) + '</span></span></a>' + bar(p.stats.mastery * Math.min(1, p.stats.coverage / 0.6)) + '</li>';
          }).join('') + '</ul></section>';
      }).join('');
  };

  V.objective = function (el, id) {
    var db = DB(), o = obj(id);
    if (!o) { el.innerHTML = '<p>Objetivo no encontrado.</p>'; return; }
    var bo = db.byObjective[id], d = dom(o.d), p = db.objectiveProgress(id);
    var idx = APD.OBJECTIVES.indexOf(o);
    var prev = APD.OBJECTIVES[idx - 1], next = APD.OBJECTIVES[idx + 1];
    el.innerHTML = '<nav class="crumbs"><a href="#/temario">Temario</a> › ' + d.name + ' › ' + id + '</nav>' +
      '<h1><span class="tag big">' + id + '</span> ' + E(o.es) + '</h1>' +
      '<div class="row wrap">' +
        '<button class="btn btn-primary" id="practObj"' + (bo.questions.length ? '' : ' disabled') + '>Practicar este objetivo (' + bo.questions.length + ')</button>' +
        (bo.cards.length ? '<a class="btn btn-ghost" href="#/flashcards/' + id + '">Flashcards (' + bo.cards.length + ')</a>' : '') +
        (bo.labs.length ? '<a class="btn btn-ghost" href="#/labs/' + id + '">Laboratorios (' + bo.labs.length + ')</a>' : '') +
      '</div>' +
      '<p class="muted small">Visto ' + p.stats.seen + '/' + p.stats.total + ' preguntas · acierto en último intento ' + pct(p.stats.mastery) + '</p>' +
      (bo.sections.length ? bo.sections.map(function (s) {
        var done = APD.store.isStudied(s.key);
        return '<article class="card summary"><h2>' + E(s.title_es) + '</h2>' +
          (s.key_points_es && s.key_points_es.length ? '<div class="keypoints"><h3>Claves para el examen</h3><ul>' + s.key_points_es.map(function (k) { return '<li>' + APD.inline(k) + '</li>'; }).join('') + '</ul></div>' : '') +
          '<div class="md">' + APD.md(s.body_md) + '</div>' +
          (s.sources && s.sources.length ? '<div class="sources"><span class="muted small">Fuentes oficiales:</span> ' + s.sources.map(function (x) { return '<a href="' + E(x.url) + '" target="_blank" rel="noopener">' + E(x.title || x.url) + '</a>'; }).join(' · ') + '</div>' : '') +
          '<label class="check"><input type="checkbox" data-sec="' + s.key + '"' + (done ? ' checked' : '') + '> Resumen estudiado</label></article>';
      }).join('') : emptyContent()) +
      '<nav class="pager">' + (prev ? '<a class="btn btn-ghost" href="#/temario/' + prev.id + '">← ' + prev.id + '</a>' : '<span></span>') +
      (next ? '<a class="btn btn-ghost" href="#/temario/' + next.id + '">' + next.id + ' →</a>' : '') + '</nav>';
    el.querySelectorAll('[data-sec]').forEach(function (c) {
      c.addEventListener('change', function () { APD.store.markStudied(c.dataset.sec, c.checked); APD.refreshPill(); });
    });
    var b = el.querySelector('#practObj');
    if (b) b.addEventListener('click', function () {
      APD.startPractice(APD.pick(bo.questions, Math.min(15, bo.questions.length), 'smart'), 'Objetivo ' + id);
    });
  };

  V.practica = function (el) {
    var db = DB();
    if (!db.questions.length) { el.innerHTML = '<h1>Practicar</h1>' + emptyContent(); return; }
    el.innerHTML = '<h1>Practicar</h1><p class="muted">Corrección inmediata con explicación y fuente oficial. Las opciones se barajan en cada intento.</p>' +
      '<form class="card form" id="pf">' +
        '<fieldset><legend>Objetivos</legend><div class="row wrap small-gap">' +
          '<button type="button" class="btn btn-sm btn-ghost" data-all="1">Todos</button><button type="button" class="btn btn-sm btn-ghost" data-all="0">Ninguno</button></div>' +
          APD.DOMAINS.map(function (d) {
            return '<div class="objpick"><b>' + d.name + '</b>' + APD.OBJECTIVES.filter(function (o) { return o.d === d.id; }).map(function (o) {
              var n = db.byObjective[o.id].questions.length;
              return '<label class="check"><input type="checkbox" name="o" value="' + o.id + '" checked' + (n ? '' : ' disabled') + '> <span class="tag">' + o.id + '</span> ' + E(o.es) + ' <span class="muted small">(' + n + ')</span></label>';
            }).join('') + '</div>';
          }).join('') +
        '</fieldset>' +
        '<div class="grid2">' +
          '<label>Número de preguntas<select name="n"><option>10</option><option selected>20</option><option>30</option><option>50</option><option value="9999">Todas</option></select></label>' +
          '<label>Prioridad<select name="s"><option value="smart" selected>Inteligente (nuevas y falladas primero)</option><option value="random">Aleatoria</option><option value="wrong">Solo/antes las falladas</option></select></label>' +
          '<label>Dificultad<select name="d"><option value="">Todas</option><option value="1">Básica</option><option value="2">Media</option><option value="3">Difícil</option></select></label>' +
          '<label>Tipo<select name="t"><option value="">Todas</option><option value="single">Una respuesta</option><option value="multi">Varias respuestas</option></select></label>' +
        '</div>' +
        '<button class="btn btn-primary" type="submit">Empezar</button></form>';
    var f = el.querySelector('#pf');
    f.querySelectorAll('[data-all]').forEach(function (b) {
      b.addEventListener('click', function () { f.querySelectorAll('input[name=o]:not(:disabled)').forEach(function (c) { c.checked = b.dataset.all === '1'; }); });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var objs = Array.from(f.querySelectorAll('input[name=o]:checked')).map(function (c) { return c.value; });
      var diff = f.d.value, type = f.t.value;
      var pool = db.questions.filter(function (q) {
        return objs.indexOf(q.objective) !== -1 && (!diff || String(q.difficulty) === diff) && (!type || q.type === type);
      });
      if (f.s.value === 'wrong') {
        var st = APD.store.get().answers;
        var w = pool.filter(function (q) { return st[q.id] && !st[q.id].last; });
        if (w.length) pool = w;
      }
      if (!pool.length) { APD.toast('No hay preguntas con esos filtros.'); return; }
      APD.startPractice(APD.shuffle(APD.pick(pool, Math.min(+f.n.value, pool.length), f.s.value)), 'Práctica');
    });
  };

  V.simulacro = function (el) {
    var db = DB();
    if (!db.questions.length) { el.innerHTML = '<h1>Simulacro</h1>' + emptyContent(); return; }
    var active = APD.Quiz.loadActive();
    var extra = APD.store.setting('extraTime');
    var mins = APD.EXAM.minutes + (extra ? APD.EXAM.extraMinutes : 0);
    var exams = APD.store.get().exams.slice().reverse();
    el.innerHTML = '<h1>Simulacro de examen</h1>' +
      (active ? '<div class="card notice"><b>Tienes un simulacro a medias.</b> <button class="btn btn-primary btn-sm" id="resume">Continuar</button> <button class="btn btn-ghost btn-sm" id="discard">Descartar</button></div>' : '') +
      '<div class="card"><ul class="facts">' +
        '<li><b>50 preguntas</b> repartidas según los pesos oficiales: Object Development 9 · Process Development 21 · Process Implementation 11 · Leadership 9.</li>' +
        '<li><b>' + mins + ' minutos</b>' + (extra ? ' (75 + 30 extra por país no anglófono)' : '') + '. Puedes cambiarlo en Ajustes.</li>' +
        '<li>Sin corrección hasta entregar. Puedes marcar preguntas y volver a ellas.</li>' +
        '<li>Se priorizan preguntas que no has visto o que fallaste, para que cada simulacro sea distinto.</li>' +
      '</ul><button class="btn btn-primary" id="startExam">Empezar simulacro</button></div>' +
      (exams.length ? '<section class="card"><h2>Historial</h2><table class="hist"><thead><tr><th>Fecha</th><th>Resultado</th>' + APD.DOMAINS.map(function (d) { return '<th>' + d.id + '</th>'; }).join('') + '<th>Tiempo</th></tr></thead><tbody>' +
        exams.map(function (x) {
          return '<tr><td>' + fmtDate(x.at) + '</td><td><b>' + Math.round(x.correct / x.total * 100) + '%</b></td>' + APD.DOMAINS.map(function (d) {
            var v = x.byDomain[d.id] || [0, 0]; return '<td>' + (v[1] ? Math.round(v[0] / v[1] * 100) + '%' : '—') + '</td>';
          }).join('') + '<td>' + x.mins + ' min</td></tr>';
        }).join('') + '</tbody></table></section>' : '');
    function run(opts) {
      var host = document.createElement('div');
      el.innerHTML = ''; el.appendChild(host);
      var qz = new APD.Quiz(Object.assign({ mode: 'exam', title: 'Simulacro', onExit: function () { location.hash = '#/simulacro'; APD.route(); } }, opts));
      APD.currentQuiz = qz;
      qz.mount(host);
      qz.persist();
    }
    el.querySelector('#startExam').addEventListener('click', function () {
      if (active && !confirm('Se descartará el simulacro a medias. ¿Continuar?')) return;
      run({ questions: APD.examSet(APD.EXAM.questions), limitMs: mins * 60000 });
    });
    if (active) {
      el.querySelector('#resume').addEventListener('click', function () { run(active); });
      el.querySelector('#discard').addEventListener('click', function () { APD.Quiz.clearActive(); V.simulacro(el); });
    }
  };

  V.flashcards = function (el, params) {
    var db = DB();
    if (!db.cards.length) { el.innerHTML = '<h1>Flashcards</h1>' + emptyContent(); return; }
    var objId = params[0];
    if (!objId && !el._deck) {
      var due = dueCards();
      el.innerHTML = '<h1>Flashcards</h1><p class="muted">Repaso espaciado: si la sabes, la tarjeta vuelve en 1, 2, 4, 8, 16 y 32 días; si fallas, vuelve mañana.</p>' +
        '<div class="card"><p class="bigstat">' + due.length + ' <span class="muted small">pendientes hoy de ' + db.cards.length + '</span></p>' +
        '<button class="btn btn-primary" id="dueGo"' + (due.length ? '' : ' disabled') + '>Repasar pendientes</button></div>' +
        '<section class="card"><h2>Por objetivo</h2><ul class="objlist compact">' + APD.OBJECTIVES.map(function (o) {
          var cs = db.byObjective[o.id].cards; if (!cs.length) return '';
          var d = cs.filter(function (c) { return APD.store.cardDue(c.key); }).length;
          return '<li><a href="#/flashcards/' + o.id + '"><span class="tag">' + o.id + '</span><span class="ot">' + E(o.es) + '</span><span class="muted small">' + d + '/' + cs.length + ' pendientes</span></a></li>';
        }).join('') + '</ul></section>';
      el.querySelector('#dueGo').addEventListener('click', function () { deck(el, APD.shuffle(due).slice(0, 40), 'Pendientes de hoy'); });
      return;
    }
    var cs = db.byObjective[objId] ? db.byObjective[objId].cards : [];
    deck(el, APD.shuffle(cs), 'Objetivo ' + objId);
  };

  function deck(el, cards, title) {
    var i = 0, flipped = false, knew = 0;
    function show() {
      if (i >= cards.length) {
        el.innerHTML = '<h1>' + E(title) + '</h1><div class="card"><p class="bigstat">' + knew + ' / ' + cards.length + ' <span class="muted small">sabidas</span></p><a class="btn btn-primary" href="#/flashcards">Volver</a></div>';
        return;
      }
      var c = cards[i], st = APD.store.card(c.key);
      el.innerHTML = '<h1>' + E(title) + '</h1><p class="muted small">' + (i + 1) + ' / ' + cards.length + ' · caja ' + st.box + ' · <span class="tag">' + c.objective + '</span></p>' +
        '<button class="flash' + (flipped ? ' flipped' : '') + '" id="fc" aria-label="Girar tarjeta"><div class="face front">' + APD.inline(c.front) + '</div>' +
        '<div class="face back">' + APD.md(c.back) + '</div></button>' +
        (flipped ? '<div class="row center"><button class="btn btn-bad" id="no">No la sabía</button><button class="btn btn-good" id="yes">La sabía</button></div>'
                 : '<p class="muted center small">Pulsa la tarjeta (o espacio) para ver la respuesta</p>');
      el.querySelector('#fc').addEventListener('click', function () { flipped = !flipped; show(); });
      if (flipped) {
        el.querySelector('#yes').addEventListener('click', function () { APD.store.gradeCard(c.key, true); knew++; i++; flipped = false; show(); });
        el.querySelector('#no').addEventListener('click', function () { APD.store.gradeCard(c.key, false); i++; flipped = false; show(); });
      }
    }
    if (el._keyH) document.removeEventListener('keydown', el._keyH);
    el._keyH = function (e) {
      if (!document.getElementById('fc')) return;
      if (e.key === ' ') { e.preventDefault(); document.getElementById('fc').click(); }
      else if (flipped && (e.key === 'ArrowRight' || e.key === '2')) document.getElementById('yes').click();
      else if (flipped && (e.key === 'ArrowLeft' || e.key === '1')) document.getElementById('no').click();
    };
    document.addEventListener('keydown', el._keyH);
    show();
  }

  V.labs = function (el, params) {
    var db = DB();
    if (!db.labs.length) { el.innerHTML = '<h1>Laboratorios</h1>' + emptyContent(); return; }
    var list = params[0] ? db.byObjective[params[0]].labs : db.labs;
    var done = db.labs.filter(function (l) { return APD.store.isLabDone(l.key); }).length;
    el.innerHTML = '<h1>Laboratorios prácticos' + (params[0] ? ' · ' + params[0] : '') + '</h1>' +
      '<p class="muted">Ejercicios para hacer en tu Blue Prism v7 (o en Learning Edition). Completados: ' + done + '/' + db.labs.length + '.</p>' +
      (params[0] ? '<p><a href="#/labs">Ver todos</a></p>' : '') +
      list.map(function (l) {
        var d = APD.store.isLabDone(l.key);
        return '<details class="card lab' + (d ? ' done' : '') + '"><summary><span class="tag">' + l.objective + '</span> ' + E(l.title_es) + (d ? ' <span class="okmark">✔</span>' : '') + '</summary>' +
          '<div class="md">' + APD.md(l.steps_md) + '</div><label class="check"><input type="checkbox" data-lab="' + l.key + '"' + (d ? ' checked' : '') + '> Laboratorio completado</label></details>';
      }).join('');
    el.querySelectorAll('[data-lab]').forEach(function (c) {
      c.addEventListener('change', function () { APD.store.markLab(c.dataset.lab, c.checked); c.closest('.lab').classList.toggle('done', c.checked); });
    });
  };

  V.fallos = function (el) {
    var w = wrongQuestions();
    el.innerHTML = '<h1>Repasar fallos</h1><p class="muted">Preguntas cuyo último intento fue incorrecto. Desaparecen de aquí cuando las aciertas.</p>' +
      (w.length ? '<div class="row"><button class="btn btn-primary" id="goW">Practicar las ' + w.length + ' falladas</button></div>' +
        w.map(function (q) {
          return '<details class="card review ko"><summary><span class="dot"></span><span class="tag">' + q.objective + '</span> ' + APD.inline(q.question.length > 140 ? q.question.slice(0, 140) + '…' : q.question) + '</summary>' +
            '<p class="q-text">' + APD.inline(q.question).replace(/\n/g, '<br>') + '</p><ul class="rev-opts">' + q.options.map(function (o, k) {
              return '<li class="' + (q.answer.indexOf(k) !== -1 ? 'right' : '') + '">' + (q.answer.indexOf(k) !== -1 ? '✔ ' : '') + APD.inline(o) + '</li>';
            }).join('') + '</ul><div class="explain">' + APD.md(q.explanation_es) + '</div>' + APD.Quiz.sourcesHtml(q) + '</details>';
        }).join('')
        : '<div class="card empty"><p>¡No tienes fallos pendientes! 🎉</p></div>');
    var b = el.querySelector('#goW');
    if (b) b.addEventListener('click', function () { APD.startPractice(APD.shuffle(w), 'Repaso de fallos'); });
  };

  V.plan = function (el) {
    var date = APD.store.setting('examDate');
    var plan = buildPlan(), cw = currentWeek(plan);
    var db = DB();
    el.innerHTML = '<h1>Plan de estudio</h1>' +
      '<form class="card form inline" id="planf"><label>Fecha del examen <input type="date" name="d" value="' + E(date || '') + '" min="' + APD.store.today() + '"></label>' +
      '<button class="btn btn-primary" type="submit">Guardar</button>' + (date ? '<button class="btn btn-ghost" type="button" id="clr">Quitar fecha</button>' : '') + '</form>' +
      (plan.hasDate ? '<p class="muted">' + plan.days + ' días · ' + plan.weeks.length + ' semanas. Los objetivos se reparten según el peso oficial del examen; la última fase es de simulacros.</p>'
                    : '<p class="muted">Sin fecha: este es un <b>plan tipo de 8 semanas</b> (5–6 h/semana con tu experiencia). Cuando reserves el examen en Certiverse, pon la fecha y se recalcula.</p>') +
      plan.weeks.map(function (w) {
        var isCur = w === cw;
        var head = '<h2>Semana ' + w.n + (w.from ? ' <span class="muted small">' + fmtDate(w.from) + ' – ' + fmtDate(w.to) + '</span>' : '') + (isCur ? ' <span class="chip now">Ahora</span>' : '') + '</h2>';
        var body;
        if (w.type === 'study') {
          body = w.objs.length ? '<ul class="objlist compact">' + w.objs.map(function (id) {
            var p = db.objectiveProgress(id);
            return '<li><a href="#/temario/' + id + '"><span class="tag">' + id + '</span><span class="ot">' + E(obj(id).es) + '</span>' +
              '<span class="small">' + (p.done ? '<span class="okmark">✔ dominado</span>' : '<span class="muted">resumen ' + pct(p.studied) + ' · visto ' + pct(p.stats.coverage) + ' · acierto ' + pct(p.stats.mastery) + '</span>') + '</span></a></li>';
          }).join('') + '</ul><p class="muted small">Para cada objetivo: lee el resumen → flashcards → practica hasta ver ≥ 60 % de sus preguntas con ≥ 75 % de acierto → laboratorio.</p>'
            : '<p class="muted">Repaso libre de la semana anterior.</p>';
        } else if (w.type === 'review') {
          body = '<ul><li>Simulacro completo (50 preguntas / 75 min).</li><li>Repasa todos los fallos y los objetivos con menos de 75 % de acierto.</li><li>Flashcards pendientes a diario.</li><li>Laboratorios de los temas que menos practicas en tu trabajo (Login Agent, Web API, API REST).</li></ul>';
        } else {
          body = '<ul><li>2–3 simulacros completos en condiciones reales.</li><li>Objetivo: ≥ 80 % de forma constante antes de presentarte.</li><li>Día anterior: solo flashcards y fallos; descansa.</li><li>Reserva el examen en Certiverse y comprueba los requisitos técnicos del proctoring.</li></ul>';
        }
        return '<section class="card week' + (isCur ? ' current' : '') + '">' + head + body + '</section>';
      }).join('');
    var f = el.querySelector('#planf');
    f.addEventListener('submit', function (e) { e.preventDefault(); APD.store.setting('examDate', f.d.value); APD.toast('Plan recalculado'); V.plan(el); });
    var c = el.querySelector('#clr');
    if (c) c.addEventListener('click', function () { APD.store.setting('examDate', ''); V.plan(el); });
  };

  V.progreso = function (el) {
    var db = DB();
    if (!db.questions.length) { el.innerHTML = '<h1>Progreso</h1>' + emptyContent(); return; }
    var st = APD.store.get();
    var answered = Object.keys(st.answers).length;
    var exams = st.exams;
    var spark = '';
    if (exams.length > 1) {
      var w = 300, h = 80, pts = exams.slice(-15).map(function (x, i, a) {
        return (i * (w / (a.length - 1))).toFixed(1) + ',' + (h - (x.correct / x.total) * h).toFixed(1);
      }).join(' ');
      spark = '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-label="Evolución de simulacros">' +
        '<line x1="0" x2="' + w + '" y1="' + (h - 0.8 * h) + '" y2="' + (h - 0.8 * h) + '" class="target"/><polyline points="' + pts + '"/></svg>';
    }
    el.innerHTML = '<h1>Progreso</h1>' +
      '<div class="grid3"><div class="card stat"><span class="k">Preguntas vistas</span><b>' + answered + ' / ' + db.questions.length + '</b></div>' +
      '<div class="card stat"><span class="k">Simulacros</span><b>' + exams.length + '</b></div>' +
      '<div class="card stat"><span class="k">Laboratorios</span><b>' + Object.keys(st.labs).length + ' / ' + db.labs.length + '</b></div></div>' +
      (spark ? '<section class="card"><h2>Evolución de los simulacros</h2>' + spark + '<p class="muted small">La línea discontinua marca el 80 %.</p></section>' : '') +
      '<section class="card"><h2>Por objetivo</h2><table class="hist"><thead><tr><th>Objetivo</th><th>Resumen</th><th>Vistas</th><th>Acierto (último intento)</th></tr></thead><tbody>' +
      APD.OBJECTIVES.map(function (o) {
        var p = db.objectiveProgress(o.id);
        return '<tr><td><a href="#/temario/' + o.id + '"><span class="tag">' + o.id + '</span></a> ' + E(o.es) + '</td><td>' + pct(p.studied) + '</td><td>' + p.stats.seen + '/' + p.stats.total + '</td><td>' + (p.stats.seen ? pct(p.stats.mastery) : '—') + '</td></tr>';
      }).join('') + '</tbody></table></section>';
  };

  V.examen = function (el) {
    var X = APD.EXAM;
    el.innerHTML = '<h1>Sobre el examen APD01</h1>' +
      '<div class="card notice"><b>Ojo: el examen cambió en diciembre de 2026.</b> Ahora son 4 dominios (antes 13 temas) y 75 minutos (antes 60). La puntuación es escalada (200–800) y se aprueba con 600. Mucho material de terceros (cursos de Udemy, tests antiguos) cubre el examen anterior.</div>' +
      '<div class="grid2"><section class="card"><h2>Formato</h2><ul class="facts">' +
        '<li><b>' + X.questions + ' preguntas</b> en <b>' + X.minutes + ' minutos</b>. A candidatos de países donde el inglés no es oficial (España incluida) se les pueden conceder +' + X.extraMinutes + ' min.</li>' +
        '<li>Idioma: <b>' + X.language + '</b>. Según la web oficial, las erratas de sintaxis en las preguntas son deliberadas.</li>' +
        '<li>Puntuación escalada <b>' + X.scoreMin + '–' + X.scoreMax + '</b>; aprobado con <b>' + X.scorePass + '</b>. No equivale directamente a un porcentaje.</li>' +
        '<li>Proveedor: <b>' + X.provider + '</b>. Precio en España: <b>' + X.feeEs + '</b>.</li>' +
        '<li>Requisito: certificación <b>Developer (AD01)</b>. Recomendado: el Learning Plan y 1 año de experiencia.</li>' +
        '<li>Validez: ' + X.validity + '; se renueva con un examen más corto en los 6 meses previos a la caducidad.</li>' +
      '</ul></section>' +
      '<section class="card"><h2>Dominios y pesos</h2>' + APD.DOMAINS.map(function (d) {
        return '<div class="bar-row"><span><span class="dbadge" style="background:' + d.color + '">' + d.n + '</span> ' + d.name + '</span>' + bar(d.weight / 42, 'neutral') + '<b>' + d.weight + '%</b></div>';
      }).join('') + '<p class="muted small">En un examen de 50 preguntas eso son aprox. 9 / 21 / 11 / 9 preguntas.</p></section></div>' +
      '<section class="card"><h2>Learning Plan oficial (gratuito en Blue Prism University)</h2><ul class="cols">' + X.learningPlan.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' +
      '<p class="muted small">Además existe un <b>Practice Test oficial</b> en Blue Prism University: hazlo cuando estés por encima del 80 % aquí.</p></section>' +
      '<section class="card"><h2>Consejos para el día del examen</h2><ul>' +
        '<li>Lee el final de la pregunta primero («Which TWO…», «What should the developer do FIRST?»).</li>' +
        '<li>En preguntas de diseño, elige la opción que mejor cumpla los principios de Blue Prism: recuperabilidad, escalabilidad, reutilización, seguridad, resiliencia y gestión de casos con Work Queues.</li>' +
        '<li>Descarta las opciones que meten lógica de negocio en objetos, valores fijos en el código, esperas arbitrarias (sleep) o datos sensibles en logs.</li>' +
        '<li>No dejes preguntas en blanco y marca las dudosas para revisarlas al final.</li>' +
      '</ul></section>' +
      '<section class="card"><h2>Enlaces oficiales</h2><ul>' + X.links.map(function (l) { return '<li><a href="' + l.u + '" target="_blank" rel="noopener">' + l.t + '</a></li>'; }).join('') + '</ul></section>' +
      '<p class="muted small">Datos tomados del Certification Handbook oficial, rev. 4.0 (2026). Comprueba la web oficial antes de reservar, por si cambian.</p>';
  };

  V.ajustes = function (el) {
    var s = APD.store.get().settings;
    el.innerHTML = '<h1>Ajustes y copia de seguridad</h1>' +
      '<form class="card form" id="sf">' +
        '<label>Tema<select name="theme"><option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Oscuro</option></select></label>' +
        '<label class="check"><input type="checkbox" name="extra"' + (s.extraTime ? ' checked' : '') + '> Simulacros con +30 min (país no anglófono): 105 minutos</label>' +
      '</form>' +
      '<section class="card"><h2>Copia de seguridad</h2><p class="muted">El progreso se guarda en este navegador. Exporta un archivo para pasarlo a otro dispositivo (móvil ↔ PC).</p>' +
        '<div class="row wrap"><button class="btn btn-primary" id="exp">Exportar progreso</button>' +
        '<label class="btn btn-ghost">Importar progreso<input type="file" id="imp" accept="application/json" hidden></label>' +
        '<button class="btn btn-bad" id="rst">Borrar todo el progreso</button></div></section>' +
      '<section class="card"><h2>Acerca de</h2><p>Material de estudio <b>no oficial</b>, elaborado a partir de la documentación pública de SS&amp;C Blue Prism, con fuentes enlazadas en cada pregunta. No está afiliado a SS&amp;C Blue Prism ni contiene preguntas reales del examen.</p>' +
      '<p class="muted small">Versión ' + E(window.APP_VERSION || '') + '</p></section>';
    var f = el.querySelector('#sf');
    f.theme.value = s.theme || 'auto';
    f.theme.addEventListener('change', function () { APD.store.setting('theme', f.theme.value); APD.applyTheme(); });
    f.extra.addEventListener('change', function () { APD.store.setting('extraTime', f.extra.checked); });
    el.querySelector('#exp').addEventListener('click', function () {
      var blob = new Blob([APD.store.exportJSON()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'apd01-progreso-' + APD.store.today() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
    });
    el.querySelector('#imp').addEventListener('change', function (e) {
      var file = e.target.files[0]; if (!file) return;
      file.text().then(function (t) {
        try { APD.store.importJSON(t); APD.toast('Progreso importado'); APD.applyTheme(); APD.refreshPill(); }
        catch (err) { APD.toast('No se pudo importar: ' + err.message); }
      });
    });
    el.querySelector('#rst').addEventListener('click', function () {
      if (confirm('¿Seguro? Se borrará todo tu progreso de este dispositivo y no se puede deshacer.')) { APD.store.reset(); APD.Quiz.clearActive(); APD.toast('Progreso borrado'); APD.refreshPill(); }
    });
  };

  APD.views = V;
})();
