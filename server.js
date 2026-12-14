/* Kod bilan test: sayt + API. Qo'shimcha paket kerak emas.
   Ishga tushirish:  node server.js
   Sozlamalar (ixtiyoriy): PORT, HOST, DATA_DIR, TEACHER_PIN */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = +process.env.PORT || 8765;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'exams.json');
const GRACE = 3000; // tarmoq kechikishi uchun

fs.mkdirSync(DATA_DIR, { recursive: true });
let db = { pin: '', exams: {} };
if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); // buzilgan bo'lsa to'xtaydi: natijalar ustidan yozilmasin
db.pin = process.env.TEACHER_PIN || db.pin || String(crypto.randomInt(100000, 1000000));
function save() {
  fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db));
  fs.renameSync(DB_FILE + '.tmp', DB_FILE);
}
save();

class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, msg) => { throw new ApiError(status, msg); };
const text = (v, max) => String(v === undefined || v === null ? '' : v).trim().slice(0, max);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- o'qituvchi paroli (PIN) ---------- */
const attempts = new Map();
function teacher(req) {
  const ip = req.socket.remoteAddress, rec = attempts.get(ip) || { n: 0, until: 0 };
  if (rec.until > Date.now()) fail(429, 'Juda ko‘p xato urinish. 1 daqiqadan so‘ng qayta urining.');
  if (req.headers['x-teacher-pin'] !== db.pin) {
    rec.n++;
    if (rec.n >= 8) { rec.n = 0; rec.until = Date.now() + 60000; }
    attempts.set(ip, rec);
    fail(401, 'PIN noto‘g‘ri');
  }
  attempts.delete(ip);
}

/* ---------- urinishlar ---------- */
function finalize(exam, a, at) {
  if (a.done) return;
  a.done = true;
  a.finishedAt = at;
  a.score = a.order.reduce((s, o, i) => s + (a.answers[i] !== null && o.opts[a.answers[i]] === exam.questions[o.q].ans ? 1 : 0), 0);
}
/* vaqti tugagan urinishlarni yakunlaydi */
function sweep() {
  const now = Date.now();
  let changed = false;
  for (const exam of Object.values(db.exams)) {
    for (const a of Object.values(exam.attempts)) {
      if (!a.done && now > a.deadline + GRACE) { finalize(exam, a, a.deadline); changed = true; }
    }
  }
  if (changed) save();
}
function findAttempt(token) {
  for (const exam of Object.values(db.exams)) {
    if (Object.prototype.hasOwnProperty.call(exam.attempts, token)) return [exam, exam.attempts[token]];
  }
  fail(404, 'Urinish topilmadi (test o‘chirilgan bo‘lishi mumkin)');
}
/* talabaga yuboriladigan ko'rinish: to'g'ri javoblar faqat yakunlangach va o'qituvchi ruxsat bergan bo'lsa */
function view(exam, a, token) {
  const out = { token, code: exam.code, title: exam.title, teacher: exam.teacher, name: a.name, done: a.done, total: a.order.length, remaining: Math.max(0, a.deadline - Date.now()) };
  if (!a.done) {
    out.questions = a.order.map(o => ({ q: exam.questions[o.q].q, opts: o.opts.map(k => exam.questions[o.q].opts[k]) }));
    out.answers = a.answers;
  } else {
    out.score = a.score;
    if (exam.showAnswers) {
      out.review = a.order.map((o, i) => {
        const Q = exam.questions[o.q];
        return { q: Q.q, opts: o.opts.map(k => Q.opts[k]), correct: o.opts.indexOf(Q.ans), chosen: a.answers[i], why: Q.why };
      });
    }
  }
  return out;
}

