/* I bo'lim (Chiziqli algebra, 1–6) va II bo'lim (Analitik geometriya, 7–10) */
(function () {
  'use strict';
  const R = String.raw;
  window.SECTIONS = [
    { id: 1, name: 'Chiziqli algebra', range: '1–6' },
    { id: 2, name: 'Analitik geometriya', range: '7–10' },
    { id: 3, name: 'Oliy matematika', range: '11–24' }
  ];
  window.TOPICS = window.TOPICS || [];

  /* quiz: [savol, [4 ta variant], to'g'ri variant indeksi, izoh] */
  window.TOPICS.push(
    {
      id: 1, sec: 1, title: 'Matritsalar va ular ustida amallar',
      theory: R`<p><b>Matritsa</b> — $m$ ta satr va $n$ ta ustundan iborat sonlar jadvali. $a_{ij}$ — $i$-satr, $j$-ustundagi element.</p>
<p>Bir xil o‘lchamli matritsalar qo‘shiladi va songa ko‘paytiriladi (elementma-element). $A\cdot B$ ko‘paytma faqat $A$ ning ustunlari soni $B$ ning satrlari soniga teng bo‘lganda aniqlangan: “satr × ustun”.</p>
<p>Umuman olganda $AB \ne BA$. $2\times2$ matritsa tekislikdagi chiziqli akslantirishni beradi: uning ustunlari $\vec i$ va $\vec j$ bazis vektorlarining tasvirlaridir.</p>`,
      formulas: [
        ['Matritsalar yig‘indisi', R`(A+B)_{ij}=a_{ij}+b_{ij}`],
        ['Matritsalar ko‘paytmasi', R`c_{ij}=\sum_{k=1}^{n}a_{ik}b_{kj}`],
        ['Transponirlash', R`(A^{T})_{ij}=a_{ji},\qquad (AB)^{T}=B^{T}A^{T}`],
        ['Birlik matritsa', R`E=\begin{pmatrix}1&0\\0&1\end{pmatrix},\quad AE=EA=A`]
      ],
      example: {
        q: R`$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B=\begin{pmatrix}5&6\\7&8\end{pmatrix}$ bo‘lsa, $AB$ ni toping.`,
        steps: [
          R`1-satr × 1-ustun: $1\cdot5+2\cdot7=19$`,
          R`1-satr × 2-ustun: $1\cdot6+2\cdot8=22$`,
          R`2-satr × 1-ustun: $3\cdot5+4\cdot7=43$`,
          R`2-satr × 2-ustun: $3\cdot6+4\cdot8=50$`
        ],
        answer: R`AB=\begin{pmatrix}19&22\\43&50\end{pmatrix}`,
        solver: { tab: 1, op: 'mul', A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] }
      },
      tags: ['matritsa', 'matritsalarni ko‘paytirish', 'transponirlash'],
      quiz: [
        [R`$2\times3$ matritsani $3\times4$ matritsaga ko‘paytirsak, qanday o‘lcham chiqadi?`, [R`$2\times4$`, R`$3\times3$`, R`$4\times2$`, 'Ko‘paytirib bo‘lmaydi'], 0, 'Tashqi o‘lchamlar qoladi: 2×4.'],
        [R`Qaysi tenglik har doim ham o‘rinli emas?`, [R`$AB=BA$`, R`$A+B=B+A$`, R`$(AB)C=A(BC)$`, R`$(A^T)^T=A$`], 0, 'Matritsalar ko‘paytmasi kommutativ emas.'],
        [R`$\begin{pmatrix}1&2\\3&4\end{pmatrix}^{T}$ nimaga teng?`, [R`$\begin{pmatrix}1&3\\2&4\end{pmatrix}$`, R`$\begin{pmatrix}4&2\\3&1\end{pmatrix}$`, R`$\begin{pmatrix}2&1\\4&3\end{pmatrix}$`, R`$\begin{pmatrix}3&4\\1&2\end{pmatrix}$`], 0, 'Satrlar ustunga aylanadi.']
      ]
    },
    {
      id: 2, sec: 1, title: 'Determinantlar va ularning xossalari',
      theory: R`<p><b>Determinant</b> — kvadrat matritsaga mos qo‘yiladigan son. $2\times2$ determinantning moduli ustun-vektorlarga qurilgan parallelogramm yuziga, ishorasi esa ularning yo‘nalishiga (orientatsiyaga) teng.</p>
<p>Xossalari: ikki satr o‘rni almashsa ishora o‘zgaradi; satrlari proporsional bo‘lsa $\det=0$; bir satrga boshqasining karralisi qo‘shilsa qiymat o‘zgarmaydi; $\det(AB)=\det A\cdot\det B$.</p>
<p>$3\times3$ uchun <b>Sarryus (uchburchak) qoidasi</b> yoki satr bo‘yicha yoyish qo‘llanadi.</p>`,
      formulas: [
        ['2-tartibli determinant', R`\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc`],
        ['Sarryus qoidasi', R`\Delta=a_{11}a_{22}a_{33}+a_{12}a_{23}a_{31}+a_{13}a_{21}a_{32}-a_{13}a_{22}a_{31}-a_{11}a_{23}a_{32}-a_{12}a_{21}a_{33}`],
        ['Satr bo‘yicha yoyish', R`\det A=\sum_{j=1}^{n}(-1)^{i+j}a_{ij}M_{ij}`],
        ['Ko‘paytma determinanti', R`\det(AB)=\det A\cdot\det B`]
      ],
      example: {
        q: R`$\Delta=\begin{vmatrix}1&2&3\\0&4&5\\1&0&6\end{vmatrix}$ ni hisoblang.`,
        steps: [
          R`Musbat hadlar: $1\cdot4\cdot6+2\cdot5\cdot1+3\cdot0\cdot0=24+10+0=34$`,
          R`Manfiy hadlar: $3\cdot4\cdot1+1\cdot5\cdot0+2\cdot0\cdot6=12+0+0=12$`,
          R`Ayirma: $34-12=22$`
        ],
        answer: R`\Delta=22`,
        solver: { tab: 1, op: 'det', A: [[1, 2, 3], [0, 4, 5], [1, 0, 6]] }
      },
      tags: ['determinant', 'Sarryus qoidasi', 'minor', 'algebraik to‘ldiruvchi'],
      quiz: [
        [R`$\begin{vmatrix}3&2\\1&4\end{vmatrix}=?$`, ['10', '14', '5', '−10'], 0, '3·4 − 2·1 = 10'],
        ['Determinantning ikki satri o‘rin almashsa, uning qiymati...', ['ishorasini o‘zgartiradi', 'o‘zgarmaydi', 'nolga teng bo‘ladi', 'ikkilanadi'], 0, 'Bu determinantning asosiy xossasi.'],
        [R`$3\times3$ matritsada $\det A=2$. $\det(2A)=?$`, ['16', '4', '8', '6'], 0, '2³·2 = 16']
      ]
    },
    {
      id: 3, sec: 1, title: 'Teskari matritsa va matritsa rangi',
      theory: R`<p>$A^{-1}$ — <b>teskari matritsa</b>: $AA^{-1}=A^{-1}A=E$. U faqat $\det A\ne0$ (xosmas matritsa) bo‘lganda mavjud.</p>
<p>Topish: algebraik to‘ldiruvchilar matritsasini tuzib, transponirlab, determinantga bo‘lamiz. Yoki $(A\,|\,E)$ ni Gauss–Jordan usulida $(E\,|\,A^{-1})$ ga keltiramiz.</p>
<p><b>Rang</b> — chiziqli erkli satrlar (ustunlar) soni. Elementar almashtirishlar rangni o‘zgartirmaydi.</p>`,
      formulas: [
        ['Teskari matritsa', R`A^{-1}=\frac{1}{\det A}\,\tilde A^{T}`],
        ['2×2 teskari matritsa', R`\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}`],
        ['Teskari matritsa xossalari', R`(AB)^{-1}=B^{-1}A^{-1},\quad \det A^{-1}=\frac{1}{\det A}`],
        ['Kroneker–Kapelli teoremasi', R`\text{sistema birgalikda}\iff \operatorname{rang}A=\operatorname{rang}(A|B)`]
      ],
      example: {
        q: R`$A=\begin{pmatrix}2&1\\5&3\end{pmatrix}$ ga teskari matritsani toping.`,
        steps: [
          R`$\det A=2\cdot3-1\cdot5=1\ne0$ — teskari matritsa mavjud.`,
          R`Bosh diagonal elementlari o‘rin almashadi, qolganlari ishorasini o‘zgartiradi.`,
          R`Tekshirish: $A\cdot A^{-1}=E$.`
        ],
        answer: R`A^{-1}=\begin{pmatrix}3&-1\\-5&2\end{pmatrix}`,
        solver: { tab: 1, op: 'inv', A: [[2, 1], [5, 3]] }
      },
      tags: ['teskari matritsa', 'matritsa rangi', 'Gauss-Jordan'],
      quiz: [
        ['Teskari matritsa qachon mavjud?', [R`$\det A\ne0$`, R`$\det A=0$`, 'har doim', 'faqat simmetrik bo‘lsa'], 0, 'Xosmas matritsa bo‘lishi kerak.'],
        [R`$\begin{pmatrix}1&2\\2&4\end{pmatrix}$ matritsaning rangi nechaga teng?`, ['1', '2', '0', '4'], 0, '2-satr 1-satrning 2 baravari.'],
        [R`$(AB)^{-1}=?$`, [R`$B^{-1}A^{-1}$`, R`$A^{-1}B^{-1}$`, R`$BA$`, R`$A^{-1}+B^{-1}$`], 0, 'Tartib teskari bo‘ladi.']
      ]
    },
    {
      id: 4, sec: 1, title: 'Chiziqli tenglamalar sistemasi (Kramer, Gauss)',
      theory: R`<p>$AX=B$ ko‘rinishidagi sistema <b>birgalikda</b> (yechimga ega) yoki <b>birgalikda emas</b> bo‘ladi.</p>
<p><b>Kramer usuli</b>: $\Delta\ne0$ bo‘lsa $x_i=\Delta_i/\Delta$. <b>Matritsa usuli</b>: $X=A^{-1}B$. <b>Gauss usuli</b>: sistemani pog‘onasimon ko‘rinishga keltirish — istalgan sistema uchun ishlaydi.</p>
<p>Geometrik ma’nosi ($2\times2$): ikki to‘g‘ri chiziq kesishsa — yagona yechim, parallel bo‘lsa — yechim yo‘q, ustma-ust tushsa — cheksiz ko‘p yechim.</p>`,
      formulas: [
        ['Kramer formulalari', R`x=\frac{\Delta_x}{\Delta},\quad y=\frac{\Delta_y}{\Delta},\quad z=\frac{\Delta_z}{\Delta}`],
        ['Matritsa usuli', R`X=A^{-1}B`],
        ['Yagona yechim sharti (2×2)', R`\frac{a_1}{a_2}\ne\frac{b_1}{b_2}`],
        ['Yechim yo‘qlik sharti (2×2)', R`\frac{a_1}{a_2}=\frac{b_1}{b_2}\ne\frac{c_1}{c_2}`]
      ],
      example: {
        q: R`$\begin{cases}2x+y=5\\x-y=1\end{cases}$ sistemani Kramer usulida yeching.`,
        steps: [
          R`$\Delta=\begin{vmatrix}2&1\\1&-1\end{vmatrix}=-3$`,
          R`$\Delta_x=\begin{vmatrix}5&1\\1&-1\end{vmatrix}=-6$, $\Delta_y=\begin{vmatrix}2&5\\1&1\end{vmatrix}=-3$`,
          R`$x=\Delta_x/\Delta=2$, $y=\Delta_y/\Delta=1$`
        ],
        answer: R`(x;y)=(2;1)`,
        solver: { tab: 2, A: [[2, 1], [1, -1]], b: [5, 1] }
      },
      tags: ['chiziqli tenglamalar sistemasi', 'Kramer usuli', 'Gauss usuli'],
      quiz: [
        [R`Kramer usulini qachon qo‘llash mumkin?`, [R`$\Delta\ne0$`, R`$\Delta=0$`, 'har doim', 'faqat 2×2 da'], 0, 'Δ ga bo‘linadi.'],
        [R`$x+y=2,\;2x+2y=5$ sistema nechta yechimga ega?`, ['yechimi yo‘q', 'bitta', 'ikkita', 'cheksiz ko‘p'], 0, 'Chiziqlar parallel.'],
        [R`$x+y=3,\;x-y=1$ yechimi:`, [R`$(2;1)$`, R`$(1;2)$`, R`$(3;0)$`, R`$(4;-1)$`], 0, 'Qo‘shsak 2x = 4.']
      ]
    },
    {
      id: 5, sec: 1, title: 'Vektorlar algebrasi',
      theory: R`<p><b>Vektor</b> — yo‘nalishga ega kesma. $\vec a=(a_x,a_y,a_z)$. Qo‘shish parallelogramm (yoki uchburchak) qoidasi bilan bajariladi.</p>
<p><b>Skalyar ko‘paytma</b> — son: burchak va proyeksiyani topishda ishlatiladi. <b>Vektor ko‘paytma</b> — ikkala vektorga perpendikulyar vektor, moduli parallelogramm yuziga teng. <b>Aralash ko‘paytma</b> moduli parallelepiped hajmiga teng.</p>`,
      formulas: [
        ['Vektor uzunligi', R`|\vec a|=\sqrt{a_x^2+a_y^2+a_z^2}`],
        ['Skalyar ko‘paytma', R`\vec a\cdot\vec b=|\vec a||\vec b|\cos\varphi=a_xb_x+a_yb_y+a_zb_z`],
        ['Vektorlar orasidagi burchak', R`\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}`],
        ['Vektor ko‘paytma', R`\vec a\times\vec b=\begin{vmatrix}\vec i&\vec j&\vec k\\a_x&a_y&a_z\\b_x&b_y&b_z\end{vmatrix}`],
        ['Aralash ko‘paytma (hajm)', R`V=\left|(\vec a\times\vec b)\cdot\vec c\right|`]
      ],
      example: {
        q: R`$\vec a=(3,4,0)$, $\vec b=(4,-3,0)$ orasidagi burchakni toping.`,
        steps: [
          R`$\vec a\cdot\vec b=3\cdot4+4\cdot(-3)+0=0$`,
          R`$|\vec a|=5$, $|\vec b|=5$`,
          R`$\cos\varphi=0/25=0$`
        ],
        answer: R`\varphi=90^\circ`,
        solver: { tab: 4, a: [3, 4, 0], b: [4, -3, 0] }
      },
      tags: ['vektor', 'skalyar ko‘paytma', 'vektor ko‘paytma', 'aralash ko‘paytma'],
      quiz: [
        [R`$\vec a\cdot\vec b=0$ (nolmas vektorlar) bo‘lsa, ular...`, ['perpendikulyar', 'kollinear', 'teng', 'qarama-qarshi'], 0, 'cos φ = 0.'],
        [R`$\vec a=(6,8)$ ning uzunligi:`, ['10', '14', '48', '100'], 0, '√(36+64)'],
        [R`$\vec i\times\vec j=?$`, [R`$\vec k$`, R`$-\vec k$`, '0', R`$\vec i$`], 0, 'O‘ng uchlik qoidasi.']
      ]
    },
    {
      id: 6, sec: 1, title: 'Chiziqli almashtirishlar, xos qiymat va xos vektorlar',
      theory: R`<p><b>Chiziqli almashtirish</b> $\vec y=A\vec x$ to‘g‘ri chiziqlarni to‘g‘ri chiziqlarga o‘tkazadi va koordinata boshini qo‘zg‘atmaydi: cho‘zish, burish, siljitish, aks ettirish.</p>
<p>Agar $A\vec v=\lambda\vec v$ ($\vec v\ne0$) bo‘lsa, $\vec v$ — <b>xos vektor</b>, $\lambda$ — <b>xos qiymat</b>. Xos vektor almashtirishda o‘z to‘g‘ri chizig‘ida qoladi.</p>
<p>Xos qiymatlar xarakteristik tenglamadan topiladi. Burish matritsasida haqiqiy xos vektor yo‘q — $\lambda$ lar kompleks.</p>`,
      formulas: [
        ['Xarakteristik tenglama', R`\det(A-\lambda E)=0`],
        ['2×2 uchun', R`\lambda^2-\operatorname{tr}A\cdot\lambda+\det A=0`],
        ['Burish matritsasi', R`R_\theta=\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}`],
        ['Iz va determinant', R`\lambda_1+\lambda_2=\operatorname{tr}A,\qquad\lambda_1\lambda_2=\det A`]
      ],
      example: {
        q: R`$A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$ ning xos qiymat va xos vektorlarini toping.`,
        steps: [
          R`$\lambda^2-4\lambda+3=0$`,
          R`$\lambda_1=3$, $\lambda_2=1$`,
          R`$\lambda=3$: $-x+y=0\Rightarrow\vec v_1=(1,1)$`,
          R`$\lambda=1$: $x+y=0\Rightarrow\vec v_2=(1,-1)$`
        ],
        answer: R`\lambda=\{3,\,1\},\ \vec v_1=(1,1),\ \vec v_2=(1,-1)`,
        solver: { tab: 1, op: 'eig', A: [[2, 1], [1, 2]] }
      },
      tags: ['xos qiymat', 'xos vektor', 'chiziqli akslantirish', 'xarakteristik tenglama'],
      quiz: [
        [R`$\begin{pmatrix}5&0\\0&2\end{pmatrix}$ ning xos qiymatlari:`, ['5 va 2', '7 va 10', '0 va 5', '3 va 1'], 0, 'Diagonal matritsada diagonal elementlari.'],
        ['Xos qiymatlar ko‘paytmasi nimaga teng?', [R`$\det A$`, R`$\operatorname{tr}A$`, R`$\operatorname{rang}A$`, '1'], 0, 'λ₁λ₂ = det A.'],
        [R`$90^\circ$ ga burishda nechta haqiqiy xos yo‘nalish bor?`, ['bitta ham yo‘q', 'bitta', 'ikkita', 'cheksiz ko‘p'], 0, 'Har bir vektor yo‘nalishini o‘zgartiradi.']
      ]
    },
    {
      id: 7, sec: 2, title: 'Tekislikda to‘g‘ri chiziq tenglamalari',
      theory: R`<p>To‘g‘ri chiziq turli ko‘rinishda beriladi: burchak koeffitsiyentli $y=kx+b$, umumiy $Ax+By+C=0$, kesmalardagi $\frac xa+\frac yb=1$, ikki nuqta orqali.</p>
<p>$k=\operatorname{tg}\alpha$ — chiziqning $Ox$ o‘qi bilan hosil qilgan burchagi tangensi, $b$ — $Oy$ o‘qidan kesgan kesma. $\vec n=(A,B)$ — normal vektor.</p>`,
      formulas: [
        ['Burchak koeffitsiyentli tenglama', R`y=kx+b,\quad k=\operatorname{tg}\alpha`],
        ['Ikki nuqtadan o‘tuvchi chiziq', R`\frac{x-x_1}{x_2-x_1}=\frac{y-y_1}{y_2-y_1}`],
        ['Nuqtadan chiziqqacha masofa', R`d=\frac{|Ax_0+By_0+C|}{\sqrt{A^2+B^2}}`],
        ['Ikki chiziq orasidagi burchak', R`\operatorname{tg}\varphi=\left|\frac{k_2-k_1}{1+k_1k_2}\right|`],
        ['Perpendikulyarlik va parallellik', R`k_1k_2=-1;\qquad k_1=k_2`]
      ],
      example: {
        q: R`$A(1;2)$ va $B(3;8)$ nuqtalardan o‘tuvchi to‘g‘ri chiziq tenglamasini tuzing.`,
        steps: [
          R`$k=\dfrac{8-2}{3-1}=3$`,
          R`$y-2=3(x-1)$`,
          R`$y=3x-1$`
        ],
        answer: R`y=3x-1`,
        solver: { tab: 2, A: [[-1, 1], [-3, 1]], b: [1, -1], note: 'y − x = 1 va y − 3x = −1 chiziqlari kesishishi' }
      },
      tags: ['to‘g‘ri chiziq tenglamasi', 'burchak koeffitsiyent', 'masofa'],
      quiz: [
        [R`$y=-2x+5$ chiziqning burchak koeffitsiyenti:`, ['−2', '5', '2', '−5'], 0, 'x oldidagi koeffitsiyent.'],
        [R`$y=3x+1$ ga perpendikulyar chiziqning $k$ si:`, ['−1/3', '1/3', '3', '−3'], 0, 'k₁k₂ = −1.'],
        [R`$(0;0)$ dan $3x+4y-10=0$ gacha masofa:`, ['2', '10', '5', '1'], 0, '|−10|/5 = 2.']
      ]
    },
    {
      id: 8, sec: 2, title: 'Ikkinchi tartibli egri chiziqlar',
      theory: R`<p><b>Ellips</b> — fokuslargacha masofalar yig‘indisi o‘zgarmas ($2a$) nuqtalar to‘plami. <b>Giperbola</b> — masofalar ayirmasining moduli o‘zgarmas. <b>Parabola</b> — fokus va direktrisadan teng uzoqlikdagi nuqtalar.</p>
<p>Ekssentrisitet $\varepsilon=c/a$: aylana $\varepsilon=0$, ellips $\varepsilon<1$, parabola $\varepsilon=1$, giperbola $\varepsilon>1$.</p>`,
      formulas: [
        ['Aylana', R`(x-x_0)^2+(y-y_0)^2=R^2`],
        ['Ellips', R`\frac{x^2}{a^2}+\frac{y^2}{b^2}=1,\quad c=\sqrt{a^2-b^2}`],
        ['Giperbola va asimptotalari', R`\frac{x^2}{a^2}-\frac{y^2}{b^2}=1,\quad y=\pm\frac{b}{a}x,\quad c=\sqrt{a^2+b^2}`],
        ['Parabola', R`y^2=2px,\quad F\left(\tfrac p2;0\right),\quad x=-\tfrac p2`],
        ['Ellips va giperbola direktrisalari', R`x=\pm\frac{a}{\varepsilon},\quad \varepsilon=\frac ca`]
      ],
      example: {
        q: R`$\dfrac{x^2}{25}+\dfrac{y^2}{9}=1$ ellipsning fokuslari va ekssentrisitetini toping.`,
        steps: [
          R`$a=5$, $b=3$`,
          R`$c=\sqrt{25-9}=4$, fokuslar $(\pm4;0)$`,
          R`$\varepsilon=c/a=0{,}8$, direktrisalar $x=\pm6{,}25$`
        ],
        answer: R`F_{1,2}(\pm4;0),\ \varepsilon=0.8`,
        solver: { tab: 3, mode: 'deriv', expr: '3*sqrt(1-x^2/25)', note: 'Ellipsning yuqori yarmi funksiya sifatida berilgan: grafik va hosilasini o‘rganing.' }
      },
      tags: ['ellips', 'giperbola', 'parabola', 'fokus', 'direktrisa', 'asimptota'],
      quiz: [
        ['Parabolaning ekssentrisiteti:', ['1', '0', '1/2', '2'], 0, 'ε = 1.'],
        [R`$\frac{x^2}{9}-\frac{y^2}{16}=1$ giperbola asimptotalari:`, [R`$y=\pm\frac43x$`, R`$y=\pm\frac34x$`, R`$y=\pm\frac{16}{9}x$`, R`$y=\pm x$`], 0, 'y = ±(b/a)x.'],
        [R`$y^2=8x$ parabolaning fokusi:`, [R`$(2;0)$`, R`$(4;0)$`, R`$(8;0)$`, R`$(0;2)$`], 0, 'p = 4, F(p/2; 0).']
      ]
    },
    {
      id: 9, sec: 2, title: 'Fazoda tekislik va to‘g‘ri chiziq',
      theory: R`<p><b>Tekislik</b> nuqta va normal vektor $\vec n=(A,B,C)$ bilan aniqlanadi: $Ax+By+Cz+D=0$.</p>
<p><b>Fazoda to‘g‘ri chiziq</b> nuqta $M_0$ va yo‘naltiruvchi vektor $\vec s=(m,n,p)$ bilan beriladi (kanonik va parametrik tenglamalar).</p>
<p>Chiziq tekislikka parallel bo‘lishi uchun $\vec s\cdot\vec n=0$.</p>`,
      formulas: [
        ['Tekislikning umumiy tenglamasi', R`Ax+By+Cz+D=0`],
        ['Nuqtadan tekislikkacha masofa', R`d=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}`],
        ['To‘g‘ri chiziqning kanonik tenglamasi', R`\frac{x-x_0}{m}=\frac{y-y_0}{n}=\frac{z-z_0}{p}`],
        ['Parametrik tenglama', R`x=x_0+mt,\ y=y_0+nt,\ z=z_0+pt`],
        ['Chiziq va tekislik orasidagi burchak', R`\sin\theta=\frac{|\vec n\cdot\vec s|}{|\vec n|\,|\vec s|}`]
      ],
      example: {
        q: R`$M(1;2;3)$ nuqtadan $2x-y+2z-3=0$ tekislikkacha masofani toping.`,
        steps: [
          R`Surat: $|2\cdot1-2+2\cdot3-3|=3$`,
          R`Maxraj: $\sqrt{4+1+4}=3$`,
          R`$d=3/3=1$`
        ],
        answer: R`d=1`,
        solver: { tab: 4, a: [2, -1, 2], b: [1, 2, 3], note: 'a = tekislik normali, b = M nuqta: d = |a·b - 3| / |a|.' }
      },
      tags: ['tekislik tenglamasi', 'fazoda to‘g‘ri chiziq', 'normal vektor'],
      quiz: [
        [R`$3x-2y+z-5=0$ tekislikning normal vektori:`, [R`$(3,-2,1)$`, R`$(3,2,1)$`, R`$(-2,1,-5)$`, R`$(1,1,1)$`], 0, 'Koeffitsiyentlar (A,B,C).'],
        ['Ikki tekislik perpendikulyar bo‘lishi sharti:', [R`$\vec n_1\cdot\vec n_2=0$`, R`$\vec n_1\times\vec n_2=0$`, R`$\vec n_1=\vec n_2$`, R`$D_1=D_2$`], 0, 'Normallar perpendikulyar.'],
        [R`$z=0$ tenglama nimani bildiradi?`, ['Oxy tekisligi', 'Oz o‘qi', 'Oxz tekisligi', 'nuqta'], 0, 'z koordinatasi nol bo‘lgan barcha nuqtalar.']
      ]
    },
    {
      id: 10, sec: 2, title: 'Fazoda ikkinchi tartibli sirtlar',
      theory: R`<p>Ikkinchi tartibli sirt $x,y,z$ ga nisbatan kvadrat tenglama bilan beriladi. Asosiylari: <b>sfera, ellipsoid, giperboloidlar, paraboloidlar, konus, silindrlar</b>.</p>
<p>Sirt shaklini <b>kesimlar usuli</b> bilan o‘rganamiz: $z=\text{const}$ tekisliklari bilan kesib, hosil bo‘lgan egri chiziqlarni tahlil qilamiz.</p>`,
      formulas: [
        ['Sfera', R`(x-a)^2+(y-b)^2+(z-c)^2=R^2`],
        ['Ellipsoid', R`\frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2}=1`],
        ['Elliptik paraboloid', R`z=\frac{x^2}{a^2}+\frac{y^2}{b^2}`],
        ['Bir pallali giperboloid', R`\frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=1`],
        ['Giperbolik paraboloid (egar)', R`z=\frac{x^2}{a^2}-\frac{y^2}{b^2}`],
        ['Konus', R`\frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=0`]
      ],
      example: {
        q: R`$x^2+y^2+z^2-2x+4y-4=0$ sferaning markazi va radiusini toping.`,
        steps: [
          R`To‘la kvadratga ajratamiz: $(x-1)^2+(y+2)^2+z^2=4+1+4$`,
          R`$(x-1)^2+(y+2)^2+z^2=9$`
        ],
        answer: R`C(1;-2;0),\ R=3`,
        solver: { tab: 4, a: [1, -2, 0], b: [1, 1, 0], note: 'a = sfera markazi C. |b - a| = 3 = R ekanini ko‘ring: b(1; 1; 0) nuqta sferada yotadi (a - b qatoriga qarang).' }
      },
      tags: ['sfera', 'ellipsoid', 'paraboloid', 'giperboloid', 'ikkinchi tartibli sirtlar'],
      quiz: [
        [R`$x^2+y^2+z^2=16$ sferaning radiusi:`, ['4', '16', '8', '2'], 0, 'R² = 16.'],
        [R`$z=x^2+y^2$ qanday sirt?`, ['elliptik paraboloid', 'konus', 'sfera', 'egar'], 0, 'z = const kesimlar aylana.'],
        [R`$z=x^2-y^2$ sirtning nomi:`, ['giperbolik paraboloid', 'ellipsoid', 'silindr', 'ikki pallali giperboloid'], 0, 'Egar shaklidagi sirt.']
      ]
    }
  );
})();
