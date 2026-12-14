/* Matematik dvigatel: parser, hisoblash, hosila, integral, limit, kasrlar */
(function () {
  'use strict';

  /* ---------------- Sonlarni formatlash ---------------- */
  function fmt(v, d = 4) {
    if (v === Infinity) return '∞';
    if (v === -Infinity) return '−∞';
    if (!isFinite(v)) return 'aniqlanmagan';
    if (Math.abs(v) < 1e-10) return '0';
    const r = Math.round(v);
    if (Math.abs(v - r) < 1e-9) return String(r);
    if (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4) return v.toExponential(3);
    return String(parseFloat(v.toFixed(d)));
  }

  /* Ratsional yaqinlashtirish: 0.3333333 -> \frac{1}{3} */
  function texNum(v) {
    if (v === Infinity) return '\\infty';
    if (v === -Infinity) return '-\\infty';
    if (!isFinite(v)) return '\\text{aniqlanmagan}';
    if (Math.abs(v) < 1e-12) return '0';
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    for (let q = 2; q <= 64; q++) {
      const p = v * q;
      if (Math.abs(p - Math.round(p)) < 1e-9) {
        return (v < 0 ? '-' : '') + '\\frac{' + Math.abs(Math.round(p)) + '}{' + q + '}';
      }
    }
    const k = v / Math.PI;
    for (let q = 1; q <= 12; q++) {
      const p = Math.round(k * q);
      if (p !== 0 && Math.abs(k * q - p) < 1e-9) {
        const top = (Math.abs(p) === 1 ? '' : Math.abs(p)) + '\\pi';
        return (p < 0 ? '-' : '') + (q === 1 ? top : '\\frac{' + top + '}{' + q + '}');
      }
    }
    return fmt(v, 6);
  }

  /* ---------------- Kasr (aniq arifmetika) ---------------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  class Frac {
    constructor(n, d = 1) {
      if (d === 0) throw new Error('Nolga bo‘lish');
      if (d < 0) { n = -n; d = -d; }
      const g = gcd(n, d);
      this.n = n / g; this.d = d / g;
    }
    static from(x) {
      if (x instanceof Frac) return x;
      const s = String(x).trim().replace(',', '.');
      let m;
      if ((m = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/))) return new Frac(+m[1], +m[2]);
      if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) {
        const dec = (s.split('.')[1] || '').length;
        const p = Math.pow(10, dec);
        return new Frac(Math.round(+s * p), p);
      }
      if (s === '') return new Frac(0);
      throw new Error('Noto‘g‘ri son: ' + s);
    }
    add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { return new Frac(this.n * o.d, this.d * o.n); }
    neg() { return new Frac(-this.n, this.d); }
    isZero() { return this.n === 0; }
    val() { return this.n / this.d; }
    tex() { return this.d === 1 ? String(this.n) : (this.n < 0 ? '-' : '') + '\\frac{' + Math.abs(this.n) + '}{' + this.d + '}'; }
    /* manfiy sonlarni qavsga olish */
    ptex() { return this.n < 0 ? '\\left(' + this.tex() + '\\right)' : this.tex(); }
  }

  /* ---------------- AST ---------------- */
  const N = v => ({ t: 'num', v });
  const V = n => ({ t: 'var', n });
  const C = n => ({ t: 'const', n });
  const O = (op, a, b) => ({ t: 'op', op, a, b });
  const F = (n, a) => ({ t: 'fn', n, a });
  const NEG = a => ({ t: 'neg', a });

  const ALIAS = { tg: 'tan', ctg: 'cot', arctg: 'atan', arctan: 'atan', arcsin: 'asin', arccos: 'acos', arcctg: 'acot', log10: 'lg', log: 'ln', sh: 'sinh', ch: 'cosh', th: 'tanh' };
  const FUNCS = ['arcctg', 'arcsin', 'arccos', 'arctan', 'arctg', 'log10', 'sinh', 'cosh', 'tanh', 'sqrt', 'cbrt', 'asin', 'acos', 'atan', 'acot', 'sign', 'floor', 'sin', 'cos', 'tan', 'cot', 'ctg', 'abs', 'exp', 'log', 'tg', 'ln', 'lg', 'sh', 'ch', 'th'];

  function tokenize(src) {
    const s = String(src).toLowerCase().replace(/\s+/g, ' ').replace(/−/g, '-').replace(/·|×/g, '*').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/∞/g, 'inf').replace(/\*\*/g, '^').replace(/(\d),(\d)/g, '$1.$2');
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ') { i++; continue; }
      if (/[0-9.]/.test(c)) {
        const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
        if (!m) throw new Error('Noto‘g‘ri son');
        out.push({ k: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if (/[a-z]/.test(c)) {
        const rest = s.slice(i);
        const f = FUNCS.find(n => rest.startsWith(n));
        if (f) { out.push({ k: 'fn', v: ALIAS[f] || f }); i += f.length; continue; }
        if (rest.startsWith('pi')) { out.push({ k: 'const', v: 'pi' }); i += 2; continue; }
        if (c === 'e') { out.push({ k: 'const', v: 'e' }); i++; continue; }
        if ('xyztnabck'.includes(c)) { out.push({ k: 'var', v: c }); i++; continue; }
        throw new Error('Noma’lum belgi: "' + c + '"');
      }
      if ('+-*/^()|'.includes(c)) { out.push({ k: c }); i++; continue; }
      throw new Error('Noma’lum belgi: "' + c + '"');
    }
    return out;
  }

  function parse(src) {
    const tk = tokenize(src);
    if (!tk.length) throw new Error('Ifoda bo‘sh');
    let p = 0, bars = 0;
    const peek = () => tk[p];
    const eat = k => { if (!tk[p] || tk[p].k !== k) throw new Error(k === ')' ? 'Yopuvchi qavs yetishmayapti' : 'Ifoda xato yozilgan'); return tk[p++]; };
    function expr() {
      let a = term();
      while (peek() && (peek().k === '+' || peek().k === '-')) { const op = tk[p++].k; a = O(op, a, term()); }
      return a;
    }
    function startsPrimary(t) {
      return t && (t.k === 'num' || t.k === 'var' || t.k === 'const' || t.k === 'fn' || t.k === '(' || (t.k === '|' && bars === 0));
    }
    function term() {
      let a = unary();
      for (;;) {
        const t = peek();
        if (t && (t.k === '*' || t.k === '/')) { p++; a = O(t.k, a, unary()); }
        else if (startsPrimary(t)) a = O('*', a, power());
        else return a;
      }
    }
    function unary() {
      if (peek() && peek().k === '-') { p++; return NEG(unary()); }
      if (peek() && peek().k === '+') { p++; return unary(); }
      return power();
    }
    function power() {
      const a = primary();
      if (peek() && peek().k === '^') { p++; return O('^', a, unary()); }
      return a;
    }
    function primary() {
      const t = peek();
      if (!t) throw new Error('Ifoda tugallanmagan');
      p++;
      if (t.k === 'num') return N(t.v);
      if (t.k === 'var') return V(t.v);
      if (t.k === 'const') return C(t.v);
      if (t.k === '(') { const save = bars; bars = 0; const e = expr(); eat(')'); bars = save; return e; }
      if (t.k === '|') { bars++; const e = expr(); eat('|'); bars--; return F('abs', e); }
      if (t.k === 'fn') {
        // sin^2(x) yozuvi
        let pw = null;
        if (peek() && peek().k === '^') { p++; pw = primary(); }
        let arg;
        if (peek() && peek().k === '(') arg = primary();
        else { arg = power(); while (peek() && (peek().k === 'var' || peek().k === 'const')) arg = O('*', arg, power()); }
        const call = t.v === 'exp' ? O('^', C('e'), arg) : F(t.v, arg);
        return pw ? O('^', call, pw) : call;
      }
      throw new Error('Ifoda xato yozilgan');
    }
    const res = expr();
    if (p < tk.length) throw new Error('Ifoda xato yozilgan (ortiqcha belgi)');
    return res;
  }

  /* ---------------- Hisoblash ---------------- */
  const FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => Math.cos(x) / Math.sin(x),
    asin: Math.asin, acos: Math.acos, atan: Math.atan, acot: x => Math.PI / 2 - Math.atan(x),
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, lg: Math.log10, sign: Math.sign, floor: Math.floor
  };
  function powr(a, b) {
    if (a >= 0 || Number.isInteger(b)) return Math.pow(a, b);
    // manfiy sonning toq maxrajli kasr darajasi: (-8)^(1/3)
    for (let q = 3; q <= 9; q += 2) {
      const n = b * q;
      if (Math.abs(n - Math.round(n)) < 1e-12) return (Math.round(n) % 2 ? -1 : 1) * Math.pow(-a, b);
    }
    return NaN;
  }
  function compile(node) {
    switch (node.t) {
      case 'num': { const v = node.v; return () => v; }
      case 'const': { const v = node.n === 'pi' ? Math.PI : Math.E; return () => v; }
      case 'var': { const n = node.n; return s => (n in s ? s[n] : NaN); }
      case 'neg': { const a = compile(node.a); return s => -a(s); }
      case 'fn': { const a = compile(node.a), f = FN[node.n]; return s => f(a(s)); }
      default: {
        const a = compile(node.a), b = compile(node.b);
        switch (node.op) {
          case '+': return s => a(s) + b(s);
          case '-': return s => a(s) - b(s);
          case '*': return s => a(s) * b(s);
          case '/': return s => a(s) / b(s);
          default: return s => powr(a(s), b(s));
        }
      }
    }
  }
  /* "x^2-4" -> x => son */
  function func(src, variable = 'x') {
    const c = compile(typeof src === 'string' ? parse(src) : src);
    const scope = {};
    return x => { scope[variable] = x; return c(scope); };
  }

  function has(node, v) {
    if (node.t === 'var') return node.n === v;
    if (node.t === 'neg' || node.t === 'fn') return has(node.a, v);
    if (node.t === 'op') return has(node.a, v) || has(node.b, v);
    return false;
  }

  /* ---------------- Soddalashtirish ---------------- */
  const isN = (n, v) => n.t === 'num' && (v === undefined || n.v === v);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function simp(n) {
    if (n.t === 'neg') {
      const a = simp(n.a);
      if (isN(a)) return N(-a.v);
      if (a.t === 'neg') return a.a;
      return NEG(a);
    }
    if (n.t === 'fn') {
      const a = simp(n.a);
      if (n.n === 'ln' && a.t === 'const' && a.n === 'e') return N(1);
      if (n.n === 'ln' && isN(a, 1)) return N(0);
      return F(n.n, a);
    }
    if (n.t !== 'op') return n;
    let a = simp(n.a), b = simp(n.b);
    const op = n.op;
    if (isN(a) && isN(b)) {
      const v = compile(O(op, a, b))({});
      // butun yoki qisqa o'nli natijalargina yig'iladi (kasrlar saqlanadi)
      if (isFinite(v) && Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9 && Math.abs(v) < 1e9) return N(v);
    }
    if (op === '+') {
      if (isN(a, 0)) return b;
      if (isN(b, 0)) return a;
      if (b.t === 'neg') return simp(O('-', a, b.a));
      if (isN(b) && b.v < 0) return O('-', a, N(-b.v));
      if (same(a, b)) return simp(O('*', N(2), a));
    }
    if (op === '-') {
      if (isN(b, 0)) return a;
      if (isN(a, 0)) return simp(NEG(b));
      if (b.t === 'neg') return simp(O('+', a, b.a));
      if (isN(b) && b.v < 0) return O('+', a, N(-b.v));
      if (same(a, b)) return N(0);
    }
    if (op === '*') {
      if (isN(a, 0) || isN(b, 0)) return N(0);
      if (isN(a, 1)) return b;
      if (isN(b, 1)) return a;
      if (isN(a, -1)) return simp(NEG(b));
      if (isN(b, -1)) return simp(NEG(a));
      if (a.t === 'neg') return simp(NEG(O('*', a.a, b)));
      if (b.t === 'neg') return simp(NEG(O('*', a, b.a)));
      if (isN(b)) return simp(O('*', b, a));
      if (isN(a) && b.t === 'op' && b.op === '*' && isN(b.a)) return simp(O('*', N(a.v * b.a.v), b.b));
      if (isN(a) && b.t === 'op' && b.op === '/' && isN(b.b) && a.v / b.b.v === Math.round(a.v / b.b.v)) return simp(O('*', N(a.v / b.b.v), b.a));
      if (a.t === 'op' && a.op === '*' && isN(a.a)) return simp(O('*', a.a, O('*', a.b, b)));
      if (!isN(a) && b.t === 'op' && b.op === '*' && isN(b.a)) return simp(O('*', b.a, O('*', a, b.b)));
      if (b.t === 'op' && b.op === '/' && isN(b.a, 1)) return simp(O('/', a, b.b));
      if (a.t === 'op' && a.op === '/' && isN(a.a, 1)) return simp(O('/', b, a.b));
      if (same(a, b)) return O('^', a, N(2));
    }
    if (op === '/') {
      if (isN(a, 0) && !isN(b, 0)) return N(0);
      if (isN(b, 1)) return a;
      if (a.t === 'neg') return simp(NEG(O('/', a.a, b)));
      if (same(a, b)) return N(1);
      if (isN(b) && a.t === 'op' && a.op === '*' && isN(a.a) && b.v !== 0 && Number.isInteger(a.a.v / b.v)) return simp(O('*', N(a.a.v / b.v), a.b));
    }
    if (op === '^') {
      if (isN(b, 0)) return N(1);
      if (isN(b, 1)) return a;
      if (isN(a, 1)) return N(1);
    }
    return O(op, a, b);
  }

  /* ---------------- TeX va matn ko'rinishi ---------------- */
  const prec = n => n.t === 'op' ? ({ '+': 1, '-': 1, '*': 2, '/': 4, '^': 4 })[n.op] : n.t === 'neg' ? 1.5 : (n.t === 'num' && n.v < 0) ? 1.5 : 5;
  const par = s => '\\left(' + s + '\\right)';
  const FNTEX = { sin: '\\sin', cos: '\\cos', tan: '\\operatorname{tg}', cot: '\\operatorname{ctg}', asin: '\\arcsin', acos: '\\arccos', atan: '\\operatorname{arctg}', acot: '\\operatorname{arcctg}', sinh: '\\operatorname{sh}', cosh: '\\operatorname{ch}', tanh: '\\operatorname{th}', ln: '\\ln', lg: '\\lg', sign: '\\operatorname{sign}', floor: '\\operatorname{floor}' };
  function tex(n) {
    switch (n.t) {
      case 'num': return texNum(n.v);
      case 'const': return n.n === 'pi' ? '\\pi' : 'e';
      case 'var': return n.n;
      case 'neg': return '-' + (prec(n.a) <= 1.5 ? par(tex(n.a)) : tex(n.a));
      case 'fn':
        if (n.n === 'sqrt') return '\\sqrt{' + tex(n.a) + '}';
        if (n.n === 'cbrt') return '\\sqrt[3]{' + tex(n.a) + '}';
        if (n.n === 'abs') return '\\left|' + tex(n.a) + '\\right|';
        return FNTEX[n.n] + (n.a.t === 'var' ? ' ' + tex(n.a) : par(tex(n.a)));
      default: {
        const { op, a, b } = n;
        if (op === '/') return '\\frac{' + tex(a) + '}{' + tex(b) + '}';
        if (op === '^') {
          if (a.t === 'fn' && !['sqrt', 'abs', 'cbrt'].includes(a.n) && b.t === 'num' && b.v > 0) return FNTEX[a.n] + '^{' + tex(b) + '}' + (a.a.t === 'var' ? ' ' + tex(a.a) : par(tex(a.a)));
          const base = (prec(a) < 5 || (a.t === 'fn' && a.n !== 'abs')) ? par(tex(a)) : tex(a);
          return base + '^{' + tex(b) + '}';
        }
        if (op === '*') {
          const l = prec(a) < 2 ? par(tex(a)) : tex(a);
          const r = (prec(b) < 2) ? par(tex(b)) : tex(b);
          const needDot = /^[\d-]|^\\frac\{\d/.test(r);
          return l + (needDot ? ' \\cdot ' : ' \\, ') + r;
        }
        const l = tex(a);
        const r = (op === '-' && prec(b) <= 1.5) || (op === '+' && (b.t === 'neg' || (isN(b) && b.v < 0))) ? par(tex(b)) : tex(b);
        return l + ' ' + op + ' ' + r;
      }
    }
  }
  function str(n) {
    switch (n.t) {
      case 'num': return n.v < 0 ? '(' + n.v + ')' : String(n.v);
      case 'const': return n.n;
      case 'var': return n.n;
      case 'neg': return '(-' + str(n.a) + ')';
      case 'fn': return ({ ln: 'log', lg: 'log10' }[n.n] || n.n) + '(' + str(n.a) + ')';
      default: return '(' + str(n.a) + n.op + str(n.b) + ')';
    }
  }

  /* ---------------- Hosila (qadamlar bilan) ---------------- */
  function derive(node, v = 'x', steps = null) {
    const log = (rule, f, df) => { if (steps) steps.push({ rule, tex: '\\left(' + tex(f) + "\\right)' = " + tex(df) }); };
    function d(n) {
      if (!has(n, v)) return N(0);
      if (n.t === 'var') return N(1);
      let r;
      if (n.t === 'neg') return simp(NEG(d(n.a)));
      if (n.t === 'op') {
        const { op, a, b } = n;
        if (op === '+' || op === '-') {
          const da = d(a), db = d(b);
          r = simp(O(op, da, db)); log('Yig‘indi/ayirma qoidasi: (u ± v)′ = u′ ± v′', n, r); return r;
        }
        if (op === '*') {
          if (!has(a, v)) { const db = d(b); r = simp(O('*', a, db)); log('O‘zgarmasni hosila belgisidan chiqarish: (c·u)′ = c·u′', n, r); return r; }
          if (!has(b, v)) { const da = d(a); r = simp(O('*', b, da)); log('O‘zgarmas ko‘paytuvchi: (c·u)′ = c·u′', n, r); return r; }
          const da = d(a), db = d(b);
          r = simp(O('+', O('*', da, b), O('*', a, db))); log('Ko‘paytma qoidasi: (uv)′ = u′v + uv′', n, r); return r;
        }
        if (op === '/') {
          if (!has(b, v)) { const da = d(a); r = simp(O('/', da, b)); log('O‘zgarmasga bo‘lish: (u/c)′ = u′/c', n, r); return r; }
          const da = d(a), db = d(b);
          r = simp(O('/', O('-', O('*', da, b), O('*', a, db)), O('^', b, N(2)))); log('Bo‘linma qoidasi: (u/v)′ = (u′v − uv′)/v²', n, r); return r;
        }
        // daraja
        if (!has(b, v)) {
          const da = d(a);
          r = simp(O('*', O('*', b, O('^', a, simp(O('-', b, N(1))))), da)); log('Darajali funksiya: (uⁿ)′ = n·uⁿ⁻¹·u′', n, r); return r;
        }
        if (!has(a, v)) {
          const db = d(b);
          r = simp(O('*', O('*', n, F('ln', a)), db)); log('Ko‘rsatkichli funksiya: (aᵘ)′ = aᵘ·ln a·u′', n, r); return r;
        }
        const da = d(a), db = d(b);
        r = simp(O('*', n, O('+', O('*', db, F('ln', a)), O('/', O('*', b, da), a)))); log('Logarifmik differensiallash: (uᵛ)′ = uᵛ(v′ ln u + v·u′/u)', n, r); return r;
      }
      const u = n.a, du = d(u);
      const table = {
        sin: () => F('cos', u), cos: () => NEG(F('sin', u)),
        tan: () => O('/', N(1), O('^', F('cos', u), N(2))), cot: () => NEG(O('/', N(1), O('^', F('sin', u), N(2)))),
        asin: () => O('/', N(1), F('sqrt', O('-', N(1), O('^', u, N(2))))), acos: () => NEG(O('/', N(1), F('sqrt', O('-', N(1), O('^', u, N(2)))))),
        atan: () => O('/', N(1), O('+', N(1), O('^', u, N(2)))), acot: () => NEG(O('/', N(1), O('+', N(1), O('^', u, N(2))))),
        sinh: () => F('cosh', u), cosh: () => F('sinh', u), tanh: () => O('/', N(1), O('^', F('cosh', u), N(2))),
        sqrt: () => O('/', N(1), O('*', N(2), F('sqrt', u))), cbrt: () => O('/', N(1), O('*', N(3), O('^', F('cbrt', u), N(2)))),
        ln: () => O('/', N(1), u), lg: () => O('/', N(1), O('*', u, F('ln', N(10)))),
        abs: () => F('sign', u), sign: () => N(0), floor: () => N(0)
      };
      r = simp(O('*', table[n.n](), du));
      log(u.t === 'var' ? 'Jadval hosilasi' : 'Murakkab funksiya: (f(u))′ = f′(u)·u′', n, r);
      return r;
    }
    return simp(d(simp(node)));
  }

  /* ---------------- Integral (qadamlar bilan) ---------------- */
  function linear(n, v) { // n = a*v + b bo'lsa {a,b}
    if (!has(n, v)) return null;
    const d = derive(n, v);
    if (has(d, v)) return null;
    const a = compile(d)({}), b = compile(n)({ [v]: 0 });
    return isFinite(a) && a !== 0 && isFinite(b) ? { a, b } : null;
  }
  const divBy = (e, k) => k === 1 ? e : k === -1 ? NEG(e) : O('/', e, N(k));
  function polyDegree(n, v) {
    if (!has(n, v)) return 0;
    if (n.t === 'var') return 1;
    if (n.t === 'neg') return polyDegree(n.a, v);
    if (n.t !== 'op') return Infinity;
    const da = () => polyDegree(n.a, v), db = () => polyDegree(n.b, v);
    if (n.op === '+' || n.op === '-') return Math.max(da(), db());
    if (n.op === '*') return da() + db();
    if (n.op === '/') return has(n.b, v) ? Infinity : da();
    if (n.op === '^' && isN(n.b) && Number.isInteger(n.b.v) && n.b.v >= 0) return da() * n.b.v;
    return Infinity;
  }

  function integ(n, v, steps, depth) {
    if (depth > 12) return null;
    const x = V(v);
    const log = (rule, r) => { steps.push({ rule, tex: '\\int ' + (n.t === 'op' && (n.op === '+' || n.op === '-') ? par(tex(n)) : tex(n)) + '\\,d' + v + ' = ' + tex(r) }); return r; };
    if (!has(n, v)) return log('O‘zgarmas integrali: ∫c dx = cx', simp(O('*', n, x)));
    if (n.t === 'var') return log('Darajali funksiya: ∫x dx = x²/2', O('/', O('^', x, N(2)), N(2)));
    if (n.t === 'neg') { const r = integ(n.a, v, steps, depth + 1); return r && simp(NEG(r)); }
    if (n.t === 'op' && (n.op === '+' || n.op === '-')) {
      const a = integ(n.a, v, steps, depth + 1); if (!a) return null;
      const b = integ(n.b, v, steps, depth + 1); if (!b) return null;
      return log('Yig‘indi integrali = integrallar yig‘indisi', simp(O(n.op, a, b)));
    }
    if (n.t === 'op' && n.op === '*') {
      const k = !has(n.a, v) ? [n.a, n.b] : !has(n.b, v) ? [n.b, n.a] : null;
      if (k) { const r = integ(k[1], v, steps, depth + 1); return r && log('O‘zgarmasni integraldan chiqarish', simp(O('*', k[0], r))); }
    }
    if (n.t === 'op' && n.op === '/') {
      if (!has(n.b, v)) { const r = integ(n.a, v, steps, depth + 1); return r && log('O‘zgarmasga bo‘lish', simp(O('/', r, n.b))); }
      if (!has(n.a, v)) {
        const c = n.a, den = n.b;
        const times = r => simp(O('*', c, r));
        let L;
        if ((L = linear(den, v))) return log('∫dx/(ax+b) = ln|ax+b|/a', times(divBy(F('ln', F('abs', den)), L.a)));
        if (den.t === 'op' && den.op === '^' && isN(den.b) && (L = linear(den.a, v))) {
          return integ(simp(O('*', c, O('^', den.a, N(-den.b.v)))), v, steps, depth + 1);
        }
        if (den.t === 'op' && den.op === '^' && isN(den.b, 2) && den.a.t === 'fn' && (L = linear(den.a.a, v))) {
          if (den.a.n === 'cos') return log('Jadval: ∫dx/cos²x = tg x', times(divBy(F('tan', den.a.a), L.a)));
          if (den.a.n === 'sin') return log('Jadval: ∫dx/sin²x = −ctg x', times(divBy(NEG(F('cot', den.a.a)), L.a)));
        }
        if (den.t === 'op' && den.op === '+') {
          const [p, q] = isN(den.a) ? [den.a, den.b] : [den.b, den.a];
          if (isN(p) && p.v > 0 && q.t === 'op' && q.op === '^' && isN(q.b, 2) && (L = linear(q.a, v))) {
            const s = Math.sqrt(p.v);
            return log('Jadval: ∫dx/(a²+u²) = (1/a)·arctg(u/a)', times(divBy(F('atan', divBy(q.a, s)), s * L.a)));
          }
        }
        if (den.t === 'fn' && den.n === 'sqrt' && den.a.t === 'op' && den.a.op === '-' && isN(den.a.a) && den.a.a.v > 0) {
          const q = den.a.b;
          if (q.t === 'op' && q.op === '^' && isN(q.b, 2) && (L = linear(q.a, v))) {
            const s = Math.sqrt(den.a.a.v);
            return log('Jadval: ∫dx/√(a²−u²) = arcsin(u/a)', times(divBy(F('asin', divBy(q.a, s)), L.a)));
          }
        }
        if (den.t === 'fn' && den.n === 'sqrt' && linear(den.a, v)) return integ(simp(O('*', c, O('^', den.a, N(-0.5)))), v, steps, depth + 1);
      }
    }
    if (n.t === 'op' && n.op === '^') {
      let L;
      if (!has(n.b, v) && (L = linear(n.a, v))) {
        const p = compile(n.b)({});
        if (p === -1) return log('∫du/u = ln|u|', divBy(F('ln', F('abs', n.a)), L.a));
        return log('Darajali funksiya: ∫uⁿdx = uⁿ⁺¹/(a(n+1))', simp(divBy(O('^', n.a, N(p + 1)), (p + 1) * L.a)));
      }
      if (!has(n.a, v) && (L = linear(n.b, v))) {
        const base = compile(n.a)({});
        if (base > 0 && base !== 1) {
          const r = n.a.t === 'const' && n.a.n === 'e' ? divBy(n, L.a) : simp(O('/', n, O('*', N(L.a), F('ln', n.a))));
          return log('Ko‘rsatkichli funksiya: ∫aᵘdx = aᵘ/(ln a · u′)', r);
        }
      }
      if (isN(n.b, 2) && n.a.t === 'fn' && (L = linear(n.a.a, v))) {
        const u = n.a.a, sin2 = F('sin', simp(O('*', N(2), u)));
        if (n.a.n === 'sin') return log('Daraja pasaytirish: sin²u = (1−cos2u)/2', O('-', O('/', x, N(2)), O('/', sin2, N(4 * L.a))));
        if (n.a.n === 'cos') return log('Daraja pasaytirish: cos²u = (1+cos2u)/2', O('+', O('/', x, N(2)), O('/', sin2, N(4 * L.a))));
        if (n.a.n === 'tan') return log('tg²u = 1/cos²u − 1', O('-', divBy(F('tan', u), L.a), x));
      }
    }
    if (n.t === 'fn') {
      const L = linear(n.a, v), u = n.a;
      if (L) {
        const T = {
          sin: () => NEG(F('cos', u)), cos: () => F('sin', u),
          tan: () => NEG(F('ln', F('abs', F('cos', u)))), cot: () => F('ln', F('abs', F('sin', u))),
          sinh: () => F('cosh', u), cosh: () => F('sinh', u),
          sqrt: () => O('*', O('/', N(2), N(3)), O('^', u, O('/', N(3), N(2)))),
          ln: () => O('-', O('*', u, F('ln', u)), u),
          atan: () => O('-', O('*', u, F('atan', u)), O('/', F('ln', O('+', N(1), O('^', u, N(2)))), N(2)))
        };
        if (T[n.n]) return log(n.n === 'ln' || n.n === 'atan' ? 'Bo‘laklab integrallash: ∫u dv = uv − ∫v du' : 'Jadval integrali (chiziqli argument)', divBy(T[n.n](), L.a));
      }
    }
    // bo'laklab integrallash: ko'phad × (sin, cos, e^x, ln)
    if (n.t === 'op' && n.op === '*') {
      for (const [P, Q] of [[n.a, n.b], [n.b, n.a]]) {
        const deg = polyDegree(P, v);
        if (deg > 6) continue;
        const isExp = Q.t === 'op' && Q.op === '^' && !has(Q.a, v) && linear(Q.b, v);
        const isTrig = Q.t === 'fn' && ['sin', 'cos', 'sinh', 'cosh'].includes(Q.n) && linear(Q.a, v);
        if (isExp || isTrig) {
          const vv = integ(Q, v, [], depth + 1); if (!vv) continue;
          const du = derive(P, v);
          steps.push({ rule: 'Bo‘laklab integrallash: u = ko‘phad, dv = qolgani', tex: 'u = ' + tex(P) + ',\\; dv = ' + tex(Q) + '\\,d' + v + ' \\;\\Rightarrow\\; du = ' + tex(du) + '\\,d' + v + ',\\; v = ' + tex(vv) });
          const rest = integ(simp(O('*', du, vv)), v, steps, depth + 1); if (!rest) return null;
          return log('uv − ∫v du', simp(O('-', O('*', P, vv), rest)));
        }
        if (Q.t === 'fn' && Q.n === 'ln' && Q.a.t === 'var' && Q.a.n === v) {
          const PP = integ(P, v, [], depth + 1); if (!PP) continue;
          steps.push({ rule: 'Bo‘laklab integrallash: u = ln x', tex: 'u = \\ln ' + v + ',\\; dv = ' + tex(P) + '\\,d' + v + ' \\;\\Rightarrow\\; v = ' + tex(PP) });
          // ∫ v · (1/x) dx: har bir hadni x ga bo'lamiz
          const over = e => {
            if (e.t === 'op' && (e.op === '+' || e.op === '-')) return O(e.op, over(e.a), over(e.b));
            if (e.t === 'op' && e.op === '/') return O('/', over(e.a), e.b);
            if (e.t === 'op' && e.op === '*') return !has(e.a, v) ? O('*', e.a, over(e.b)) : O('*', over(e.a), e.b);
            if (e.t === 'neg') return NEG(over(e.a));
            if (e.t === 'var') return N(1);
            if (e.t === 'op' && e.op === '^' && isN(e.b)) return simp(O('^', e.a, N(e.b.v - 1)));
            return O('/', e, x);
          };
          const rest = integ(simp(over(PP)), v, steps, depth + 1); if (!rest) return null;
          return log('uv − ∫v du', simp(O('-', O('*', PP, Q), rest)));
        }
      }
    }
    return null;
  }

  function sampleCheck(Fn, f) {
    let ok = 0;
    for (const t of [0.13, 0.37, 0.71, 1.29, 1.83, 2.41, -0.43, -1.57, 3.7, 5.2]) {
      const h = 1e-5, d = (Fn(t + h) - Fn(t - h)) / (2 * h), y = f(t);
      if (!isFinite(d) || !isFinite(y)) continue;
      if (Math.abs(d - y) > 1e-3 * (1 + Math.abs(y))) return false;
      ok++;
    }
    return ok >= 2;
  }

  /* Aniqmas integral: {F (AST yoki null), tex, fn, steps} */
  function integrate(node, v = 'x') {
    node = simp(node);
    const steps = [];
    const r = integ(node, v, steps, 0);
    if (r) {
      const R = simp(r);
      return { ast: R, tex: tex(R), fn: func(R, v), steps };
    }
    // Zaxira: Nerdamer
    if (window.nerdamer) {
      try {
        const res = window.nerdamer('integrate(' + str(node) + ',' + v + ')');
        const text = res.toString();
        if (!/integrate/.test(text)) {
          const fn = x => { try { return Number(window.nerdamer(text, { [v]: String(x) }).evaluate().text('decimals')); } catch (e) { return NaN; } };
          if (sampleCheck(fn, func(node, v))) {
            const t = res.toTeX().replace(/\\mathrm\{log\}/g, '\\ln');
            return { ast: null, tex: t, fn, steps: [{ rule: 'Nerdamer.js simvolik integrallash (natija hosila olib tekshirildi)', tex: '\\int ' + tex(node) + '\\,d' + v + ' = ' + t }] };
          }
        }
      } catch (e) { /* elementar funksiyada ifodalanmaydi */ }
    }
    return null;
  }

  /* ---------------- Sonli usullar ---------------- */
  function simpson(f, a, b, n = 2000) {
    const h = (b - a) / n;
    let s = 0;
    for (let i = 0; i <= n; i++) {
      let y = f(a + i * h);
      if (!isFinite(y)) y = f(a + i * h + h * 1e-4);
      s += y * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
    }
    return s * h / 3;
  }
  const dnum = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  const d2num = (f, x, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
  function bisect(f, a, b) {
    let fa = f(a);
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2, fm = f(m);
      if (fm === 0) return m;
      if (fa * fm < 0) b = m; else { a = m; fa = fm; }
    }
    return (a + b) / 2;
  }
  /* f(x)=0 ildizlari [a,b] da (juft karralilarini ham topadi) */
  function roots(f, a, b, n = 800) {
    const out = [];
    const add = r => { if (!out.some(q => Math.abs(q - r) < (b - a) / n * 1.5)) out.push(Math.abs(r) < 1e-9 ? 0 : r); };
    const h = (b - a) / n;
    let zeros = 0;
    const ys = [];
    for (let i = 0; i <= n; i++) { ys.push(f(a + i * h)); if (Math.abs(ys[i]) < 1e-12) zeros++; }
    if (zeros > n / 10) return [];
    for (let i = 0; i < n; i++) {
      const x0 = a + i * h, y0 = ys[i], y1 = ys[i + 1];
      if (y0 === 0) add(x0);
      else if (y0 * y1 < 0) {
        const r = bisect(f, x0, x0 + h);
        if (Math.abs(f(r)) < 1e-4 + Math.min(Math.abs(y0), Math.abs(y1)) * 1e-3) add(r); // uzilishni ildiz deb olmaslik
      } else if (i > 0 && Math.abs(y0) < Math.abs(ys[i - 1]) && Math.abs(y0) <= Math.abs(y1)) {
        let lo = x0 - h, hi = x0 + h; // urinish nuqtasi
        for (let k = 0; k < 60; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2; else lo = m1; }
        if (Math.abs(f(lo)) < 1e-7) add(Math.round(lo * 1e6) / 1e6);
      }
    }
    if (ys[n] === 0) add(b);
    return out;
  }
  function extrema(f, a, b) {
    const df = x => dnum(f, x);
    return roots(df, a, b).map(x => {
      const l = df(x - 1e-3), r = df(x + 1e-3);
      return l > 0 && r < 0 ? { x, y: f(x), type: 'max' } : l < 0 && r > 0 ? { x, y: f(x), type: 'min' } : null;
    }).filter(p => p && isFinite(p.y));
  }
  function inflections(f, a, b) {
    const d2 = x => d2num(f, x, 1e-3);
    return roots(d2, a, b, 600).filter(x => d2(x - 0.02) * d2(x + 0.02) < 0).map(x => ({ x, y: f(x) })).filter(p => isFinite(p.y));
  }

  /* ---------------- Limit ---------------- */
  function approach(f, a, side) {
    const vals = [];
    for (let k = 1; k <= 9; k++) {
      const x = a === Infinity ? Math.pow(10, k) : a === -Infinity ? -Math.pow(10, k) : a + side * Math.pow(10, -k);
      vals.push({ x, y: f(x) });
    }
    return vals;
  }
  function estimate(vals) {
    const ys = vals.map(p => p.y).filter(y => !Number.isNaN(y));
    if (ys.length < 3) return NaN;
    let best = null, bd = Infinity;
    for (let i = 2; i < ys.length; i++) {
      const d = Math.abs(ys[i] - ys[i - 1]) + Math.abs(ys[i - 1] - ys[i - 2]);
      if (d < bd) { bd = d; best = ys[i]; }
    }
    const last = ys[ys.length - 1], mid = ys[Math.floor(ys.length / 2)], first = ys[1];
    if (Math.abs(last) > 1e5 && Math.abs(last) > Math.abs(mid) * 5) return Math.sign(last) * Infinity;
    if (bd < 2e-3 * (1 + Math.abs(best))) {
      if (Math.abs(best) < 1e-4) return 0;
      for (let q = 1; q <= 24; q++) if (Math.abs(best * q - Math.round(best * q)) < 2e-5 * q) return Math.round(best * q) / q;
      return best;
    }
    // sekin o'suvchi (ln x kabi)
    const inc = ys.slice(2).every((y, i) => y > ys[i + 1]), dec = ys.slice(2).every((y, i) => y < ys[i + 1]);
    if ((inc && last - mid > 1 && last > first) || (dec && mid - last > 1 && last < first)) return inc ? Infinity : -Infinity;
    return NaN;
  }
  /* a: son yoki ±Infinity; dir: 'both' | 'left' | 'right' */
  function limit(node, a, dir = 'both', v = 'x') {
    node = simp(node);
    const f = func(node, v), steps = [];
    const pt = texNum(a) + (dir === 'left' ? '-0' : dir === 'right' ? '+0' : '');
    const L = '\\lim\\limits_{' + v + ' \\to ' + pt + '}';
    const isInf = !isFinite(a);
    const right = isInf ? approach(f, a, 0) : approach(f, a, 1);
    const left = isInf ? right : approach(f, a, -1);
    const R = estimate(right), Lf = estimate(left);
    let value;
    if (isInf) value = R;
    else if (dir === 'left') value = Lf;
    else if (dir === 'right') value = R;
    else value = (Lf === R || Math.abs(Lf - R) < 1e-3 * (1 + Math.abs(R))) ? R : NaN;

    let direct = isInf ? NaN : f(a);
    if (!isInf) {
      steps.push({ rule: 'O‘rniga qo‘yib ko‘ramiz', tex: 'f(' + texNum(a) + ') = ' + texNum(Math.abs(direct) < 1e-9 ? 0 : direct) });
    }
    if (isFinite(direct) && isFinite(value) && Math.abs(direct - value) < 1e-4 * (1 + Math.abs(value))) {
      steps.push({ rule: 'Funksiya nuqtada uzluksiz — limit funksiya qiymatiga teng', tex: L + tex(node) + ' = ' + texNum(direct) });
      return { value: direct, left: Lf, right: R, steps, table: { left, right }, f };
    }
    // Lopital
    if (node.t === 'op' && node.op === '/') {
      let num = node.a, den = node.b;
      for (let k = 0; k < 5; k++) {
        const g = func(num, v), h = func(den, v);
        const at = fn => isInf ? fn(a === Infinity ? 1e7 : -1e7) : fn(a);
        const gv = isInf ? estimate(approach(g, a, 0)) : at(g), hv = isInf ? estimate(approach(h, a, 0)) : at(h);
        const zz = Math.abs(gv) < 1e-9 && Math.abs(hv) < 1e-9;
        const ii = !Number.isFinite(gv) && !Number.isFinite(hv) && !Number.isNaN(gv) && !Number.isNaN(hv);
        if (!zz && !ii) {
          if (k > 0) steps.push({ rule: 'Endi o‘rniga qo‘yish mumkin', tex: L + '\\frac{' + tex(num) + '}{' + tex(den) + '} = ' + texNum(value) });
          break;
        }
        const dn = derive(num, v), dd = derive(den, v);
        steps.push({ rule: (zz ? '0/0' : '∞/∞') + ' noaniqlik → Lopital qoidasi: surat va maxrajdan alohida hosila', tex: L + '\\frac{' + tex(num) + '}{' + tex(den) + '} = ' + L + '\\frac{' + tex(dn) + '}{' + tex(dd) + '}' });
        num = dn; den = dd;
      }
    } else if (node.t === 'op' && node.op === '^' && has(node.b, v)) {
      steps.push({ rule: 'uᵛ ko‘rinishidagi noaniqlik: uᵛ = e^(v·ln u) almashtirishi', tex: L + tex(node) + ' = e^{\\,' + L + tex(node.b) + '\\ln\\left(' + tex(node.a) + '\\right)}' });
    } else if (isInf) {
      steps.push({ rule: 'Cheksizlikda funksiyaning eng tez o‘suvchi hadlari tahlil qilinadi', tex: L + tex(node) });
    }
    if (!isInf && dir === 'both' && !Number.isFinite(value)) {
      steps.push({ rule: 'Bir tomonli limitlar', tex: '\\text{chap} = ' + texNum(Lf) + ',\\quad \\text{o‘ng} = ' + texNum(R) });
    }
    const expForm = v2 => { const e = Math.log(v2); return v2 > 0 && Math.abs(v2 - 1) > 1e-6 && node.t === 'op' && node.op === '^' && Math.abs(e * 6 - Math.round(e * 6)) < 2e-3 ? (Math.round(e * 6) === 6 ? 'e' : 'e^{' + texNum(Math.round(e * 6) / 6) + '}') + '\\approx ' + fmt(v2, 4) : null; };
    const shown = Number.isNaN(value) ? '\\text{mavjud emas}' : expForm(value) || texNum(value);
    steps.push({ rule: 'Sonli tekshiruv bilan tasdiqlangan natija', tex: L + tex(node) + ' = ' + shown });
    return { value, shown, left: Lf, right: R, steps, table: { left, right }, f };
  }

  window.ME = { fmt, texNum, Frac, parse, compile, func, simp, tex, str, derive, integrate, simpson, dnum, d2num, roots, extrema, inflections, limit, has };
})();
