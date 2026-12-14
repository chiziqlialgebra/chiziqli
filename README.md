# Oliy Matematika Akademiyasi

Chiziqli algebra, analitik geometriya va oliy matematika bo‘yicha interaktiv o‘quv platformasi:
24 ta mavzu, grafik laboratoriyasi, Smart Solver, formulalar katalogi, Kahoot Arena va kod bilan test.

Kutubxonalar (Tailwind, KaTeX, Chart.js, Plotly, Nerdamer) internetdan yuklanadi, shuning uchun internet kerak.

## Kompyuterda ishga tushirish

1. ZIP arxivni to‘liq oching (arxiv ichidan turib ishga tushirmang).
2. **Kod bilan test kerak bo‘lsa:** [Node.js](https://nodejs.org) o‘rnating, so‘ng `test-server.bat` faylini ikki marta bosing
   (yoki terminalda `node server.js`). Oynada sayt manzili va o‘qituvchi PIN kodi chiqadi.
3. **Test kerak bo‘lmasa:** `index.html` faylini brauzerda ochish kifoya.

Talabalar o‘qituvchi bilan bir xil Wi-Fi tarmog‘ida bo‘lib, server oynasidagi manzilni ochadi.

## Internetga joylash

**Testsiz (statik hosting: GitHub Pages, Netlify va h.k.)**
`index.html`, `css/` va `js/` ni yuklang. “Kod bilan test” bo‘limidan boshqa hamma narsa ishlaydi.

**Test bilan (Node.js hosting)**
- Butun papkani yuklang, ishga tushirish buyrug‘i: `npm start`.
- `TEACHER_PIN` muhit o‘zgaruvchisiga o‘zingizning PIN kodingizni yozing (kamida 6 raqam).
- `PORT` ni odatda hosting o‘zi beradi.
- Natijalar `data/exams.json` faylida saqlanadi. Hosting diski vaqtinchalik bo‘lsa, qayta ishga tushganda natijalar o‘chadi:
  doimiy disk ulang (`DATA_DIR`) yoki testdan keyin natijalarni CSV qilib yuklab oling.
- HTTPS yoqilgan hostingdan foydalaning.

`data/` papkasini hech kimga bermang va ochiq joyga yuklamang: unda PIN kodi va talabalar natijalari bor.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `index.html` | Sayt qolipi va menyu |
| `css/style.css` | Ko‘rinish, yorug‘ va qorong‘i rejim |
| `js/engine.js` | Matematik hisoblash: hosila, integral, limit, kasrlar |
| `js/plot.js` | Grafik chizish mexanizmi |
| `js/topics-algebra-geometry.js` | 1–10-mavzular matni va testlari |
| `js/topics-calculus.js` | 11–24-mavzular matni va testlari |
| `js/visuals.js` | 24 ta interaktiv chizma |
| `js/lab-solver.js` | Laboratoriya va Smart Solver |
| `js/kahoot.js` | Kahoot Arena |
| `js/exam.js` | Kod bilan test sahifalari |
| `js/app.js` | Navigatsiya, mavzu sahifasi, qidiruv, progress |
| `server.js` | Test serveri |
