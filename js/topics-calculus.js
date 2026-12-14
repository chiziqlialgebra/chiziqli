/* III bo'lim: Oliy matematika (11–24) */
(function () {
  'use strict';
  const R = String.raw;
  window.TOPICS.push(
    {
      id: 11, sec: 3, title: 'Kompleks sonlar',
      theory: R`<p>$z=a+bi$, bunda $i^2=-1$; $a=\operatorname{Re}z$, $b=\operatorname{Im}z$. Kompleks son tekislikda $(a;b)$ nuqta yoki radius-vektor bilan tasvirlanadi.</p>
<p><b>Modul</b> $r=|z|$ — koordinata boshigacha masofa, <b>argument</b> $\varphi$ — $Ox$ musbat yo‘nalishi bilan burchak. Ko‘paytirishda modullar ko‘paytiriladi, argumentlar qo‘shiladi.</p>`,
      formulas: [
        ['Modul va argument', R`r=\sqrt{a^2+b^2},\quad \operatorname{tg}\varphi=\frac ba`],
        ['Trigonometrik va ko‘rsatkichli shakl', R`z=r(\cos\varphi+i\sin\varphi)=re^{i\varphi}`],
        ['Muavr formulasi', R`z^n=r^n(\cos n\varphi+i\sin n\varphi)`],
        ['n-darajali ildizlar', R`\sqrt[n]{z}=\sqrt[n]{r}\left(\cos\frac{\varphi+2\pi k}{n}+i\sin\frac{\varphi+2\pi k}{n}\right)`],
        ['Qo‘shma son bilan ko‘paytma', R`z\bar z=|z|^2`]
      ],
      example: {
        q: R`$z=1+i$ uchun $z^8$ ni hisoblang.`,
        steps: [
          R`$r=\sqrt2$, $\varphi=\pi/4$`,
          R`Muavr: $z^8=(\sqrt2)^8(\cos2\pi+i\sin2\pi)$`,
          R`$(\sqrt2)^8=16$`
        ],
        answer: R`z^8=16`,
        solver: { tab: 4, a: [1, 1, 0], b: [1, 0, 0], note: 'z = 1 + i vektor sifatida: |a| = r, b bilan burchak = arg z.' }
      },
      tags: ['kompleks son', 'Muavr formulasi', 'Eyler formulasi', 'argument'],
      quiz: [
        [R`$i^{10}=?$`, ['−1', '1', R`$i$`, R`$-i$`], 0, 'i¹⁰ = (i²)⁵.'],
        [R`$|3-4i|=?$`, ['5', '7', '1', '25'], 0, '√(9+16).'],
        [R`$(2+i)(2-i)=?$`, ['5', '3', R`$4-i$`, R`$4+i$`], 0, '4 − i² = 5.']
      ]
    },
    {
      id: 12, sec: 3, title: 'To‘plamlar, funksiya va uning xossalari',
      theory: R`<p><b>Funksiya</b> — $X$ to‘plamning har bir elementiga $Y$ ning yagona elementini mos qo‘yuvchi qoida: $y=f(x)$. $X$ — aniqlanish sohasi $D(f)$, qiymatlar to‘plami $E(f)$.</p>
<p>Xossalari: juft ($f(-x)=f(x)$), toq ($f(-x)=-f(x)$), davriy, monoton, chegaralangan. Grafik almashtirishlari: $y=A\,f\big(k(x-a)\big)+c$.</p>`,
      formulas: [
        ['To‘plamlar birlashmasi quvvati', R`|A\cup B|=|A|+|B|-|A\cap B|`],
        ['De Morgan qonunlari', R`\overline{A\cup B}=\bar A\cap\bar B,\quad\overline{A\cap B}=\bar A\cup\bar B`],
        ['Juft va toq funksiya', R`f(-x)=f(x);\qquad f(-x)=-f(x)`],
        ['Grafik almashtirish', R`y=A\,f(k(x-a))+c`],
        ['Teskari funksiya', R`f^{-1}(f(x))=x`]
      ],
      example: {
        q: R`$f(x)=\sqrt{4-x^2}$ ning aniqlanish va qiymatlar sohasini toping.`,
        steps: [
          R`Ildiz ostidagi ifoda manfiy emas: $4-x^2\ge0$`,
          R`$-2\le x\le2$`,
          R`$0\le\sqrt{4-x^2}\le2$`
        ],
        answer: R`D(f)=[-2;2],\ E(f)=[0;2]`,
        solver: { tab: 3, mode: 'deriv', expr: 'sqrt(4-x^2)' }
      },
      tags: ['to‘plam', 'funksiya', 'aniqlanish sohasi', 'juft toq funksiya'],
      quiz: [
        [R`$f(x)=x^3$ funksiya:`, ['toq', 'juft', 'na juft, na toq', 'davriy'], 0, 'f(−x) = −f(x).'],
        [R`$y=\ln(x-3)$ aniqlanish sohasi:`, [R`$x>3$`, R`$x\ge3$`, R`$x>0$`, R`$x\ne3$`], 0, 'Logarifm argumenti musbat.'],
        [R`$y=f(x-2)$ grafigi $y=f(x)$ dan qanday olinadi?`, ['2 birlik o‘ngga surib', '2 birlik chapga surib', '2 birlik yuqoriga surib', '2 birlik pastga surib'], 0, 'x − a → o‘ngga a.']
      ]
    },
    {
      id: 13, sec: 3, title: 'Sonli ketma-ketlik va uning limiti',
      theory: R`<p>$a$ soni $\{x_n\}$ ketma-ketlikning <b>limiti</b> deyiladi, agar istalgan $\varepsilon>0$ uchun shunday $N$ topilsaki, barcha $n>N$ da $|x_n-a|<\varepsilon$ bo‘lsa.</p>
<p>Limitga ega ketma-ketlik yaqinlashuvchi deyiladi. Monoton va chegaralangan ketma-ketlik albatta yaqinlashadi (Veyershtrass teoremasi).</p>`,
      formulas: [
        ['Limit ta’rifi', R`\forall\varepsilon>0\ \exists N:\ n>N\Rightarrow|x_n-a|<\varepsilon`],
        ['e soni', R`e=\lim_{n\to\infty}\left(1+\frac1n\right)^n\approx2.71828`],
        ['Geometrik progressiya limiti', R`\lim_{n\to\infty}q^n=0,\quad |q|<1`],
        ['Ratsional ifoda limiti (teng daraja)', R`\lim_{n\to\infty}\frac{a_kn^k+\dots}{b_kn^k+\dots}=\frac{a_k}{b_k}`]
      ],
      example: {
        q: R`$\lim\limits_{n\to\infty}\dfrac{3n^2+1}{n^2-2n}$ ni toping.`,
        steps: [
          R`Surat va maxrajni $n^2$ ga bo‘lamiz`,
          R`$\dfrac{3+1/n^2}{1-2/n}$`,
          R`$n\to\infty$ da $1/n\to0$`
        ],
        answer: R`3`,
        solver: { tab: 3, mode: 'limit', expr: '(3x^2+1)/(x^2-2x)', point: 'inf' }
      },
      tags: ['ketma-ketlik', 'ketma-ketlik limiti', 'e soni'],
      quiz: [
        [R`$\lim\limits_{n\to\infty}\frac{1}{n}=?$`, ['0', '1', '∞', 'mavjud emas'], 0, '1/n cheksiz kichik.'],
        [R`$x_n=(-1)^n$ ketma-ketlik:`, ['uzoqlashuvchi', '1 ga yaqinlashadi', '0 ga yaqinlashadi', '−1 ga yaqinlashadi'], 0, 'Ikki xil qismiy limit bor.'],
        [R`$\lim\limits_{n\to\infty}\frac{5n+2}{2n-1}=?$`, ['5/2', '2/5', '−2', '∞'], 0, 'Bosh koeffitsiyentlar nisbati.']
      ]
    },
    {
      id: 14, sec: 3, title: 'Funksiya limiti va ajoyib limitlar',
      theory: R`<p>$\lim\limits_{x\to a}f(x)=A$: $x$ $a$ ga yaqinlashganda $f(x)$ $A$ ga istalgancha yaqinlashadi ($f(a)$ aniqlangan bo‘lishi shart emas).</p>
<p>Noaniqliklar: $\frac00,\ \frac\infty\infty,\ 0\cdot\infty,\ \infty-\infty,\ 1^\infty$. Ularni ko‘paytuvchilarga ajratish, qo‘shmasiga ko‘paytirish, ekvivalent cheksiz kichiklar yoki Lopital qoidasi bilan ochamiz.</p>`,
      formulas: [
        ['Birinchi ajoyib limit', R`\lim_{x\to0}\frac{\sin x}{x}=1`],
        ['Ikkinchi ajoyib limit', R`\lim_{x\to\infty}\left(1+\frac1x\right)^x=e`],
        ['Ekvivalent cheksiz kichiklar', R`\sin x\sim x,\ \ln(1+x)\sim x,\ e^x-1\sim x,\ 1-\cos x\sim\tfrac{x^2}{2}`],
        ['Lopital qoidasi', R`\lim\frac{f(x)}{g(x)}=\lim\frac{f'(x)}{g'(x)}`]
      ],
      example: {
        q: R`$\lim\limits_{x\to2}\dfrac{x^2-4}{x-2}$ ni toping.`,
        steps: [
          R`$x=2$ da $\frac00$ noaniqlik`,
          R`$\dfrac{(x-2)(x+2)}{x-2}=x+2$`,
          R`$x\to2$ da $x+2\to4$`
        ],
        answer: R`4`,
        solver: { tab: 3, mode: 'limit', expr: '(x^2-4)/(x-2)', point: '2' }
      },
      tags: ['funksiya limiti', 'ajoyib limit', 'Lopital qoidasi', 'noaniqlik'],
      quiz: [
        [R`$\lim\limits_{x\to0}\frac{\sin 5x}{x}=?$`, ['5', '1', '1/5', '0'], 0, 'sin5x ~ 5x.'],
        [R`$\lim\limits_{x\to0}\frac{1-\cos x}{x^2}=?$`, ['1/2', '1', '0', '2'], 0, '1 − cos x ~ x²/2.'],
        [R`$\lim\limits_{x\to\infty}\left(1+\frac{2}{x}\right)^x=?$`, [R`$e^2$`, R`$e$`, '1', '∞'], 0, '(1+k/x)^x → e^k.']
      ]
    },
    {
      id: 15, sec: 3, title: 'Uzluksizlik va uzilish nuqtalari',
      theory: R`<p>$f$ funksiya $x_0$ da <b>uzluksiz</b>, agar $\lim\limits_{x\to x_0}f(x)=f(x_0)$.</p>
<p><b>1-tur uzilish</b>: bir tomonli limitlar chekli. Ular teng bo‘lsa — <i>bartaraf etiladigan</i>, teng bo‘lmasa — <i>sakrash</i>. <b>2-tur uzilish</b>: bir tomonli limitlardan kamida biri cheksiz yoki mavjud emas.</p>
<p>$x=x_0$ da cheksiz uzilish bo‘lsa — vertikal asimptota.</p>`,
      formulas: [
        ['Uzluksizlik sharti', R`f(x_0-0)=f(x_0)=f(x_0+0)`],
        ['Sakrash kattaligi', R`\delta=f(x_0+0)-f(x_0-0)`],
        ['Vertikal asimptota', R`\lim_{x\to x_0\pm0}f(x)=\pm\infty`],
        ['Og‘ma asimptota', R`y=kx+b,\ k=\lim_{x\to\infty}\frac{f(x)}{x},\ b=\lim_{x\to\infty}(f(x)-kx)`]
      ],
      example: {
        q: R`$f(x)=\dfrac{1}{x-1}$ uchun $x=1$ nuqtani tekshiring.`,
        steps: [
          R`$\lim\limits_{x\to1-0}f(x)=-\infty$`,
          R`$\lim\limits_{x\to1+0}f(x)=+\infty$`,
          R`Bir tomonli limitlar cheksiz`
        ],
        answer: R`x=1\ \text{— 2-tur uzilish, vertikal asimptota}`,
        solver: { tab: 3, mode: 'limit', expr: '1/(x-1)', point: '1' }
      },
      tags: ['uzluksizlik', 'uzilish nuqtasi', 'asimptota'],
      quiz: [
        [R`$f(x)=\frac{\sin x}{x}$ uchun $x=0$:`, ['bartaraf etiladigan uzilish', '2-tur uzilish', 'sakrash', 'uzluksiz'], 0, 'Limit 1 ga teng, lekin f(0) aniqlanmagan.'],
        [R`$f(x)=\operatorname{sign}x$ da $x=0$ dagi sakrash:`, ['2', '1', '0', '∞'], 0, '1 − (−1) = 2.'],
        [R`$f(x)=\frac{1}{x^2-4}$ ning vertikal asimptotalari:`, [R`$x=\pm2$`, R`$x=4$`, R`$x=0$`, R`$y=\pm2$`], 0, 'Maxraj nolga aylanadi.']
      ]
    },
    {
      id: 16, sec: 3, title: 'Hosila va differensial',
      theory: R`<p><b>Hosila</b> — funksiya orttirmasining argument orttirmasiga nisbati limiti. Geometrik ma’nosi: urinmaning burchak koeffitsiyenti; fizik ma’nosi: o‘zgarish tezligi.</p>
<p>Kesuvchi chiziq $\Delta x\to0$ da urinmaga aylanadi. <b>Differensial</b> $dy=f'(x)\,dx$ orttirmaning bosh chiziqli qismi.</p>`,
      formulas: [
        ['Hosila ta’rifi', R`f'(x_0)=\lim_{\Delta x\to0}\frac{f(x_0+\Delta x)-f(x_0)}{\Delta x}`],
        ['Urinma tenglamasi', R`y=f(x_0)+f'(x_0)(x-x_0)`],
        ['Ko‘paytma va bo‘linma', R`(uv)'=u'v+uv',\quad\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}`],
        ['Murakkab funksiya', R`\big(f(g(x))\big)'=f'(g(x))\,g'(x)`],
        ['Hosilalar jadvali', R`(x^n)'=nx^{n-1},\ (e^x)'=e^x,\ (\ln x)'=\tfrac1x,\ (\sin x)'=\cos x,\ (\cos x)'=-\sin x`]
      ],
      example: {
        q: R`$y=x^2\sin x$ funksiyaning hosilasini toping.`,
        steps: [
          R`Ko‘paytma qoidasi: $(uv)'=u'v+uv'$`,
          R`$u=x^2,\ u'=2x$; $v=\sin x,\ v'=\cos x$`
        ],
        answer: R`y'=2x\sin x+x^2\cos x`,
        solver: { tab: 3, mode: 'deriv', expr: 'x^2*sin(x)' }
      },
      tags: ['hosila', 'urinma', 'differensial', 'murakkab funksiya hosilasi'],
      quiz: [
        [R`$(x^5)'=?$`, [R`$5x^4$`, R`$x^4$`, R`$5x^5$`, R`$\frac{x^6}{6}$`], 0, 'n·xⁿ⁻¹.'],
        [R`$(\sin 3x)'=?$`, [R`$3\cos 3x$`, R`$\cos 3x$`, R`$-3\cos 3x$`, R`$3\sin x$`], 0, 'Ichki funksiya hosilasi 3.'],
        [R`$y=x^2$ ga $x=1$ nuqtada urinma:`, [R`$y=2x-1$`, R`$y=2x+1$`, R`$y=x$`, R`$y=2x$`], 0, 'y = 1 + 2(x−1).']
      ]
    },
    {
      id: 17, sec: 3, title: 'Funksiyani hosila yordamida tekshirish',
      theory: R`<p>$f'>0$ oraliqda funksiya o‘sadi, $f'<0$ da kamayadi. $f'$ ishorasi $+\to-$ o‘zgarsa — <b>maksimum</b>, $-\to+$ bo‘lsa — <b>minimum</b>.</p>
<p>$f''>0$ da grafik botiq (qavariqligi pastga), $f''<0$ da qavariq. $f''$ ishorasi o‘zgaradigan nuqta — <b>egilish nuqtasi</b>.</p>`,
      formulas: [
        ['Kritik nuqtalar', R`f'(x_0)=0\ \text{yoki mavjud emas}`],
        ['Ikkinchi tartibli belgi', R`f'(x_0)=0,\ f''(x_0)<0\Rightarrow\max;\quad f''(x_0)>0\Rightarrow\min`],
        ['Egilish nuqtasi', R`f''(x_0)=0\ \text{va ishora o‘zgaradi}`],
        ['Lagranj teoremasi', R`f(b)-f(a)=f'(c)(b-a),\quad c\in(a;b)`]
      ],
      example: {
        q: R`$y=x^3-3x$ funksiyani ekstremum va egilishga tekshiring.`,
        steps: [
          R`$y'=3x^2-3=0\Rightarrow x=\pm1$`,
          R`$y''=6x$: $y''(-1)<0$ — maksimum, $y(-1)=2$`,
          R`$y''(1)>0$ — minimum, $y(1)=-2$`,
          R`$y''=0\Rightarrow x=0$ — egilish nuqtasi`
        ],
        answer: R`\max(-1;2),\ \min(1;-2),\ \text{egilish}(0;0)`,
        solver: { tab: 3, mode: 'deriv', expr: 'x^3-3x' }
      },
      tags: ['ekstremum', 'maksimum minimum', 'egilish nuqtasi', 'funksiyani tekshirish'],
      quiz: [
        [R`$y=x^2-4x$ ning minimum nuqtasi:`, [R`$x=2$`, R`$x=4$`, R`$x=0$`, R`$x=-2$`], 0, '2x − 4 = 0.'],
        [R`$f'(x)<0$ oraliqda funksiya:`, ['kamayadi', 'o‘sadi', 'o‘zgarmas', 'botiq'], 0, 'Manfiy hosila — kamayish.'],
        [R`$y=x^3$ da $x=0$ nuqta:`, ['egilish nuqtasi', 'minimum', 'maksimum', 'uzilish'], 0, 'y″ ishorasini o‘zgartiradi.']
      ]
    },
    {
      id: 18, sec: 3, title: 'Aniqmas integral',
      theory: R`<p>$F'(x)=f(x)$ bo‘lsa, $F$ — $f$ ning <b>boshlang‘ich funksiyasi</b>. Barcha boshlang‘ichlar to‘plami $\int f(x)\,dx=F(x)+C$ — grafiklari vertikal siljitilgan egri chiziqlar oilasi.</p>
<p>Usullar: bevosita integrallash, o‘rniga qo‘yish (almashtirish), bo‘laklab integrallash, ratsional kasrlarni sodda kasrlarga ajratish.</p>`,
      formulas: [
        ['Darajali funksiya', R`\int x^n dx=\frac{x^{n+1}}{n+1}+C,\ n\ne-1`],
        ['Asosiy jadval', R`\int\frac{dx}{x}=\ln|x|+C,\ \int e^xdx=e^x+C,\ \int\cos x\,dx=\sin x+C`],
        ['Arktangens va arksinus', R`\int\frac{dx}{1+x^2}=\operatorname{arctg}x+C,\ \int\frac{dx}{\sqrt{1-x^2}}=\arcsin x+C`],
        ['O‘rniga qo‘yish', R`\int f(g(x))g'(x)\,dx=\int f(t)\,dt`],
        ['Bo‘laklab integrallash', R`\int u\,dv=uv-\int v\,du`]
      ],
      example: {
        q: R`$\int x\,e^x\,dx$ ni hisoblang.`,
        steps: [
          R`$u=x,\ dv=e^xdx\Rightarrow du=dx,\ v=e^x$`,
          R`$\int xe^xdx=xe^x-\int e^xdx$`
        ],
        answer: R`(x-1)e^x+C`,
        solver: { tab: 3, mode: 'integral', expr: 'x*e^x' }
      },
      tags: ['aniqmas integral', 'boshlang‘ich funksiya', 'bo‘laklab integrallash'],
      quiz: [
        [R`$\int 3x^2dx=?$`, [R`$x^3+C$`, R`$6x+C$`, R`$3x^3+C$`, R`$\frac{x^3}{3}+C$`], 0, '(x³)′ = 3x².'],
        [R`$\int \sin x\,dx=?$`, [R`$-\cos x+C$`, R`$\cos x+C$`, R`$\sin x+C$`, R`$-\sin x+C$`], 0, '(−cos x)′ = sin x.'],
        [R`$\int e^{2x}dx=?$`, [R`$\frac12e^{2x}+C$`, R`$2e^{2x}+C$`, R`$e^{2x}+C$`, R`$\frac{e^{2x+1}}{2x+1}+C$`], 0, 'Chiziqli argument koeffitsiyentiga bo‘linadi.']
      ]
    },
    {
      id: 19, sec: 3, title: 'Aniq integral',
      theory: R`<p>Aniq integral — <b>integral yig‘indilar limiti</b>: $[a,b]$ ni bo‘laklarga bo‘lib, to‘g‘ri to‘rtburchaklar yuzalarini qo‘shamiz va bo‘laklar sonini cheksizlikka intiltiramiz.</p>
<p>Nyuton–Leybnits formulasi integralni boshlang‘ich funksiya orqali hisoblaydi.</p>`,
      formulas: [
        ['Integral yig‘indi', R`\int_a^b f(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^{n}f(\xi_i)\,\Delta x_i`],
        ['Nyuton–Leybnits', R`\int_a^b f(x)\,dx=F(b)-F(a)`],
        ['Xossalar', R`\int_a^b=-\int_b^a,\quad\int_a^b=\int_a^c+\int_c^b`],
        ['O‘rta qiymat', R`f_{o'rt}=\frac{1}{b-a}\int_a^b f(x)\,dx`],
        ['Simpson formulasi', R`\int_a^b f\,dx\approx\frac{h}{3}\big(y_0+4y_1+2y_2+\dots+4y_{n-1}+y_n\big)`]
      ],
      example: {
        q: R`$\displaystyle\int_0^2x^2dx$ ni hisoblang.`,
        steps: [
          R`$F(x)=\dfrac{x^3}{3}$`,
          R`$F(2)-F(0)=\dfrac83-0$`
        ],
        answer: R`\frac83`,
        solver: { tab: 3, mode: 'integral', expr: 'x^2', a: '0', b: '2' }
      },
      tags: ['aniq integral', 'Nyuton-Leybnits', 'integral yig‘indi'],
      quiz: [
        [R`$\int_0^1 2x\,dx=?$`, ['1', '2', '0', '1/2'], 0, 'x² |₀¹ = 1.'],
        [R`$\int_{-a}^{a}x^3dx=?$`, ['0', R`$a^4/2$`, R`$a^4/4$`, R`$2a^4$`], 0, 'Toq funksiya, simmetrik oraliq.'],
        [R`$\int_a^a f(x)\,dx=?$`, ['0', '1', R`$f(a)$`, R`$2f(a)$`], 0, 'Oraliq uzunligi nol.']
      ]
    },
    {
      id: 20, sec: 3, title: 'Aniq integralning tatbiqlari',
      theory: R`<p>Aniq integral yordamida <b>egri chiziqli trapetsiya yuzi</b>, ikki chiziq orasidagi yuza, aylanish jismi hajmi va yoy uzunligi hisoblanadi.</p>
<p>Ikki funksiya orasidagi yuza: yuqoridagi funksiyadan pastdagisini ayiramiz. Grafiklar kesishsa, oraliqni bo‘lib hisoblash yoki modul olish kerak.</p>`,
      formulas: [
        ['Egri chiziqlar orasidagi yuza', R`S=\int_a^b|f(x)-g(x)|\,dx`],
        ['Aylanish jismi hajmi (Ox)', R`V_x=\pi\int_a^b f^2(x)\,dx`],
        ['Yoy uzunligi', R`L=\int_a^b\sqrt{1+(f'(x))^2}\,dx`],
        ['Aylanish sirti yuzi', R`S=2\pi\int_a^b f(x)\sqrt{1+(f'(x))^2}\,dx`],
        ['Qutb koordinatalarida yuza', R`S=\frac12\int_\alpha^\beta r^2(\varphi)\,d\varphi`]
      ],
      example: {
        q: R`$y=x$ va $y=x^2$ chiziqlari orasidagi yuzani toping.`,
        steps: [
          R`Kesishish: $x^2=x\Rightarrow x=0,\ 1$`,
          R`$[0;1]$ da $x\ge x^2$`,
          R`$S=\int_0^1(x-x^2)dx=\frac12-\frac13$`
        ],
        answer: R`S=\frac16`,
        solver: { tab: 3, mode: 'integral', expr: 'x - x^2', a: '0', b: '1' }
      },
      tags: ['yuza hisoblash', 'aylanish jismi hajmi', 'yoy uzunligi', 'egri chiziqli trapetsiya'],
      quiz: [
        [R`$y=x$, $x\in[0;2]$ va $Ox$ orasidagi yuza:`, ['2', '4', '1', '8'], 0, 'Uchburchak: 2·2/2.'],
        ['Aylanish jismi hajmi formulasida qaysi ko‘paytuvchi bor?', [R`$\pi f^2(x)$`, R`$2\pi f(x)$`, R`$f(x)$`, R`$\pi f(x)$`], 0, 'Kesim — doira: πr².'],
        [R`$y=\sin x$, $[0;\pi]$ ostidagi yuza:`, ['2', '0', '1', R`$\pi$`], 0, '−cos π + cos 0 = 2.']
      ]
    },
    {
      id: 21, sec: 3, title: 'Ko‘p o‘zgaruvchili funksiyalar. Xususiy hosilalar',
      theory: R`<p>$z=f(x,y)$ funksiyaning grafigi — fazodagi sirt. <b>Xususiy hosila</b> $\partial f/\partial x$ — $y$ o‘zgarmas deb olingandagi hosila.</p>
<p><b>Gradient</b> funksiya eng tez o‘sadigan yo‘nalishni ko‘rsatadi. Ekstremum uchun zarur shart: barcha xususiy hosilalar nol. Yetarli shart $D=AC-B^2$ ishorasi bilan aniqlanadi.</p>`,
      formulas: [
        ['Xususiy hosila', R`\frac{\partial f}{\partial x}=\lim_{\Delta x\to0}\frac{f(x+\Delta x,y)-f(x,y)}{\Delta x}`],
        ['To‘la differensial', R`dz=f'_x\,dx+f'_y\,dy`],
        ['Gradient', R`\nabla f=(f'_x,\,f'_y)`],
        ['Urinma tekislik', R`z=z_0+f'_x(x-x_0)+f'_y(y-y_0)`],
        ['Ekstremum sharti', R`D=f''_{xx}f''_{yy}-(f''_{xy})^2>0;\ f''_{xx}>0\Rightarrow\min,\ f''_{xx}<0\Rightarrow\max`]
      ],
      example: {
        q: R`$z=x^2y+3y^2$ funksiyaning xususiy hosilalarini $(1;2)$ nuqtada toping.`,
        steps: [
          R`$z'_x=2xy$ ($y$ — o‘zgarmas)`,
          R`$z'_y=x^2+6y$ ($x$ — o‘zgarmas)`,
          R`$z'_x(1;2)=4$, $z'_y(1;2)=13$`
        ],
        answer: R`\nabla z(1;2)=(4;\,13)`,
        solver: { tab: 3, mode: 'deriv', expr: '2x^2+12', note: 'y = 2 kesimi: z(x, 2) = 2x^2 + 12. x = 1 dagi hosila z′x(1; 2) = 4.' }
      },
      tags: ['xususiy hosila', 'gradient', 'ko‘p o‘zgaruvchili funksiya', 'urinma tekislik'],
      quiz: [
        [R`$z=x^3y^2$ uchun $z'_x=?$`, [R`$3x^2y^2$`, R`$2x^3y$`, R`$6x^2y$`, R`$3x^2$`], 0, 'y o‘zgarmas.'],
        [R`$f=x^2+y^2$ ning minimum nuqtasi:`, [R`$(0;0)$`, R`$(1;1)$`, R`$(1;0)$`, 'yo‘q'], 0, 'Gradient (2x, 2y) = 0.'],
        [R`$D=AC-B^2<0$ bo‘lsa:`, ['ekstremum yo‘q (egar)', 'minimum', 'maksimum', 'har doim minimum'], 0, 'Egar nuqta.']
      ]
    },
    {
      id: 22, sec: 3, title: 'Differensial tenglamalar',
      theory: R`<p>Noma’lum funksiya va uning hosilalari qatnashgan tenglama — <b>differensial tenglama</b>. $y'=f(x,y)$ tenglama har bir nuqtada yechim grafigining qiyaligini beradi — bu <b>yo‘nalishlar maydoni</b>.</p>
<p>Umumiy yechim o‘zgarmas $C$ ni o‘z ichiga oladi (integral egri chiziqlar oilasi); $y(x_0)=y_0$ sharti (Koshi masalasi) bitta egri chiziqni ajratadi.</p>`,
      formulas: [
        ['O‘zgaruvchilari ajraladigan', R`\frac{dy}{dx}=f(x)g(y)\Rightarrow\int\frac{dy}{g(y)}=\int f(x)\,dx`],
        ['Birinchi tartibli chiziqli', R`y'+p(x)y=q(x),\quad y=e^{-\int p\,dx}\left(\int q\,e^{\int p\,dx}dx+C\right)`],
        ['Ikkinchi tartibli, o‘zgarmas koeffitsiyentli', R`y''+py'+qy=0\Rightarrow k^2+pk+q=0`],
        ['Haqiqiy har xil ildizlar', R`y=C_1e^{k_1x}+C_2e^{k_2x}`],
        ['Eyler usuli', R`y_{n+1}=y_n+h\,f(x_n,y_n)`]
      ],
      example: {
        q: R`$y'=2xy$, $y(0)=3$ Koshi masalasini yeching.`,
        steps: [
          R`$\dfrac{dy}{y}=2x\,dx$`,
          R`$\ln|y|=x^2+C_1\Rightarrow y=Ce^{x^2}$`,
          R`$y(0)=3\Rightarrow C=3$`
        ],
        answer: R`y=3e^{x^2}`,
        solver: { tab: 3, mode: 'deriv', expr: '3*e^(x^2)', note: 'Topilgan yechimni tekshiramiz: hosilasi 2xy ga teng bo‘lishi kerak.' }
      },
      tags: ['differensial tenglama', 'Koshi masalasi', 'yo‘nalishlar maydoni', 'Eyler usuli'],
      quiz: [
        [R`$y'=y$ tenglamaning umumiy yechimi:`, [R`$y=Ce^x$`, R`$y=x+C$`, R`$y=Cx$`, R`$y=\ln x+C$`], 0, '(Ceˣ)′ = Ceˣ.'],
        [R`$y''+y=0$ ning xarakteristik ildizlari:`, [R`$\pm i$`, R`$\pm1$`, R`$0,\,-1$`, R`$1,\,1$`], 0, 'k² + 1 = 0.'],
        [R`$y'=2x$, $y(0)=1$ yechimi:`, [R`$y=x^2+1$`, R`$y=x^2$`, R`$y=2x+1$`, R`$y=x^2-1$`], 0, 'y = x² + C, C = 1.']
      ]
    },
    {
      id: 23, sec: 3, title: 'Sonli qatorlar',
      theory: R`<p>$\sum u_n$ qator <b>yaqinlashadi</b>, agar qismiy yig‘indilar $S_n$ chekli limitga ega bo‘lsa. Zarur shart: $u_n\to0$ (lekin yetarli emas — garmonik qator uzoqlashadi).</p>
<p>Alomatlar: taqqoslash, Dalamber, Koshi, integral alomati; ishorasi almashinuvchi qatorlar uchun Leybnits alomati.</p>`,
      formulas: [
        ['Geometrik qator', R`\sum_{n=0}^{\infty}q^n=\frac{1}{1-q},\ |q|<1`],
        ['Dirixle (umumlashgan garmonik) qatori', R`\sum\frac{1}{n^p}\ \text{yaqinlashadi}\iff p>1`],
        ['Dalamber alomati', R`D=\lim\frac{u_{n+1}}{u_n};\ D<1\ \text{yaqinlashadi},\ D>1\ \text{uzoqlashadi}`],
        ['Koshi alomati', R`K=\lim\sqrt[n]{u_n};\ K<1\ \text{yaqinlashadi}`],
        ['Leybnits alomati', R`\sum(-1)^{n}u_n:\ u_n\downarrow0\Rightarrow\text{yaqinlashadi}`]
      ],
      example: {
        q: R`$\sum\limits_{n=1}^\infty\dfrac{n}{2^n}$ qatorni Dalamber alomati bilan tekshiring.`,
        steps: [
          R`$\dfrac{u_{n+1}}{u_n}=\dfrac{n+1}{2n}$`,
          R`$D=\lim\dfrac{n+1}{2n}=\dfrac12<1$`
        ],
        answer: R`\text{qator yaqinlashadi (yig‘indisi 2)}`,
        solver: { tab: 3, mode: 'limit', expr: '(x+1)/(2x)', point: 'inf', note: 'Dalamber nisbati u(n+1)/u(n), bunda n o‘rniga x yozilgan.' }
      },
      tags: ['sonli qator', 'Dalamber alomati', 'garmonik qator', 'yaqinlashish'],
      quiz: [
        [R`$\sum\frac1n$ qator:`, ['uzoqlashadi', 'yaqinlashadi', '1 ga teng', '2 ga teng'], 0, 'Garmonik qator.'],
        [R`$\sum_{n=0}^\infty\left(\frac12\right)^n=?$`, ['2', '1', '1/2', '∞'], 0, '1/(1 − ½).'],
        ['Qator yaqinlashishining zarur sharti:', [R`$u_n\to0$`, R`$u_n\to1$`, R`$u_n>0$`, R`$u_n$ o‘suvchi`], 0, 'Bajarilmasa qator uzoqlashadi.']
      ]
    },
    {
      id: 24, sec: 3, title: 'Funksional qatorlar. Teylor qatori',
      theory: R`<p>$\sum c_n(x-a)^n$ — <b>darajali qator</b>; u $|x-a|<R$ da yaqinlashadi ($R$ — yaqinlashish radiusi).</p>
<p>Yetarlicha silliq funksiya <b>Teylor qatoriga</b> yoyiladi. $a=0$ bo‘lsa — Makloren qatori. Ko‘phad hadlari ko‘paygan sari funksiyani kattaroq oraliqda aniqroq yaqinlashtiradi.</p>`,
      formulas: [
        ['Teylor qatori', R`f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}(x-a)^n`],
        ['Eksponenta', R`e^x=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\dots`],
        ['Sinus va kosinus', R`\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\dots,\quad\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\dots`],
        ['Logarifm', R`\ln(1+x)=x-\frac{x^2}{2}+\frac{x^3}{3}-\dots,\ -1<x\le1`],
        ['Yaqinlashish radiusi', R`R=\lim_{n\to\infty}\left|\frac{c_n}{c_{n+1}}\right|`]
      ],
      example: {
        q: R`$e^{0.1}$ ni Teylor qatorining 4 ta hadi bilan hisoblang.`,
        steps: [
          R`$e^x\approx1+x+\dfrac{x^2}{2}+\dfrac{x^3}{6}$`,
          R`$1+0.1+0.005+0.000167$`
        ],
        answer: R`e^{0.1}\approx1.105167`,
        solver: { tab: 3, mode: 'deriv', expr: '1+x+x^2/2+x^3/6', note: 'Teylor ko‘phadi. x0 maydoniga 0.1 yozib ko‘ring.' }
      },
      tags: ['Teylor qatori', 'Makloren qatori', 'darajali qator', 'yaqinlashish radiusi'],
      quiz: [
        [R`$\sin x$ yoyilmasida qaysi darajalar qatnashadi?`, ['faqat toq', 'faqat juft', 'barchasi', 'faqat birinchi'], 0, 'sin — toq funksiya.'],
        [R`$e^x$ Makloren qatorida $x^3$ koeffitsiyenti:`, ['1/6', '1/3', '1', '6'], 0, '1/3!.'],
        [R`$\sum x^n$ ning yaqinlashish radiusi:`, ['1', '0', '∞', '2'], 0, '|x| < 1.']
      ]
    }
  );
})();
