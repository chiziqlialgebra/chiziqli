/* Kod bilan test: talaba (#/exam) va o'qituvchi (#/exam/teacher) sahifalari */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* o'qituvchi/talaba yozgan matn: HTML ekranlanadi, faqat $...$ formula sifatida chiziladi */
  const safe = s => String(s).split(/\$([^$]+)\$/).map((part, i) => i % 2 && window.katex ? window.katex.renderToString(part, { throwOnError: false }) : esc(part)).join('');
  const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const LETTERS = ['A', 'B', 'C', 'D'];

  async function call(method, url, body, headers) {
    let res, data;
    try {
      res = await fetch(url, { method, headers: Object.assign(body ? { 'Content-Type': 'application/json' } : {}, headers), body: body ? JSON.stringify(body) : undefined });
      data = await res.json();
    } catch (e) {
      const err = new Error('Server bilan aloqa yo‘q'); err.offline = true; throw err;
    }
    if (!res.ok) { const err = new Error(data.error || 'Xato'); err.status = res.status; throw err; }
    return data;
  }

  /* sahifa almashganda taymerlarni to'xtatish */
  function scope() {
    const ids = [];
    const s = { dead: false, every(fn, ms) { const id = setInterval(fn, ms); ids.push(id); return id; }, destroy() { s.dead = true; ids.forEach(clearInterval); } };
    return window.G.register(s);
  }

  const noServer = () => '<div class="card"><h3>Test serveri ishlamayapti</h3><p>Kod bilan test ochish uchun sayt server orqali ishga tushirilishi kerak (faylni to‘g‘ridan-to‘g‘ri ochish yetarli emas).</p>' +
    '<ol class="steps"><li>O‘qituvchi kompyuterida <code>oliy-matematika</code> papkasidagi <code>test-server.bat</code> faylini ikki marta bosing (Node.js o‘rnatilgan bo‘lishi kerak).</li><li>Ochilgan oynada sayt manzili va o‘qituvchi PIN kodi chiqadi.</li><li>Talabalar bir xil Wi-Fi tarmog‘ida o‘sha manzilni ochib, test kodini kiritadi.</li></ol></div>';

  const head = (tab, sub) => '<header class="page-head"><h1>Kod bilan test</h1><p>' + sub + '</p></header><nav class="tabs">' +
    '<a href="#/exam"' + (tab === 0 ? ' class="active" aria-current="page"' : '') + '>Talaba: testga kirish</a><a href="#/exam/teacher"' + (tab === 1 ? ' class="active" aria-current="page"' : '') + '>O‘qituvchi: test ochish</a></nav>';

  /* ====================== TALABA ====================== */
  function student(root) {
    const sc = scope();
    root.innerHTML = head(0, 'O‘qituvchi bergan 6 xonali kodni kiriting.') + '<div class="ex"></div>';
    const box = root.querySelector('.ex');

    function joinForm(message) {
      box.innerHTML = '<form class="card arena-setup"><label class="field"><span>Test kodi</span><input name="code" class="code-input" type="text" inputmode="numeric" maxlength="7" autocomplete="off" required></label>' +
        '<label class="field"><span>Ism va familiya</span><input name="name" type="text" maxlength="60" required></label><div class="msg">' + (message ? '<div class="alert" role="alert">' + esc(message) + '</div>' : '') + '</div>' +
        '<button class="btn btn-primary btn-big" type="submit">Testni boshlash</button><p class="hint">Vaqt tugmani bosgan zahoti boshlanadi.</p></form>';
      const form = box.querySelector('form');
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const btn = form.querySelector('button');
        btn.disabled = true;
        try {
          const data = await call('POST', '/api/join', { code: form.elements.code.value, name: form.elements.name.value });
          window.Store.set('examToken', data.token);
          if (!sc.dead) show(data);
        } catch (err) {
          btn.disabled = false;
          form.querySelector('.msg').innerHTML = '<div class="alert" role="alert">⚠ ' + esc(err.message) + '</div>';
        }
      });
    }

    function result(data) {
      const pct = Math.round(data.score / data.total * 100);
      box.innerHTML = '<div class="card center"><p class="hint">' + esc(data.title) + ' · ' + esc(data.name) + '</p><h2 class="big">' + data.score + ' / ' + data.total + '</h2><p>' + pct + '% to‘g‘ri</p>' +
        '<p class="hint">Natija o‘qituvchiga yuborildi.</p><button type="button" class="btn btn-soft">Boshqa testga kirish</button></div>' +
        (data.review || []).map((r, i) => '<div class="card"><p class="problem">' + (i + 1) + '. ' + safe(r.q) + '</p><div class="opts">' +
          r.opts.map((o, k) => '<button type="button" disabled class="' + (k === r.correct ? 'ok' : k === r.chosen ? 'bad' : '') + '">' + LETTERS[k] + ') ' + safe(o) + '</button>').join('') +
          '</div>' + (r.chosen === null ? '<p class="explain">Javob berilmagan.</p>' : '') + (r.why ? '<p class="explain">' + safe(r.why) + '</p>' : '') + '</div>').join('');
      box.querySelector('button.btn').onclick = () => { window.Store.set('examToken', ''); joinForm(); };
    }

    function show(data) {
      if (data.done) return result(data);
      const token = data.token, answers = data.answers.slice();
      let end = performance.now() + data.remaining, busy = false, warned = false;
      const pending = new Map(); // serverga hali yetmagan javoblar
      box.innerHTML = '<div class="hud exam-hud"><span><b>' + esc(data.title) + '</b> · ' + esc(data.name) + '</span><span class="count"></span><span class="time" role="timer"></span></div><div class="msg" aria-live="polite"></div>' +
        data.questions.map((q, i) => '<fieldset class="card q"><legend class="sr-only">' + (i + 1) + '-savol</legend><p class="problem">' + (i + 1) + '. ' + safe(q.q) + '</p><div class="opts">' +
          q.opts.map((o, k) => '<button type="button" data-i="' + i + '" data-k="' + k + '" aria-pressed="' + (answers[i] === k) + '"' + (answers[i] === k ? ' class="chosen"' : '') + '>' + LETTERS[k] + ') ' + safe(o) + '</button>').join('') + '</div></fieldset>').join('') +
        '<div class="toolbar center-row"><button type="button" class="btn btn-primary btn-big finish">Testni yakunlash</button></div>';
      const msg = box.querySelector('.msg'), time = box.querySelector('.time');
      const say = t => { msg.innerHTML = t ? '<div class="alert">' + esc(t) + '</div>' : ''; };
      const count = () => { box.querySelector('.count').textContent = 'Javob berildi: ' + answers.filter(x => x !== null).length + ' / ' + data.total; };

      let flushing = null;
      function flush() {
        if (!flushing) flushing = (async () => {
          try {
            while (pending.size) {
              const [i, k] = pending.entries().next().value;
              const r = await call('POST', '/api/answer', { token, index: i, choice: k });
              if (pending.get(i) === k) pending.delete(i);
              end = performance.now() + r.remaining;
            }
            say('');
          } catch (err) {
            if (err.status === 403 || err.status === 404) { pending.clear(); refresh(); }
            else say('Aloqa uzildi: javoblar saqlanmadi, qayta urinilmoqda…');
          } finally { flushing = null; }
        })();
        return flushing;
      }
      async function refresh() {
        try {
          const d = await call('GET', '/api/attempt', null, { 'X-Attempt': token });
          if (sc.dead || !box.querySelector('.finish')) return;
          if (d.done) { clearInterval(ticker); clearInterval(sync); result(d); }
          else end = performance.now() + d.remaining;
        } catch (err) {
          if (err.status === 404 && !sc.dead) { clearInterval(ticker); clearInterval(sync); window.Store.set('examToken', ''); joinForm(err.message); }
        }
      }
      async function submit() {
        if (busy) return;
        busy = true;
        try {
          await flush();
          if (pending.size && end > performance.now()) throw new Error('Hamma javoblar hali saqlanmadi. Aloqani tekshirib, qayta bosing.');
          const d = await call('POST', '/api/submit', { token });
          clearInterval(ticker); clearInterval(sync);
          if (!sc.dead) { result(d); window.scrollTo(0, 0); }
        } catch (err) { say(err.message); }
        busy = false;
      }

      box.querySelectorAll('.opts button').forEach(b => {
        b.onclick = () => {
          const i = +b.dataset.i, k = +b.dataset.k;
          answers[i] = k;
          b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('chosen', x === b); x.setAttribute('aria-pressed', x === b); });
          pending.set(i, k);
          count(); flush();
        };
      });
      box.querySelector('.finish').onclick = () => {
        const left = answers.filter(x => x === null).length;
        if (window.confirm(left ? left + ' ta savolga javob bermadingiz. Baribir yakunlaysizmi?' : 'Testni yakunlaysizmi?')) submit();
      };
      const tick = () => {
        const left = end - performance.now();
        time.textContent = '⏱ ' + clock(left);
        time.classList.toggle('low', left < 60000);
        if (left < 60000 && !warned) { warned = true; say('1 daqiqadan kam vaqt qoldi!'); }
        if (left <= 0) submit();
      };
      const ticker = sc.every(tick, 250);
      const sync = sc.every(() => { if (pending.size) flush(); else refresh(); }, 5000); // o'qituvchi testni yopsa ham bilinadi
      count(); tick();
    }

    (async () => {
      box.innerHTML = '<p class="hint">Yuklanmoqda…</p>';
      try { await call('GET', '/api/ping'); }
      catch (e) { box.innerHTML = noServer(); return; }
      const token = window.Store.get('examToken', '');
      if (token) {
        try { const d = await call('GET', '/api/attempt', null, { 'X-Attempt': token }); if (!sc.dead) show(d); return; }
        catch (e) { window.Store.set('examToken', ''); }
      }
      if (!sc.dead) joinForm();
    })();
  }

  /* ====================== O'QITUVCHI ====================== */
  const getPin = () => { try { return sessionStorage.getItem('om_pin') || ''; } catch (e) { return ''; } };
  const setPin = v => { try { sessionStorage.setItem('om_pin', v); } catch (e) { /* yopiq */ } };

  function teacher(root) {
    const sc = scope();
    root.innerHTML = head(1, 'Test tuzing, vaqt belgilang va talabalarga kodni ayting. Natijalar shu yerda jonli ko‘rinadi.') + '<div class="ex"></div>';
    const box = root.querySelector('.ex');
    const own = []; // o'qituvchining o'z savollari
    let pin = getPin(), urls = [], poll = 0;
    const api = (method, url, body) => call(method, url, body, { 'X-Teacher-Pin': pin });

    function login(message) {
      clearInterval(poll);
      box.innerHTML = '<form class="card arena-setup"><label class="field"><span>O‘qituvchi PIN kodi (server oynasida chiqadi)</span><input name="pin" type="password" inputmode="numeric" autocomplete="off" required></label>' +
        (message ? '<div class="alert" role="alert">⚠ ' + esc(message) + '</div>' : '') + '<button class="btn btn-primary" type="submit">Kirish</button></form>';
      const form = box.querySelector('form');
      form.addEventListener('submit', async e => {
        e.preventDefault();
        pin = form.elements.pin.value.trim();
        try { await api('GET', '/api/teacher/exams'); setPin(pin); if (!sc.dead) panel(); }
        catch (err) { login(err.message); }
      });
    }

    function panel() {
      box.innerHTML = '<form class="card exam-form"><h2>Yangi test</h2>' +
        '<div class="two"><label class="field"><span>Test nomi</span><input name="title" maxlength="120" placeholder="1-oraliq nazorat"></label><label class="field"><span>O‘qituvchi (ixtiyoriy)</span><input name="teacher" maxlength="60"></label></div>' +
        '<div class="two"><label class="field"><span>Taymer, daqiqa (1–180)</span><input name="minutes" type="number" min="1" max="180" value="20"></label><label class="field"><span>Bankdan tasodifiy savollar soni</span><input name="count" type="number" min="0" max="72" value="10"></label></div>' +
        '<fieldset class="topic-pick"><legend>Qaysi mavzulardan</legend><div class="pick-tools"></div><div class="pick-list">' +
        window.TOPICS.map(t => '<label class="check"><input type="checkbox" name="topic" value="' + t.id + '"> <span>' + t.id + '. ' + t.title + '</span></label>').join('') + '</div></fieldset>' +
        '<details class="own"><summary>O‘z savollarimni qo‘shish</summary><p class="hint">Formulani dollar belgisi orasiga yozing, masalan: $x^2+1$</p>' +
        '<label class="field"><span>Savol matni</span><textarea name="q" rows="2" maxlength="1000"></textarea></label><div class="two">' +
        LETTERS.map((l, i) => '<label class="field"><span>' + l + ' variant' + (i ? '' : ' (to‘g‘ri javob)') + '</span><input name="o' + i + '" maxlength="300"></label>').join('') +
        '</div><button type="button" class="btn btn-soft add">+ Savolni qo‘shish</button><div class="own-list"></div></details>' +
        '<label class="check"><input type="checkbox" name="show"> <span>Yakunlagan talabaga to‘g‘ri javoblar ko‘rsatilsin</span></label><div class="msg" aria-live="polite"></div>' +
        '<button type="submit" class="btn btn-primary btn-big">Testni ochish va kod olish</button></form><div class="exams"></div>';
      const form = box.querySelector('form'), E = form.elements, msg = form.querySelector('.msg');
      const boxes = Array.from(form.querySelectorAll('input[name=topic]'));
      const tools = form.querySelector('.pick-tools');
      [['Hammasi', () => true], ['Chiziqli algebra', id => id <= 6], ['Analitik geometriya', id => id > 6 && id <= 10], ['Oliy matematika', id => id > 10], ['Tozalash', () => false]]
        .forEach(([label, fn]) => window.G.UI.button(tools, label, () => boxes.forEach(b => { b.checked = fn(+b.value); }), 'chip'));
      const error = t => { msg.innerHTML = t ? '<div class="alert" role="alert">⚠ ' + esc(t) + '</div>' : ''; };

      function drawOwn() {
        const list = form.querySelector('.own-list');
        list.innerHTML = own.length ? '<ol>' + own.map((q, i) => '<li>' + safe(q.q) + ' <span class="hint">(to‘g‘ri: ' + safe(q.opts[0]) + ')</span> <button type="button" class="chip" data-i="' + i + '">o‘chirish</button></li>').join('') + '</ol>' : '';
        list.querySelectorAll('button').forEach(b => { b.onclick = () => { own.splice(+b.dataset.i, 1); drawOwn(); }; });
      }
      form.querySelector('.add').onclick = () => {
        const q = E.q.value.trim(), opts = [0, 1, 2, 3].map(i => E['o' + i].value.trim());
        if (!q || opts.some(o => !o)) return error('Savol matni va 4 ta variantni to‘ldiring');
        if (new Set(opts).size !== 4) return error('Variantlar bir xil bo‘lmasligi kerak');
        own.push({ q, opts, ans: 0, why: '' });
        E.q.value = ''; [0, 1, 2, 3].forEach(i => { E['o' + i].value = ''; });
        error(''); drawOwn(); E.q.focus();
      };
      drawOwn();

      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (E.q.value.trim()) return error('Yozilgan savol hali qo‘shilmagan: “Savolni qo‘shish”ni bosing yoki maydonni tozalang.');
        const ids = boxes.filter(b => b.checked).map(b => +b.value);
        const n = Math.max(0, +E.count.value || 0);
        const bank = window.shuffle(window.TOPICS.filter(t => ids.includes(t.id)).flatMap(t => t.quiz.map(q => ({ q: q[0], opts: q[1], ans: q[2], why: q[3] })))).slice(0, n);
        const questions = own.concat(bank);
        if (!questions.length) return error('Kamida bitta mavzuni tanlang yoki o‘z savolingizni qo‘shing');
        const btn = form.querySelector('[type=submit]');
        btn.disabled = true;
        try {
          const r = await api('POST', '/api/teacher/exams', { title: E.title.value, teacher: E.teacher.value, minutes: +E.minutes.value, showAnswers: E.show.checked, questions });
          own.length = 0; drawOwn();
          msg.innerHTML = '<div class="answer center" role="status">Test ochildi (' + questions.length + ' ta savol). Talabalarga ayting:<div class="code">' + r.code + '</div></div>';
          list();
        } catch (err) { error(err.message); }
        btn.disabled = false;
      });

      list();
      clearInterval(poll);
      poll = sc.every(list, 3000);
    }

    let lastJson = '';
    async function list() {
      const host = box.querySelector('.exams');
      if (!host) return;
      let data;
      try { data = await api('GET', '/api/teacher/exams'); }
      catch (err) { if (err.status === 401) login(err.message); return; }
      const json = JSON.stringify(data);
      if (sc.dead || (json === lastJson && host.children.length)) return;
      lastJson = json;
      const address = urls.length ? urls.map(u => '<code>' + u + '/#/exam</code>').join(' yoki ') : 'shu saytning manzili';
      host.innerHTML = '<p class="note">Talabalar uchun manzil: ' + address + '</p>' + (data.exams.length ? '' : '<div class="card empty">Hali test ochilmagan.</div>') +
        data.exams.map(x => {
          const rows = x.results.slice().sort((a, b) => (b.score === null ? -1 : b.score) - (a.score === null ? -1 : a.score) || a.seconds - b.seconds);
          return '<section class="card" data-code="' + x.code + '"><div class="exam-top"><div><h3>' + esc(x.title) + '</h3><p class="hint">' + x.count + ' savol · ' + x.minutes + ' daqiqa · ' + (x.open ? '🟢 ochiq' : '🔒 yopilgan') + ' · ' + x.results.length + ' ishtirokchi</p></div><div class="code small">' + x.code + '</div></div>' +
            (rows.length ? '<div class="table-wrap"><table><thead><tr><th>Talaba</th><th>Holat</th><th>Natija</th><th>Sarflangan vaqt</th></tr></thead><tbody>' +
              rows.map(r => '<tr><td>' + esc(r.name) + '</td><td>' + (r.done ? 'yakunladi' : 'ishlayapti (' + r.answered + '/' + x.count + ')') + '</td><td>' + (r.score === null ? '—' : '<b>' + r.score + '/' + x.count + '</b>') + '</td><td>' + clock(r.seconds * 1000) + '</td></tr>').join('') + '</tbody></table></div>' : '') +
            '<div class="toolbar">' + (x.open ? '<button type="button" class="btn btn-soft" data-act="close">Testni yopish</button>' : '') + (rows.length ? '<button type="button" class="btn btn-soft" data-act="csv">Natijalarni yuklab olish (CSV)</button>' : '') + '<button type="button" class="btn btn-soft" data-act="del">O‘chirish</button></div></section>';
        }).join('');
      host.querySelectorAll('[data-act]').forEach(b => {
        b.onclick = async () => {
          const code = b.closest('[data-code]').dataset.code, x = data.exams.find(e => e.code === code), act = b.dataset.act;
          if (act === 'csv') return download(x);
          if (!window.confirm(act === 'close' ? 'Test yopilsinmi? Ishlayotgan talabalarning testi ham yakunlanadi.' : 'Test va uning natijalari butunlay o‘chirilsinmi?')) return;
          try { await api(act === 'close' ? 'POST' : 'DELETE', '/api/teacher/exams/' + code + (act === 'close' ? '/close' : '')); list(); }
          catch (err) { window.alert(err.message); }
        };
      });
    }

    function download(x) {
      // = + - @ bilan boshlangan matn Excel'da formula bo'lib ishga tushmasin
      const cell = v => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      const lines = [['Talaba', 'Togri javoblar', 'Savollar', 'Foiz', 'Vaqt']].concat(x.results.map(r => [r.name, r.score === null ? '' : r.score, x.count, r.score === null ? '' : Math.round(r.score / x.count * 100), clock(r.seconds * 1000)]));
      const url = URL.createObjectURL(new Blob(['﻿' + lines.map(l => l.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'natijalar-' + x.code + '.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    (async () => {
      try { urls = (await call('GET', '/api/ping')).urls; }
      catch (e) { box.innerHTML = noServer(); return; }
      if (sc.dead) return;
      if (!pin) return login();
      try { await api('GET', '/api/teacher/exams'); panel(); }
      catch (err) { login(); }
    })();
  }

  window.Views = Object.assign(window.Views || {}, { exam: (root, arg) => arg === 'teacher' ? teacher(root) : student(root) });
})();
