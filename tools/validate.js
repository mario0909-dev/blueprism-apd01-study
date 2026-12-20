// Validate content drafts: node validate.js <file...>
const fs = require('fs');
const OBJ = ['1.1','1.2','1.3','1.4','2.1','2.2','2.3','2.4','2.5','2.6','2.7','3.1','3.2','3.3','3.4','3.5','4.1','4.2','4.3'];
let bad = 0;
for (const f of process.argv.slice(2)) {
  let d;
  try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log(f, 'INVALID JSON', e.message); bad++; continue; }
  const errs = [], warn = [];
  const ids = new Set();
  const perObj = {}; const ansPos = [0,0,0,0,0];
  (d.questions || []).forEach(q => {
    const p = q.id || '?';
    if (ids.has(q.id)) errs.push(p + ' duplicate id'); ids.add(q.id);
    if (!OBJ.includes(q.objective)) errs.push(p + ' bad objective ' + q.objective);
    if (!['single','multi'].includes(q.type)) errs.push(p + ' bad type');
    if (!Array.isArray(q.options) || q.options.length < 3) errs.push(p + ' options');
    if (!Array.isArray(q.answer) || !q.answer.length) errs.push(p + ' answer');
    else {
      if (q.answer.some(a => a < 0 || a >= q.options.length)) errs.push(p + ' answer out of range');
      if (q.type === 'single' && q.answer.length !== 1) errs.push(p + ' single with ' + q.answer.length);
      if (q.type === 'multi') {
        if (q.answer.length < 2) errs.push(p + ' multi with <2');
        const m = /choose (two|three|2|3)/i.exec(q.question);
        const n = m ? ({two:2,three:3,'2':2,'3':3})[m[1].toLowerCase()] : null;
        if (n !== q.answer.length) errs.push(p + ' "Choose N" mismatch');
      }
      q.answer.forEach(a => ansPos[a] = (ansPos[a] || 0) + 1);
    }
    if (new Set(q.options || []).size !== (q.options || []).length) errs.push(p + ' duplicate options');
    if (!q.sources || !q.sources.length || !q.sources.every(s => /^https?:\/\//.test(s.url))) errs.push(p + ' sources');
    if (/\b(opci[oó]n(es)?|respuesta)\s+[A-E]\b|\(([A-E])\)|\b[A-E]\)\s/.test(q.explanation_es || '')) warn.push(p + ' explanation refers to option letters');
    if ((q.options || []).some(o => /^[A-E][).:]\s/.test(o))) errs.push(p + ' option has letter prefix');
    if ((q.options || []).some(o => /all of the above|none of the above/i.test(o))) errs.push(p + ' all/none of the above');
    perObj[q.objective] = (perObj[q.objective] || 0) + 1;
  });
  (d.summary || []).forEach((s, i) => { if (!OBJ.includes(s.objective) || !s.body_md) errs.push('summary ' + i); });
  (d.flashcards || []).forEach((c, i) => { if (!OBJ.includes(c.objective) || !c.front || !c.back) errs.push('card ' + i); });
  (d.labs || []).forEach((l, i) => { if (!OBJ.includes(l.objective) || !l.steps_md) errs.push('lab ' + i); });
  console.log(`${f.split(/[\\/]/).pop()}: q=${(d.questions||[]).length} sum=${(d.summary||[]).length} cards=${(d.flashcards||[]).length} labs=${(d.labs||[]).length} perObj=${JSON.stringify(perObj)} answerPos=${JSON.stringify(ansPos)}`);
  errs.forEach(e => console.log('  ERR', e)); warn.forEach(e => console.log('  WARN', e));
  if (errs.length) bad++;
}
process.exit(bad ? 1 : 0);
