/* Loads the content JSON files and builds indexes + statistics helpers. */
(function () {
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  var DB = {
    loaded: false,
    clusters: [],
    questions: [], qById: {},
    sections: [], cards: [], labs: [],
    byObjective: {} // objId -> { questions:[], sections:[], cards:[], labs:[] }
  };

  APD.OBJECTIVES.forEach(function (o) { DB.byObjective[o.id] = { questions: [], sections: [], cards: [], labs: [] }; });

  function ingest(c) {
    var cid = c.cluster;
    DB.clusters.push({ id: cid, title: c.title_es, objectives: c.objectives || [] });
    (c.summary || []).forEach(function (s) {
      s.key = 's:' + cid + ':' + hash(s.objective + s.title_es);
      s.cluster = cid;
      DB.sections.push(s);
      if (DB.byObjective[s.objective]) DB.byObjective[s.objective].sections.push(s);
    });
    (c.flashcards || []).forEach(function (f) {
      f.key = 'c:' + hash(f.objective + f.front);
      f.cluster = cid;
      DB.cards.push(f);
      if (DB.byObjective[f.objective]) DB.byObjective[f.objective].cards.push(f);
    });
    (c.labs || []).forEach(function (l) {
      l.key = 'l:' + hash(l.objective + l.title_es);
      l.cluster = cid;
      DB.labs.push(l);
      if (DB.byObjective[l.objective]) DB.byObjective[l.objective].labs.push(l);
    });
    (c.questions || []).forEach(function (q) {
      q.cluster = cid;
      q.domain = APD.domainOf(q.objective);
      if (!q.domain || !q.options || !q.answer) return;
      DB.questions.push(q);
      DB.qById[q.id] = q;
      DB.byObjective[q.objective].questions.push(q);
    });
  }

  DB.load = function () {
    var ver = (window.APP_VERSION || '1');
    return Promise.all(APD.CLUSTERS.map(function (id) {
      return fetch('data/' + id + '.json?v=' + ver).then(function (r) {
        if (!r.ok) throw new Error(id + ': ' + r.status);
        return r.json();
      }).catch(function (e) { console.warn('Contenido no disponible:', id, e); return null; });
    })).then(function (list) {
      list.forEach(function (c) { if (c) ingest(c); });
      DB.loaded = true;
      return DB;
    });
  };

  /* ---------- statistics ---------- */
  DB.statsFor = function (questions) {
    var st = APD.store.get().answers;
    var seen = 0, n = 0, ok = 0, lastOk = 0;
    questions.forEach(function (q) {
      var a = st[q.id];
      if (a) { seen++; n += a.n; ok += a.ok; if (a.last) lastOk++; }
    });
    return {
      total: questions.length,
      seen: seen,
      coverage: questions.length ? seen / questions.length : 0,
      // accuracy on the LAST attempt of each seen question = current mastery
      mastery: seen ? lastOk / seen : 0,
      accuracy: n ? ok / n : 0
    };
  };

  DB.domainQuestions = function (d) { return DB.questions.filter(function (q) { return q.domain === d; }); };

  /* Readiness: weighted by official domain weights; mastery * coverage-dampening.
     A domain you have barely touched cannot count as "ready". */
  DB.readiness = function () {
    var total = 0;
    var parts = APD.DOMAINS.map(function (d) {
      var s = DB.statsFor(DB.domainQuestions(d.id));
      var conf = Math.min(1, s.coverage / 0.6); // need to have seen 60% of a domain for full confidence
      var score = s.mastery * conf;
      total += score * d.weight;
      return { d: d, s: s, score: score };
    });
    return { overall: total / 100, parts: parts };
  };

  DB.recentExamAvg = function (k) {
    var ex = APD.store.get().exams.slice(-(k || 3));
    if (!ex.length) return null;
    return ex.reduce(function (a, e) { return a + e.correct / e.total; }, 0) / ex.length;
  };

  DB.objectiveProgress = function (objId) {
    var bo = DB.byObjective[objId];
    var studied = bo.sections.length ? bo.sections.filter(function (s) { return APD.store.isStudied(s.key); }).length / bo.sections.length : 0;
    var s = DB.statsFor(bo.questions);
    return { studied: studied, stats: s, done: studied === 1 && s.coverage >= 0.6 && s.mastery >= 0.75 };
  };

  APD.db = DB;
  APD.hash = hash;
})();
