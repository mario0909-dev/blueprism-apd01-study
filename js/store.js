/* Progress persistence in localStorage (per device). Export/import as JSON for backups. */
(function () {
  var KEY = 'apd01:v1';
  var DAY = 86400000;
  var LEITNER = [0, 1, 2, 4, 8, 16, 32]; // days until next review per box (box 0 = new)

  function blank() {
    return {
      v: 1,
      created: Date.now(),
      answers: {},   // qid -> { n, ok, last: bool, at: ts, streak }
      studied: {},   // sectionKey -> ts
      labs: {},      // labKey -> ts
      cards: {},     // cardKey -> { box, due }
      exams: [],     // { at, mins, total, correct, byDomain: {OD:[ok,n]...}, items:[{id, given:[...], ok}] }
      levels: [],    // diagnostic tests: { at, mins, variant, items:[{id, o, d, diff, ok, dk, given}] }
      days: {},      // 'YYYY-MM-DD' -> count of activities
      settings: { theme: 'auto', examDate: '', extraTime: false, hoursPerWeek: 5 }
    };
  }

  var state;
  function load() {
    try { state = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { state = blank(); }
    state.settings = Object.assign(blank().settings, state.settings || {});
    return state;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.warn('No se pudo guardar el progreso', e); }
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function touchDay() { var k = today(); state.days[k] = (state.days[k] || 0) + 1; }

  load();

  APD.store = {
    get: function () { return state; },
    save: save,
    reset: function () { state = blank(); save(); },
    exportJSON: function () { return JSON.stringify(state, null, 2); },
    importJSON: function (txt) {
      var obj = JSON.parse(txt);
      if (!obj || typeof obj !== 'object' || !obj.answers) throw new Error('Archivo no válido');
      state = Object.assign(blank(), obj);
      state.settings = Object.assign(blank().settings, obj.settings || {});
      save();
    },
    setting: function (k, v) {
      if (arguments.length === 1) return state.settings[k];
      state.settings[k] = v; save();
    },

    recordAnswer: function (qid, ok) {
      var a = state.answers[qid] || { n: 0, ok: 0, streak: 0 };
      a.n++; if (ok) { a.ok++; a.streak = (a.streak || 0) + 1; } else a.streak = 0;
      a.last = !!ok; a.at = Date.now();
      state.answers[qid] = a;
      touchDay(); save();
    },
    answer: function (qid) { return state.answers[qid]; },

    markStudied: function (key, on) {
      if (on === false) delete state.studied[key]; else { state.studied[key] = Date.now(); touchDay(); }
      save();
    },
    isStudied: function (key) { return !!state.studied[key]; },

    markLab: function (key, on) {
      if (on === false) delete state.labs[key]; else { state.labs[key] = Date.now(); touchDay(); }
      save();
    },
    isLabDone: function (key) { return !!state.labs[key]; },

    card: function (key) { return state.cards[key] || { box: 0, due: 0 }; },
    gradeCard: function (key, knew) {
      var c = state.cards[key] || { box: 0, due: 0 };
      c.box = knew ? Math.min(LEITNER.length - 1, c.box + 1) : 1;
      c.due = Date.now() + LEITNER[c.box] * DAY - 3600000; // a bit early so it shows the same time next day
      c.seen = Date.now();
      state.cards[key] = c; touchDay(); save();
    },
    cardDue: function (key) { var c = state.cards[key]; return !c || c.due <= Date.now(); },

    addExam: function (rec) { state.exams.push(rec); touchDay(); save(); },
    addLevel: function (rec) { state.levels.push(rec); touchDay(); save(); },

    streakDays: function () {
      var n = 0, d = new Date();
      for (;;) {
        var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        if (state.days[k]) { n++; d.setDate(d.getDate() - 1); }
        else if (n === 0 && k === today()) { d.setDate(d.getDate() - 1); } // today not done yet: count from yesterday
        else break;
      }
      return n;
    },
    today: today
  };
})();