/* ---------- API ---------- */
function lanUrls() {
  return Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => 'http://' + i.address + ':' + PORT);
}
function summary(exam) {
  return {
    code: exam.code, title: exam.title, teacher: exam.teacher, minutes: exam.minutes, count: exam.questions.length, open: exam.open, showAnswers: exam.showAnswers, createdAt: exam.createdAt,
    results: Object.values(exam.attempts).map(a => ({ name: a.name, done: a.done, score: a.done ? a.score : null, answered: a.answers.filter(x => x !== null).length, seconds: Math.round(((a.done ? a.finishedAt : Date.now()) - a.startedAt) / 1000) }))
  };
}
function createExam(body) {
  const title = text(body.title, 120), minutes = Math.round(+body.minutes);
  if (!title) fail(400, 'Test nomini kiriting');
  if (!(minutes >= 1 && minutes <= 180)) fail(400, 'Vaqt 1 dan 180 daqiqagacha bo‘lishi kerak');
  if (!Array.isArray(body.questions) || !body.questions.length || body.questions.length > 100) fail(400, 'Savollar soni 1 dan 100 gacha bo‘lishi kerak');
  const questions = body.questions.map((x, i) => {
    const q = text(x && x.q, 1000), opts = x && Array.isArray(x.opts) ? x.opts.map(o => text(o, 300)) : [];
    if (!q || opts.length !== 4 || opts.some(o => !o)) fail(400, (i + 1) + '-savol to‘liq emas');
    if (new Set(opts).size !== 4) fail(400, (i + 1) + '-savolda bir xil variantlar bor');
    if (![0, 1, 2, 3].includes(x.ans)) fail(400, (i + 1) + '-savolda to‘g‘ri javob belgilanmagan');
    return { q, opts, ans: x.ans, why: text(x.why, 500) };
  });
  let code;
  do code = String(crypto.randomInt(100000, 1000000)); while (db.exams[code]);
  db.exams[code] = { code, title, teacher: text(body.teacher, 60), minutes, questions, showAnswers: !!body.showAnswers, open: true, createdAt: Date.now(), attempts: {} };
  save();
  return { code };
}
function join(body) {
  const code = text(body.code, 10).replace(/\s/g, ''), name = text(body.name, 60).replace(/\s+/g, ' ');
  if (!Object.prototype.hasOwnProperty.call(db.exams, code)) fail(404, 'Bunday kodli test topilmadi');
  const exam = db.exams[code];
  if (!exam.open) fail(403, 'Bu test yopilgan');
  if (name.length < 2) fail(400, 'Ism va familiyangizni kiriting');
  if (Object.values(exam.attempts).some(a => a.name.toLowerCase() === name.toLowerCase())) fail(409, 'Bu ism bilan allaqachon kirilgan. O‘qituvchiga murojaat qiling.');
  if (Object.keys(exam.attempts).length >= 500) fail(403, 'Ishtirokchilar soni chegaraga yetdi');
  const token = crypto.randomBytes(16).toString('hex'), now = Date.now();
  const order = shuffle(exam.questions.map((_, q) => q)).map(q => ({ q, opts: shuffle([0, 1, 2, 3]) }));
  const a = exam.attempts[token] = { name, startedAt: now, deadline: now + exam.minutes * 60000, order, answers: order.map(() => null), done: false };
  save();
  return view(exam, a, token);
}

function api(req, url, body) {
  sweep();
  const p = url.pathname, m = req.method;
  if (m === 'GET' && p === '/api/ping') return { ok: true, urls: lanUrls() };
  if (m === 'POST' && p === '/api/join') return join(body);
  if (m === 'GET' && p === '/api/attempt') { const t = req.headers['x-attempt'] || ''; const [e, a] = findAttempt(t); return view(e, a, t); }
  if (m === 'POST' && p === '/api/answer') {
    const [exam, a] = findAttempt(body.token);
    if (a.done) fail(403, 'Test yakunlangan');
    if (!Number.isInteger(body.index) || body.index < 0 || body.index >= a.order.length || ![0, 1, 2, 3].includes(body.choice)) fail(400, 'Noto‘g‘ri javob');
    a.answers[body.index] = body.choice;
    save();
    return { ok: true, remaining: Math.max(0, a.deadline - Date.now()) };
  }
  if (m === 'POST' && p === '/api/submit') {
    const [exam, a] = findAttempt(body.token);
    finalize(exam, a, Math.min(Date.now(), a.deadline));
    save();
    return view(exam, a, body.token);
  }
  if (p === '/api/teacher/exams') {
    teacher(req);
    if (m === 'GET') return { exams: Object.values(db.exams).sort((a, b) => b.createdAt - a.createdAt).map(summary) };
    if (m === 'POST') return createExam(body);
  }
  const t = p.match(/^\/api\/teacher\/exams\/(\d{6})(\/close)?$/);
  if (t) {
    teacher(req);
    const exam = db.exams[t[1]];
    if (!exam) fail(404, 'Test topilmadi');
    if (m === 'POST' && t[2]) {
      exam.open = false;
      for (const a of Object.values(exam.attempts)) finalize(exam, a, Math.min(Date.now(), a.deadline));
      save();
      return { ok: true };
    }
    if (m === 'DELETE' && !t[2]) { delete db.exams[t[1]]; save(); return { ok: true }; }
  }
  fail(404, 'Topilmadi');
}

/* ---------- statik fayllar: faqat index.html, css/ va js/ ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
function serveStatic(res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!/^(index\.html|(css|js)\/[\w-]+\.(css|js))$/.test(rel)) { res.writeHead(404); return res.end('Topilmadi'); }
  fs.readFile(path.join(ROOT, rel), (err, data) => {
    if (err) { res.writeHead(404); return res.end('Topilmadi'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(rel)], 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return serveStatic(res, url.pathname);
  const send = (status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const chunks = [];
  let size = 0;
  req.on('data', c => { size += c.length; if (size > 1e6) req.destroy(); else chunks.push(c); });
  req.on('end', () => {
    try {
      let body = {};
      if (chunks.length) {
        if (!/^application\/json/.test(req.headers['content-type'] || '')) fail(415, 'JSON kutilgan');
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) || {}; } catch (e) { fail(400, 'Noto‘g‘ri so‘rov'); }
      }
      send(200, api(req, url, body));
    } catch (e) {
      if (!(e instanceof ApiError)) console.error(e);
      send(e.status || 500, { error: e.status ? e.message : 'Server xatosi' });
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log('\n  Matematika Akademiyasi ishga tushdi');
  console.log('  Shu kompyuterda:  http://localhost:' + PORT);
  if (HOST === '0.0.0.0') lanUrls().forEach(u => console.log('  Talabalar uchun (bir xil Wi-Fi): ' + u + '/#/exam'));
  console.log('  O‘qituvchi PIN kodi: ' + db.pin);
  console.log('  To‘xtatish: Ctrl+C\n');
});
