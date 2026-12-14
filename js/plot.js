/* Canvas 2D grafik mexanizmi, boshqaruv elementlari va 3D (Plotly) yordamchilari */
(function () {
  'use strict';

  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const COLORS = { blue: '--c1', red: '--c2', green: '--c3', orange: '--c4', violet: '--c5', teal: '--c6', ink: '--ink', muted: '--muted' };
  const color = c => COLORS[c] ? css(COLORS[c]) : c;

  const live = new Set(); // sahifa almashganda tozalash uchun
  function cleanup() { live.forEach(o => o.destroy()); live.clear(); }
  const register = o => { live.add(o); return o; };
  const redrawAll = () => live.forEach(o => o.redraw && o.redraw());

  class Plot {
    /* opts: {x:[min,max], y:[min,max], height, equal, draw(p), interactive} */
    constructor(host, opts) {
      this.opts = Object.assign({ x: [-10, 10], y: [-7, 7], height: 380, equal: false, interactive: true }, opts);
      this.wrap = document.createElement('div');
      this.wrap.className = 'plot-wrap';
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'plot-canvas';
      this.canvas.setAttribute('role', 'img');
      this.canvas.setAttribute('aria-label', this.opts.label || 'Interaktiv grafik');
      this.canvas.style.height = this.opts.height + 'px';
      this.wrap.appendChild(this.canvas);
      if (this.opts.interactive) {
        const bar = document.createElement('div');
        bar.className = 'plot-tools';
        [['+', () => this.zoom(0.8), 'Yaqinlashtirish'], ['−', () => this.zoom(1.25), 'Uzoqlashtirish'], ['⟲', () => this.reset(), 'Asl holatga qaytarish']].forEach(([t, f, title]) => {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = t; b.title = title; b.onclick = f;
          bar.appendChild(b);
        });
        this.wrap.appendChild(bar);
        this.coord = document.createElement('div');
        this.coord.className = 'plot-coord';
        this.wrap.appendChild(this.coord);
      }
      host.appendChild(this.wrap);
      this.ctx = this.canvas.getContext('2d');
      this.view = { x: this.opts.x.slice(), y: this.opts.y.slice() };
      this.bind();
      this.ro = new ResizeObserver(() => this.redraw());
      this.ro.observe(this.canvas);
      register(this);
      this.redraw();
    }
    destroy() { this.ro.disconnect(); this.dead = true; }
    reset() { this.view = { x: this.opts.x.slice(), y: this.opts.y.slice() }; this.redraw(); this.opts.onview && this.opts.onview(); }
    setView(x, y) { this.opts.x = x.slice(); this.opts.y = y.slice(); this.view = { x: x.slice(), y: y.slice() }; this.redraw(); }
    zoom(k, cx, cy) {
      const { x, y } = this.bounds || this.view;
      if (cx === undefined) { cx = (x[0] + x[1]) / 2; cy = (y[0] + y[1]) / 2; }
      const w = (x[1] - x[0]) * k;
      if (w > 4000 || w < 0.01) return;
      this.view = { x: [cx + (x[0] - cx) * k, cx + (x[1] - cx) * k], y: [cy + (y[0] - cy) * k, cy + (y[1] - cy) * k] };
      this.redraw();
      this.opts.onview && this.opts.onview();
    }
    bind() {
      if (!this.opts.interactive) return;
      const c = this.canvas;
      let drag = null;
      c.addEventListener('pointerdown', e => {
        const p = this.evt(e);
        if (this.opts.ondrag && this.opts.ondrag(p.x, p.y, 'start', this)) drag = { custom: true };
        else drag = { px: e.clientX, py: e.clientY, view: this.bounds };
        c.setPointerCapture(e.pointerId);
      });
      c.addEventListener('pointermove', e => {
        const p = this.evt(e);
        this.coord.textContent = 'x: ' + p.x.toFixed(2) + '  y: ' + p.y.toFixed(2);
        if (!drag) return;
        if (drag.custom) { this.opts.ondrag(p.x, p.y, 'move', this); return; }
        const dx = (e.clientX - drag.px) / this.w * (drag.view.x[1] - drag.view.x[0]);
        const dy = (e.clientY - drag.py) / this.h * (drag.view.y[1] - drag.view.y[0]);
        this.view = { x: [drag.view.x[0] - dx, drag.view.x[1] - dx], y: [drag.view.y[0] + dy, drag.view.y[1] + dy] };
        this.redraw();
      });
      const end = () => { if (drag && !drag.custom) this.opts.onview && this.opts.onview(); drag = null; };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
      c.addEventListener('wheel', e => {
        if (!e.ctrlKey && !e.shiftKey) return; // oddiy aylantirish sahifani suradi
        e.preventDefault();
        const p = this.evt(e);
        this.zoom((e.deltaY || e.deltaX) > 0 ? 1.12 : 0.89, p.x, p.y);
      }, { passive: false });
      c.title = 'Surish: sichqoncha bilan torting. Masshtab: Ctrl + g‘ildirak';
    }
    evt(e) {
      const r = this.canvas.getBoundingClientRect();
      return { x: this.ix(e.clientX - r.left), y: this.iy(e.clientY - r.top) };
    }
    X(x) { return (x - this.bounds.x[0]) / (this.bounds.x[1] - this.bounds.x[0]) * this.w; }
    Y(y) { return this.h - (y - this.bounds.y[0]) / (this.bounds.y[1] - this.bounds.y[0]) * this.h; }
    ix(px) { return this.bounds.x[0] + px / this.w * (this.bounds.x[1] - this.bounds.x[0]); }
    iy(py) { return this.bounds.y[0] + (this.h - py) / this.h * (this.bounds.y[1] - this.bounds.y[0]); }

    redraw() {
      if (this.dead) return;
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      if (!w || !h) return;
      const dpr = window.devicePixelRatio || 1;
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      }
      this.w = w; this.h = h;
      const b = { x: this.view.x.slice(), y: this.view.y.slice() };
      if (this.opts.equal) { // ikkala o'qda bir xil masshtab
        const sx = (b.x[1] - b.x[0]) / w, sy = (b.y[1] - b.y[0]) / h, s = Math.max(sx, sy);
        const cx = (b.x[0] + b.x[1]) / 2, cy = (b.y[0] + b.y[1]) / 2;
        b.x = [cx - s * w / 2, cx + s * w / 2]; b.y = [cy - s * h / 2, cy + s * h / 2];
      }
      this.bounds = b;
      const g = this.ctx;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      this.grid();
      try { this.opts.draw && this.opts.draw(this); } catch (e) { console.error(e); }
    }
    step(span, px) {
      const raw = span / Math.max(2, px / 70), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
      return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
    }
    grid() {
      const g = this.ctx, { x, y } = this.bounds;
      const sx = this.step(x[1] - x[0], this.w), sy = this.step(y[1] - y[0], this.h);
      const lab = v => String(parseFloat(v.toPrecision(10)));
      g.lineWidth = 1; g.strokeStyle = css('--grid'); g.beginPath();
      for (let i = Math.ceil(x[0] / sx); i * sx <= x[1]; i++) { const px = Math.round(this.X(i * sx)) + 0.5; g.moveTo(px, 0); g.lineTo(px, this.h); }
      for (let i = Math.ceil(y[0] / sy); i * sy <= y[1]; i++) { const py = Math.round(this.Y(i * sy)) + 0.5; g.moveTo(0, py); g.lineTo(this.w, py); }
      g.stroke();
      const ax = Math.min(this.h - 1, Math.max(1, this.Y(0))), ay = Math.min(this.w - 1, Math.max(1, this.X(0)));
      g.strokeStyle = css('--axis'); g.lineWidth = 1.4; g.beginPath();
      g.moveTo(0, ax); g.lineTo(this.w, ax); g.moveTo(ay, 0); g.lineTo(ay, this.h); g.stroke();
      g.fillStyle = css('--muted'); g.font = '11px system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'top';
      for (let i = Math.ceil(x[0] / sx); i * sx <= x[1]; i++) if (i) g.fillText(lab(i * sx), this.X(i * sx), Math.min(ax + 4, this.h - 14));
      g.textAlign = 'right'; g.textBaseline = 'middle';
      for (let i = Math.ceil(y[0] / sy); i * sy <= y[1]; i++) if (i) g.fillText(lab(i * sy), Math.max(ay - 5, 26), this.Y(i * sy));
      g.font = 'italic 13px Georgia, serif';
      g.fillText(this.opts.xlabel || 'x', this.w - 6, Math.max(10, ax - 10));
      g.textAlign = 'left'; g.fillText(this.opts.ylabel || 'y', Math.min(ay + 7, this.w - 14), 10);
    }
    style(c, width = 2, dash) {
      const g = this.ctx;
      g.strokeStyle = color(c); g.fillStyle = color(c); g.lineWidth = width; g.setLineDash(dash || []);
      g.lineJoin = 'round'; g.lineCap = 'round';
    }
    clampY(py) { return Math.max(-this.h, Math.min(2 * this.h, py)); }
    fn(f, c = 'blue', width = 2.4, dash, from, to) {
      const g = this.ctx;
      this.style(c, width, dash);
      g.beginPath();
      let pen = false, prev = null;
      const a = from === undefined ? 0 : Math.max(0, this.X(from)), b = to === undefined ? this.w : Math.min(this.w, this.X(to));
      for (let px = a; px <= b + 0.001; px += 0.75) {
        const y = f(this.ix(px));
        if (!Number.isFinite(y)) { pen = false; prev = null; continue; }
        const py = this.Y(y);
        // asimptota bo'ylab sakrashni ulamaslik
        if (prev !== null && Math.abs(py - prev) > this.h * 0.7) {
          const mid = f(this.ix(px - 0.375)), pm = this.Y(mid);
          if (!Number.isFinite(mid) || pm < Math.min(py, prev) - 1 || pm > Math.max(py, prev) + 1 || Math.abs(pm - (py + prev) / 2) > Math.abs(py - prev) * 0.4) pen = false;
        }
        if (pen) g.lineTo(px, this.clampY(py)); else g.moveTo(px, this.clampY(py));
        pen = true; prev = py;
      }
      g.stroke(); g.setLineDash([]);
    }
    path(pts, c = 'blue', width = 2.4, dash, fill) {
      const g = this.ctx;
      this.style(c, width, dash);
      g.beginPath();
      let pen = false;
      for (const p of pts) {
        if (!p || !isFinite(p[0]) || !isFinite(p[1])) { pen = false; continue; }
        if (pen) g.lineTo(this.X(p[0]), this.clampY(this.Y(p[1]))); else g.moveTo(this.X(p[0]), this.clampY(this.Y(p[1])));
        pen = true;
      }
      if (fill) { g.closePath(); g.globalAlpha = fill; g.fill(); g.globalAlpha = 1; }
      if (width) g.stroke();
      g.setLineDash([]);
    }
    seg(x1, y1, x2, y2, c, width, dash) { this.path([[x1, y1], [x2, y2]], c, width, dash); }
    /* ax + by = c to'g'ri chizig'i */
    line(a, b, c, col, width = 2.4, dash) {
      const { x, y } = this.bounds;
      if (Math.abs(b) > 1e-12) this.seg(x[0], (c - a * x[0]) / b, x[1], (c - a * x[1]) / b, col, width, dash);
      else if (Math.abs(a) > 1e-12) this.seg(c / a, y[0], c / a, y[1], col, width, dash);
    }
    arrow(x1, y1, x2, y2, c = 'blue', label, width = 2.6, dash) {
      const g = this.ctx, X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2);
      const len = Math.hypot(X2 - X1, Y2 - Y1);
      this.seg(x1, y1, x2, y2, c, width, dash);
      if (len > 4) {
        const t = Math.atan2(Y2 - Y1, X2 - X1), s = Math.min(11, len / 2);
        g.beginPath(); g.moveTo(X2, Y2);
        g.lineTo(X2 - s * Math.cos(t - 0.45), Y2 - s * Math.sin(t - 0.45));
        g.lineTo(X2 - s * Math.cos(t + 0.45), Y2 - s * Math.sin(t + 0.45));
        g.closePath(); g.fill();
      }
      if (label) this.text(x2, y2, label, c, 8, -8);
    }
    dot(x, y, c = 'red', r = 5, hollow) {
      if (!isFinite(x) || !isFinite(y)) return;
      const g = this.ctx;
      this.style(c, 2);
      g.beginPath(); g.arc(this.X(x), this.Y(y), r, 0, Math.PI * 2);
      if (hollow) { g.fillStyle = css('--panel'); g.fill(); g.stroke(); }
      else { g.fill(); g.strokeStyle = css('--panel'); g.lineWidth = 1.5; g.stroke(); }
    }
    text(x, y, s, c = 'ink', dx = 6, dy = -6, size = 13) {
      const g = this.ctx;
      g.font = '600 ' + size + 'px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      const w = g.measureText(s).width;
      const px = Math.max(2, Math.min(this.w - w - 2, this.X(x) + dx)), py = Math.max(size, Math.min(this.h - 3, this.Y(y) + dy));
      g.lineWidth = 3; g.strokeStyle = css('--panel'); g.strokeText(s, px, py);
      g.fillStyle = color(c); g.fillText(s, px, py);
    }
    circle(x, y, r, c, width = 2, dash, fill) {
      const pts = [];
      for (let i = 0; i <= 180; i++) { const t = i / 180 * 2 * Math.PI; pts.push([x + r * Math.cos(t), y + r * Math.sin(t)]); }
      this.path(pts, c, width, dash, fill);
    }
    arc(x, y, rPx, t0, t1, c, label) {
      const g = this.ctx;
      this.style(c, 2);
      g.beginPath(); g.arc(this.X(x), this.Y(y), rPx, -t0, -t1, t1 > t0); g.stroke();
      if (label) {
        const m = (t0 + t1) / 2;
        this.text(x, y, label, c, (rPx + 8) * Math.cos(m) - 6, -(rPx + 8) * Math.sin(m) + 4);
      }
    }
    /* f va g orasini bo'yash */
    between(f, g2, a, b, c = 'blue', alpha = 0.22, hatch = true) {
      const n = 240, top = [], bot = [];
      for (let i = 0; i <= n; i++) {
        const x = a + (b - a) * i / n;
        const u = f(x), v = g2(x);
        if (!isFinite(u) || !isFinite(v)) continue;
        top.push([x, u]); bot.push([x, v]);
      }
      if (top.length < 2) return;
      this.path(top.concat(bot.reverse()), c, 0, null, alpha);
      if (!hatch) return;
      const lo = this.X(Math.min(a, b)), hi = this.X(Math.max(a, b));
      this.ctx.globalAlpha = 0.45;
      for (let px = lo + 6; px < hi; px += 9) {
        const x = this.ix(px), u = f(x), v = g2(x);
        if (isFinite(u) && isFinite(v)) this.seg(x, u, x, v, c, 1);
      }
      this.ctx.globalAlpha = 1;
    }
  }

  /* ---------------- Boshqaruv elementlari ---------------- */
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  let uid = 0;
  const UI = {
    el,
    slider(host, label, min, max, step, value, onInput) {
      const id = 'ctl' + (++uid);
      const row = el('div', 'ctl');
      row.innerHTML = '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"><output>' + value + '</output>';
      const inp = row.querySelector('input'), out = row.querySelector('output');
      const api = {
        get v() { return parseFloat(inp.value); },
        set(x, silent) { inp.value = x; out.textContent = parseFloat((+inp.value).toFixed(3)); if (!silent) onInput && onInput(); }
      };
      inp.addEventListener('input', () => { out.textContent = parseFloat((+inp.value).toFixed(3)); onInput && onInput(); });
      host.appendChild(row);
      return api;
    },
    select(host, label, options, onChange) {
      const id = 'ctl' + (++uid);
      const row = el('div', 'ctl ctl-select');
      row.innerHTML = '<label for="' + id + '">' + label + '</label><select id="' + id + '">' + options.map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select>';
      const s = row.querySelector('select');
      s.addEventListener('change', () => onChange && onChange());
      host.appendChild(row);
      return { get v() { return s.value; }, set(x) { s.value = x; onChange && onChange(); } };
    },
    button(host, text, fn, cls = 'btn btn-soft') {
      const b = el('button', cls, text);
      b.type = 'button'; b.onclick = fn;
      host.appendChild(b);
      return b;
    },
    check(host, label, checked, onChange) {
      const l = el('label', 'check', '<input type="checkbox"' + (checked ? ' checked' : '') + '> <span>' + label + '</span>');
      const i = l.querySelector('input');
      i.addEventListener('change', () => onChange && onChange());
      host.appendChild(l);
      return { get v() { return i.checked; } };
    }
  };

  /* Animatsiya sikli (sahifa yopilganda to'xtaydi) */
  function animate(step) {
    let id = 0, last = null;
    const o = {
      running: false,
      start() {
        if (o.running) return;
        o.running = true; last = null;
        const tick = t => {
          if (!o.running) return;
          const dt = last === null ? 0 : Math.min(0.05, (t - last) / 1000);
          last = t;
          if (step(dt) === false) { o.running = false; return; }
          id = requestAnimationFrame(tick);
        };
        id = requestAnimationFrame(tick);
      },
      stop() { o.running = false; cancelAnimationFrame(id); },
      destroy() { o.stop(); }
    };
    return register(o);
  }

  /* ---------------- 3D (Plotly) ---------------- */
  function plot3d(host, height = 440) {
    const div = el('div', 'plot-wrap plot3d');
    div.style.height = height + 'px';
    host.appendChild(div);
    let traces = null, extra = null;
    const api = {
      draw(t, scene) {
        traces = t; extra = scene;
        if (!window.Plotly) { div.innerHTML = '<p class="note">3D grafik uchun Plotly.js yuklanmadi. Internet aloqasini tekshiring.</p>'; return; }
        const ax = { gridcolor: css('--grid'), zerolinecolor: css('--axis'), color: css('--muted'), showbackground: false };
        window.Plotly.react(div, t, {
          margin: { l: 0, r: 0, t: 0, b: 0 }, height, paper_bgcolor: 'rgba(0,0,0,0)', font: { color: css('--ink') }, showlegend: false,
          scene: Object.assign({ xaxis: Object.assign({ title: { text: 'x' } }, ax), yaxis: Object.assign({ title: { text: 'y' } }, ax), zaxis: Object.assign({ title: { text: 'z' } }, ax), aspectmode: 'cube' }, scene || {}),
          uirevision: 'keep'
        }, { displaylogo: false, responsive: true });
      },
      redraw() { if (traces) api.draw(traces, extra); },
      destroy() { if (window.Plotly) window.Plotly.purge(div); }
    };
    return register(api);
  }
  /* parametrik sirt */
  function surface(fx, u, v, nu = 40, nv = 30, col, opacity = 0.9) {
    const X = [], Y = [], Z = [];
    for (let i = 0; i <= nu; i++) {
      const rx = [], ry = [], rz = [];
      for (let j = 0; j <= nv; j++) {
        const p = fx(u[0] + (u[1] - u[0]) * i / nu, v[0] + (v[1] - v[0]) * j / nv);
        rx.push(p[0]); ry.push(p[1]); rz.push(p[2]);
      }
      X.push(rx); Y.push(ry); Z.push(rz);
    }
    const s = { type: 'surface', x: X, y: Y, z: Z, showscale: false, opacity };
    if (col) { const c = color(col); s.colorscale = [[0, c], [1, c]]; } else s.colorscale = [[0, css('--c1')], [0.5, css('--c6')], [1, css('--c4')]];
    return s;
  }
  const line3d = (pts, col, width = 6) => ({ type: 'scatter3d', mode: 'lines', x: pts.map(p => p[0]), y: pts.map(p => p[1]), z: pts.map(p => p[2]), line: { color: color(col), width } });
  const points3d = (pts, col, size = 5) => ({ type: 'scatter3d', mode: 'markers', x: pts.map(p => p[0]), y: pts.map(p => p[1]), z: pts.map(p => p[2]), marker: { color: color(col), size } });

  window.G = { Plot, UI, animate, cleanup, redrawAll, color, css, plot3d, surface, line3d, points3d, register };
})();
