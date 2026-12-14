/* Asosiy ilova: marshrutlash, mavzular, formulalar katalogi, qidiruv, progress */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const Store = window.Store = {
    get(k, d) { try { const v = localStorage.getItem('om_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('om_' + k, JSON.stringify(v)); } catch (e) { /* xotira yopiq */ } }
  };

  /* $...$ ichidagi formulalarni KaTeX bilan chizish */
  const render = (tex, display) => window.katex ? window.katex.renderToString(tex, { throwOnError: false, displayMode: display }) : '<code>' + esc(tex) + '</code>';
  const math = window.math$ = s => String(s).replace(/\$([^$]+)\$/g, (_, t) => render(t, false));

  const TOPICS = window.TOPICS.sort((a, b) => a.id - b.id);
  const secName = id => window.SECTIONS[id - 1].name;

  /* ---------------- Progress ----------------
     mavzu balli: ochilgan = 1 ulush, testdagi har to'g'ri javob = 1 ulush (jami 4) */
  const progress = () => Store.get('progress', {});
  const topicScore = (id, p = progress()) => { const t = p[id]; return t ? ((t.seen ? 1 : 0) + (t.best || 0)) / 4 : 0; };
  function mark(id, patch) {
    const p = progress();
    p[id] = Object.assign({}, p[id], patch);
    Store.set('progress', p);
    updateProgress();
  }
  function updateProgress() {
    const p = progress();
    const total = Math.round(TOPICS.reduce((s, t) => s + topicScore(t.id, p), 0) / TOPICS.length * 100);
    $('#progressFill').style.width = total + '%';
    $('#progressText').textContent = total + '%';
    $('#progressBar').setAttribute('aria-valuenow', total);
  }

  async function copy(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch (e) {
      const t = document.createElement('textarea');
      t.value = text; document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch (x) { ok = false; }
      t.remove();
    }
    const old = btn.textContent;
    btn.textContent = ok ? '✓ Nusxalandi' : 'Nusxalanmadi';
    setTimeout(() => { btn.textContent = old; }, 1300);
  }

  const favs = () => Store.get('favs', []);
  function formulaCard(t, f, i, withTopic) {
    const key = t.id + ':' + i, on = favs().includes(key);
    return '<div class="formula" data-key="' + key + '"><div class="formula-top"><span>' + f[0] + (withTopic ? ' <a href="#/topic/' + t.id + '">· ' + t.id + '-mavzu</a>' : '') + '</span>' +
      '<span class="formula-actions"><button type="button" class="fav' + (on ? ' on' : '') + '" aria-pressed="' + on + '" title="Sevimlilarga qo‘shish">★</button>' +
      '<button type="button" class="copy" title="LaTeX kodini nusxalash">Nusxa olish</button></span></div><div class="formula-math">' + render(f[1], true) + '</div></div>';
  }
  function bindFormulas(root, onFav) {
    root.addEventListener('click', e => {
      const card = e.target.closest('.formula');
      if (!card) return;
      const [tid, i] = card.dataset.key.split(':').map(Number);
      if (e.target.classList.contains('copy')) copy(TOPICS[tid - 1].formulas[i][1], e.target);
      if (e.target.classList.contains('fav')) {
        let f = favs();
        const k = card.dataset.key, on = !f.includes(k);
        f = on ? f.concat(k) : f.filter(x => x !== k);
        Store.set('favs', f);
        e.target.classList.toggle('on', on);
        e.target.setAttribute('aria-pressed', on);
        onFav && onFav();
      }
    });
  }

  /* ---------------- Mavzular ro'yxati ---------------- */
  function renderTopics(root) {
    const p = progress();
    const done = TOPICS.filter(t => topicScore(t.id, p) === 1).length;
    const next = TOPICS.find(t => topicScore(t.id, p) < 1) || TOPICS[0];
    root.innerHTML = '<header class="hero"><div><h1>Oliy matematika, chiziqli algebra va analitik geometriya</h1>' +
      '<p>24 ta dars: nazariya, jonli chizmalar, qadamma-qadam misollar va testlar.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="#/topic/' + next.id + '">Davom etish: ' + next.id + '-mavzu</a><a class="btn btn-soft" href="#/kahoot">🏆 Kahoot Arena</a></div></div>' +
      '<div class="hero-chart card"><h3>Bo‘limlar bo‘yicha o‘zlashtirish</h3><div class="chart-box"><canvas id="secChart" aria-label="Bo‘limlar bo‘yicha o‘zlashtirish diagrammasi"></canvas></div><p>' + done + ' / 24 mavzu to‘liq o‘zlashtirildi</p></div></header>' +
      window.SECTIONS.map(s => '<section class="section"><h2><span>' + ['I', 'II', 'III'][s.id - 1] + ' bo‘lim</span> ' + s.name + '</h2><div class="cards">' +
        TOPICS.filter(t => t.sec === s.id).map(t => {
          const sc = Math.round(topicScore(t.id, p) * 100);
          return '<a class="topic-card" href="#/topic/' + t.id + '"><span class="num">' + t.id + '</span><h3>' + t.title + '</h3><p>' + t.tags.slice(0, 3).join(' · ') + '</p><div class="mini"><i style="width:' + sc + '%"></i></div><small>' + (sc === 100 ? '✓ O‘zlashtirildi' : sc + '%') + '</small></a>';
        }).join('') + '</div></section>').join('');
    if (window.Chart) {
      const vals = window.SECTIONS.map(s => { const l = TOPICS.filter(t => t.sec === s.id); return Math.round(l.reduce((a, t) => a + topicScore(t.id, p), 0) / l.length * 100); });
      const chart = new window.Chart($('#secChart', root), {
        type: 'bar',
        data: { labels: window.SECTIONS.map(s => s.name), datasets: [{ label: 'O‘zlashtirish, %', data: vals, backgroundColor: [window.G.color('blue'), window.G.color('green'), window.G.color('violet')], borderRadius: 6 }] },
        options: {
          indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } },
          scales: { x: { min: 0, max: 100, ticks: { color: window.G.css('--muted') }, grid: { color: window.G.css('--grid') } }, y: { ticks: { color: window.G.css('--ink') }, grid: { display: false } } }
        }
      });
      window.G.register({ destroy: () => chart.destroy() });
    } else $('.chart-box', root).remove();
  }

  /* ---------------- Mavzu sahifasi: 5 blok ---------------- */
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  window.shuffle = shuffle;

  function renderTopic(root, id) {
    const t = TOPICS[id - 1];
    if (!t) return renderTopics(root);
    const ex = t.example;
    const q = encodeURIComponent('Oliy matematika ' + t.title.replace(/[().,]/g, '') + ' dars').replace(/%20/g, '+');
    root.innerHTML =
      '<header class="page-head"><p class="crumb"><a href="#/topics">Mavzular</a> / ' + secName(t.sec) + '</p><h1><span class="num">' + t.id + '</span> ' + t.title + '</h1></header>' +
      '<nav class="anchors">' + [['b1', 'Nazariya'], ['b2', 'Chizma'], ['b3', 'Misol'], ['b4', 'Video'], ['b5', 'Test']].map((a, i) => '<button type="button" data-to="' + a[0] + '">' + (i + 1) + '. ' + a[1] + '</button>').join('') + '</nav>' +
      '<section class="card" id="b1"><h2>1. Qisqa nazariya va asosiy formulalar</h2><div class="theory">' + math(t.theory) + '</div><div class="formulas">' + t.formulas.map((f, i) => formulaCard(t, f, i)).join('') + '</div></section>' +
      '<section class="card" id="b2"><h2>2. Interaktiv chizma</h2><div class="viz-info" aria-live="off"></div><div class="viz"><div class="viz-stage"></div><div class="viz-controls"></div></div></section>' +
      '<section class="card" id="b3"><h2>3. Qadamma-qadam namuna misol</h2><p class="problem">' + math(ex.q) + '</p><ol class="steps hidden-steps">' + ex.steps.map(s => '<li hidden>' + math(s) + '</li>').join('') + '</ol>' +
      '<div class="answer" hidden><b>Javob:</b> ' + render(ex.answer, true) + '</div><div class="toolbar"><button type="button" class="btn btn-soft" id="nextStep">Keyingi qadam</button><button type="button" class="btn btn-soft" id="allSteps">Hammasini ko‘rsatish</button><button type="button" class="btn btn-primary" id="trySolver">🧮 Kalkulyatorda sinab ko‘rish</button></div></section>' +
      '<section class="card" id="b4"><h2>4. Video dars</h2><a class="btn btn-youtube" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=' + q + '">▶ YouTube’da video darsni ko‘rish</a><div class="tags">' +
      t.tags.map(g => '<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(g + ' dars') + '">#' + g + '</a>').join('') + '</div></section>' +
      '<section class="card" id="b5"><h2>5. Tezkor test</h2><div id="quiz"></div></section>' +
      '<div class="pager">' + (id > 1 ? '<a class="btn btn-soft" href="#/topic/' + (id - 1) + '">← ' + TOPICS[id - 2].title + '</a>' : '<span></span>') +
      (id < TOPICS.length ? '<a class="btn btn-soft" href="#/topic/' + (id + 1) + '">' + TOPICS[id].title + ' →</a>' : '<span></span>') + '</div>';

    mark(id, { seen: true });
    bindFormulas($('#b1', root));
    $$('.anchors button', root).forEach(b => { b.onclick = () => $('#' + b.dataset.to, root).scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    // chizma
    const info = $('.viz-info', root);
    let last = '';
    const ctx = {
      stage: $('.viz-stage', root), controls: $('.viz-controls', root),
      tex: s => { if (s !== last) { last = s; info.innerHTML = render(s, false); } }
    };
    try { window.VIS[id](ctx); }
    catch (e) { console.error(e); ctx.stage.innerHTML = '<div class="alert">Chizmani yuklab bo‘lmadi: ' + esc(e.message) + '</div>'; }

    // misol
    const items = $$('.hidden-steps li', root), ans = $('#b3 .answer', root);
    const reveal = all => {
      const hidden = items.filter(li => li.hidden);
      if (all) hidden.forEach(li => { li.hidden = false; }); else if (hidden.length) hidden[0].hidden = false;
      if (all || hidden.length <= 1) { ans.hidden = false; $('#nextStep', root).disabled = $('#allSteps', root).disabled = true; }
    };
    $('#nextStep', root).onclick = () => reveal(false);
    $('#allSteps', root).onclick = () => reveal(true);
    $('#trySolver', root).onclick = () => { window.solverPreset = ex.solver; location.hash = '#/solver/' + ex.solver.tab; };

    // test
    const box = $('#quiz', root);
    function quiz() {
      let answered = 0, right = 0;
      box.innerHTML = t.quiz.map((it, i) => {
        const opts = shuffle(it[1].map((o, k) => [o, k === it[2]]));
        return '<fieldset class="q"><legend>' + (i + 1) + '. ' + math(it[0]) + '</legend><div class="opts">' +
          opts.map(o => '<button type="button" data-ok="' + (o[1] ? 1 : 0) + '">' + math(o[0]) + '</button>').join('') + '</div><p class="explain" hidden>' + math(it[3]) + '</p></fieldset>';
      }).join('') + '<div class="quiz-result" aria-live="polite"></div>';
      $$('.q', box).forEach(fs => {
        $$('.opts button', fs).forEach(b => {
          b.onclick = () => {
            answered++;
            const ok = b.dataset.ok === '1';
            if (ok) right++;
            $$('.opts button', fs).forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ok'); });
            if (!ok) b.classList.add('bad');
            $('.explain', fs).hidden = false;
            if (answered === t.quiz.length) {
              mark(id, { best: Math.max(right, (progress()[id] || {}).best || 0) });
              $('.quiz-result', box).innerHTML = '<b>Natija: ' + right + ' / ' + t.quiz.length + '</b> ' + (right === 3 ? '— ajoyib, mavzu o‘zlashtirildi!' : '— nazariyani takrorlab, qayta urinib ko‘ring.') + ' <button type="button" class="btn btn-soft">Qayta ishlash</button>';
              $('.quiz-result button', box).onclick = quiz;
            }
          };
        });
      });
    }
    quiz();
  }

  /* ---------------- Formulalar katalogi ---------------- */
  function renderFormulas(root) {
    root.innerHTML = '<header class="page-head"><h1>Formulalar tizimi</h1><p>24 mavzuning barcha formulalari. Qidiring, filtrlang, sevimlilarga qo‘shing.</p></header>' +
      '<div class="card filters"><input type="search" id="fSearch" placeholder="Formula yoki mavzu nomi..." aria-label="Formula qidirish"><div class="seg" id="fFilter">' +
      [['0', 'Barchasi'], ['1', 'Chiziqli algebra'], ['2', 'Analitik geometriya'], ['3', 'Oliy matematika'], ['fav', '★ Sevimlilar']].map((o, i) => '<label><input type="radio" name="fsec" value="' + o[0] + '"' + (i ? '' : ' checked') + '><span>' + o[1] + '</span></label>').join('') +
      '</div></div><div id="fList"></div>';
    const list = $('#fList', root), search = $('#fSearch', root);
    function draw() {
      const q = norm(search.value), sec = $('input[name=fsec]:checked', root).value, f = favs();
      let count = 0;
      const html = TOPICS.map(t => {
        if (sec !== '0' && sec !== 'fav' && t.sec !== +sec) return '';
        const cards = t.formulas.map((fm, i) => {
          if (sec === 'fav' && !f.includes(t.id + ':' + i)) return '';
          if (q && !norm(fm[0] + ' ' + t.title + ' ' + t.tags.join(' ') + ' ' + fm[1]).includes(q)) return '';
          count++;
          return formulaCard(t, fm, i);
        }).join('');
        return cards ? '<section class="section"><h2><span>' + t.id + '-mavzu</span> <a href="#/topic/' + t.id + '">' + t.title + '</a></h2><div class="formulas">' + cards + '</div></section>' : '';
      }).join('');
      list.innerHTML = count ? '<p class="hint">' + count + ' ta formula</p>' + html : '<div class="card empty">' + (sec === 'fav' && !f.length ? 'Sevimlilar ro‘yxati bo‘sh. Formula yonidagi ★ belgisini bosing.' : 'Hech narsa topilmadi.') + '</div>';
    }
    bindFormulas(list, () => { if ($('input[name=fsec]:checked', root).value === 'fav') draw(); });
    search.addEventListener('input', draw);
    $('#fFilter', root).addEventListener('change', draw);
    draw();
  }

  /* ---------------- Qidiruv ---------------- */
  function norm(s) { return String(s).toLowerCase().replace(/[‘’'ʻʼ`]/g, ''); }
  function setupSearch() {
    const input = $('#search'), box = $('#searchResults');
    let sel = -1;
    const close = () => { box.hidden = true; sel = -1; input.setAttribute('aria-expanded', 'false'); };
    input.addEventListener('input', () => {
      const q = norm(input.value.trim());
      if (!q) return close();
      const res = [];
      TOPICS.forEach(t => {
        if (norm(t.title + ' ' + t.tags.join(' ')).includes(q)) res.push([t.id, t.title, 'Mavzu ' + t.id + ' · ' + secName(t.sec), 0]);
        t.formulas.forEach(f => { if (norm(f[0]).includes(q)) res.push([t.id, f[0], 'Formula · ' + t.title, 1]); });
      });
      res.sort((a, b) => a[3] - b[3]);
      box.innerHTML = res.length ? res.slice(0, 10).map(r => '<a href="#/topic/' + r[0] + '"><b>' + r[1] + '</b><small>' + r[2] + '</small></a>').join('') : '<p>Hech narsa topilmadi</p>';
      box.hidden = false; sel = -1;
      input.setAttribute('aria-expanded', 'true');
    });
    input.addEventListener('keydown', e => {
      const a = $$('a', box);
      if (e.key === 'Escape') return close();
      if (box.hidden || !a.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length;
        a.forEach((x, i) => x.classList.toggle('sel', i === sel));
      }
      if (e.key === 'Enter') { e.preventDefault(); location.hash = a[Math.max(0, sel)].getAttribute('href'); close(); input.blur(); }
    });
    box.addEventListener('click', () => { close(); input.value = ''; });
    document.addEventListener('click', e => { if (!e.target.closest('.search')) close(); });
  }

  /* ---------------- Marshrutlash ---------------- */
  function route() {
    const [, page = 'topics', arg] = location.hash.split('/');
    const root = $('#view');
    window.G.cleanup();
    if (window.Kahoot) window.Kahoot.stop();
    root.innerHTML = '';
    const view = document.createElement('div');
    root.appendChild(view);
    const id = +arg;
    if (page === 'topic') renderTopic(view, id);
    else if (page === 'formulas') renderFormulas(view);
    else if (page === 'lab') window.Views.lab(view);
    else if (page === 'solver') window.Views.solver(view, id);
    else if (page === 'kahoot') window.Views.kahoot(view);
    else if (page === 'exam') window.Views.exam(view, arg);
    else renderTopics(view);
    const navKey = page === 'topic' ? 'topics' : ['formulas', 'lab', 'solver', 'kahoot', 'exam'].includes(page) ? page : 'topics';
    $$('#sidebar [data-nav]').forEach(a => {
      const on = a.dataset.nav === navKey;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.classList.remove('menu-open');
    window.scrollTo(0, 0);
  }

  function setTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    $('#themeBtn').textContent = dark ? '☀️' : '🌙';
    $('#themeBtn').setAttribute('aria-label', dark ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish');
    Store.set('dark', dark);
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTheme(Store.get('dark', window.matchMedia('(prefers-color-scheme: dark)').matches));
    $('#themeBtn').onclick = () => {
      setTheme(!document.documentElement.classList.contains('dark'));
      if (location.hash === '' || location.hash === '#/topics') route(); else window.G.redrawAll();
    };
    $('#menuBtn').onclick = () => document.body.classList.toggle('menu-open');
    $('#overlay').onclick = () => document.body.classList.remove('menu-open');
    $('#resetProgress').onclick = () => {
      if (window.confirm('O‘zlashtirish ko‘rsatkichi o‘chirilsinmi?')) { Store.set('progress', {}); updateProgress(); route(); }
    };
    setupSearch();
    updateProgress();
    window.addEventListener('hashchange', route);
    route();
  });
})();
