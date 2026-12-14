/* Grafik laboratoriyasi va Smart Step-by-Step Solver */
(function () {
  'use strict';
  const { Plot, UI, plot3d, surface, line3d, points3d } = window.G;
  const ME = window.ME;
  const { Frac, fmt, texNum } = ME;
  const K = s => window.katex ? window.katex.renderToString(s, { throwOnError: false, displayMode: false }) : '<code>' + s + '</code>';
  const KD = s => '<div class="math-block">' + (window.katex ? window.katex.renderToString(s, { throwOnError: false, displayMode: true }) : '<code>' + s + '</code>') + '</div>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stepsHtml = list => '<ol class="steps">' + list.map(s => '<li>' + s + '</li>').join('') + '</ol>';
  const card = (title, body) => '<section class="card"><h3>' + title + '</h3>' + body + '</section>';
  const errBox = m => '<div class="alert" role="alert">⚠ ' + esc(m) + '</div>';

  /* ====================== LABORATORIYA ====================== */
  function renderLab(root) {
    root.innerHTML = '<header class="page-head"><h1>Grafik va chizmalar laboratoriyasi</h1><p>Istalgan ikki funksiyani kiriting: ildizlar, ekstremumlar, kesishish nuqtalari va integral yuzasi avtomatik chiziladi.</p></header>';
    const grid = UI.el('div', 'lab-grid');
    const side = UI.el('div', 'card lab-side'), main = UI.el('div', 'card');
    grid.append(side, main); root.appendChild(grid);
    const saved = window.Store.get('lab', { f: 'x^2 - 4', g: '2*x - 1', a: -1, b: 3 });
    side.innerHTML = `
      <label class="field"><span><i class="dot c1"></i> f(x)</span><input id="labF" type="text" spellcheck="false"></label>
      <label class="field"><span><i class="dot c2"></i> g(x) <small>(ixtiyoriy)</small></span><input id="labG" type="text" spellcheck="false"></label>
      <div class="two"><label class="field"><span>a</span><input id="labA" type="number" step="0.5"></label><label class="field"><span>b</span><input id="labB" type="number" step="0.5"></label></div>
      <div id="labErr"></div><div id="labChecks" class="checks"></div>
      <div class="chips"><span>Namunalar:</span></div>
      <p class="hint">Yozish: <code>x^2</code>, <code>2x</code>, <code>sin(x)</code>, <code>sqrt(x)</code>, <code>ln(x)</code>, <code>e^x</code>, <code>|x|</code>, <code>pi</code></p>`;
    const $ = id => side.querySelector('#' + id);
    const F = $('labF'), Gi = $('labG'), A = $('labA'), B = $('labB');
    F.value = saved.f; Gi.value = saved.g; A.value = saved.a; B.value = saved.b;
    const checks = $('labChecks');
    let plot;
    const upd = () => update();
    const cR = UI.check(checks, 'Ildizlar', true, upd), cE = UI.check(checks, 'Ekstremumlar', true, upd), cI = UI.check(checks, 'Kesishish nuqtalari', true, upd),
      cS = UI.check(checks, 'Integral yuzasi [a, b]', true, upd), cB = UI.check(checks, 'f va g orasidagi yuza', false, upd), cD = UI.check(checks, 'f′(x) hosila grafigi', false, upd);
    const chips = side.querySelector('.chips');
    [['x^2 - 4', '2*x - 1'], ['sin(x)', 'cos(x)'], ['x^3 - 3x', 'x'], ['e^x', '3 - x^2'], ['1/x', 'x/4'], ['ln(x)', 'sqrt(x) - 2']].forEach(([f, g]) =>
      UI.button(chips, f + '  |  ' + g, () => { F.value = f; Gi.value = g; update(); }, 'chip'));
    const out = UI.el('div', 'lab-out');
    let f = null, g = null;
    plot = new Plot(main, {
      x: [-8, 8], y: [-7, 9], height: 500, onview: () => report(),
      draw: p => {
        if (!f) return;
        const a = +A.value, b = +B.value, [x1, x2] = p.bounds.x;
        if (cS.v && isFinite(a) && isFinite(b)) p.between(f, cB.v && g ? g : () => 0, a, b, cB.v && g ? 'violet' : 'blue');
        p.fn(f, 'blue', 3);
        if (g) p.fn(g, 'red', 3);
        if (cD.v) p.fn(x => ME.dnum(f, x), 'teal', 1.8, [7, 5]);
        if (cS.v) [a, b].forEach((x, i) => { p.seg(x, p.bounds.y[0], x, p.bounds.y[1], 'muted', 1, [6, 5]); p.text(x, 0, i ? 'b' : 'a', 'ink', 4, 16); });
        const label = (x, y, c) => p.text(x, y, '(' + fmt(x, 2) + '; ' + fmt(y, 2) + ')', c, 8, -8, 12);
        const d = analyse(x1, x2);
        if (cR.v) { d.rf.slice(0, 24).forEach(x => { p.dot(x, 0, 'blue'); label(x, 0, 'blue'); }); d.rg.slice(0, 24).forEach(x => { p.dot(x, 0, 'red'); label(x, 0, 'red'); }); }
        if (cE.v) d.ex.slice(0, 24).forEach(e => { p.dot(e.x, e.y, 'orange', 6); p.text(e.x, e.y, e.type + ' (' + fmt(e.x, 2) + '; ' + fmt(e.y, 2) + ')', 'orange', -30, e.type === 'max' ? -10 : 20, 12); });
        if (cI.v) d.ix.slice(0, 24).forEach(x => { p.dot(x, f(x), 'green', 6); label(x, f(x), 'green'); });
      }
    });
    main.appendChild(out);
    let cache = null;
    function analyse(x1, x2) {
      const key = F.value + '|' + Gi.value + '|' + x1.toFixed(3) + '|' + x2.toFixed(3);
      if (cache && cache.key === key) return cache;
      cache = {
        key, rf: ME.roots(f, x1, x2), rg: g ? ME.roots(g, x1, x2) : [],
        ex: ME.extrema(f, x1, x2).concat(g ? ME.extrema(g, x1, x2) : []), ix: g ? ME.roots(x => f(x) - g(x), x1, x2) : []
      };
      return cache;
    }
    function report() {
      if (!f || !plot.bounds) { out.innerHTML = ''; return; }
      const [x1, x2] = plot.bounds.x, d = analyse(x1, x2), a = +A.value, b = +B.value;
      const pts = arr => arr.length ? arr.slice(0, 12).join(', ') + (arr.length > 12 ? ', …' : '') : 'yo‘q';
      const lo = Math.min(a, b), hi = Math.max(a, b);
      // [a, b] ichida funksiya uzilsa yoki aniqlanmasa, sonli integral ma'nosiz
      const broken = fn => {
        for (let i = 0; i <= 600; i++) { const y = fn(lo + (hi - lo) * i / 600); if (!isFinite(y) || Math.abs(y) > 1e7) return true; }
        return ME.roots(x => 1 / fn(x), lo, hi).length > 0;
      };
      const bf = broken(f), bg = g ? broken(g) : false;
      const I = bf ? NaN : ME.simpson(f, a, b), S = bf || bg ? NaN : ME.simpson(x => Math.abs(f(x) - (g ? g(x) : 0)), lo, hi);
      out.innerHTML = '<dl class="stats">' +
        '<div><dt>f ildizlari</dt><dd>' + pts(d.rf.map(x => fmt(x, 3))) + '</dd></div>' +
        (g ? '<div><dt>g ildizlari</dt><dd>' + pts(d.rg.map(x => fmt(x, 3))) + '</dd></div>' : '') +
        '<div><dt>Ekstremumlar</dt><dd>' + pts(d.ex.map(e => e.type + ' (' + fmt(e.x, 3) + '; ' + fmt(e.y, 3) + ')')) + '</dd></div>' +
        (g ? '<div><dt>f ∩ g</dt><dd>' + pts(d.ix.map(x => '(' + fmt(x, 3) + '; ' + fmt(f(x), 3) + ')')) + '</dd></div>' : '') +
        '<div><dt>∫ f dx, [' + a + '; ' + b + ']</dt><dd>' + fmt(I, 5) + '</dd></div>' +
        '<div><dt>' + (g ? '∫ |f − g| dx' : '∫ |f| dx') + '</dt><dd>' + fmt(S, 5) + '</dd></div></dl>' +
        '<p class="hint">Nuqtalar ekranda ko‘rinayotgan x ∈ [' + fmt(x1, 2) + '; ' + fmt(x2, 2) + '] oraliqda qidiriladi.</p>';
    }
    function update() {
      const err = $('labErr');
      err.innerHTML = '';
      cache = null;
      try { f = ME.func(F.value); } catch (e) { f = null; err.innerHTML = errBox('f(x): ' + e.message); }
      g = null;
      if (Gi.value.trim()) try { g = ME.func(Gi.value); } catch (e) { err.innerHTML += errBox('g(x): ' + e.message); }
      window.Store.set('lab', { f: F.value, g: Gi.value, a: +A.value, b: +B.value });
      plot.redraw(); report();
    }
    [F, Gi, A, B].forEach(i => i.addEventListener('input', update));
    requestAnimationFrame(update);
  }

  /* ====================== SOLVER ====================== */
  const mTex = (M, br = 'pmatrix') => '\\begin{' + br + '}' + M.map(r => r.map(x => x.tex()).join(' & ')).join(' \\\\ ') + '\\end{' + br + '}';
  const sum = arr => arr.reduce((s, x) => s.add(x), new Frac(0));
  const det2 = m => m[0][0].mul(m[1][1]).sub(m[0][1].mul(m[1][0]));
  const minor = (M, i, j) => M.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
  const det = M => M.length === 1 ? M[0][0] : M.length === 2 ? det2(M) : sum(M[0].map((a, j) => { const t = a.mul(det(minor(M, 0, j))); return j % 2 ? t.neg() : t; }));

  function detSteps(M) {
    if (M.length === 2) {
      const [[a, b], [c, d]] = M;
      return { value: det2(M), steps: ['2×2 determinant formulasi: ' + K('\\det = ad - bc'), K(a.ptex() + '\\cdot' + d.ptex() + ' - ' + b.ptex() + '\\cdot' + c.ptex() + ' = ' + a.mul(d).tex() + ' - ' + b.mul(c).ptex() + ' = ' + det2(M).tex())] };
    }
    const g = (i, j) => M[i][j];
    const plus = [[[0, 0], [1, 1], [2, 2]], [[0, 1], [1, 2], [2, 0]], [[0, 2], [1, 0], [2, 1]]];
    const minus = [[[0, 2], [1, 1], [2, 0]], [[0, 0], [1, 2], [2, 1]], [[0, 1], [1, 0], [2, 2]]];
    const prod = t => t.reduce((p, [i, j]) => p.mul(g(i, j)), new Frac(1));
    const term = t => t.map(([i, j]) => g(i, j).ptex()).join('\\cdot ');
    const P = sum(plus.map(prod)), Q = sum(minus.map(prod));
    return {
      value: P.sub(Q),
      steps: [
        '<b>Sarryus (uchburchak) qoidasi.</b> Bosh diagonal va unga parallel uchburchaklar (+ ishora):' + KD(plus.map(term).join(' + ') + ' = ' + plus.map(t => prod(t).ptex()).join(' + ') + ' = ' + P.tex()),
        'Yordamchi diagonal va unga parallel uchburchaklar (− ishora):' + KD(minus.map(term).join(' + ') + ' = ' + minus.map(t => prod(t).ptex()).join(' + ') + ' = ' + Q.tex()),
        'Ayiramiz: ' + K('\\Delta = ' + P.tex() + ' - ' + Q.ptex() + ' = ' + P.sub(Q).tex())
      ]
    };
  }
  function triangularSteps(M) {
    const A = M.map(r => r.slice()), n = A.length, steps = [];
    let sign = 1;
    for (let c = 0; c < n; c++) {
      let p = c;
      while (p < n && A[p][c].isZero()) p++;
      if (p === n) { steps.push((c + 1) + '-ustunda nol bo‘lmagan element yo‘q, demak ' + K('\\det = 0')); return steps; }
      if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; sign = -sign; steps.push('R' + (c + 1) + ' ↔ R' + (p + 1) + ' (ishora o‘zgaradi)' + KD(mTex(A, 'vmatrix'))); }
      for (let r = c + 1; r < n; r++) {
        if (A[r][c].isZero()) continue;
        const k = A[r][c].div(A[c][c]);
        A[r] = A[r].map((x, j) => x.sub(k.mul(A[c][j])));
        steps.push(K('R_{' + (r + 1) + '} \\to R_{' + (r + 1) + '} - ' + k.ptex() + '\\cdot R_{' + (c + 1) + '}') + KD(mTex(A, 'vmatrix')));
      }
    }
    let d = new Frac(sign);
    for (let i = 0; i < n; i++) d = d.mul(A[i][i]);
    steps.push('Uchburchak determinant = diagonal elementlar ko‘paytmasi: ' + K((sign < 0 ? '-' : '') + A.map((r, i) => r[i].ptex()).join('\\cdot ') + ' = ' + d.tex()));
    return steps;
  }
  function inverseHtml(M) {
    const n = M.length, D = det(M);
    if (D.isZero()) return card('Teskari matritsa', errBox('det A = 0 — matritsa xos (buzilgan), teskari matritsa mavjud emas.'));
    const steps = ['Determinant: ' + K('\\det A = ' + D.tex() + ' \\neq 0') + ' — teskari matritsa mavjud.'];
    const C = M.map((r, i) => r.map((_, j) => {
      const m = det(minor(M, i, j));
      return (i + j) % 2 ? m.neg() : m;
    }));
    const lines = [];
    M.forEach((r, i) => r.forEach((_, j) => {
      const mn = minor(M, i, j);
      lines.push('A_{' + (i + 1) + (j + 1) + '} = (-1)^{' + (i + j + 2) + '}' + (n === 2 ? mn[0][0].ptex() : mTex(mn, 'vmatrix')) + ' = ' + C[i][j].tex());
    }));
    steps.push('Algebraik to‘ldiruvchilar:<div class="grid-math">' + lines.map(l => '<span>' + K(l) + '</span>').join('') + '</div>');
    const T = C[0].map((_, j) => C.map(r => r[j]));
    steps.push('Transponirlangan (biriktirilgan) matritsa:' + KD('\\tilde A^{T} = ' + mTex(T)));
    const Inv = T.map(r => r.map(x => x.div(D)));
    steps.push(K('A^{-1}=\\dfrac{1}{\\det A}\\tilde A^{T}') + KD('A^{-1} = ' + mTex(Inv)));
    const E = M.map(r => Inv[0].map((_, j) => sum(r.map((x, k) => x.mul(Inv[k][j])))));
    steps.push('Tekshirish:' + KD('A\\cdot A^{-1} = ' + mTex(E)));
    return card('Teskari matritsa', stepsHtml(steps));
  }
  function eigenHtml(M) {
    if (M.length !== 2) {
      const tr = M[0][0].add(M[1][1]).add(M[2][2]);
      const m2 = det2(minor(M, 0, 0)).add(det2(minor(M, 1, 1))).add(det2(minor(M, 2, 2))), D = det(M);
      const a = tr.val(), b = m2.val(), c = D.val(), f = l => -l * l * l + a * l * l - b * l + c;
      const R = 1 + Math.abs(a) + Math.abs(b) + Math.abs(c), rs = ME.roots(f, -R, R, 4000);
      return card('Xos qiymatlar (3×3)', stepsHtml(['Xarakteristik tenglama:' + KD('-\\lambda^3 + (' + tr.tex() + ')\\lambda^2 - (' + m2.tex() + ')\\lambda + (' + D.tex() + ') = 0'), 'Haqiqiy ildizlar: ' + K(rs.map((r, i) => '\\lambda_{' + (i + 1) + '}\\approx ' + fmt(r, 4)).join(',\\; '))]));
    }
    const tr = M[0][0].add(M[1][1]), D = det2(M), disc = tr.val() ** 2 - 4 * D.val();
    const steps = ['Xarakteristik tenglama ' + K('\\det(A-\\lambda E)=0') + ':' + KD('\\lambda^2 - (' + tr.tex() + ')\\lambda + (' + D.tex() + ') = 0'), 'Diskriminant: ' + K('D = ' + fmt(disc))];
    if (disc < -1e-12) steps.push(KD('\\lambda_{1,2} = ' + texNum(tr.val() / 2) + ' \\pm ' + fmt(Math.sqrt(-disc) / 2) + 'i'), 'Haqiqiy xos vektorlar mavjud emas.');
    else {
      const ls = [(tr.val() + Math.sqrt(Math.max(0, disc))) / 2, (tr.val() - Math.sqrt(Math.max(0, disc))) / 2];
      const [[a, b], [c, d]] = M.map(r => r.map(x => x.val()));
      const scalar = Math.abs(b) < 1e-12 && Math.abs(c) < 1e-12 && Math.abs(a - d) < 1e-12;
      (Math.abs(disc) < 1e-12 ? [ls[0]] : ls).forEach((l, i) => {
        if (scalar) { steps.push(K('\\lambda = ' + texNum(l)) + ': istalgan nolmas vektor xos vektor.'); return; }
        let v = Math.abs(b) > 1e-12 ? [b, l - a] : Math.abs(c) > 1e-12 ? [l - d, c] : Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1];
        const m = Math.abs(v[0]) > 1e-12 ? v[0] : v[1];
        v = v.map(x => x / m);
        steps.push(K('\\lambda_{' + (i + 1) + '} = ' + texNum(l)) + ': ' + K('(A-\\lambda E)\\vec v = 0 \\Rightarrow \\vec v_{' + (i + 1) + '} = (' + texNum(v[0]) + ';\\, ' + texNum(v[1]) + ')'));
      });
    }
    return card('Xos qiymat va xos vektorlar', stepsHtml(steps));
  }

  /* matritsa kiritish panjarasi */
  function grid(host, rows, cols, values, label) {
    const box = UI.el('div', 'matrix-box', '<b>' + label + '</b>');
    const g = UI.el('div', 'matrix');
    g.style.gridTemplateColumns = 'repeat(' + cols + ', 4.2rem)';
    const inputs = [];
    for (let i = 0; i < rows; i++) {
      inputs.push([]);
      for (let j = 0; j < cols; j++) {
        const inp = UI.el('input');
        inp.type = 'text'; inp.inputMode = 'decimal';
        inp.value = values && values[i] && values[i][j] !== undefined ? values[i][j] : '0';
        inp.setAttribute('aria-label', label + ' ' + (i + 1) + '-satr ' + (j + 1) + '-ustun');
        inp.onfocus = () => inp.select();
        g.appendChild(inp); inputs[i].push(inp);
      }
    }
    box.appendChild(g); host.appendChild(box);
    return {
      read: () => inputs.map(r => r.map(i => Frac.from(i.value))),
      raw: () => inputs.map(r => r.map(i => i.value)),
      fill(f) { inputs.forEach((r, i) => r.forEach((inp, j) => { inp.value = f(i, j); })); }
    };
  }
  const rnd = () => Math.floor(Math.random() * 11) - 5;

  /* ----- 1-tab: matritsalar ----- */
  function tabMatrix(host, preset) {
    let n = preset && preset.A ? preset.A.length : 3;
    let A = preset && preset.A || [[2, 1, 1], [1, 3, 2], [1, 0, 2]], B = preset && preset.B || [[1, 0, 2], [0, 1, 1], [2, 1, 0]];
    const bar = UI.el('div', 'toolbar'), mats = UI.el('div', 'mats'), ops = UI.el('div', 'toolbar'), out = UI.el('div');
    host.append(bar, mats, ops, out);
    let ga, gb;
    const size = UI.select(bar, 'O‘lcham', [['2', '2 × 2'], ['3', '3 × 3']], () => { A = ga.raw(); B = gb.raw(); n = +size.v; build(); out.innerHTML = ''; });
    function build() {
      mats.innerHTML = '';
      ga = grid(mats, n, n, A, 'A matritsa'); gb = grid(mats, n, n, B, 'B matritsa');
    }
    UI.button(bar, '🎲 Tasodifiy', () => { ga.fill(rnd); gb.fill(rnd); out.innerHTML = ''; });
    const run = op => {
      try {
        const a = ga.read(), b = gb.read();
        let html = '';
        if (op === 'det') {
          const s = detSteps(a);
          html = card('Determinant: ' + K('\\det A = ' + s.value.tex()), KD('A = ' + mTex(a, 'vmatrix')) + stepsHtml(s.steps)) +
            card('Uchburchak ko‘rinishiga keltirish usuli', stepsHtml(triangularSteps(a)));
          if (n === 3) {
            const t = a[0].map((x, j) => (j % 2 ? '-' : '+') + x.ptex() + mTex(minor(a, 0, j), 'vmatrix')).join(' ').replace(/^\+/, '');
            html += card('1-satr bo‘yicha yoyish', KD('\\det A = ' + t + ' = ' + s.value.tex()));
          }
        } else if (op === 'inv') html = inverseHtml(a);
        else if (op === 'eig') html = eigenHtml(a);
        else if (op === 'add' || op === 'sub') {
          const sg = op === 'add' ? '+' : '-';
          const C = a.map((r, i) => r.map((x, j) => op === 'add' ? x.add(b[i][j]) : x.sub(b[i][j])));
          const inner = '\\begin{pmatrix}' + a.map((r, i) => r.map((x, j) => x.tex() + sg + b[i][j].ptex()).join(' & ')).join(' \\\\ ') + '\\end{pmatrix}';
          html = card('A ' + (op === 'add' ? '+' : '−') + ' B', stepsHtml(['Mos elementlar ' + (op === 'add' ? 'qo‘shiladi' : 'ayiriladi') + ':' + KD('A' + sg + 'B = ' + inner), 'Natija:' + KD(mTex(C))]));
        } else if (op === 'mul' || op === 'mulr') {
          const [P, Q, name] = op === 'mul' ? [a, b, 'A·B'] : [b, a, 'B·A'];
          const lines = [], C = P.map((r, i) => Q[0].map((_, j) => {
            const v = sum(r.map((x, k) => x.mul(Q[k][j])));
            lines.push('c_{' + (i + 1) + (j + 1) + '} = ' + r.map((x, k) => x.ptex() + '\\cdot ' + Q[k][j].ptex()).join(' + ') + ' = ' + v.tex());
            return v;
          }));
          html = card(name + ' ko‘paytma', stepsHtml(['“Satr × ustun” qoidasi:<div class="grid-math">' + lines.map(l => '<span>' + K(l) + '</span>').join('') + '</div>', 'Natija:' + KD(mTex(C))]));
        } else if (op === 'tr') {
          const T = M => M[0].map((_, j) => M.map(r => r[j]));
          html = card('Transponirlash', stepsHtml(['Satrlar ustunlarga aylantiriladi: ' + K('(A^T)_{ij}=a_{ji}'), KD('A^{T} = ' + mTex(T(a)) + ',\\qquad B^{T} = ' + mTex(T(b)))]));
        }
        out.innerHTML = html;
      } catch (e) { out.innerHTML = errBox(e.message); }
    };
    [['det', 'det A'], ['inv', 'A⁻¹'], ['add', 'A + B'], ['sub', 'A − B'], ['mul', 'A · B'], ['mulr', 'B · A'], ['tr', 'Aᵀ'], ['eig', 'Xos qiymatlar']].forEach(([k, t]) =>
      UI.button(ops, t, () => run(k), 'btn btn-primary'));
    build();
    size.set(String(n));
    if (preset && preset.op) run(preset.op);
  }

  /* ----- 2-tab: CHTS ----- */
  function tabSystem(host, preset) {
    let n = preset && preset.b ? preset.b.length : 2;
    let A = preset && preset.A || [[2, 1], [1, -1]], b = preset && preset.b || [5, 1];
    const bar = UI.el('div', 'toolbar'), mats = UI.el('div', 'mats'), ops = UI.el('div', 'toolbar'), out = UI.el('div'), fig = UI.el('div');
    host.append(bar, mats, ops, out, fig);
    let ga, gb;
    const size = UI.select(bar, 'Noma’lumlar soni', [['2', '2 (x, y)'], ['3', '3 (x, y, z)']], () => {
      n = +size.v;
      if (ga && ga.raw().length !== n) { A = n === 3 ? [[1, 1, 1], [2, -1, 1], [1, 2, -1]] : [[2, 1], [1, -1]]; b = n === 3 ? [6, 3, 2] : [5, 1]; }
      build(); out.innerHTML = ''; fig.innerHTML = '';
    });
    function build() {
      mats.innerHTML = '';
      ga = grid(mats, n, n, A, 'Koeffitsiyentlar A'); gb = grid(mats, n, 1, b.map(v => [v]), 'Ozod hadlar B');
    }
    function solve() {
      try {
        const M = ga.read(), B = gb.read().map(r => r[0]), v = ['x', 'y', 'z'].slice(0, n);
        fig.innerHTML = '';
        const eq = M.map((r, i) => {
          let s = '';
          r.forEach((c, j) => {
            if (c.isZero()) return;
            const abs = c.n < 0 ? c.neg() : c;
            s += (c.n < 0 ? '-' : s ? '+' : '') + (abs.n === abs.d ? '' : abs.tex()) + v[j];
          });
          return (s || '0') + ' = ' + B[i].tex();
        });
        const D = det(M);
        const cols = v.map((_, k) => M.map((r, i) => r.map((x, j) => j === k ? B[i] : x)));
        const Ds = cols.map(det);
        const dStep = (name, m) => '<b>' + K(name) + '</b>' + KD(name + ' = ' + mTex(m, 'vmatrix') + ' = ' + det(m).tex()) + '<details><summary>Hisoblash qadamlari</summary>' + stepsHtml(detSteps(m).steps) + '</details>';
        const steps = ['Sistema:' + KD('\\begin{cases}' + eq.join(' \\\\ ') + '\\end{cases}'), 'Asosiy determinant ' + dStep('\\Delta', M)];
        cols.forEach((m, k) => steps.push((k + 1) + '-ustunni ozod hadlar bilan almashtiramiz. ' + dStep('\\Delta_{' + v[k] + '}', m)));
        let sol = null;
        if (!D.isZero()) {
          sol = Ds.map(d => d.div(D));
          steps.push('Kramer formulalari:' + KD(v.map((x, k) => x + ' = \\frac{\\Delta_{' + x + '}}{\\Delta} = \\frac{' + Ds[k].tex() + '}{' + D.tex() + '} = ' + sol[k].tex()).join(',\\quad ')));
          steps.push('<b>Javob:</b> ' + K('(' + v.join(';') + ') = (' + sol.map(s => s.tex()).join(';\\,') + ')'));
        } else {
          const rank = m => {
            const R = m.map(r => r.slice());
            let rk = 0;
            for (let c = 0; c < R[0].length && rk < R.length; c++) {
              let p = rk;
              while (p < R.length && R[p][c].isZero()) p++;
              if (p === R.length) continue;
              [R[p], R[rk]] = [R[rk], R[p]];
              for (let r = rk + 1; r < R.length; r++) { const f = R[r][c].div(R[rk][c]); R[r] = R[r].map((x, j) => x.sub(f.mul(R[rk][j]))); }
              rk++;
            }
            return rk;
          };
          const r1 = rank(M), r2 = rank(M.map((r, i) => r.concat([B[i]])));
          steps.push(K('\\Delta = 0') + ' — Kramer usuli qo‘llanmaydi. Kroneker–Kapelli teoremasi: ' + K('\\operatorname{rang}A = ' + r1 + ',\\ \\operatorname{rang}(A|B) = ' + r2),
            '<b>Javob:</b> ' + (r1 === r2 ? 'sistema cheksiz ko‘p yechimga ega.' : 'sistema yechimga ega emas (birgalikda emas).'));
        }
        out.innerHTML = card('Kramer usuli', stepsHtml(steps));
        fig.innerHTML = '<section class="card"><h3>Geometrik talqin</h3><div></div></section>';
        const host2 = fig.querySelector('.card > div');
        const a = M.map(r => r.map(x => x.val())), c = B.map(x => x.val()), cl = ['blue', 'orange', 'green'];
        if (n === 2) {
          const cx = sol ? sol[0].val() : 0, cy = sol ? sol[1].val() : 0;
          new Plot(host2, {
            x: [cx - 8, cx + 8], y: [cy - 6, cy + 6],
            draw: p => {
              a.forEach((r, i) => p.line(r[0], r[1], c[i], cl[i], 3, i ? [10, 6] : null));
              if (sol) { p.dot(cx, cy, 'red', 7); p.text(cx, cy, '(' + fmt(cx, 3) + '; ' + fmt(cy, 3) + ')', 'red', 10, -10); }
            }
          });
        } else {
          const o = sol ? sol.map(s => s.val()) : [0, 0, 0];
          const traces = [];
          a.forEach((r, i) => {
            const n2 = r[0] ** 2 + r[1] ** 2 + r[2] ** 2;
            if (!n2) return;
            const k = (c[i] - (r[0] * o[0] + r[1] * o[1] + r[2] * o[2])) / n2;
            const p0 = o.map((x, j) => x + k * r[j]);
            const nr = r.map(x => x / Math.sqrt(n2));
            let u = Math.abs(nr[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
            const d = u[0] * nr[0] + u[1] * nr[1] + u[2] * nr[2];
            u = u.map((x, j) => x - d * nr[j]); const l = Math.hypot(...u); u = u.map(x => x / l);
            const w = [nr[1] * u[2] - nr[2] * u[1], nr[2] * u[0] - nr[0] * u[2], nr[0] * u[1] - nr[1] * u[0]];
            traces.push(surface((s, t) => [0, 1, 2].map(j => p0[j] + s * u[j] + t * w[j]), [-4, 4], [-4, 4], 6, 6, cl[i], 0.55));
          });
          if (sol) traces.push(points3d([o], 'red', 8));
          plot3d(host2).draw(traces, { aspectmode: 'data' });
        }
      } catch (e) { out.innerHTML = errBox(e.message); }
    }
    UI.button(ops, 'Yechish', solve, 'btn btn-primary');
    UI.button(ops, '🎲 Tasodifiy', () => { ga.fill(rnd); gb.fill(rnd); solve(); });
    build();
    size.set(String(n));
    solve();
  }

  /* ----- 3-tab: limit, hosila, integral ----- */
  function tabCalculus(host, preset) {
    const form = UI.el('form', 'card calc-form');
    form.innerHTML = `
      <div class="seg" role="radiogroup" aria-label="Amal">
        <label><input type="radio" name="mode" value="limit"><span>Limit</span></label>
        <label><input type="radio" name="mode" value="deriv" checked><span>Hosila</span></label>
        <label><input type="radio" name="mode" value="integral"><span>Integral</span></label>
      </div>
      <label class="field"><span>f(x)</span><input name="expr" type="text" spellcheck="false" value="x^2*sin(x)"></label>
      <div class="two only-limit"><label class="field"><span>x →</span><input name="point" type="text" value="0" placeholder="0, 2, pi, inf, -inf"></label>
        <label class="field"><span>Tomon</span><select name="dir"><option value="both">ikki tomonlama</option><option value="left">chapdan</option><option value="right">o‘ngdan</option></select></label></div>
      <div class="two only-integral"><label class="field"><span>a (quyi chegara, bo‘sh — aniqmas)</span><input name="a" type="text"></label><label class="field"><span>b (yuqori chegara)</span><input name="b" type="text"></label></div>
      <div class="only-deriv two"><label class="field"><span>Hosila tartibi</span><select name="order"><option value="1">1-tartibli</option><option value="2">2-tartibli</option><option value="3">3-tartibli</option></select></label>
        <label class="field"><span>x₀ nuqtada (ixtiyoriy)</span><input name="x0" type="text"></label></div>
      <button class="btn btn-primary" type="submit">Qadamma-qadam yechish</button>`;
    const out = UI.el('div'), fig = UI.el('div');
    host.append(form, out, fig);
    const E = form.elements;
    const mode = () => form.querySelector('input[name=mode]:checked').value;
    const sync = () => ['limit', 'deriv', 'integral'].forEach(m => form.querySelectorAll('.only-' + m).forEach(x => { x.hidden = m !== mode(); }));
    form.addEventListener('change', e => { if (e.target.name === 'mode') { sync(); solve(); } });
    const num = (s, name) => {
      const t = s.trim().toLowerCase();
      if (/^\+?(inf|∞|cheksiz)$/.test(t)) return Infinity;
      if (/^-(inf|∞|cheksiz)$/.test(t)) return -Infinity;
      const v = ME.compile(ME.parse(t))({});
      if (!isFinite(v)) throw new Error(name + ' uchun son kiriting');
      return v;
    };
    const liSteps = st => st.map(s => '<span class="rule">' + s.rule + '</span>' + KD(s.tex));
    function graph(title, draw, x, f) {
      fig.innerHTML = '<section class="card"><h3>' + title + '</h3><div></div></section>';
      const ys = [];
      for (let i = 0; i <= 200; i++) { const y = f(x[0] + (x[1] - x[0]) * i / 200); if (isFinite(y)) ys.push(y); }
      ys.sort((p, q) => p - q);
      let lo = ys.length ? ys[Math.floor(ys.length * 0.05)] : -5, hi = ys.length ? ys[Math.ceil(ys.length * 0.95) - 1] : 5;
      lo = Math.min(lo, 0); hi = Math.max(hi, 0);
      const pad = (hi - lo) * 0.2 || 2;
      new Plot(fig.querySelector('.card > div'), { x, y: [Math.max(-60, lo - pad), Math.min(60, hi + pad)], draw });
    }
    function solve() {
      out.innerHTML = ''; fig.innerHTML = '';
      try {
        const ast = ME.parse(E.expr.value), f = ME.func(ast), m = mode();
        const bad = ['y', 'z', 't', 'n', 'a', 'b', 'c', 'k'].find(v => ME.has(ast, v));
        if (bad) throw new Error('Faqat x o‘zgaruvchisidan foydalaning (topildi: ' + bad + ')');
        if (m === 'deriv') {
          let cur = ast, html = '';
          const order = +E.order.value;
          for (let k = 1; k <= order; k++) {
            const st = [];
            const d = ME.derive(cur, 'x', st);
            if (!st.length) st.push({ rule: ME.has(cur, 'x') ? 'Asosiy hosila: (x)′ = 1' : 'O‘zgarmasning hosilasi nolga teng', tex: '\\left(' + ME.tex(cur) + '\\right)\' = ' + ME.tex(d) });
            html += card(k + '-tartibli hosila', stepsHtml(liSteps(st)) + '<div class="answer">' + KD('f' + "'".repeat(k) + '(x) = ' + ME.tex(d)) + '</div>');
            cur = d;
          }
          const d1 = ME.func(order === 1 ? cur : ME.derive(ast));
          const x0 = E.x0.value.trim() ? num(E.x0.value, 'x₀') : null;
          if (x0 !== null) {
            const v = ME.func(cur)(x0), y0 = f(x0), k = d1(x0);
            html += card('Nuqtadagi qiymat', KD('f' + "'".repeat(order) + '(' + texNum(x0) + ') = ' + texNum(v)) + (isFinite(y0) && isFinite(k) ? '<p>Urinma tenglamasi:</p>' + KD('y = ' + texNum(y0) + ' + (' + texNum(k) + ')(x - (' + texNum(x0) + '))') : ''));
          }
          out.innerHTML = html;
          const c = x0 !== null && isFinite(x0) ? x0 : 0, df = ME.func(cur);
          graph('Grafik: f (ko‘k) va hosilasi (qizil punktir)', p => {
            p.fn(f, 'blue', 3); p.fn(df, 'red', 2, [8, 5]);
            if (x0 !== null) { const y0 = f(x0), k = d1(x0); p.fn(x => y0 + k * (x - x0), 'green', 2); p.dot(x0, y0, 'green', 6); }
          }, [c - 6, c + 6], f);
        } else if (m === 'limit') {
          const a = num(E.point.value, 'x →'), r = ME.limit(ast, a, E.dir.value);
          const rows = (arr, t) => arr.slice(0, 7).map(q => '<tr><td>' + t + '</td><td>' + (Math.abs(q.x) >= 1e4 ? q.x.toExponential(0) : String(parseFloat(q.x.toFixed(8)))) + '</td><td>' + (Number.isNaN(q.y) ? 'aniqlanmagan' : !isFinite(q.y) ? texNum(q.y).replace('\\infty', '∞') : String(parseFloat(q.y.toPrecision(9)))) + '</td></tr>').join('');
          const shown = Number.isNaN(r.value) ? '\\text{mavjud emas}' : r.shown || texNum(r.value);
          out.innerHTML = card('Limit yechimi', stepsHtml(liSteps(r.steps)) + '<div class="answer">' + KD('\\lim\\limits_{x\\to ' + texNum(a) + '} ' + ME.tex(ME.simp(ast)) + ' = ' + shown) + '</div>') +
            card('Sonli jadval', '<div class="table-wrap"><table><thead><tr><th>Tomon</th><th>x</th><th>f(x)</th></tr></thead><tbody>' +
              (!isFinite(a) ? rows(r.table.right, a > 0 ? '+∞' : '−∞') : (E.dir.value !== 'right' ? rows(r.table.left, 'chap') : '') + (E.dir.value !== 'left' ? rows(r.table.right, 'o‘ng') : '')) + '</tbody></table></div>');
          const c = isFinite(a) ? a : 0;
          graph('Grafik va limit nuqtasi', p => {
            p.fn(f, 'blue', 3);
            if (isFinite(r.value)) {
              p.line(0, 1, r.value, 'green', 1.5, [8, 5]);
              if (isFinite(a)) p.dot(a, r.value, 'red', 6, true);
              p.text(c, r.value, 'L = ' + fmt(r.value, 4), 'green', 10, -10);
            }
            if (isFinite(a) && !isFinite(f(a))) p.seg(a, p.bounds.y[0], a, p.bounds.y[1], 'muted', 1, [4, 5]);
          }, isFinite(a) ? [c - 6, c + 6] : a > 0 ? [-2, 30] : [-30, 2], f);
        } else {
          const hasA = E.a.value.trim() !== '', hasB = E.b.value.trim() !== '';
          if (hasA !== hasB) throw new Error('Aniq integral uchun ikkala chegarani ham kiriting');
          const res = ME.integrate(ast);
          let html = res
            ? card('Aniqmas integral', stepsHtml(liSteps(res.steps)) + '<div class="answer">' + KD('\\int ' + ME.tex(ME.simp(ast)) + '\\,dx = ' + res.tex + ' + C') + '</div>')
            : card('Aniqmas integral', errBox('Bu funksiyaning boshlang‘ich funksiyasi elementar qoidalar bilan topilmadi. Aniq integral chegaralarini kiriting — sonli usulda hisoblanadi.'));
          let a, b;
          if (hasA) {
            a = num(E.a.value, 'a'); b = num(E.b.value, 'b');
            if (!isFinite(a) || !isFinite(b)) throw new Error('Chegaralar chekli son bo‘lishi kerak');
            const lo = Math.min(a, b), hi = Math.max(a, b);
            let singular = null;
            for (let i = 0; i <= 2000; i++) {
              const x = lo + (hi - lo) * i / 2000, y = f(x);
              if (!isFinite(y) || Math.abs(y) > 1e7) { singular = x; break; }
            }
            if (singular === null) for (const r of ME.roots(x => 1 / f(x), lo, hi)) singular = r;
            if (singular !== null) {
              html += card('Aniq integral', errBox('x ≈ ' + fmt(singular, 4) + ' nuqtada funksiya aniqlanmagan yoki cheksiz. Bu xosmas integral — Nyuton–Leybnits formulasini to‘g‘ridan-to‘g‘ri qo‘llab bo‘lmaydi.'));
            } else {
              const val = ME.simpson(f, a, b);
              const st = [];
              if (res) {
                const Fa = res.fn(a), Fb = res.fn(b);
                if (isFinite(Fa) && isFinite(Fb) && Math.abs(Fb - Fa - val) < 1e-3 * (1 + Math.abs(val))) {
                  st.push('Nyuton–Leybnits formulasi:' + KD('\\int_{' + texNum(a) + '}^{' + texNum(b) + '} f(x)\\,dx = F(' + texNum(b) + ') - F(' + texNum(a) + ')'),
                    K('F(' + texNum(b) + ') = ' + fmt(Fb, 6)) + ', &nbsp; ' + K('F(' + texNum(a) + ') = ' + fmt(Fa, 6)));
                }
              }
              st.push('Simpson usuli bilan sonli qiymat (n = 2000): ' + K(fmt(val, 8)));
              html += card('Aniq integral', stepsHtml(st) + '<div class="answer">' + KD('\\int_{' + texNum(a) + '}^{' + texNum(b) + '} ' + ME.tex(ME.simp(ast)) + '\\,dx = ' + texNum(val)) + '</div>');
            }
          }
          out.innerHTML = html;
          const x = hasA ? [Math.min(a, b) - 2, Math.max(a, b) + 2] : [-6, 6];
          graph(hasA ? 'Grafik va integral yuzasi' : 'Grafik: f (ko‘k) va boshlang‘ich F (qizil)', p => {
            if (hasA) p.between(f, () => 0, a, b, 'violet');
            p.fn(f, 'blue', 3);
            if (!hasA && res) p.fn(res.fn, 'red', 2);
          }, x, f);
        }
      } catch (e) { out.innerHTML = errBox(e.message); }
    }
    form.addEventListener('submit', e => { e.preventDefault(); solve(); });
    if (preset && preset.expr) {
      form.querySelector('input[value=' + preset.mode + ']').checked = true;
      E.expr.value = preset.expr;
      if (preset.point !== undefined) E.point.value = preset.point;
      if (preset.a !== undefined) { E.a.value = preset.a; E.b.value = preset.b; }
    }
    sync(); solve();
  }

  /* ----- 4-tab: vektorlar ----- */
  function tabVector(host, preset) {
    const a0 = preset && preset.a || [3, 2, 0], b0 = preset && preset.b || [1, 4, 0], c0 = preset && preset.c || [0, 0, 1];
    const mats = UI.el('div', 'mats'), ops = UI.el('div', 'toolbar'), out = UI.el('div'), fig = UI.el('div');
    host.append(mats, ops, out, fig);
    const ga = grid(mats, 1, 3, [a0], 'a (x, y, z)'), gb = grid(mats, 1, 3, [b0], 'b (x, y, z)'), gc = grid(mats, 1, 3, [c0], 'c (aralash ko‘paytma uchun)');
    function solve() {
      try {
        const a = ga.read()[0], b = gb.read()[0], c = gc.read()[0];
        const dot = (u, v) => sum(u.map((x, i) => x.mul(v[i])));
        const cross = (u, v) => [u[1].mul(v[2]).sub(u[2].mul(v[1])), u[2].mul(v[0]).sub(u[0].mul(v[2])), u[0].mul(v[1]).sub(u[1].mul(v[0]))];
        const vec = u => '(' + u.map(x => x.tex()).join(';\\,') + ')';
        const root = q => { const v = Math.sqrt(q.val()); return Math.abs(v - Math.round(v)) < 1e-12 ? String(Math.round(v)) : '\\sqrt{' + q.tex() + '} \\approx ' + fmt(v, 4); };
        const aa = dot(a, a), bb = dot(b, b), ab = dot(a, b), x = cross(a, b), xx = dot(x, x), la = Math.sqrt(aa.val()), lb = Math.sqrt(bb.val());
        const sq = u => u.map(q => q.ptex() + '^2').join(' + ');
        let html = card('Uzunliklar', stepsHtml([K('|\\vec a| = \\sqrt{' + sq(a) + '} = ' + root(aa)), K('|\\vec b| = \\sqrt{' + sq(b) + '} = ' + root(bb))]));
        html += card('Yig‘indi va ayirma', stepsHtml([K('\\vec a + \\vec b = ' + vec(a.map((q, i) => q.add(b[i])))), K('\\vec a - \\vec b = ' + vec(a.map((q, i) => q.sub(b[i]))))]));
        html += card('Skalyar ko‘paytma va burchak', stepsHtml([
          K('\\vec a\\cdot\\vec b = ' + a.map((q, i) => q.ptex() + '\\cdot ' + b[i].ptex()).join(' + ') + ' = ' + ab.tex()),
          la && lb ? K('\\cos\\varphi = \\dfrac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|} = \\dfrac{' + ab.tex() + '}{' + fmt(la * lb, 4) + '} = ' + fmt(ab.val() / la / lb, 4)) : 'Nol vektor bilan burchak aniqlanmagan.',
          la && lb ? K('\\varphi = ' + fmt(Math.acos(Math.max(-1, Math.min(1, ab.val() / la / lb))) * 180 / Math.PI, 2) + '^\\circ') + (ab.isZero() ? ' — vektorlar perpendikulyar' : xx.isZero() ? ' — vektorlar kollinear' : '') : '—',
          lb ? 'a ning b ga proyeksiyasi: ' + K('\\text{pr}_{\\vec b}\\vec a = \\dfrac{\\vec a\\cdot\\vec b}{|\\vec b|} = ' + fmt(ab.val() / lb, 4)) : '—'
        ]));
        html += card('Vektor ko‘paytma', stepsHtml([
          KD('\\vec a\\times\\vec b = \\begin{vmatrix}\\vec i&\\vec j&\\vec k\\\\' + a.map(q => q.tex()).join('&') + '\\\\' + b.map(q => q.tex()).join('&') + '\\end{vmatrix} = ' + vec(x)),
          'Parallelogramm yuzi: ' + K('S = |\\vec a\\times\\vec b| = ' + root(xx)), 'Uchburchak yuzi: ' + K('S_\\triangle = ' + fmt(Math.sqrt(xx.val()) / 2, 4))
        ]));
        const mix = dot(x, c);
        html += card('Aralash ko‘paytma', stepsHtml([K('(\\vec a\\times\\vec b)\\cdot\\vec c = ' + mix.tex()), 'Parallelepiped hajmi ' + K('V = ' + (mix.n < 0 ? mix.neg() : mix).tex()) + (mix.isZero() ? ' — vektorlar komplanar' : '')]));
        out.innerHTML = html;
        fig.innerHTML = '';
        const A = a.map(q => q.val()), B = b.map(q => q.val()), X = x.map(q => q.val());
        const flat = !A[2] && !B[2];
        const sec = UI.el('section', 'card', '<h3>' + (flat ? '2D chizma' : '2D proyeksiya (Oxy tekisligi)') + '</h3>');
        fig.appendChild(sec);
        const xs = [0, A[0], B[0], A[0] + B[0]], ys = [0, A[1], B[1], A[1] + B[1]];
        new Plot(sec, {
          x: [Math.min(...xs) - 2, Math.max(...xs) + 2], y: [Math.min(...ys) - 2, Math.max(...ys) + 2], equal: true,
          draw: p => {
            p.path([[0, 0], [A[0], A[1]], [A[0] + B[0], A[1] + B[1]], [B[0], B[1]]], 'violet', 1, [5, 4], 0.14);
            p.arrow(0, 0, A[0] + B[0], A[1] + B[1], 'violet', 'a+b');
            p.arrow(B[0], B[1], A[0], A[1], 'green', 'a−b');
            p.arrow(0, 0, A[0], A[1], 'blue', 'a'); p.arrow(0, 0, B[0], B[1], 'red', 'b');
          }
        });
        if (!flat) {
          const s3 = UI.el('section', 'card', '<h3>3D chizma: a (ko‘k), b (qizil), a×b (yashil)</h3>');
          fig.appendChild(s3);
          plot3d(s3).draw([[A, 'blue'], [B, 'red'], [X, 'green']].flatMap(([u, col]) => [line3d([[0, 0, 0], u], col, 8), points3d([u], col, 5)]), { aspectmode: 'data' });
        }
      } catch (e) { out.innerHTML = errBox(e.message); }
    }
    UI.button(ops, 'Hisoblash', solve, 'btn btn-primary');
    solve();
  }

  const TABS = [['Matritsa va determinant', tabMatrix], ['Tenglamalar sistemasi', tabSystem], ['Limit · Hosila · Integral', tabCalculus], ['Vektorlar', tabVector]];
  function renderSolver(root, tab) {
    tab = Math.min(4, Math.max(1, tab || 1));
    const preset = window.solverPreset && window.solverPreset.tab === tab ? window.solverPreset : null;
    window.solverPreset = null;
    root.innerHTML = '<header class="page-head"><h1>Misol yechuvchi</h1><p>Har bir natija qadamlari va chizmasi bilan ko‘rsatiladi. Kasrlarni <code>1/2</code> ko‘rinishida kiritish mumkin.</p></header>' +
      '<nav class="tabs">' + TABS.map((t, i) => '<a href="#/solver/' + (i + 1) + '"' + (i + 1 === tab ? ' class="active" aria-current="page"' : '') + '>' + (i + 1) + '. ' + t[0] + '</a>').join('') + '</nav>';
    const body = UI.el('div', 'solver-body');
    root.appendChild(body);
    if (preset && preset.note) body.appendChild(UI.el('p', 'note', preset.note));
    TABS[tab - 1][1](body, preset);
  }

  window.Views = Object.assign(window.Views || {}, { lab: renderLab, solver: renderSolver });
})();
