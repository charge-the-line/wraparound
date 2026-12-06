/* Wraparound shared logic. Plain script, no build step, no DOM.
   Loaded by index.html (as the global WA) and by the Node tools and tests (module.exports).
   Everything a number passes through lives here, so the app and the validator can never disagree. */
(function (root) {
  'use strict';
  var MINUS = '−';

  /* ---------- number formatting (non-negotiable 5: one place, one standard) ---------- */
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmt(v, f) {
    if (typeof v !== 'number' || !isFinite(v)) return String(v);
    var neg = v < 0, a = Math.abs(v), s;
    switch (f || 'int') {
      case 'usd': s = '$' + commas(Math.round(a)); break;
      case 'usd2': s = '$' + commas(a.toFixed(2).split('.')[0]) + '.' + a.toFixed(2).split('.')[1]; break;
      case 'dec2': s = commas(a.toFixed(2).split('.')[0]) + '.' + a.toFixed(2).split('.')[1]; break;
      case 'usd0k': s = a >= 1e6 ? '$' + (a / 1e6).toFixed(1) + ' million' : '$' + commas(Math.round(a)); break;
      case 'int': s = commas(Math.round(a)); break;
      case 'dec1': s = commas(a.toFixed(1).split('.')[0]) + '.' + a.toFixed(1).split('.')[1]; break;
      case 'x2': s = a.toFixed(2) + 'x'; break;
      case 'pct0': s = (a * 100).toFixed(0) + '%'; break;
      case 'pct1': s = (a * 100).toFixed(1) + '%'; break;
      default: throw new Error('Unknown format: ' + f);
    }
    return (neg ? MINUS : '') + s;
  }
  var FORMATS = ['usd', 'usd2', 'usd0k', 'int', 'dec1', 'dec2', 'x2', 'pct0', 'pct1'];

  /* ---------- formulas: + - * / and parentheses over named values. No eval. ---------- */
  function evalExpr(expr, env) {
    var toks = String(expr).match(/\s*([A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[-+*/()])\s*/g);
    if (!toks || toks.join('') !== String(expr)) throw new Error('Cannot read formula: ' + expr);
    toks = toks.map(function (t) { return t.trim(); });
    var i = 0;
    function peek() { return toks[i]; }
    function next() { return toks[i++]; }
    function atom() {
      var t = next();
      if (t === undefined) throw new Error('Formula ends early: ' + expr);
      if (t === '(') { var v = sum(); if (next() !== ')') throw new Error('Missing ) in: ' + expr); return v; }
      if (t === '-') return -atom();
      if (/^\d/.test(t)) return parseFloat(t);
      if (/^[A-Za-z_]/.test(t)) {
        if (!Object.prototype.hasOwnProperty.call(env, t) || typeof env[t] !== 'number') throw new Error('Unknown value "' + t + '" in: ' + expr);
        return env[t];
      }
      throw new Error('Unexpected "' + t + '" in: ' + expr);
    }
    function product() { var v = atom(); while (peek() === '*' || peek() === '/') { var o = next(), r = atom(); v = o === '*' ? v * r : v / r; } return v; }
    function sum() { var v = product(); while (peek() === '+' || peek() === '-') { var o = next(), r = product(); v = o === '+' ? v + r : v - r; } return v; }
    var out = sum();
    if (i !== toks.length) throw new Error('Unexpected "' + peek() + '" in: ' + expr);
    if (!isFinite(out)) throw new Error('Formula does not give a number: ' + expr);
    return out;
  }

  /* ---------- the case profile: activities only ever see `vars` ---------- */
  function caseEnv(profile) {
    var env = {};
    Object.keys(profile.vars).forEach(function (k) {
      var v = profile.vars[k].path.split('.').reduce(function (o, p) { return o == null ? undefined : o[p]; }, profile.facts);
      if (typeof v !== 'number') throw new Error('Case variable "' + k + '" does not point at a number (' + profile.vars[k].path + ')');
      env[k] = v;
    });
    return env;
  }
  function addValues(env, values) {
    Object.keys(values || {}).forEach(function (k) { env[k] = typeof values[k] === 'number' ? values[k] : evalExpr(values[k], env); });
    return env;
  }
  /* Everything an activity can name: case vars, its own values, and every calc step or part (computed up front). */
  function activityEnv(profile, act) {
    var env = caseEnv(profile), b = act.body || {};
    addValues(env, b.values);
    (b.steps || []).concat((b.parts || []).filter(function (p) { return p.kind === 'calc'; })).forEach(function (s) {
      env[s.id] = evalExpr(s.expr, env); addValues(env, s.values);
    });
    Object.keys(b.nodes || {}).forEach(function (k) { addValues(env, b.nodes[k].values); });
    return env;
  }

  /* ---------- tokens: {{name|format}} ---------- */
  var TOKEN = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:\|\s*([a-z0-9]+)\s*)?\}\}/g;
  function tokens(text) { var out = [], m; TOKEN.lastIndex = 0; while ((m = TOKEN.exec(String(text)))) out.push({ name: m[1], format: m[2] || null }); return out; }
  function fill(text, env, strings) {
    return String(text).replace(TOKEN, function (all, name, f) {
      if (strings && Object.prototype.hasOwnProperty.call(strings, name)) return strings[name];
      if (!Object.prototype.hasOwnProperty.call(env, name)) throw new Error('Unknown token ' + all);
      return fmt(env[name], f || 'int');
    });
  }

  /* ---------- a small Markdown subset: bold, italic, links, lists, paragraphs. No raw HTML. ---------- */
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function inline(t) {
    return esc(t)
      .replace(/\(\(practice\)\)/g, '<span class="chip dim practice">Typical market practice</span>')
      .replace(/\(\(typical\)\)/g, '<span class="chip dim practice">Typical practice</span>')
      .replace(/\(\(judgment\)\)/g, '<span class="chip dim practice">Accounting judgment</span>')
      .replace(/\[\[([^\]]+)\]\]/g, '<button type="button" class="term" data-term="$1">$1</button>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>');
  }
  function md(text) {
    return String(text).split(/\n{2,}/).map(function (block) {
      var lines = block.split('\n');
      if (lines.every(function (l) { return /^- /.test(l); })) return '<ul>' + lines.map(function (l) { return '<li>' + inline(l.slice(2)) + '</li>'; }).join('') + '</ul>';
      if (lines.every(function (l) { return /^\d+\. /.test(l); })) return '<ol>' + lines.map(function (l) { return '<li>' + inline(l.replace(/^\d+\. /, '')) + '</li>'; }).join('') + '</ol>';
      return '<p>' + lines.map(inline).join('<br>') + '</p>';
    }).join('');
  }

  /* ---------- reading a typed answer ---------- */
  function parseAnswer(str, format) {
    var s = String(str == null ? '' : str).trim().toLowerCase().replace(/−/g, '-');
    if (!s) return null;
    var neg = /^-/.test(s) || /^\(.*\)$/.test(s);
    var pct = /%/.test(s);
    var mult = /\d\s*(m|mm|million)\b/.test(s) ? 1e6 : (/\d\s*(k|thousand)\b/.test(s) ? 1e3 : 1);
    var num = s.replace(/[^0-9.]/g, '');
    if (!num || (num.match(/\./g) || []).length > 1) return null;
    var v = parseFloat(num) * mult;
    if (!isFinite(v)) return null;
    if (format === 'pct0' || format === 'pct1') { if (pct || v > 1) v = v / 100; }
    return neg ? -v : v;
  }
  function answerOk(v, step) {
    if (v == null) return false;
    var tol = step.tolerance || 0;
    if (step.format === 'usd' || step.format === 'int' || step.format === 'usd0k') tol = Math.max(tol, 0.5);
    if (step.format === 'dec1') tol = Math.max(tol, 0.05);
    if (step.format === 'x2' || step.format === 'usd2' || step.format === 'dec2') tol = Math.max(tol, 0.005);
    return Math.abs(v - step.expected) <= tol + 1e-9;
  }

  /* ---------- review spacing: Preconnect's intervals. A pass is 70 or better; a miss starts over. ---------- */
  var INTERVALS = [1, 3, 7, 14, 30], PASS = 70, SPACED = ['calc', 'scenario', 'gap-check'];
  function dayNum(iso) { var p = String(iso).slice(0, 10).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function addDays(iso, n) { return new Date((dayNum(iso) + n) * 864e5).toISOString().slice(0, 10); }
  /* rec: the saved record for one activity. Returns the record's next state after a run. */
  function recordRun(rec, type, score, today, contentVersion) {
    var r = rec ? JSON.parse(JSON.stringify(rec)) : { first: today, attempts: 0, best: 0, level: 0 };
    r.last = today; r.attempts += 1; r.score = score; r.best = Math.max(r.best || 0, score); r.contentVersion = contentVersion;
    if (SPACED.indexOf(type) >= 0) {
      if (score >= PASS) { r.level = Math.min((r.level || 0) + 1, INTERVALS.length); r.due = addDays(today, INTERVALS[r.level - 1]); }
      else { r.level = 0; r.due = today; }
    } else { delete r.due; r.level = 0; }
    return r;
  }
  /* status: 'new' | 'done' | 'due' | 'again' (missed last time) */
  function reviewStatus(rec, today) {
    if (!rec) return { status: 'new' };
    if (!rec.due) return { status: 'done' };
    if (rec.level === 0) return { status: 'again', dueIn: 0 };
    var d = dayNum(rec.due) - dayNum(today);
    return { status: d <= 0 ? 'due' : 'done', dueIn: d };
  }

  function wordCount(t) { var m = String(t || '').trim().match(/\S+/g); return m ? m.length : 0; }
  /* track entry -> ordered activity ids for one module */
  function trackActivities(entry, moduleActivityIds) {
    var a = entry.activities;
    if (a === 'all' || a == null) return moduleActivityIds.slice();
    if (a.only) return moduleActivityIds.filter(function (id) { return a.only.indexOf(id) >= 0; });
    if (a.except) return moduleActivityIds.filter(function (id) { return a.except.indexOf(id) < 0; });
    return moduleActivityIds.slice();
  }

  var WA = { fmt: fmt, FORMATS: FORMATS, evalExpr: evalExpr, caseEnv: caseEnv, addValues: addValues, activityEnv: activityEnv, tokens: tokens, fill: fill,
    esc: esc, md: md, parseAnswer: parseAnswer, answerOk: answerOk, INTERVALS: INTERVALS, PASS: PASS, SPACED: SPACED, addDays: addDays,
    recordRun: recordRun, reviewStatus: reviewStatus, wordCount: wordCount, trackActivities: trackActivities };
  if (typeof module !== 'undefined' && module.exports) module.exports = WA; else root.WA = WA;
})(typeof self !== 'undefined' ? self : this);
