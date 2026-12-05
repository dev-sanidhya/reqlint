var VAGUE = ['user-friendly', 'user friendly', 'easy', 'intuitive', 'robust', 'flexible', 'appropriate', 'adequate', 'as needed', 'etc', 'and/or', 'seamless', 'modern', 'state-of-the-art'];
var PERF = ['fast', 'quick', 'quickly', 'responsive', 'scalable', 'efficient', 'performant', 'real-time', 'real time'];
function has(text, w) { return new RegExp('(^|[^a-z-])' + w.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '($|[^a-z-])', 'i').test(text); }
function lint(line) {
  var f = [], t = line.trim(), words = t.split(/\s+/).length;
  var v = VAGUE.filter(function (w) { return has(t, w); }); if (v.length) f.push({ sev: 'medium', cost: 15, rule: 'Vague wording', msg: 'Replace "' + v.join('", "') + '" with something a tester can check.' });
  if (/\btbd\b|\bto be determined\b/i.test(t)) f.push({ sev: 'high', cost: 25, rule: 'Unfinished', msg: 'Contains TBD. Decide it or move it to an open-questions list.' });
  var p = PERF.filter(function (w) { return has(t, w); }); if (p.length && !/\d/.test(t)) f.push({ sev: 'high', cost: 20, rule: 'No measurable target', msg: '"' + p[0] + '" needs a number, for example a time limit for a percentage of requests.' });
  var isStory = /^as an? /i.test(t);
  if (isStory && !/so that|in order to/i.test(t)) f.push({ sev: 'medium', cost: 15, rule: 'Story has no benefit', msg: 'Add "so that ..." so the team knows why this matters.' });
  var modals = (t.match(/\b(shall|must|will|should)\b/gi) || []).length;
  if (!isStory && modals === 0) f.push({ sev: 'medium', cost: 15, rule: 'No obligation word', msg: 'Say who must do what: "The system shall ...".' });
  if (!isStory && modals > 1) f.push({ sev: 'medium', cost: 15, rule: 'Compound requirement', msg: 'This holds ' + modals + ' requirements. Split it so each can pass or fail alone.' });
  if (words > 35) f.push({ sev: 'low', cost: 5, rule: 'Too long', msg: words + ' words. Aim for one idea in under 35.' });
  return f;
}
function run(inputs) {
  var lines = String(inputs[0] || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*(?:[-*]|\d+[.)])\s*/, '').trim(); }).filter(Boolean);
  if (!lines.length) return { error: 'Paste at least one requirement, one per line.' };
  var rows = lines.map(function (l, i) { var f = lint(l), s = Math.max(0, 100 - f.reduce(function (a, x) { return a + x.cost; }, 0)); return { n: i + 1, text: l, score: s, findings: f }; });
  var clean = rows.filter(function (r) { return !r.findings.length; }).length, avg = Math.round(rows.reduce(function (a, r) { return a + r.score; }, 0) / rows.length);
  var worst = rows.filter(function (r) { return r.findings.length; }).sort(function (a, b) { return a.score - b.score || a.n - b.n; });
  return {
    stats: [['requirements', rows.length], ['clean', clean], ['need work', rows.length - clean], ['average score', avg]],
    table: { head: ['#', 'Requirement', 'Score', 'Issues'], rows: rows.map(function (r) { return [r.n, r.text.length > 70 ? r.text.slice(0, 67) + '...' : r.text, r.score, r.findings.length]; }) },
    items: worst.length ? worst.map(function (r) { return { sev: r.findings.some(function (x) { return x.sev === 'high'; }) ? 'high' : 'medium', title: '#' + r.n + ' (' + r.score + '/100): ' + r.text.slice(0, 60), text: r.findings.map(function (x) { return x.rule + ': ' + x.msg; }).join('\n') }; }) : [{ sev: 'ok', title: 'Every requirement is clean', text: 'No vague wording, missing targets or compound statements found.' }]
  };
}
var SAMPLE_INPUTS = ['1. The system shall respond to search queries within 2 seconds for 95% of requests.\n2. The app should be fast and user-friendly.\n3. As a manager I want to export reports.\n4. Users can upload files and the admin shall approve them and the system shall email the uploader.\n5. Reports are generated.\n6. The system shall support payment methods TBD.'];
