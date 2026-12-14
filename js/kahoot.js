/* Kahoot Arena: navbatma-navbat (bitta qurilmada) va botlar bilan musobaqa */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SHAPES = ['▲', '◆', '●', '■'];
  let timer = 0, timeouts = [], keyHandler = null, audio = null;

  function stop() {
    clearInterval(timer);
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
  }
  const later = (fn, ms) => timeouts.push(setTimeout(fn, ms));

  /* ---------------- Web Audio ---------------- */
  function tone(freq, dur = 0.15, type = 'sine', when = 0, vol = 0.12) {
    if (!window.Store.get('sound', true)) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + when;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* tovush qo'llanmaydi */ }
  }
  const SFX = {
    tick: () => tone(880, 0.05, 'square', 0, 0.05),
    ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', i * 0.08)),
    bad: () => { tone(220, 0.25, 'sawtooth'); tone(165, 0.35, 'sawtooth', 0.18); },
    start: () => [392, 523, 659].forEach((f, i) => tone(f, 0.12, 'square', i * 0.12, 0.08)),
    win: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', i * 0.15, 0.15))
  };

  /* Ball: javob tezligiga qarab 500–1000, streak bonusi har ketma-ket javobga +100 (maks. 500) */
  const points = (left, total) => Math.round(500 + 500 * Math.max(0, left) / total);
  const bonus = streak => Math.min(500, Math.max(0, streak - 1) * 100);

  function questionPool(value) {
    const T = window.TOPICS;
    const list = value === 'all' ? T : value[0] === 's' ? T.filter(t => t.sec === +value[1]) : T.filter(t => t.id === +value);
    return list.flatMap(t => t.quiz.map(q => ({ q: q[0], opts: q[1], ans: q[2], why: q[3], topic: t.title })));
  }

  function render(root) {
    stop();
    const m = window.math$;
    const last = window.Store.get('kahootNames', '');
    root.innerHTML = '<header class="page-head"><h1>🏆 Kahoot Arena</h1><p>Tez va to‘g‘ri javob bering. Ketma-ket to‘g‘ri javoblar uchun streak bonusi qo‘shiladi.</p></header><div class="arena"></div>';
    const arena = root.querySelector('.arena');

    function setup() {
      stop();
      arena.innerHTML = '<form class="card arena-setup">' +
        '<label class="field"><span>Ism (bir nechta o‘yinchi bo‘lsa, vergul bilan: navbatma-navbat o‘ynaladi, 6 tagacha)</span><input name="names" type="text" maxlength="120" placeholder="Masalan: Aziza, Bobur" required></label>' +
        '<label class="field"><span>Mavzu</span><select name="topic"><option value="all">Aralash — barcha 24 mavzu</option>' +
        window.SECTIONS.map(s => '<option value="s' + s.id + '">Bo‘lim: ' + s.name + '</option>').join('') +
        window.TOPICS.map(t => '<option value="' + t.id + '">' + t.id + '. ' + t.title + '</option>').join('') + '</select></label>' +
        '<div class="two"><label class="field"><span>Savollar soni</span><select name="count"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label>' +
        '<label class="field"><span>Taymer</span><select name="time"><option value="15">15 soniya</option><option value="20" selected>20 soniya</option><option value="30">30 soniya</option></select></label></div>' +
        '<label class="check"><input type="checkbox" name="bots" checked> <span>Kompyuter raqiblar (botlar) qo‘shilsin</span></label>' +
        '<label class="check"><input type="checkbox" name="sound"' + (window.Store.get('sound', true) ? ' checked' : '') + '> <span>Tovush effektlari</span></label>' +
        '<button type="submit" class="btn btn-primary btn-big">O‘yinni boshlash</button></form>';
      const form = arena.querySelector('form');
      form.elements.names.value = last || window.Store.get('kahootNames', '');
      form.addEventListener('submit', e => {
        e.preventDefault();
        const f = form.elements;
        const names = f.names.value.split(',').map(s => s.trim().slice(0, 18)).filter(Boolean).slice(0, 6);
        if (!names.length) { f.names.focus(); return; }
        window.Store.set('sound', f.sound.checked);
        window.Store.set('kahootNames', names.join(', '));
        const qs = window.shuffle(questionPool(f.topic.value)).slice(0, +f.count.value).map(q => {
          const order = window.shuffle([0, 1, 2, 3]);
          return { q: q.q, opts: order.map(i => q.opts[i]), ans: order.indexOf(q.ans), why: q.why, topic: q.topic };
        });
        const players = names.map(n => ({ name: n, score: 0, right: 0, best: 0 }));
        if (f.bots.checked) {
          [['🤖 Algebra-bot', 0.8], ['🤖 Geometr-bot', 0.65], ['🤖 Yangi-bot', 0.45]].forEach(([name, skill]) => {
            const b = { name, score: 0, right: 0, best: 0, bot: true };
            let streak = 0;
            qs.forEach(() => {
              if (Math.random() < skill) { streak++; b.right++; b.best = Math.max(b.best, streak); b.score += points(+f.time.value * (0.2 + Math.random() * 0.7), +f.time.value) + bonus(streak); }
              else streak = 0;
            });
            players.push(b);
          });
        }
        turn({ qs, players, time: +f.time.value, p: 0 });
      });
    }

    function turn(game) {
      stop();
      const player = game.players[game.p];
      SFX.start();
      arena.innerHTML = '<div class="card center"><p class="hint">Navbat</p><h2 class="big">' + esc(player.name) + '</h2><p>' + game.qs.length + ' ta savol · har biriga ' + game.time + ' soniya</p><p class="hint">Javob tugmalari: 1, 2, 3, 4</p><button type="button" class="btn btn-primary btn-big">Tayyorman</button></div>';
      arena.querySelector('button').onclick = () => question(game, 0, 0);
    }

    function question(game, i, streak) {
      stop();
      const player = game.players[game.p], Q = game.qs[i];
      let left = game.time, done = false, lastSec = game.time;
      const started = performance.now();
      arena.innerHTML = '<div class="hud"><span><b>' + esc(player.name) + '</b></span><span>Savol ' + (i + 1) + '/' + game.qs.length + '</span><span>Ball: <b>' + player.score + '</b></span><span>🔥 ' + streak + '</span></div>' +
        '<div class="timer"><i></i></div><div class="card question"><span class="clock">' + game.time + '</span><p class="hint">' + Q.topic + '</p><h2>' + m(Q.q) + '</h2></div>' +
        '<div class="answers">' + Q.opts.map((o, k) => '<button type="button" class="ans a' + k + '" data-k="' + k + '"><span class="shape">' + SHAPES[k] + '</span><span>' + m(o) + '</span></button>').join('') + '</div><div class="feedback" aria-live="assertive"></div>';
      const bar = arena.querySelector('.timer i'), clock = arena.querySelector('.clock');
      const buttons = Array.from(arena.querySelectorAll('.ans'));

      function finish(k) {
        if (done) return;
        done = true;
        clearInterval(timer);
        const remaining = game.time - (performance.now() - started) / 1000;
        const ok = k === Q.ans;
        let gain = 0, extra = 0;
        if (ok) {
          streak++;
          gain = points(remaining, game.time); extra = bonus(streak);
          player.score += gain + extra; player.right++; player.best = Math.max(player.best, streak);
          SFX.ok();
        } else { streak = 0; SFX.bad(); }
        buttons.forEach((b, j) => { b.disabled = true; b.classList.add(j === Q.ans ? 'correct' : 'dim'); if (j === k && !ok) b.classList.add('wrong'); });
        const fb = arena.querySelector('.feedback');
        fb.innerHTML = '<div class="card ' + (ok ? 'good' : 'fail') + '"><h3>' + (ok ? '✓ To‘g‘ri! +' + gain + (extra ? ' · streak bonusi +' + extra : '') : k === null ? '⏰ Vaqt tugadi' : '✗ Noto‘g‘ri') + '</h3><p>' + m(Q.why) + '</p><button type="button" class="btn btn-primary">' + (i + 1 < game.qs.length ? 'Keyingi savol →' : 'Yakunlash') + '</button></div>';
        const next = fb.querySelector('button');
        next.onclick = () => {
          if (i + 1 < game.qs.length) return question(game, i + 1, streak);
          if (game.p + 1 < game.players.filter(p => !p.bot).length) { game.p++; return turn(game); }
          podium(game);
        };
        next.focus();
      }

      buttons.forEach(b => { b.onclick = () => finish(+b.dataset.k); });
      keyHandler = e => { if (['1', '2', '3', '4'].includes(e.key) && !done) finish(+e.key - 1); };
      document.addEventListener('keydown', keyHandler);
      timer = setInterval(() => {
        left = game.time - (performance.now() - started) / 1000;
        bar.style.width = Math.max(0, left / game.time * 100) + '%';
        const s = Math.max(0, Math.ceil(left));
        clock.textContent = s;
        if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) SFX.tick(); }
        if (left <= 0) finish(null);
      }, 100);
    }

    function podium(game) {
      stop();
      const rank = game.players.slice().sort((a, b) => b.score - a.score);
      SFX.win();
      const place = (p, n) => p ? '<div class="place p' + n + '"><div class="medal">' + ['🥇', '🥈', '🥉'][n - 1] + '</div><b>' + esc(p.name) + '</b><span>' + p.score + ' ball</span><div class="block">' + n + '</div></div>' : '';
      arena.innerHTML = '<div class="card center"><h2>Yakuniy natijalar</h2><div class="podium">' + place(rank[1], 2) + place(rank[0], 1) + place(rank[2], 3) + '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>O‘rin</th><th>O‘yinchi</th><th>To‘g‘ri</th><th>Eng uzun streak</th><th>Ball</th></tr></thead><tbody>' +
        rank.map((p, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(p.name) + '</td><td>' + p.right + '/' + game.qs.length + '</td><td>' + p.best + '</td><td><b>' + p.score + '</b></td></tr>').join('') +
        '</tbody></table></div><div class="toolbar center-row"><button type="button" class="btn btn-primary" id="again">Yangi o‘yin</button></div></div>';
      for (let i = 0; i < 70; i++) {
        const c = document.createElement('i');
        c.className = 'confetti';
        c.style.left = Math.random() * 100 + 'vw';
        c.style.background = ['#e5484d', '#3b82f6', '#f59e0b', '#22c55e', '#8b5cf6'][i % 5];
        c.style.animationDelay = Math.random() * 1.2 + 's';
        arena.appendChild(c);
        later(() => c.remove(), 4500);
      }
      arena.querySelector('#again').onclick = setup;
    }

    setup();
  }

  window.Kahoot = { stop };
  window.Views = Object.assign(window.Views || {}, { kahoot: render });
})();
