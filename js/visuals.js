/* 24 ta mavzuning interaktiv chizmalari: VIS[id](ctx)
   ctx = {stage, controls, info(html), tex(str)} */
(function () {
  'use strict';
  const { Plot, UI, animate, plot3d, surface, line3d, points3d } = window.G;
  const { fmt } = window.ME;
  const VIS = window.VIS = {};
  const TAU = Math.PI * 2, deg = r => r * 180 / Math.PI;
  const mul = (m, x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const f2 = v => fmt(v, 2);

  function row(c) { const d = UI.el('div', 'ctl-row'); c.appendChild(d); return d; }

  /* 2×2 matritsa slayderlari */
  function matrixSliders(c, init, on) {
    const names = ['a₁₁', 'a₁₂', 'a₂₁', 'a₂₂'];
    const s = init.map((v, i) => UI.slider(c, names[i], -3, 3, 0.1, v, on));
    return { get m() { return s.map(q => q.v); }, set(v) { s.forEach((q, i) => q.set(v[i], true)); on(); } };
  }
  /* birlik kvadrat va uning tasviri */
  function drawTransform(p, m, t = 1) {
    const M = [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t];
    for (let k = -4; k <= 4; k++) {
      p.seg(...mul(M, k, -4), ...mul(M, k, 4), 'muted', 0.5);
      p.seg(...mul(M, -4, k), ...mul(M, 4, k), 'muted', 0.5);
    }
    p.path([[0, 0], [1, 0], [1, 1], [0, 1]], 'muted', 1.5, [5, 4], 0.08);
    p.path([[0, 0], mul(M, 1, 0), mul(M, 1, 1), mul(M, 0, 1)], 'blue', 2, null, 0.22);
    p.arrow(0, 0, ...mul(M, 1, 0), 'red', 'A·i');
    p.arrow(0, 0, ...mul(M, 0, 1), 'green', 'A·j');
    return M;
  }
  const mtex = m => '\\begin{pmatrix}' + f2(m[0]) + '&' + f2(m[1]) + '\\\\' + f2(m[2]) + '&' + f2(m[3]) + '\\end{pmatrix}';
  function playT(c, plot, set) {
    let t = 1;
    const an = animate(dt => { t = Math.min(1, t + dt / 1.6); set(t); plot.redraw(); return t < 1; });
    UI.button(c, '▶ Animatsiya', () => { an.stop(); t = 0; an.start(); });
  }

  /* 1. Matritsa amallari */
  VIS[1] = ({ stage, controls, tex }) => {
    let t = 1, p, ms;
    const on = () => p && p.redraw();
    ms = matrixSliders(controls, [2, 1, 0, 1.5], () => { t = 1; on(); });
    p = new Plot(stage, {
      x: [-4, 5], y: [-3, 4], equal: true,
      draw: q => { const m = ms.m; drawTransform(q, m, t); tex('A=' + mtex(m) + ',\\quad \\det A=' + f2(m[0] * m[3] - m[1] * m[2]) + ',\\quad A^{T}=' + mtex([m[0], m[2], m[1], m[3]])); }
    });
    const r = row(controls);
    playT(r, p, v => { t = v; });
    [['Burish 90°', [0, -1, 1, 0]], ['Siljitish', [1, 1, 0, 1]], ['Aks ettirish', [1, 0, 0, -1]], ['Birlik E', [1, 0, 0, 1]]].forEach(([n, m]) => UI.button(r, n, () => { t = 1; ms.set(m); }));
  };

  /* 2. Determinant = yuza */
  VIS[2] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const a = UI.slider(controls, 'a (1-ustun x)', -5, 5, 0.5, 4, on), c = UI.slider(controls, 'c (1-ustun y)', -5, 5, 0.5, 1, on);
    const b = UI.slider(controls, 'b (2-ustun x)', -5, 5, 0.5, 1, on), d = UI.slider(controls, 'd (2-ustun y)', -5, 5, 0.5, 3, on);
    p = new Plot(stage, {
      x: [-7, 8], y: [-5, 6], equal: true,
      draw: q => {
        const det = a.v * d.v - b.v * c.v;
        q.path([[0, 0], [a.v, c.v], [a.v + b.v, c.v + d.v], [b.v, d.v]], det >= 0 ? 'blue' : 'red', 2, null, 0.25);
        q.arrow(0, 0, a.v, c.v, 'orange', 'u(a, c)');
        q.arrow(0, 0, b.v, d.v, 'green', 'v(b, d)');
        q.text((a.v + b.v) / 2, (c.v + d.v) / 2, 'S = ' + f2(Math.abs(det)), 'ink', -20, 0, 15);
        tex('\\det=\\begin{vmatrix}' + a.v + '&' + b.v + '\\\\' + c.v + '&' + d.v + '\\end{vmatrix}=' + f2(det) + (det === 0 ? '\\ \\text{(vektorlar kollinear)}' : det > 0 ? '\\ \\text{(orientatsiya saqlanadi)}' : '\\ \\text{(orientatsiya teskari)}'));
      }
    });
  };

  /* 3. Teskari matritsa va rang */
  VIS[3] = ({ stage, controls, tex }) => {
    let p, ms;
    const on = () => p && p.redraw();
    ms = matrixSliders(controls, [2, 1, 1, 1.5], on);
    const r = row(controls);
    const show = UI.check(r, 'A⁻¹ ta’sirida qaytish', true, on);
    UI.button(r, 'Xos matritsa (rang 1)', () => ms.set([2, 1, 1, 0.5]));
    p = new Plot(stage, {
      x: [-4, 5], y: [-3, 4], equal: true,
      draw: q => {
        const m = ms.m, det = m[0] * m[3] - m[1] * m[2];
        const pts = [[0, 0], [1, 0], [1, 1], [0, 1]];
        const img = pts.map(v => mul(m, ...v));
        q.path(pts, 'muted', 1.5, [5, 4], 0.1);
        q.path(img, 'blue', 2.4, null, 0.2);
        q.text(...img[2], 'A·□', 'blue');
        const rank = Math.abs(det) > 1e-9 ? 2 : m.some(v => Math.abs(v) > 1e-9) ? 1 : 0;
        if (rank === 2) {
          const inv = [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det];
          if (show.v) {
            q.path(pts.map(v => mul(inv, ...v)), 'violet', 2, null, 0.12);
            q.text(...mul(inv, 1, 1), 'A⁻¹·□', 'violet');
            const s = mul(m, 1, 1), back = mul(inv, ...s);
            q.arrow(...s, ...back, 'green', 'A⁻¹', 1.8, [6, 4]);
          }
          tex('\\det A=' + f2(det) + ',\\ \\operatorname{rang}A=2,\\quad A^{-1}=' + mtex(inv));
        } else tex('\\det A=0,\\ \\operatorname{rang}A=' + rank + '\\ \\text{— teskari matritsa yo‘q: tekislik ' + (rank ? 'to‘g‘ri chiziqqa' : 'nuqtaga') + ' “yassilanadi”}');
      }
    });
  };

  /* 4. 2×2 sistema */
  VIS[4] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const g1 = UI.el('div', 'ctl-group', '<b>1-chiziq: a₁x + b₁y = c₁</b>'), g2 = UI.el('div', 'ctl-group', '<b>2-chiziq: a₂x + b₂y = c₂</b>');
    controls.append(g1, g2);
    const s = [['a₁', g1, 2], ['b₁', g1, 1], ['c₁', g1, 5], ['a₂', g2, 1], ['b₂', g2, -1], ['c₂', g2, 1]].map(([n, g, v]) => UI.slider(g, n, -8, 8, 0.5, v, on));
    const set = v => { s.forEach((q, i) => q.set(v[i], true)); on(); };
    const r = row(controls);
    UI.button(r, 'Yagona yechim', () => set([2, 1, 5, 1, -1, 1]));
    UI.button(r, 'Parallel (yechim yo‘q)', () => set([1, 1, 2, 1, 1, 5]));
    UI.button(r, 'Ustma-ust', () => set([1, 1, 2, 2, 2, 4]));
    p = new Plot(stage, {
      x: [-8, 10], y: [-6, 7],
      draw: q => {
        const [a1, b1, c1, a2, b2, c2] = s.map(z => z.v);
        q.line(a1, b1, c1, 'blue', 3);
        q.line(a2, b2, c2, 'orange', 3, [10, 6]);
        const D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
        let msg;
        if (Math.abs(D) > 1e-9) {
          const x = Dx / D, y = Dy / D;
          q.dot(x, y, 'red', 6); q.text(x, y, '(' + f2(x) + '; ' + f2(y) + ')', 'red', 10, -10);
          msg = 'x=' + f2(x) + ',\\ y=' + f2(y) + '\\ \\text{— yagona yechim}';
        } else {
          const bad1 = !a1 && !b1 && c1, bad2 = !a2 && !b2 && c2;
          msg = (bad1 || bad2 || Math.abs(Dx) > 1e-9 || Math.abs(Dy) > 1e-9) ? '\\text{chiziqlar parallel — yechim yo‘q}' : '\\text{chiziqlar ustma-ust — cheksiz ko‘p yechim}';
        }
        tex('\\Delta=' + f2(D) + ',\\ \\Delta_x=' + f2(Dx) + ',\\ \\Delta_y=' + f2(Dy) + '\\qquad ' + msg);
      }
    });
  };

  /* 5. Vektorlar */
  VIS[5] = ({ stage, controls, tex }) => {
    let p;
    const A = [4, 1], B = [1, 3];
    const on = () => { A[0] = ax.v; A[1] = ay.v; B[0] = bx.v; B[1] = by.v; p && p.redraw(); };
    const ax = UI.slider(controls, 'aₓ', -6, 6, 0.5, 4, on), ay = UI.slider(controls, 'aᵧ', -6, 6, 0.5, 1, on);
    const bx = UI.slider(controls, 'bₓ', -6, 6, 0.5, 1, on), by = UI.slider(controls, 'bᵧ', -6, 6, 0.5, 3, on);
    const r = row(controls);
    const sum = UI.check(r, 'Yig‘indi a + b', true, on), dif = UI.check(r, 'Ayirma a − b', true, on);
    UI.el('span');
    r.appendChild(UI.el('span', 'hint', 'Vektor uchlarini sichqoncha bilan tortish mumkin'));
    let grab = null;
    p = new Plot(stage, {
      x: [-8, 9], y: [-5, 7], equal: true,
      ondrag(x, y, phase) {
        if (phase === 'start') {
          grab = Math.hypot(x - A[0], y - A[1]) < 0.6 ? 'a' : Math.hypot(x - B[0], y - B[1]) < 0.6 ? 'b' : null;
          return !!grab;
        }
        const sx = grab === 'a' ? ax : bx, sy = grab === 'a' ? ay : by;
        sx.set(Math.round(x * 2) / 2, true); sy.set(Math.round(y * 2) / 2, true); on();
      },
      draw: q => {
        const [a1, a2] = A, [b1, b2] = B;
        if (sum.v) {
          q.path([[0, 0], A, [a1 + b1, a2 + b2], B], 'violet', 0, null, 0.1);
          q.seg(a1, a2, a1 + b1, a2 + b2, 'muted', 1.5, [6, 4]); q.seg(b1, b2, a1 + b1, a2 + b2, 'muted', 1.5, [6, 4]);
          q.arrow(0, 0, a1 + b1, a2 + b2, 'violet', 'a+b');
        }
        if (dif.v) q.arrow(b1, b2, a1, a2, 'green', 'a−b');
        q.arrow(0, 0, a1, a2, 'blue', 'a'); q.arrow(0, 0, b1, b2, 'red', 'b');
        const la = Math.hypot(a1, a2), lb = Math.hypot(b1, b2), dot = a1 * b1 + a2 * b2, cr = a1 * b2 - a2 * b1;
        const phi = la && lb ? Math.acos(Math.max(-1, Math.min(1, dot / la / lb))) : 0;
        if (la && lb) {
          const t0 = Math.atan2(a2, a1);
          q.arc(0, 0, 34, t0, t0 + (cr >= 0 ? phi : -phi), 'orange', 'φ=' + deg(phi).toFixed(1) + '°');
        }
        tex('|\\vec a|=' + f2(la) + ',\\ |\\vec b|=' + f2(lb) + ',\\ \\vec a\\cdot\\vec b=' + f2(dot) + ',\\ |\\vec a\\times\\vec b|=' + f2(Math.abs(cr)) + ',\\ \\varphi=' + deg(phi).toFixed(1) + '^\\circ');
      }
    });
  };

  /* 6. Xos vektorlar */
  VIS[6] = ({ stage, controls, tex }) => {
    let p, ms, t = 1, th = 0.3;
    const on = () => p && p.redraw();
    ms = matrixSliders(controls, [2, 1, 1, 2], () => { t = 1; on(); });
    p = new Plot(stage, {
      x: [-5, 5], y: [-4, 4], equal: true,
      draw: q => {
        const m = ms.m, M = drawTransform(q, m, t);
        const circ = [];
        for (let i = 0; i <= 120; i++) circ.push(mul(M, Math.cos(i / 120 * TAU), Math.sin(i / 120 * TAU)));
        q.path(circ, 'violet', 1.6);
        const x = Math.cos(th), y = Math.sin(th);
        q.arrow(0, 0, x, y, 'muted', 'v', 2);
        q.arrow(0, 0, ...mul(M, x, y), 'violet', 'Av');
        const tr = m[0] + m[3], det = m[0] * m[3] - m[1] * m[2], D = tr * tr - 4 * det;
        if (D >= -1e-9) {
          const ls = [(tr + Math.sqrt(Math.max(0, D))) / 2, (tr - Math.sqrt(Math.max(0, D))) / 2];
          const vecs = ls.map(l => {
            let v = Math.abs(m[1]) > 1e-9 ? [m[1], l - m[0]] : Math.abs(m[2]) > 1e-9 ? [l - m[3], m[2]] : Math.abs(l - m[0]) < 1e-9 ? [1, 0] : [0, 1];
            const n = Math.hypot(...v) || 1;
            return [v[0] / n, v[1] / n];
          });
          if (Math.abs(D) < 1e-9 && !m[1] && !m[2]) vecs[1] = [0, 1];
          vecs.forEach((v, i) => q.seg(-6 * v[0], -6 * v[1], 6 * v[0], 6 * v[1], i ? 'teal' : 'orange', 1.8, [8, 5]));
          tex('\\lambda_1=' + f2(ls[0]) + ',\\ \\vec v_1=(' + f2(vecs[0][0]) + ';' + f2(vecs[0][1]) + '),\\quad \\lambda_2=' + f2(ls[1]) + ',\\ \\vec v_2=(' + f2(vecs[1][0]) + ';' + f2(vecs[1][1]) + ')');
        } else tex('\\lambda_{1,2}=' + f2(tr / 2) + '\\pm' + f2(Math.sqrt(-D) / 2) + 'i\\quad\\text{— haqiqiy xos yo‘nalish yo‘q (burilish bor)}');
      }
    });
    const r = row(controls);
    playT(r, p, v => { t = v; });
    const spin = animate(dt => { th += dt * 0.8; p.redraw(); });
    UI.button(r, '⟳ v vektorni aylantirish', () => spin.running ? spin.stop() : spin.start());
    UI.button(r, 'Burish', () => { t = 1; ms.set([0.7, -0.7, 0.7, 0.7]); });
    UI.button(r, 'Cho‘zish', () => { t = 1; ms.set([2, 0, 0, 0.5]); });
  };

  /* 7. y = kx + b */
  VIS[7] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const k = UI.slider(controls, 'k (burchak koeffitsiyenti)', -5, 5, 0.1, 1, on), b = UI.slider(controls, 'b (ozod had)', -6, 6, 0.5, 2, on);
    const x0 = UI.slider(controls, 'Nuqta P: x₀', -6, 6, 0.5, 4, on), y0 = UI.slider(controls, 'Nuqta P: y₀', -6, 6, 0.5, -2, on);
    p = new Plot(stage, {
      x: [-9, 9], y: [-7, 7], equal: true,
      draw: q => {
        const K = k.v, B = b.v;
        q.fn(x => K * x + B, 'blue', 3);
        q.seg(0, B, 1, B, 'green', 2, [5, 4]); q.seg(1, B, 1, K + B, 'green', 2, [5, 4]);
        q.text(1, B + K / 2, 'k=' + f2(K), 'green');
        q.dot(0, B, 'red'); q.text(0, B, 'b=' + f2(B), 'red', -50, -8);
        if (K) { q.dot(-B / K, 0, 'orange'); q.text(-B / K, 0, '(' + f2(-B / K) + '; 0)', 'orange', 6, 18); }
        const t = Math.atan(K);
        if (K) q.arc(-B / K, 0, 30, 0, t, 'violet', 'α=' + deg(t).toFixed(1) + '°');
        // P nuqtadan perpendikulyar
        const X = x0.v, Y = y0.v, fx = (X + K * (Y - B)) / (1 + K * K), fy = K * fx + B;
        const d = Math.abs(K * X - Y + B) / Math.hypot(K, 1);
        q.seg(X, Y, fx, fy, 'violet', 2, [6, 4]); q.dot(X, Y, 'violet'); q.text(X, Y, 'P, d=' + f2(d), 'violet', 8, 14);
        tex('y=' + f2(K) + 'x' + (B < 0 ? '' : '+') + f2(B) + ',\\quad \\alpha=' + deg(t).toFixed(1) + '^\\circ,\\quad d(P)=' + f2(d) + (K ? ',\\quad k_\\perp=' + f2(-1 / K) : ''));
      }
    });
  };

  /* 8. Konik kesimlar */
  VIS[8] = ({ stage, controls, tex }) => {
    let p, t = 0.8;
    const on = () => p && p.redraw();
    const kind = UI.select(controls, 'Egri chiziq', [['ellipse', 'Ellips'], ['hyper', 'Giperbola'], ['parab', 'Parabola']], () => { sync(); on(); });
    const a = UI.slider(controls, 'a', 0.5, 7, 0.25, 5, on), b = UI.slider(controls, 'b', 0.5, 6, 0.25, 3, on), pp = UI.slider(controls, 'p (parabola)', -6, 6, 0.5, 3, on);
    function sync() {
      const par = kind.v === 'parab';
      controls.children[1].hidden = controls.children[2].hidden = par;
      controls.children[3].hidden = !par;
    }
    const vline = (q, x, c) => q.seg(x, q.bounds.y[0], x, q.bounds.y[1], c, 1.8, [8, 5]);
    p = new Plot(stage, {
      x: [-10, 10], y: [-7, 7], equal: true,
      draw: q => {
        const A = a.v, B = b.v, pts = [];
        let M, F;
        if (kind.v === 'ellipse') {
          for (let i = 0; i <= 240; i++) pts.push([A * Math.cos(i / 240 * TAU), B * Math.sin(i / 240 * TAU)]);
          q.path(pts, 'blue', 3);
          const major = Math.max(A, B), c = Math.sqrt(Math.abs(A * A - B * B)), e = c / major, horiz = A >= B;
          F = horiz ? [[c, 0], [-c, 0]] : [[0, c], [0, -c]];
          if (c > 1e-9) {
            const D = major / e;
            [D, -D].forEach(d => horiz ? vline(q, d, 'green') : q.line(0, 1, d, 'green', 1.8, [8, 5]));
            q.text(horiz ? D : 0, horiz ? q.bounds.y[1] : D, 'direktrisa', 'green', 4, 16);
          }
          M = [A * Math.cos(t), B * Math.sin(t)];
          tex('\\frac{x^2}{' + f2(A * A) + '}+\\frac{y^2}{' + f2(B * B) + '}=1,\\ c=' + f2(c) + ',\\ \\varepsilon=' + f2(e) + ',\\ r_1+r_2=' + f2(2 * major));
        } else if (kind.v === 'hyper') {
          const c = Math.hypot(A, B), e = c / A;
          for (const s of [1, -1]) {
            const h = [];
            for (let i = -120; i <= 120; i++) { const u = i / 40; h.push([s * A * Math.cosh(u), B * Math.sinh(u)]); }
            q.path(h, 'blue', 3);
          }
          q.line(B / A, -1, 0, 'orange', 1.6, [6, 5]); q.line(B / A, 1, 0, 'orange', 1.6, [6, 5]);
          q.path([[A, B], [-A, B], [-A, -B], [A, -B], [A, B]], 'muted', 1, [3, 4]);
          [A / e, -A / e].forEach(d => vline(q, d, 'green'));
          F = [[c, 0], [-c, 0]];
          const u = Math.sin(t) * 1.3;
          M = [A * Math.cosh(u), B * Math.sinh(u)];
          tex('\\frac{x^2}{' + f2(A * A) + '}-\\frac{y^2}{' + f2(B * B) + '}=1,\\ y=\\pm' + f2(B / A) + 'x,\\ c=' + f2(c) + ',\\ \\varepsilon=' + f2(e) + ',\\ |r_1-r_2|=' + f2(2 * A));
        } else {
          const P = pp.v || 0.5;
          for (let i = -200; i <= 200; i++) { const y = i / 200 * 14; pts.push([y * y / (2 * P), y]); }
          q.path(pts, 'blue', 3);
          vline(q, -P / 2, 'green'); q.text(-P / 2, q.bounds.y[1], 'direktrisa', 'green', 4, 16);
          F = [[P / 2, 0]];
          const y = 4 * Math.sin(t);
          M = [y * y / (2 * P), y];
          q.seg(M[0], M[1], -P / 2, M[1], 'violet', 1.8);
          tex('y^2=' + f2(2 * P) + 'x,\\ F\\left(' + f2(P / 2) + ';0\\right),\\ x=' + f2(-P / 2) + ',\\ \\varepsilon=1,\\ |MF|=|MD|=' + f2(Math.abs(M[0] + P / 2)));
        }
        F.forEach((f, i) => { q.seg(M[0], M[1], f[0], f[1], 'violet', 1.8); q.dot(f[0], f[1], 'red'); q.text(f[0], f[1], F.length > 1 ? 'F' + (i + 1) : 'F', 'red', 4, 18); });
        q.dot(M[0], M[1], 'violet', 6); q.text(M[0], M[1], 'M', 'violet');
      }
    });
    const an = animate(dt => { t += dt * 0.7; p.redraw(); });
    UI.button(row(controls), '▶ M nuqtani harakatlantirish', () => an.running ? an.stop() : an.start());
    sync();
  };

  /* 9. Fazoda tekislik va chiziq */
  VIS[9] = ({ stage, controls, tex }) => {
    let g;
    const on = () => {
      if (!g) return;
      const A = s[0].v, B = s[1].v, C = s[2].v, D = s[3].v, m = s[4].v, n = s[5].v, k = s[6].v;
      const nn = Math.hypot(A, B, C);
      if (!nn) { tex('\\vec n=0\\ \\text{— tekislik aniqlanmagan}'); return; }
      const n0 = [A / nn, B / nn, C / nn], c = [-D * A / (nn * nn), -D * B / (nn * nn), -D * C / (nn * nn)];
      let u = Math.abs(n0[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      const d = u[0] * n0[0] + u[1] * n0[1] + u[2] * n0[2];
      u = u.map((v, i) => v - d * n0[i]); const lu = Math.hypot(...u); u = u.map(v => v / lu);
      const w = [n0[1] * u[2] - n0[2] * u[1], n0[2] * u[0] - n0[0] * u[2], n0[0] * u[1] - n0[1] * u[0]];
      const M0 = [1, 1, 3];
      const traces = [surface((a, b) => [0, 1, 2].map(i => c[i] + a * u[i] + b * w[i]), [-4, 4], [-4, 4], 8, 8, 'blue', 0.6),
        line3d([c, c.map((v, i) => v + 2 * n0[i])], 'red'),
        line3d([-4, 4].map(t => [M0[0] + m * t, M0[1] + n * t, M0[2] + k * t]), 'orange')];
      const den = A * m + B * n + C * k, num = A * M0[0] + B * M0[1] + C * M0[2] + D, ls = Math.hypot(m, n, k);
      let msg = '';
      if (ls && Math.abs(den) > 1e-9) {
        const t = -num / den, P = [M0[0] + m * t, M0[1] + n * t, M0[2] + k * t];
        traces.push(points3d([P], 'green', 7));
        msg = 'P(' + P.map(f2).join(';') + '),\\ \\theta=' + deg(Math.asin(Math.min(1, Math.abs(den) / nn / ls))).toFixed(1) + '^\\circ';
      } else msg = ls ? (Math.abs(num) < 1e-9 ? '\\text{chiziq tekislikda yotadi}' : '\\text{chiziq tekislikka parallel}') : '';
      traces.push(points3d([M0], 'orange', 5));
      g.draw(traces, { aspectmode: 'data' });
      tex(A + 'x+(' + B + ')y+(' + C + ')z+(' + D + ')=0,\\quad d(O)=' + f2(Math.abs(D) / nn) + ',\\quad ' + msg);
    };
    const s = [['A', 1], ['B', 1], ['C', 2], ['D', -2], ['m (yo‘naltiruvchi)', 1], ['n', 0], ['p', -1]].map(([n, v]) => UI.slider(controls, n, -5, 5, 0.5, v, on));
    g = plot3d(stage);
    on();
  };

  /* 10. Sirtlar */
  VIS[10] = ({ stage, controls, tex }) => {
    let g;
    const on = () => {
      if (!g) return;
      const A = a.v, B = b.v, C = c.v, k = kind.v;
      const U = [0, TAU];
      const defs = {
        sphere: [(u, v) => [A * Math.cos(u) * Math.sin(v), A * Math.sin(u) * Math.sin(v), A * Math.cos(v)], [0, Math.PI], 'x^2+y^2+z^2=' + f2(A * A)],
        ellipsoid: [(u, v) => [A * Math.cos(u) * Math.sin(v), B * Math.sin(u) * Math.sin(v), C * Math.cos(v)], [0, Math.PI], '\\frac{x^2}{' + f2(A * A) + '}+\\frac{y^2}{' + f2(B * B) + '}+\\frac{z^2}{' + f2(C * C) + '}=1'],
        parab: [(u, v) => [A * v * Math.cos(u), B * v * Math.sin(u), C * v * v], [0, 1.6], 'z=' + f2(C) + '\\left(\\frac{x^2}{' + f2(A * A) + '}+\\frac{y^2}{' + f2(B * B) + '}\\right)'],
        saddle: [null, null, 'z=\\frac{x^2}{' + f2(A * A) + '}-\\frac{y^2}{' + f2(B * B) + '}'],
        hyp1: [(u, v) => [A * Math.cosh(v) * Math.cos(u), B * Math.cosh(v) * Math.sin(u), C * Math.sinh(v)], [-1.3, 1.3], '\\frac{x^2}{a^2}+\\frac{y^2}{b^2}-\\frac{z^2}{c^2}=1'],
        hyp2: [(u, v) => [A * Math.sinh(v) * Math.cos(u), B * Math.sinh(v) * Math.sin(u), C * Math.cosh(v)], [0, 1.4], '\\frac{z^2}{c^2}-\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1'],
        cone: [(u, v) => [A * v * Math.cos(u), B * v * Math.sin(u), C * v], [-1.5, 1.5], '\\frac{x^2}{a^2}+\\frac{y^2}{b^2}-\\frac{z^2}{c^2}=0']
      };
      const d = defs[k];
      let tr;
      if (k === 'saddle') tr = [surface((x, y) => [x, y, x * x / A / A - y * y / B / B], [-4, 4], [-4, 4], 30, 30)];
      else {
        tr = [surface(d[0], U, d[1], 48, 24)];
        if (k === 'hyp2') tr.push(surface((u, v) => { const p = d[0](u, v); return [p[0], p[1], -p[2]]; }, U, d[1], 48, 24));
      }
      g.draw(tr, { aspectmode: 'data' });
      tex(d[2] + ',\\quad a=' + A + ',\\ b=' + B + ',\\ c=' + C);
    };
    const kind = UI.select(controls, 'Sirt', [['sphere', 'Sfera'], ['ellipsoid', 'Ellipsoid'], ['parab', 'Elliptik paraboloid'], ['saddle', 'Giperbolik paraboloid'], ['hyp1', 'Bir pallali giperboloid'], ['hyp2', 'Ikki pallali giperboloid'], ['cone', 'Konus']], on);
    const a = UI.slider(controls, 'a (sferada R)', 0.5, 4, 0.25, 3, on), b = UI.slider(controls, 'b', 0.5, 4, 0.25, 2, on), c = UI.slider(controls, 'c', 0.5, 4, 0.25, 1.5, on);
    kind.set('ellipsoid');
    g = plot3d(stage);
    on();
  };

  /* 11. Kompleks sonlar */
  VIS[11] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const a = UI.slider(controls, 'a = Re z', -4, 4, 0.1, 2, on), b = UI.slider(controls, 'b = Im z', -4, 4, 0.1, 1.5, on), n = UI.slider(controls, 'n (ildiz darajasi)', 2, 8, 1, 3, on);
    const r = row(controls);
    const conj = UI.check(r, 'Qo‘shma z̄', true, on), rts = UI.check(r, 'ⁿ√z ildizlari', false, on), sq = UI.check(r, 'z²', false, on);
    p = new Plot(stage, {
      x: [-6, 6], y: [-5, 5], equal: true, xlabel: 'Re', ylabel: 'Im',
      ondrag(x, y, phase) {
        if (phase === 'start') return Math.hypot(x - a.v, y - b.v) < 0.5;
        a.set(x.toFixed(1), true); b.set(y.toFixed(1), true); on();
      },
      draw: q => {
        const x = a.v, y = b.v, m = Math.hypot(x, y), phi = Math.atan2(y, x);
        q.circle(0, 0, m, 'muted', 1, [4, 5]);
        q.seg(x, 0, x, y, 'muted', 1.5, [5, 4]); q.seg(0, y, x, y, 'muted', 1.5, [5, 4]);
        q.arrow(0, 0, x, y, 'blue', 'z = ' + f2(x) + (y < 0 ? ' − ' : ' + ') + f2(Math.abs(y)) + 'i');
        q.dot(x, y, 'blue', 6);
        if (m) q.arc(0, 0, 32, 0, phi, 'orange', 'φ=' + deg(phi).toFixed(1) + '°');
        q.text(x / 2, y / 2, 'r=' + f2(m), 'blue', 4, -4);
        if (conj.v) { q.arrow(0, 0, x, -y, 'red', 'z̄', 1.8, [7, 4]); }
        if (sq.v) q.arrow(0, 0, x * x - y * y, 2 * x * y, 'violet', 'z²');
        if (rts.v && m) {
          const N = n.v, rr = Math.pow(m, 1 / N), pts = [];
          for (let k = 0; k <= N; k++) { const t = (phi + TAU * k) / N; pts.push([rr * Math.cos(t), rr * Math.sin(t)]); }
          q.path(pts, 'green', 1.6, null, 0.1);
          pts.slice(0, N).forEach((c, k) => { q.dot(c[0], c[1], 'green'); q.text(c[0], c[1], 'w' + k, 'green'); });
        }
        tex('r=' + f2(m) + ',\\ \\varphi=' + deg(phi).toFixed(1) + '^\\circ,\\quad z=' + f2(m) + '\\left(\\cos' + deg(phi).toFixed(1) + '^\\circ+i\\sin' + deg(phi).toFixed(1) + '^\\circ\\right)');
      }
    });
  };

  /* 12. Funksiya almashtirishlari */
  VIS[12] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const F = { sq: [x => x * x, 'x²'], sin: [Math.sin, 'sin x'], abs: [Math.abs, '|x|'], sqrt: [Math.sqrt, '√x'], cube: [x => x * x * x, 'x³'], inv: [x => 1 / x, '1/x'], exp: [Math.exp, 'eˣ'] };
    const kind = UI.select(controls, 'f(x)', Object.entries(F).map(([k, v]) => [k, v[1]]), on);
    const A = UI.slider(controls, 'A (cho‘zish)', -3, 3, 0.25, 1, on), k = UI.slider(controls, 'k (siqish)', -3, 3, 0.25, 1, on);
    const a = UI.slider(controls, 'a (x bo‘yicha surish)', -5, 5, 0.5, 2, on), c = UI.slider(controls, 'c (y bo‘yicha surish)', -5, 5, 0.5, 1, on);
    p = new Plot(stage, {
      x: [-8, 8], y: [-6, 6],
      draw: q => {
        const f = F[kind.v][0], g = x => A.v * f(k.v * (x - a.v)) + c.v;
        q.fn(f, 'muted', 2, [7, 5]);
        q.fn(g, 'blue', 3);
        let even = true, odd = true, n = 0;
        for (let x = 0.31; x < 5; x += 0.37) {
          const u = g(x), v = g(-x);
          if (!isFinite(u) && !isFinite(v)) continue;
          n++;
          if (!(Math.abs(u - v) < 1e-9)) even = false;
          if (!(Math.abs(u + v) < 1e-9)) odd = false;
        }
        q.text(q.bounds.x[0], q.bounds.y[1], 'punktir: f(x) = ' + F[kind.v][1] + ';  uzluksiz: g(x)', 'ink', 10, 20);
        tex('g(x)=' + A.v + '\\cdot f\\big(' + k.v + '(x-(' + a.v + '))\\big)+(' + c.v + '),\\quad g\\ \\text{— ' + (!n ? 'aniqlanmagan' : even ? 'juft funksiya' : odd ? 'toq funksiya' : 'na juft, na toq') + '}');
      }
    });
  };

  /* 13. Ketma-ketlik limiti */
  VIS[13] = ({ stage, controls, tex }) => {
    let p;
    const S = {
      a: [n => 1 + 1 / n, 1, '1+\\frac1n'], b: [n => 1 + Math.pow(-1, n) * 3 / n, 1, '1+\\frac{3(-1)^n}{n}'],
      c: [n => Math.pow(1 + 1 / n, n), Math.E, '\\left(1+\\frac1n\\right)^n'], d: [n => (3 * n + 1) / (n + 2), 3, '\\frac{3n+1}{n+2}'], e: [n => Math.pow(-1, n), NaN, '(-1)^n']
    };
    const on = () => { if (!p) return; const L = S[kind.v][1]; p.setView([-2, N.v + 3], kind.v === 'e' ? [-2, 2] : kind.v === 'd' ? [0, 4.5] : [L - 2.5, L + 2.5]); };
    const kind = UI.select(controls, 'Ketma-ketlik', [['b', '1 + 3(−1)ⁿ/n'], ['a', '1 + 1/n'], ['c', '(1 + 1/n)ⁿ'], ['d', '(3n+1)/(n+2)'], ['e', '(−1)ⁿ']], on);
    const N = UI.slider(controls, 'Hadlar soni', 5, 100, 1, 30, on), eps = UI.slider(controls, 'ε (atrof radiusi)', 0.02, 1.5, 0.02, 0.3, () => p.redraw());
    p = new Plot(stage, {
      x: [-2, 33], y: [-1.5, 3.5], xlabel: 'n', ylabel: 'xₙ',
      draw: q => {
        const [f, L, tx] = S[kind.v], e = eps.v;
        let N0 = 0;
        if (isFinite(L)) {
          for (let n = 1; n <= 100000; n++) { if (Math.abs(f(n) - L) >= e) N0 = n; if (n > 200 && n > N0 * 4) break; }
          q.path([[q.bounds.x[0], L - e], [q.bounds.x[1], L - e], [q.bounds.x[1], L + e], [q.bounds.x[0], L + e]], 'green', 0, null, 0.16);
          q.line(0, 1, L, 'green', 1.6, [7, 5]); q.text(q.bounds.x[1], L, 'a = ' + fmt(L, 3), 'green', -70, -6);
          q.seg(N0 + 0.5, q.bounds.y[0], N0 + 0.5, q.bounds.y[1], 'orange', 1.6, [6, 4]); q.text(N0 + 0.5, q.bounds.y[1], 'N = ' + N0, 'orange', 4, 16);
        }
        for (let n = 1; n <= N.v; n++) q.dot(n, f(n), !isFinite(L) || n > N0 ? 'blue' : 'red', N.v > 60 ? 3 : 4.5);
        tex('x_n=' + tx + (isFinite(L) ? ',\\quad \\lim x_n=' + fmt(L, 5) + ',\\quad \\varepsilon=' + e + '\\Rightarrow N=' + N0 : ',\\quad \\text{limit mavjud emas}'));
      }
    });
    on();
  };

  /* 14. Funksiya limiti */
  VIS[14] = ({ stage, controls, tex }) => {
    let p;
    const S = {
      sinc: [x => Math.sin(x) / x, 0, 1, '\\frac{\\sin x}{x}', [-12, 12], [-0.6, 1.5]],
      frac: [x => (x * x - 4) / (x - 2), 2, 4, '\\frac{x^2-4}{x-2}', [-4, 7], [-1, 8]],
      expm: [x => (Math.exp(x) - 1) / x, 0, 1, '\\frac{e^x-1}{x}', [-4, 3], [-0.5, 4]],
      cos: [x => (1 - Math.cos(x)) / (x * x), 0, 0.5, '\\frac{1-\\cos x}{x^2}', [-10, 10], [-0.2, 0.8]],
      e: [x => Math.pow(1 + x, 1 / x), 0, Math.E, '(1+x)^{1/x}', [-1, 5], [0, 6]]
    };
    const on = () => p && p.redraw();
    const kind = UI.select(controls, 'Limit', [['sinc', 'sin x / x, x→0'], ['frac', '(x²−4)/(x−2), x→2'], ['expm', '(eˣ−1)/x, x→0'], ['cos', '(1−cos x)/x², x→0'], ['e', '(1+x)^(1/x), x→0']], () => { const s = S[kind.v]; p.setView(s[4], s[5]); });
    const h = UI.slider(controls, 'h (nuqtagacha masofa)', 0.001, 3, 0.001, 1.5, on);
    p = new Plot(stage, {
      x: [-12, 12], y: [-0.6, 1.5],
      draw: q => {
        const [f, a, L, tx] = S[kind.v];
        q.fn(f, 'blue', 3);
        q.line(0, 1, L, 'green', 1.4, [6, 5]);
        [[a - h.v, 'red'], [a + h.v, 'orange']].forEach(([x, c]) => {
          const y = f(x);
          q.seg(x, 0, x, y, c, 1.4, [4, 4]); q.seg(x, y, 0, y, c, 1.4, [4, 4]); q.dot(x, y, c);
        });
        q.dot(a, L, 'blue', 6, true);
        q.text(a, L, 'L = ' + fmt(L, 4), 'green', 10, -12);
        tex('f(x)=' + tx + ':\\quad f(' + fmt(a - h.v, 3) + ')=' + fmt(f(a - h.v), 5) + ',\\quad f(' + fmt(a + h.v, 3) + ')=' + fmt(f(a + h.v), 5) + '\\quad\\to ' + fmt(L, 5));
      }
    });
    const an = animate(dt => { const v = h.v * Math.pow(0.25, dt); h.set(Math.max(0.001, v), true); p.redraw(); return v > 0.002; });
    UI.button(row(controls), '▶ h → 0', () => { h.set(2, true); an.stop(); an.start(); });
  };

  /* 15. Uzilish turlari */
  VIS[15] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const kind = UI.select(controls, 'Uzilish turi', [['jump', '1-tur: sakrash'], ['remov', '1-tur: bartaraf etiladigan'], ['inf', '2-tur: cheksiz (asimptota)'], ['osc', '2-tur: tebranuvchi sin(1/x)'], ['slant', 'Asimptotalar: vertikal va og‘ma']], () => { p.reset(); });
    const x0 = UI.slider(controls, 'x₀ (uzilish nuqtasi)', -3, 3, 0.5, 1, on), j = UI.slider(controls, 'Parametr (sakrash / koeffitsiyent)', 0.5, 4, 0.5, 2, on);
    p = new Plot(stage, {
      x: [-7, 7], y: [-6, 7],
      draw: q => {
        const a = x0.v, k = j.v, v = () => q.seg(a, q.bounds.y[0], a, q.bounds.y[1], 'red', 1.6, [7, 5]);
        if (kind.v === 'jump') {
          const L = 0.5 * a + 0.5;
          q.fn(x => 0.5 * x + 0.5, 'blue', 3, null, undefined, a); q.fn(x => 0.5 * x + 0.5 + k, 'blue', 3, null, a);
          q.seg(a, L, a, L + k, 'orange', 2, [4, 4]); q.text(a, L + k / 2, 'sakrash δ = ' + k, 'orange', 8, 4);
          q.dot(a, L, 'blue', 6); q.dot(a, L + k, 'blue', 6, true);
          tex('f(x_0-0)=' + f2(L) + ',\\ f(x_0+0)=' + f2(L + k) + '\\ \\Rightarrow\\ \\text{1-tur uzilish (sakrash)}');
        } else if (kind.v === 'remov') {
          const g = x => (x - a) * (x - a) / k + 1;
          q.fn(g, 'blue', 3); q.dot(a, 1, 'blue', 6, true); q.dot(a, 1 + k, 'red', 6);
          q.text(a, 1 + k, 'f(x₀) = ' + f2(1 + k), 'red');
          tex('f(x_0-0)=f(x_0+0)=1\\ne f(x_0)=' + f2(1 + k) + '\\ \\Rightarrow\\ \\text{bartaraf etiladigan uzilish}');
        } else if (kind.v === 'inf') {
          q.fn(x => k / (x - a), 'blue', 3); v(); q.line(0, 1, 0, 'green', 1.4, [3, 4]);
          q.text(a, q.bounds.y[1], 'x = ' + a, 'red', 6, 16);
          tex('f(x)=\\frac{' + k + '}{x-(' + a + ')}:\\ f(x_0-0)=-\\infty,\\ f(x_0+0)=+\\infty\\ \\Rightarrow\\ \\text{2-tur uzilish}');
        } else if (kind.v === 'osc') {
          q.fn(x => k * Math.sin(1 / (x - a)), 'blue', 1.6); v();
          tex('f(x)=' + k + '\\sin\\frac{1}{x-(' + a + ')}:\\ \\text{bir tomonli limitlar mavjud emas} \\Rightarrow \\text{2-tur uzilish}');
        } else {
          q.fn(x => x / k + 1 / (x - a), 'blue', 3); v(); q.fn(x => x / k, 'green', 1.6, [8, 5]);
          q.text(a, q.bounds.y[1], 'vertikal x = ' + a, 'red', 6, 16); q.text(q.bounds.x[1], q.bounds.x[1] / k, 'og‘ma y = x/' + k, 'green', -100, -8);
          tex('f(x)=\\frac{x}{' + k + '}+\\frac{1}{x-(' + a + ')}:\\quad x=' + a + '\\ \\text{(vertikal)},\\quad y=\\frac{x}{' + k + '}\\ \\text{(og‘ma)}');
        }
      }
    });
  };

  /* funksiya tanlash (16, 17 uchun) */
  function fnInput(c, label, def, on) {
    const d = UI.el('div', 'ctl ctl-input', '<label>' + label + '</label><input type="text" spellcheck="false" aria-label="' + label + '"><span class="err"></span>');
    const i = d.querySelector('input'), err = d.querySelector('.err');
    i.value = def;
    const st = { f: null, ast: null };
    const read = () => {
      try { st.ast = window.ME.parse(i.value); st.f = window.ME.func(st.ast); err.textContent = ''; }
      catch (e) { err.textContent = e.message; }
    };
    i.addEventListener('input', () => { read(); on(); });
    c.appendChild(d); read();
    return st;
  }

  /* 16. Hosila va urinma */
  VIS[16] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const F = fnInput(controls, 'f(x)', 'x^3/4 - x', on);
    const x0 = UI.slider(controls, 'x₀ (urinish nuqtasi)', -4, 4, 0.05, 1, on), h = UI.slider(controls, 'Δx (kesuvchi)', 0.01, 3, 0.01, 2, on);
    p = new Plot(stage, {
      x: [-5, 5], y: [-4, 5],
      draw: q => {
        const f = F.f, a = x0.v, d = h.v, y = f(a), y2 = f(a + d);
        q.fn(f, 'blue', 3);
        const k = window.ME.dnum(f, a), ks = (y2 - y) / d;
        if (!isFinite(y) || !isFinite(k)) { tex('\\text{bu nuqtada hosila mavjud emas}'); return; }
        q.fn(x => y + ks * (x - a), 'orange', 2, [8, 5]);
        q.fn(x => y + k * (x - a), 'red', 2.4);
        q.seg(a, y, a + d, y, 'green', 2); q.seg(a + d, y, a + d, y2, 'green', 2);
        q.text(a + d / 2, y, 'Δx', 'green', -6, 16); q.text(a + d, (y + y2) / 2, 'Δy', 'green', 6, 4);
        q.dot(a, y, 'red', 6); q.dot(a + d, y2, 'orange', 6);
        q.text(a, y, 'M(' + f2(a) + '; ' + f2(y) + ')', 'ink', -80, -12);
        tex('\\frac{\\Delta y}{\\Delta x}=' + fmt(ks, 4) + '\\ \\xrightarrow{\\Delta x\\to0}\\ f\'(' + f2(a) + ')=' + fmt(k, 4) + ',\\quad \\text{urinma: } y=' + fmt(k, 3) + 'x' + (y - k * a < 0 ? '' : '+') + fmt(y - k * a, 3));
      }
    });
    const sec = animate(dt => { const v = h.v * Math.pow(0.3, dt); h.set(Math.max(0.01, v), true); p.redraw(); return v > 0.011; });
    let dir = 1;
    const move = animate(dt => { let v = x0.v + dir * dt * 1.5; if (v > 4 || v < -4) { dir = -dir; v = Math.max(-4, Math.min(4, v)); } x0.set(v, true); p.redraw(); });
    const r = row(controls);
    UI.button(r, '▶ Kesuvchi → urinma', () => { h.set(2.5, true); sec.stop(); sec.start(); });
    UI.button(r, '▶ x₀ ni yurgizish', () => move.running ? move.stop() : (x0.set(x0.v, true), move.start()));
  };

  /* 17. Funksiyani tekshirish */
  VIS[17] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const F = fnInput(controls, 'f(x)', 'x^3 - 3x', on);
    const r = row(controls);
    const d1 = UI.check(r, 'f′(x) grafigi', false, on), d2 = UI.check(r, 'f″(x) grafigi', false, on), mono = UI.check(r, 'O‘sish/kamayish rangi', true, on);
    ['x^3-3x', 'x^4-4x^2', 'x*e^(-x^2/2)', 'x^2/(x^2+1)', 'sin(x)+x/3'].forEach(s => UI.button(r, s, () => { const i = controls.querySelector('input[type=text]'); i.value = s; i.dispatchEvent(new Event('input')); }));
    p = new Plot(stage, {
      x: [-4, 4], y: [-5, 5], height: 420,
      draw: q => {
        const f = F.f, [a, b] = q.bounds.x, ME = window.ME;
        const ex = ME.extrema(f, a, b), inf = ME.inflections(f, a, b);
        if (mono.v) {
          q.fn(x => ME.dnum(f, x) >= 0 ? f(x) : NaN, 'green', 3.2);
          q.fn(x => ME.dnum(f, x) < 0 ? f(x) : NaN, 'orange', 3.2);
        } else q.fn(f, 'blue', 3);
        if (d1.v) q.fn(x => ME.dnum(f, x), 'violet', 1.6, [7, 5]);
        if (d2.v) q.fn(x => ME.d2num(f, x), 'teal', 1.6, [3, 4]);
        ex.forEach(e => { q.dot(e.x, e.y, e.type === 'max' ? 'red' : 'blue', 7); q.text(e.x, e.y, e.type + ' (' + f2(e.x) + '; ' + f2(e.y) + ')', e.type === 'max' ? 'red' : 'blue', -30, e.type === 'max' ? -12 : 22); });
        inf.forEach(e => { q.dot(e.x, e.y, 'violet', 6); q.text(e.x, e.y, 'egilish (' + f2(e.x) + '; ' + f2(e.y) + ')', 'violet', 9, 4); });
        const list = (arr, t) => arr.length ? arr.map(e => '(' + f2(e.x) + ';' + f2(e.y) + ')').join(',\\,') : t;
        tex('{\\color{#e5484d}\\max}: ' + list(ex.filter(e => e.type === 'max'), '-') + '\\quad {\\color{#3b82f6}\\min}: ' + list(ex.filter(e => e.type === 'min'), '-') + '\\quad {\\color{#8b5cf6}\\text{egilish}}: ' + list(inf, '-'));
      }
    });
  };

  /* 18. Boshlang'ich funksiyalar oilasi */
  VIS[18] = ({ stage, controls, tex }) => {
    let p;
    const S = {
      a: [x => x, x => x * x / 2, 'x', '\\frac{x^2}{2}'], b: [Math.cos, Math.sin, '\\cos x', '\\sin x'],
      c: [x => x * x - 1, x => x * x * x / 3 - x, 'x^2-1', '\\frac{x^3}{3}-x'], d: [x => 1 / (1 + x * x), Math.atan, '\\frac{1}{1+x^2}', '\\operatorname{arctg}x'],
      e: [x => x * Math.exp(x), x => (x - 1) * Math.exp(x), 'xe^x', '(x-1)e^x']
    };
    const on = () => p && p.redraw();
    const kind = UI.select(controls, 'f(x)', [['a', 'x'], ['b', 'cos x'], ['c', 'x² − 1'], ['d', '1/(1+x²)'], ['e', 'x·eˣ']], on);
    const C = UI.slider(controls, 'C (o‘zgarmas)', -4, 4, 0.25, 1, on), x0 = UI.slider(controls, 'x₀ (urinma nuqtasi)', -3, 3, 0.1, 1, on);
    p = new Plot(stage, {
      x: [-5, 5], y: [-5, 5],
      draw: q => {
        const [f, F, tf, tF] = S[kind.v];
        for (let c = -4; c <= 4; c++) q.fn(x => F(x) + c, 'muted', 1);
        q.fn(x => F(x) + C.v, 'blue', 3);
        q.fn(f, 'orange', 2, [7, 5]);
        const a = x0.v, y = F(a) + C.v, k = f(a);
        q.seg(a - 1, y - k, a + 1, y + k, 'red', 2.4); q.dot(a, y, 'red'); q.dot(a, k, 'orange');
        q.text(a, y, 'qiyalik = f(x₀) = ' + f2(k), 'red', 8, -10);
        tex('\\int ' + tf + '\\,dx=' + tF + '+C,\\quad C=' + C.v + '\\quad\\text{(punktir: } f, \\text{ uzluksiz: } F+C)');
      }
    });
  };

  /* 19. Integral yig'indilar */
  VIS[19] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const F = fnInput(controls, 'f(x)', 'x^2/4 + 1', on);
    const a = UI.slider(controls, 'a', -5, 5, 0.5, 0, on), b = UI.slider(controls, 'b', -5, 5, 0.5, 4, on), n = UI.slider(controls, 'n (bo‘laklar soni)', 1, 100, 1, 8, on);
    const kind = UI.select(controls, 'Usul', [['mid', 'O‘rta to‘rtburchaklar'], ['left', 'Chap'], ['right', 'O‘ng'], ['trap', 'Trapetsiya']], on);
    p = new Plot(stage, {
      x: [-2, 6], y: [-1, 7],
      draw: q => {
        const f = F.f, A = a.v, B = b.v, N = n.v, h = (B - A) / N;
        let S = 0;
        for (let i = 0; i < N; i++) {
          const x = A + i * h;
          if (kind.v === 'trap') {
            const y1 = f(x), y2 = f(x + h);
            S += (y1 + y2) / 2 * h;
            q.path([[x, 0], [x, y1], [x + h, y2], [x + h, 0], [x, 0]], 'teal', 1, null, 0.22);
          } else {
            const y = f(kind.v === 'left' ? x : kind.v === 'right' ? x + h : x + h / 2);
            S += y * h;
            q.path([[x, 0], [x, y], [x + h, y], [x + h, 0], [x, 0]], y >= 0 ? 'teal' : 'red', 1, null, 0.22);
          }
        }
        q.fn(f, 'blue', 3);
        const exact = window.ME.simpson(f, A, B);
        tex('S_{' + N + '}=' + fmt(S, 5) + ',\\quad \\int_{' + A + '}^{' + B + '}f\\,dx=' + fmt(exact, 5) + ',\\quad \\text{xatolik}=' + fmt(Math.abs(S - exact), 5));
      }
    });
    let t = 1;
    const an = animate(dt => { t += dt * 18; n.set(Math.min(100, Math.round(t)), true); p.redraw(); return t < 100; });
    UI.button(row(controls), '▶ n → ∞', () => { t = 1; an.stop(); an.start(); });
  };

  /* 20. Ikki egri chiziq orasidagi yuza */
  VIS[20] = ({ stage, controls, tex }) => {
    let p;
    const on = () => p && p.redraw();
    const F = fnInput(controls, 'f(x)', '4 - x^2/2', on), H = fnInput(controls, 'g(x)', 'x^2/4 - 1', on);
    const a = UI.slider(controls, 'a (chap chegara)', -5, 5, 0.1, -2, on), b = UI.slider(controls, 'b (o‘ng chegara)', -5, 5, 0.1, 2, on);
    p = new Plot(stage, {
      x: [-5, 5], y: [-3, 6],
      draw: q => {
        const f = F.f, g = H.f, A = a.v, B = b.v;
        q.between(f, g, A, B, 'violet');
        q.fn(f, 'blue', 3); q.fn(g, 'orange', 3);
        [A, B].forEach((x, i) => { q.seg(x, q.bounds.y[0], x, q.bounds.y[1], 'muted', 1.2, [6, 5]); q.text(x, 0, i ? 'b' : 'a', 'ink', 4, 16); });
        window.ME.roots(x => f(x) - g(x), ...q.bounds.x).forEach(x => q.dot(x, f(x), 'red'));
        const lo = Math.min(A, B), hi = Math.max(A, B);
        const S = window.ME.simpson(x => Math.abs(f(x) - g(x)), lo, hi);
        const V = Math.PI * window.ME.simpson(x => f(x) * f(x), lo, hi);
        tex('S=\\int_{' + f2(lo) + '}^{' + f2(hi) + '}|f-g|\\,dx=' + fmt(S, 4) + ',\\qquad V_x[f]=\\pi\\int f^2dx=' + fmt(V, 4));
      }
    });
  };

  /* 21. Ko'p o'zgaruvchili funksiya */
  VIS[21] = ({ stage, controls, tex }) => {
    let g;
    const S = {
      a: [(x, y) => (x * x + y * y) / 4, (x, y) => [x / 2, y / 2], 'z=\\frac{x^2+y^2}{4}'],
      b: [(x, y) => (x * x - y * y) / 4, (x, y) => [x / 2, -y / 2], 'z=\\frac{x^2-y^2}{4}'],
      c: [(x, y) => Math.sin(x) * Math.cos(y), (x, y) => [Math.cos(x) * Math.cos(y), -Math.sin(x) * Math.sin(y)], 'z=\\sin x\\cos y'],
      d: [(x, y) => 3 * Math.exp(-(x * x + y * y) / 4), (x, y) => { const z = 3 * Math.exp(-(x * x + y * y) / 4); return [-x * z / 2, -y * z / 2]; }, 'z=3e^{-(x^2+y^2)/4}']
    };
    const on = () => {
      if (!g) return;
      const [f, gr, tx] = S[kind.v], a = x0.v, b = y0.v, z = f(a, b), [p, q] = gr(a, b);
      const xs = [], ys = [];
      for (let i = -15; i <= 15; i++) { xs.push(i / 5); ys.push(i / 5); }
      g.draw([
        surface((x, y) => [x, y, f(x, y)], [-3, 3], [-3, 3], 40, 40, null, 0.85),
        surface((u, v) => [a + u, b + v, z + p * u + q * v], [-1, 1], [-1, 1], 4, 4, 'red', 0.55),
        line3d(xs.map(x => [x, b, f(x, b)]), 'ink', 5), line3d(ys.map(y => [a, y, f(a, y)]), 'violet', 5),
        points3d([[a, b, z]], 'red', 6)
      ]);
      tex(tx + ',\\quad z\'_x=' + f2(p) + ',\\ z\'_y=' + f2(q) + ',\\quad \\nabla z=(' + f2(p) + ';' + f2(q) + '),\\quad z_{urinma}=' + f2(z) + '+' + f2(p) + '(x-' + a + ')+(' + f2(q) + ')(y-(' + b + '))');
    };
    const kind = UI.select(controls, 'Sirt', [['a', 'Paraboloid'], ['b', 'Egar'], ['c', 'sin x · cos y'], ['d', 'Gauss tepaligi']], on);
    const x0 = UI.slider(controls, 'x₀', -2.5, 2.5, 0.1, 1, on), y0 = UI.slider(controls, 'y₀', -2.5, 2.5, 0.1, -1, on);
    g = plot3d(stage);
    on();
  };

  /* 22. Yo'nalishlar maydoni */
  VIS[22] = ({ stage, controls, tex }) => {
    let p, pt = [0, 1];
    const S = {
      a: [(x, y) => x - y, "y'=x-y", 'y=x-1+Ce^{-x}'], b: [(x, y) => y, "y'=y", 'y=Ce^x'], c: [(x, y) => -x / y, "y'=-\\dfrac{x}{y}", 'x^2+y^2=C'],
      d: [(x, y) => x * y / 2, "y'=\\dfrac{xy}{2}", 'y=Ce^{x^2/4}'], e: [(x, y) => y * (1 - y / 3), "y'=y\\left(1-\\dfrac y3\\right)", 'y=\\dfrac{3}{1+Ce^{-x}}']
    };
    const on = () => p && p.redraw();
    const kind = UI.select(controls, 'Tenglama', [['a', "y' = x − y"], ['b', "y' = y"], ['c', "y' = −x/y"], ['d', "y' = xy/2"], ['e', "y' = y(1 − y/3)"]], on);
    const r = row(controls);
    const fam = UI.check(r, 'Integral egri chiziqlar oilasi', true, on);
    r.appendChild(UI.el('span', 'hint', 'Grafikni bosing: shu nuqtadan o‘tuvchi yechim chiziladi'));
    function curve(f, x0, y0) { // RK4, ikki tomonga
      const run = dir => {
        const out = [[x0, y0]];
        let x = x0, y = y0;
        for (let i = 0; i < 900; i++) {
          let k = f(x, y);
          if (!isFinite(k)) break;
          const h = dir * 0.03 / Math.sqrt(1 + k * k);
          const k2 = f(x + h / 2, y + h * k / 2), k3 = f(x + h / 2, y + h * k2 / 2), k4 = f(x + h, y + h * k3);
          const ny = y + h * (k + 2 * k2 + 2 * k3 + k4) / 6;
          if (!isFinite(ny) || Math.abs(ny) > 20 || Math.abs(x) > 10 || Math.abs(k) > 60) break;
          x += h; y = ny; out.push([x, y]);
        }
        return out;
      };
      return run(-1).reverse().concat(run(1));
    }
    p = new Plot(stage, {
      x: [-6, 6], y: [-4.5, 4.5], equal: true, height: 440,
      ondrag(x, y) { pt = [x, y]; on(); return true; },
      draw: q => {
        const [f, eq, sol] = S[kind.v], [x1, x2] = q.bounds.x, [y1, y2] = q.bounds.y, st = (x2 - x1) / 26, L = st * 0.32;
        for (let x = Math.ceil(x1 / st) * st; x <= x2; x += st) for (let y = Math.ceil(y1 / st) * st; y <= y2; y += st) {
          const k = f(x, y);
          if (Number.isNaN(k)) continue;
          const t = Math.atan(k);
          q.seg(x - L * Math.cos(t), y - L * Math.sin(t), x + L * Math.cos(t), y + L * Math.sin(t), 'muted', 1.2);
        }
        if (fam.v) for (let i = -3; i <= 3; i++) q.path(curve(f, kind.v === 'c' ? i * 1.2 + 4.2 : 0, kind.v === 'c' ? 0.01 : i + 0.01), 'teal', 1.4);
        q.path(curve(f, pt[0], Math.abs(pt[1]) < 0.01 && kind.v === 'c' ? 0.01 : pt[1]), 'red', 3);
        q.dot(pt[0], pt[1], 'red', 6); q.text(pt[0], pt[1], '(' + f2(pt[0]) + '; ' + f2(pt[1]) + ')', 'red', 10, -8);
        tex(eq + ',\\qquad \\text{umumiy yechim: } ' + sol);
      }
    });
  };

  /* 23. Qismiy yig'indilar */
  VIS[23] = ({ stage, controls, tex }) => {
    let p;
    const S = {
      geo: [n => Math.pow(0.5, n - 1), 2, '\\sum\\left(\\tfrac12\\right)^{n-1}'], harm: [n => 1 / n, Infinity, '\\sum\\frac1n'], sq: [n => 1 / (n * n), Math.PI * Math.PI / 6, '\\sum\\frac1{n^2}'],
      alt: [n => (n % 2 ? 1 : -1) / n, Math.LN2, '\\sum\\frac{(-1)^{n+1}}{n}'], nn: [n => n / Math.pow(2, n), 2, '\\sum\\frac{n}{2^n}']
    };
    const on = () => {
      if (!p) return;
      const [u, L] = S[kind.v];
      let s = 0, hi = 0;
      for (let n = 1; n <= N.v; n++) { s += u(n); hi = Math.max(hi, s); }
      hi = Math.max(hi, isFinite(L) ? L : 0);
      p.setView([-1.5, N.v + 2], [-0.18 * hi - 0.1, hi * 1.18 + 0.1]);
    };
    const kind = UI.select(controls, 'Qator', [['sq', 'Σ 1/n²'], ['geo', 'Σ (1/2)ⁿ⁻¹'], ['harm', 'Σ 1/n (garmonik)'], ['alt', 'Σ (−1)ⁿ⁺¹/n'], ['nn', 'Σ n/2ⁿ']], on);
    const N = UI.slider(controls, 'N (hadlar soni)', 3, 80, 1, 20, on);
    p = new Plot(stage, {
      x: [-1, 22], y: [-0.3, 2], xlabel: 'n', ylabel: 'Sₙ',
      draw: q => {
        const [u, L, tx] = S[kind.v];
        let s = 0;
        const pts = [];
        for (let n = 1; n <= N.v; n++) {
          const t = u(n); s += t;
          q.path([[n - 0.3, 0], [n - 0.3, t], [n + 0.3, t], [n + 0.3, 0]], 'orange', 0, null, 0.55);
          pts.push([n, s]);
        }
        q.path(pts, 'blue', 2);
        pts.forEach(c => q.dot(c[0], c[1], 'blue', N.v > 50 ? 2.5 : 4));
        if (isFinite(L)) { q.line(0, 1, L, 'green', 1.6, [8, 5]); q.text(q.bounds.x[1], L, 'S = ' + fmt(L, 4), 'green', -80, -6); }
        tex(tx + ':\\quad S_{' + N.v + '}=' + fmt(s, 6) + (isFinite(L) ? ',\\quad S=' + fmt(L, 6) + ',\\quad |S-S_N|=' + fmt(Math.abs(L - s), 6) : ',\\quad \\text{uzoqlashadi (}S_n\\to\\infty)'));
      }
    });
    on();
  };

  /* 24. Teylor qatori */
  VIS[24] = ({ stage, controls, tex }) => {
    let p;
    const fact = n => n <= 1 ? 1 : n * fact(n - 1);
    const S = {
      sin: [Math.sin, k => k % 2 ? (k % 4 === 1 ? 1 : -1) / fact(k) : 0, '\\sin x'],
      exp: [Math.exp, k => 1 / fact(k), 'e^x'],
      cos: [Math.cos, k => k % 2 ? 0 : (k % 4 === 0 ? 1 : -1) / fact(k), '\\cos x'],
      ln: [x => Math.log(1 + x), k => k ? (k % 2 ? 1 : -1) / k : 0, '\\ln(1+x)'],
      geo: [x => 1 / (1 - x), () => 1, '\\frac{1}{1-x}']
    };
    const on = () => p && p.redraw();
    const kind = UI.select(controls, 'f(x)', [['sin', 'sin x'], ['exp', 'eˣ'], ['cos', 'cos x'], ['ln', 'ln(1+x)'], ['geo', '1/(1−x)']], on);
    const n = UI.slider(controls, 'n (ko‘phad darajasi)', 1, 15, 1, 3, on);
    const r = row(controls);
    const all = UI.check(r, 'n = 1, 3, 5, 7 ni birga ko‘rsatish', false, on);
    const P = (c, N) => x => { let s = 0, pw = 1; for (let k = 0; k <= N; k++) { s += c(k) * pw; pw *= x; } return s; };
    p = new Plot(stage, {
      x: [-8, 8], y: [-4, 5], height: 420,
      draw: q => {
        const [f, c, tx] = S[kind.v];
        q.fn(f, 'ink', 3.2);
        if (all.v) [[1, 'green'], [3, 'orange'], [5, 'violet'], [7, 'red']].forEach(([N, col], i) => { q.fn(P(c, N), col, 2); q.text(q.bounds.x[0], q.bounds.y[1], 'n = ' + N, col, 10 + i * 56, 20); });
        else q.fn(P(c, n.v), 'red', 2.4);
        const N = all.v ? 7 : n.v, terms = [];
        for (let k = 0; k <= N; k++) {
          const v = c(k);
          if (!v) continue;
          const den = Math.round(1 / Math.abs(v));
          const x = k === 0 ? '' : k === 1 ? 'x' : 'x^{' + k + '}';
          terms.push((v < 0 ? '-' : terms.length ? '+' : '') + (den === 1 ? x || '1' : '\\frac{' + (x || '1') + '}{' + den + '}'));
        }
        tex(tx + '\\approx ' + (terms.join('') || '0') + '\\qquad |f(1/2)-P_{' + N + '}|=' + Math.abs(f(0.5) - P(c, N)(0.5)).toExponential(2));
      }
    });
    let t = 1;
    const an = animate(dt => { t += dt * 3; n.set(Math.min(15, Math.floor(t)), true); p.redraw(); return t < 15; });
    UI.button(r, '▶ Yaqinlashishni ko‘rsatish', () => { t = 1; an.stop(); an.start(); });
  };
})();
