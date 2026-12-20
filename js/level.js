/* Level test (diagnostic): one or two questions per official objective, no timer, no feedback until the end,
   a "No lo sé" button so guesses do not inflate the result, and a report that combines what you KNOW (test)
   with what you have COVERED (summaries studied, questions seen, labs done). */
(function () {
  var E = APD.esc;
  var DIFF_W = { 1: 1, 2: 1.5, 3: 2 }; // harder questions weigh more in the diagnostic score
  var LEVELS = [
    { min: 0.85, k: 'good', name: 'Listo para simulacros', txt: 'Tu base cubre el temario. Pasa a simulacros completos y repasa solo los objetivos marcados.' },
    { min: 0.70, k: 'good', name: 'Avanzado', txt: 'Cerca del nivel de examen. Cierra las lagunas señaladas y empieza a hacer simulacros.' },
    { min: 0.55, k: 'mid', name: 'Intermedio', txt: 'Buena base práctica, pero hay objetivos del temario nuevo que aún no dominas. Sigue el orden recomendado.' },
    { min: 0.35, k: 'mid', name: 'Básico', txt: 'Conoces lo general, pero falta el detalle que pregunta el APD01. Estudia los resúmenes antes de practicar.' },
    { min: 0, k: 'bad', name: 'Inicial', txt: 'Empieza por los resúmenes del temario, objetivo a objetivo, siguiendo el plan de estudio.' }
  ];

  function pl(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function pct(x) { return Math.round((x || 0) * 100) + '%'; }
  function obj(id) { return APD.OBJECTIVES.find(function (o) { return o.id === id; }); }
  function dom(id) { return APD.DOMAINS.find(function (d) { return d.id === id; }); }
  function fmtDate(ts) { return new Date(ts).toLocaleString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function objWeight(id) {
    var d = dom(obj(id).d);
    return d.weight / APD.OBJECTIVES.filter(function (o) { return o.d === d.id; }).length;
  }
  function levelOf(p) { return LEVELS.find(function (l) { return p >= l.min; }); }
  function bar(p) {
    var c = p >= 0.8 ? 'good' : p >= 0.5 ? 'mid' : 'bad';
    return '<div class="progress"><span class="' + c + '" style="width:' + Math.round(p * 100) + '%"></span></div>';
  }

  /* ---------- question selection ---------- */
  function usedInLevels() {
    var used = {};
    (APD.store.get().levels || []).forEach(function (l) { l.items.forEach(function (it) { used[it.id] = 1; }); });
    return used;
  }
  // Prefer questions never answered (so the test measures knowledge, not memory), then those not used in earlier level tests.
  function best(pool, used) {
    var ans = APD.store.get().answers;
    return pool.map(function (q) { return { q: q, p: (ans[q.id] ? 10 : 0) + (used[q.id] ? 5 : 0) + Math.random() }; })
      .sort(function (a, b) { return a.p - b.p; }).map(function (x) { return x.q; });
  }
  function buildSet(variant) {
    var used = usedInLevels(), out = [];
    APD.OBJECTIVES.forEach(function (o) {
      var qs = APD.db.byObjective[o.id].questions;
      if (!qs.length) return;
      var byD = function (d) { return best(qs.filter(function (q) { return (q.difficulty || 2) === d; }), used); };
      var d2 = byD(2), d3 = byD(3), d1 = byD(1);
      var chosen = variant === 'quick'
        ? [d2[0] || d3[0] || d1[0]]
        : [d2[0] || d1[0], d3[0] || d2[1] || d1[0] || d1[1]];
      chosen.forEach(function (q) { if (q && out.indexOf(q) === -1) out.push(q); });
    });
    return out; // ordered by objective: reads as a tour of the syllabus
  }

  /* ---------- scoring ---------- */
  function analyse(rec) {
    var byObj = {}, byDom = {};
    APD.OBJECTIVES.forEach(function (o) { byObj[o.id] = { n: 0, ok: 0, dk: 0, w: 0, wok: 0 }; });
    APD.DOMAINS.forEach(function (d) { byDom[d.id] = { n: 0, ok: 0, w: 0, wok: 0 }; });
    rec.items.forEach(function (it) {
      var w = DIFF_W[it.diff] || 1.5, a = byObj[it.o], b = byDom[it.d];
      if (!a || !b) return;
      a.n++; a.w += w; b.n++; b.w += w;
      if (it.ok) { a.ok++; a.wok += w; b.ok++; b.wok += w; }
      if (it.dk) a.dk++;
    });
    var overall = 0, wsum = 0;
    APD.DOMAINS.forEach(function (d) {
      var b = byDom[d.id]; b.p = b.w ? b.wok / b.w : 0;
      if (b.n) { overall += b.p * d.weight; wsum += d.weight; }
    });
    Object.keys(byObj).forEach(function (k) { var a = byObj[k]; a.p = a.w ? a.wok / a.w : 0; });
    var ok = rec.items.filter(function (i) { return i.ok; }).length;
    var dk = rec.items.filter(function (i) { return i.dk; }).length;
    return { byObj: byObj, byDom: byDom, overall: wsum ? overall / wsum : 0, ok: ok, dk: dk, n: rec.items.length };
  }
  APD.levelAnalyse = analyse;

  function status(a) {
    if (!a.n) return { k: '', t: '—' };
    if (a.ok === a.n) return { k: 'good', t: 'Sólido' };
    if (a.ok > 0) return { k: 'mid', t: 'Parcial' };
    return { k: 'bad', t: a.dk === a.n ? 'Laguna (no lo sabías)' : 'Laguna' };
  }

  // Content worked in the app, NOT counting the questions of this level test itself.
  function coverage(id, skip) {
    var bo = APD.db.byObjective[id], p = APD.db.objectiveProgress(id);
    var ans = APD.store.get().answers;
    var seen = bo.questions.filter(function (q) { return ans[q.id] && !(skip && skip[q.id]); }).length;
    var labs = bo.labs.filter(function (l) { return APD.store.isLabDone(l.key); }).length;
    return {
      studied: p.studied, seen: seen, total: bo.questions.length, labs: labs, labsTotal: bo.labs.length,
      score: p.studied * 0.5 + Math.min(1, (bo.questions.length ? seen / bo.questions.length : 0) / 0.6) * 0.5
    };
  }

  /* ---------- report ---------- */
  APD.renderLevelReport = function (root, rec, opts) {
    opts = opts || {};
    var A = analyse(rec), L = levelOf(A.overall);
    var skip = {}; rec.items.forEach(function (it) { skip[it.id] = 1; });
    var cov = function (id) { return coverage(id, skip); };
    var all = APD.store.get().levels || [];
    var pos = all.indexOf(rec); if (pos === -1) pos = all.length - 1;
    var prev = pos > 0 ? analyse(all[pos - 1]) : null;
    var delta = prev ? Math.round((A.overall - prev.overall) * 100) : null;

    // Content coverage, weighted like the exam
    var covW = 0;
    APD.OBJECTIVES.forEach(function (o) { covW += cov(o.id).score * objWeight(o.id); });
    covW = covW / 100;

    // Priorities: knowledge gap × official weight, then a nudge for content not yet covered
    var pri = APD.OBJECTIVES.map(function (o) {
      var a = A.byObj[o.id], c = cov(o.id);
      var gap = a.n ? 1 - a.p : 0.5;
      return { o: o, a: a, c: c, s: (gap * 0.75 + (1 - c.score) * 0.25) * objWeight(o.id) };
    }).filter(function (x) { return x.a.n && x.a.ok < x.a.n; }).sort(function (x, y) { return y.s - x.s; });

    var quick = rec.variant === 'quick';
    var html = '<div class="quiz level-report">' +
      '<h1>Tu diagnóstico de nivel</h1>' +
      '<p class="muted small">' + fmtDate(rec.at) + ' · ' + (quick ? 'Prueba rápida' : 'Prueba completa') + ' · ' + A.n + ' preguntas · ' + rec.mins + ' min</p>' +
      '<div class="card result ' + (L.k === 'good' ? 'ok' : L.k === 'mid' ? 'mid' : 'ko') + '"><div class="big">' + pct(A.overall) + '</div>' +
        '<div><b>Nivel: ' + L.name + '</b>' + (delta !== null ? ' <span class="delta ' + (delta >= 0 ? 'up' : 'down') + '">' + (delta >= 0 ? '▲ +' : '▼ ') + delta + ' pts vs la anterior</span>' : '') +
        '<p>' + L.txt + '</p>' +
        '<p class="muted small">' + pl(A.ok, 'correcta', 'correctas') + ', ' + pl(A.n - A.ok - A.dk, 'fallada', 'falladas') + ' y ' + A.dk + ' «No lo sé». La nota pondera por el peso oficial de cada dominio y da más valor a las preguntas difíciles. ' +
        'Es una estimación orientativa, no la escala oficial 200–800.' + (quick ? ' Con 1 pregunta por objetivo el detalle por objetivo es solo indicativo: haz la completa para afinarlo.' : '') + '</p></div></div>' +

      '<div class="grid2">' +
        '<section class="card"><h2>Conocimientos por dominio</h2>' + APD.DOMAINS.map(function (d) {
          var b = A.byDom[d.id];
          return '<div class="bar-row"><span><b>' + d.name + '</b> <span class="muted small">' + d.weight + '% del examen</span></span>' + bar(b.p) + '<b>' + pct(b.p) + '</b></div>';
        }).join('') + '</section>' +
        '<section class="card"><h2>Contenido que llevas cubierto</h2>' +
          '<div class="bar-row"><span><b>Temario cubierto</b> <span class="muted small">resúmenes + preguntas vistas</span></span>' + bar(covW) + '<b>' + pct(covW) + '</b></div>' +
          '<p class="muted small">Conocimientos = lo que sabes hoy (esta prueba). Contenido = lo que has trabajado en la app. ' +
          (A.overall - covW > 0.25 ? 'Sabes bastante más de lo que has estudiado aquí: tu experiencia cuenta; céntrate en las lagunas.'
            : covW - A.overall > 0.25 ? 'Has estudiado más de lo que se refleja en la prueba: repasa con flashcards y preguntas falladas para fijarlo.'
            : 'Tus conocimientos y el contenido cubierto van parejos.') + '</p>' +
        '</section>' +
      '</div>' +

      '<section class="card"><h2>Por dónde seguir</h2>' + (pri.length
        ? '<ol class="prio">' + pri.slice(0, 6).map(function (x) {
            return '<li><a href="#/temario/' + x.o.id + '"><span class="tag">' + x.o.id + '</span> ' + E(x.o.es) + '</a> ' +
              '<span class="muted small">' + dom(x.o.d).name + ' · ' + x.a.ok + '/' + x.a.n + ' en la prueba' + (x.c.studied < 1 ? ' · resumen sin estudiar' : '') + '</span></li>';
          }).join('') + '</ol>' +
          '<div class="row wrap"><button class="btn btn-primary" id="lvPractice">Practicar mis lagunas</button>' +
          '<a class="btn btn-ghost" href="#/temario/' + pri[0].o.id + '">Estudiar ' + pri[0].o.id + '</a></div>'
        : '<p>No hay lagunas en esta prueba. Siguiente paso: <a href="#/simulacro">simulacro completo</a> de 50 preguntas en 75 minutos.</p>') +
      '</section>' +

      '<section class="card"><h2>Detalle por objetivo</h2><div class="table-wrap"><table class="hist lvl-table"><thead><tr>' +
        '<th>Objetivo</th><th>Prueba</th><th>Estado</th><th>Resumen</th><th>Practicadas*</th><th>Labs</th></tr></thead><tbody>' +
        APD.DOMAINS.map(function (d) {
          return '<tr class="dom-row"><td colspan="6">' + d.n + '. ' + d.name + ' (' + d.weight + '%)</td></tr>' +
            APD.OBJECTIVES.filter(function (o) { return o.d === d.id; }).map(function (o) {
              var a = A.byObj[o.id], s = status(a), c = cov(o.id);
              return '<tr><td><a href="#/temario/' + o.id + '"><span class="tag">' + o.id + '</span> ' + E(o.es) + '</a></td>' +
                '<td>' + (a.n ? a.ok + '/' + a.n : '—') + '</td>' +
                '<td><span class="st ' + s.k + '">' + s.t + '</span></td>' +
                '<td>' + (c.studied >= 1 ? '<span class="okmark">✔</span>' : c.studied > 0 ? pct(c.studied) : '—') + '</td>' +
                '<td>' + c.seen + '/' + c.total + '</td>' +
                '<td>' + (c.labsTotal ? c.labs + '/' + c.labsTotal : '—') + '</td></tr>';
            }).join('');
        }).join('') + '</tbody></table></div><p class="muted tiny">* Preguntas del objetivo que has respondido en la app, sin contar las de esta prueba.</p></section>' +

      '<div class="quiz-nav"><a class="btn btn-ghost" href="#/nivel">Volver a Prueba de nivel</a><a class="btn btn-primary" href="#/plan">Ver plan de estudio</a></div>' +
      '<h2>Revisión de tus respuestas</h2>' +
      rec.items.map(function (it) {
        var q = APD.db.qById[it.id];
        if (!q) return '';
        var fake = { sel: it.given || [], perm: q.options.map(function (_, k) { return k; }) };
        return APD.Quiz.reviewCard(q, fake, it.ok).replace('<span class="dot"></span>', '<span class="dot"></span>' + (it.dk ? '<span class="st bad">No lo sé</span> ' : ''));
      }).join('') +
      '</div>';
    root.innerHTML = html;
    var pb = root.querySelector('#lvPractice');
    if (pb) pb.addEventListener('click', function () {
      var ids = pri.map(function (x) { return x.o.id; });
      var pool = APD.db.questions.filter(function (q) { return ids.indexOf(q.objective) !== -1; });
      APD.startPractice(APD.pick(pool, Math.min(20, pool.length), 'smart'), 'Lagunas de la prueba de nivel');
    });
    if (opts.fresh) APD.refreshPill();
  };

  /* ---------- view ---------- */
  function run(el, opts) {
    if (APD.currentQuiz) APD.currentQuiz.destroy();
    var host = document.createElement('div'); el.innerHTML = ''; el.appendChild(host);
    var qz = new APD.Quiz(Object.assign({ mode: 'level', title: 'Prueba de nivel', onExit: function () { location.hash = '#/nivel'; APD.route(); } }, opts));
    APD.currentQuiz = qz; qz.mount(host); window.scrollTo(0, 0);
  }

  APD.views.nivel = function (el, params) {
    var levels = APD.store.get().levels || [];
    if (!APD.db.questions.length) { el.innerHTML = '<h1>Prueba de nivel</h1><div class="card empty"><p>El contenido no está cargado.</p></div>'; return; }
    if (params[0] === 'informe') {
      var rec = levels[+params[1]];
      if (!rec) { location.hash = '#/nivel'; return; }
      return APD.renderLevelReport(el, rec);
    }
    var active = APD.Quiz.loadActive('level');
    var last = levels[levels.length - 1], la = last ? analyse(last) : null;
    var nQuick = buildSet('quick').length, nFull = buildSet('full').length;

    el.innerHTML = '<h1>Prueba de nivel</h1>' +
      '<p class="muted">Diagnóstico de dónde estás respecto al temario oficial del APD01: recorre los 19 objetivos y te dice qué dominas, qué tienes a medias y por dónde seguir.</p>' +
      (active ? '<div class="card notice"><b>Tienes una prueba de nivel a medias.</b> <button class="btn btn-primary btn-sm" id="lvResume">Continuar</button> <button class="btn btn-ghost btn-sm" id="lvDiscard">Descartar</button></div>' : '') +
      (la ? '<section class="card"><h2>Tu último diagnóstico</h2><div class="bar-row"><span><b>' + levelOf(la.overall).name + '</b> <span class="muted small">' + fmtDate(last.at) + '</span></span>' + bar(la.overall) + '<b>' + pct(la.overall) + '</b></div>' +
        '<a class="btn btn-ghost btn-sm" href="#/nivel/informe/' + (levels.length - 1) + '">Ver informe</a></section>' : '') +
      '<div class="grid2">' +
        '<section class="card"><h2>Rápida</h2><p><b>' + nQuick + ' preguntas</b> · 1 por objetivo · unos 20 min</p>' +
          '<p class="muted small">Para una foto general o para medir tu avance cada pocas semanas.</p>' +
          '<button class="btn btn-ghost" data-start="quick">Empezar rápida</button></section>' +
        '<section class="card"><h2>Completa <span class="chip">recomendada</span></h2><p><b>' + nFull + ' preguntas</b> · 2 por objetivo (media y difícil) · unos 45 min</p>' +
          '<p class="muted small">La primera vez, para saber con detalle qué objetivos dominas.</p>' +
          '<button class="btn btn-primary" data-start="full">Empezar completa</button></section>' +
      '</div>' +
      '<section class="card"><h2>Cómo funciona</h2><ul>' +
        '<li>Sin tiempo límite y sin ver la solución hasta el final, para no condicionarte.</li>' +
        '<li>Si no sabes una respuesta, pulsa <b>No lo sé</b>: adivinar falsea el diagnóstico.</li>' +
        '<li>Se eligen preferentemente preguntas que aún no has visto, para medir lo que sabes y no lo que recuerdas.</li>' +
        '<li>El informe cruza tu resultado con el contenido que llevas estudiado y te ordena los objetivos por prioridad según su peso en el examen.</li>' +
        '<li>Repítela cada 2–3 semanas para ver tu evolución.</li>' +
      '</ul></section>' +
      (levels.length ? '<section class="card"><h2>Historial</h2><table class="hist"><thead><tr><th>Fecha</th><th>Tipo</th><th>Nivel</th>' +
        APD.DOMAINS.map(function (d) { return '<th>' + d.id + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
        levels.map(function (l, i) {
          var a = analyse(l);
          return '<tr><td>' + fmtDate(l.at) + '</td><td>' + (l.variant === 'quick' ? 'Rápida' : 'Completa') + '</td><td><b>' + pct(a.overall) + '</b> ' + levelOf(a.overall).name + '</td>' +
            APD.DOMAINS.map(function (d) { return '<td>' + (a.byDom[d.id].n ? pct(a.byDom[d.id].p) : '—') + '</td>'; }).join('') +
            '<td><a href="#/nivel/informe/' + i + '">Informe</a></td></tr>';
        }).reverse().join('') + '</tbody></table></section>' : '');

    el.querySelectorAll('[data-start]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (active && !confirm('Se descartará la prueba de nivel a medias. ¿Continuar?')) return;
        APD.Quiz.clearActive('level');
        run(el, { variant: b.dataset.start, questions: buildSet(b.dataset.start) });
      });
    });
    if (active) {
      el.querySelector('#lvResume').addEventListener('click', function () { run(el, active); });
      el.querySelector('#lvDiscard').addEventListener('click', function () { APD.Quiz.clearActive('level'); APD.views.nivel(el, []); });
    }
  };
})();
