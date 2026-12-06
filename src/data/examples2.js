import { fmt, pick, R } from '../lib/util.js'

// Příklady 2. písemky (cv. 8–11). Bez videí (ep: null), místo nich tahák se vzorci.
const n = (q, a, h, w, l, m = []) => ({ q, a, h, w, l, m })
const ch = (q, opts, a, w, l) => ({ q, opts, a, w, l })

export const GENS2 = {
  solow: [
    { topic: 'Solow: stálý stav', src: 'cv. 8, př. 1', ep: null, sc: 0, gen(r) {
      let s = 0.2, d = 0.05, nn = 0.001, k = 9
      if (r) { s = pick([0.15, 0.2, 0.25, 0.3]); d = pick([0.04, 0.05, 0.06]); nn = pick([0.001, 0.01, 0.02]); k = pick([4, 9, 16, 25]) }
      const y = ((d + nn) * k) / s
      return { text: `Ekonomika s konstantními výnosy z rozsahu a klesajícími výnosy z kapitálu. Míra úspor ${fmt(s * 100)} %, míra opotřebení ${fmt(d * 100)} %, růst populace ${fmt(nn * 100, 1)} %. Technologický pokrok neprobíhá. Kapitál na pracovníka ve stálém stavu je k* = ${k}.`, steps: [
        n('Kolik je (δ + n)·k* (investice potřebné na udržení k*)?', (d + nn) * k, '(δ + n)·k*', `${fmt(d + nn, 3)} · ${k} = ${fmt((d + nn) * k, 4)}`, 'Každý rok se část kapitálu opotřebuje (δ) a přibudou noví pracovníci, které je třeba vybavit (n). Tolik se musí investovat, aby k zůstalo stejné.'),
        n('Produkt na pracovníka y*', y, 's·y* = (δ + n)·k*  →  y* = (δ + n)·k* / s', `${fmt((d + nn) * k, 4)} / ${fmt(s)} = ${fmt(y, 4)}`, 'Ve stálém stavu se investuje přesně tolik, kolik je potřeba na udržení. Investice jsou s·y, takže y = potřebné investice / s.', [[(d + nn) * k * s, 'Děl s, nenásob: s·y = (δ+n)k.']]),
        n('Spotřeba na pracovníka c*', (1 - s) * y, 'c* = (1 − s)·y*', `${fmt(1 - s)} · ${fmt(y, 4)} = ${fmt((1 - s) * y, 4)}`, 'Z produktu se s uspoří, zbytek (1 − s) se spotřebuje.'),
        ch('Co se stane s k*, když vzroste míra úspor s?', ['k* vzroste', 'k* klesne', 'k* se nezmění'], 0, 'Vyšší s posune sf(k) nahoru, průsečík s (δ+n)k je víc vpravo: k* i y* rostou. Tempo růstu se ale zvýší jen dočasně.', 'Víc se spoří = víc se investuje = kapitál na pracovníka roste, dokud se nové, vyšší investice nevyrovnají s opotřebením.'),
      ] }
    } },
    { topic: 'Solow: Cobb-Douglas y = √k', src: 'cv. 8, př. 2', ep: null, sc: 0, gen(r) {
      let s = 0.3, d = 0.05, nn = 0.01
      if (r) { s = pick([0.2, 0.24, 0.3, 0.36, 0.4]); d = pick([0.04, 0.05, 0.08]); nn = pick([0, 0.01, 0.02]) }
      const k = (s / (d + nn)) ** 2, y = Math.sqrt(k)
      return { text: `Produkční funkce na pracovníka je y = √k. Míra úspor je ${fmt(s * 100)} %, opotřebení ${fmt(d * 100)} %, růst populace ${fmt(nn * 100)} %, bez technologického pokroku.`, steps: [
        n('Kapitál na pracovníka ve stálém stavu k*', k, 's·√k* = (δ + n)·k*  →  √k* = s/(δ + n)  →  k* = (s/(δ + n))²', `(${fmt(s)} / ${fmt(d + nn, 3)})² = ${fmt(s / (d + nn), 4)}² = ${fmt(k, 4)}`, 'Dosadím produkční funkci do podmínky stálého stavu. Vydělím obě strany √k a umocním.', [[s / (d + nn), 'To je √k*. Ještě umocni na druhou.']]),
        n('Produkt na pracovníka y*', y, 'y* = √k*', `√${fmt(k, 4)} = ${fmt(y, 4)}`, 'Produkční funkce: odmocnina z kapitálu na pracovníka.'),
        n('Investice na pracovníka i*', s * y, 'i* = s·y*', `${fmt(s)} · ${fmt(y, 4)} = ${fmt(s * y, 4)}`, 'Investuje se, co se uspoří: s krát produkt. Kontrola: musí se rovnat (δ+n)·k*.'),
        n('Spotřeba na pracovníka c*', (1 - s) * y, 'c* = (1 − s)·y*', `${fmt(1 - s)} · ${fmt(y, 4)} = ${fmt((1 - s) * y, 4)}`, 'Co se neuspoří, to se spotřebuje.'),
      ] }
    } },
  ],
  trhzbozi: [
    { topic: 'Rovnovážný produkt a multiplikátory', src: 'cv. 9, př. 1', ep: null, sc: 0, gen(r) {
      let CA = 200, c = 0.9, I = 400, G_ = 300, TR = 100, T = 250, dG = 20, dT = 20
      if (r) { CA = pick(R(100, 300, 50)); c = pick([0.6, 0.75, 0.8, 0.9]); I = pick(R(200, 500, 50)); G_ = pick(R(200, 400, 50)); TR = pick(R(50, 150, 50)); T = pick(R(150, 300, 50)); dG = pick(R(10, 50, 10)); dT = pick(R(10, 50, 10)) }
      const A = CA - c * T + c * TR + I + G_, Yv = A / (1 - c)
      return { text: `Uzavřená ekonomika s fixními cenami: autonomní spotřeba ${CA} mld., mezní sklon ke spotřebě ${fmt(c * 100)} %, plánované investice ${I} mld., vládní výdaje ${G_} mld., transfery ${TR} mld., daně ${T} mld.`, steps: [
        n('Autonomní výdaje A = Cₐ − c·T + c·TR + I + G', A, 'spotřeba z daní a transferů se násobí sklonem c', `${CA} − ${fmt(c)}·${T} + ${fmt(c)}·${TR} + ${I} + ${G_} = ${fmt(A)}`, 'To jsou výdaje, které nezávisí na produktu. Daně a transfery mění spotřebu jen o c-násobek, protože část lidé uspoří.', [[CA - T + TR + I + G_, 'Daně a transfery mění spotřebu jen o c-násobek: −c·T, +c·TR.']]),
        n('Výdajový multiplikátor m_G = 1/(1 − c)', 1 / (1 - c), 'm_G = 1/(1 − c)', `1 / ${fmt(1 - c)} = ${fmt(1 / (1 - c), 2)}`, 'Každá koruna výdajů se stane něčím důchodem, z něj se c utratí znovu, a tak dál. Součet řady 1 + c + c² + … je 1/(1 − c).', [[1 / c, 'Dělí se (1 − c), ne c.']]),
        n('Rovnovážný produkt Y', Yv, 'Y = A / (1 − c)', `${fmt(A)} / ${fmt(1 - c)} = ${fmt(Yv)}`, 'Autonomní výdaje krát multiplikátor.', [[A / c, 'Dělí se (1 − c), ne c.']]),
        n(`O kolik vzroste Y, když G vzroste o ${dG}?`, dG / (1 - c), 'ΔY = m_G · ΔG', `${dG} / ${fmt(1 - c)} = ${fmt(dG / (1 - c))}`, 'Změna G krát výdajový multiplikátor.'),
        n(`O kolik se změní Y, když daně T vzrostou o ${dT}? (záporné číslo)`, (-c * dT) / (1 - c), 'ΔY = m_T · ΔT, m_T = −c/(1 − c)', `−${fmt(c)}/${fmt(1 - c)} · ${dT} = ${fmt((-c * dT) / (1 - c))}`, 'Daň nejdřív sníží spotřebu jen o c·ΔT (zbytek by lidé stejně uspořili), a to se pak násobí. Proto je daňový multiplikátor menší než výdajový.', [[-dT / (1 - c), 'U daní se násobí ještě c: lidé by část daně stejně uspořili.'], [(c * dT) / (1 - c), 'Vyšší daně produkt snižují: znaménko mínus.']]),
      ] }
    } },
  ],
  islm: [
    { topic: 'Rovnováha IS-LM', src: 'cv. 10', ep: null, sc: 0, gen(r) {
      let CA = 200, c = 0.75, T = 200, I0 = 200, b = 25, G_ = 200, MP = 1000, h = 100, dG = 100
      if (r) { CA = pick(R(100, 300, 50)); c = pick([0.6, 0.75, 0.8]); T = pick(R(100, 300, 50)); I0 = pick(R(150, 400, 50)); b = pick([20, 25, 50]); G_ = pick(R(100, 400, 50)); MP = pick(R(600, 1400, 100)); h = pick([50, 100]); dG = pick(R(50, 150, 50)) }
      const A = CA - c * T + I0 + G_, m = 1 / (1 - c)
      // IS: Y = A·m − b·m·r ; LM: r = (Y − M/P)/h
      const Yv = (A * m + (b * m * MP) / h) / (1 + (b * m) / h), rr = (Yv - MP) / h
      const Y2 = ((A + dG) * m + (b * m * MP) / h) / (1 + (b * m) / h), r2 = (Y2 - MP) / h
      return { text: `Uzavřená ekonomika, fixní ceny. C = ${CA} + ${fmt(c)}·(Y − T), T = ${T}, I = ${I0} − ${b}·r, G = ${G_}. Poptávka po penězích L = Y − ${h}·r, reálná nabídka peněz M/P = ${MP}. Úrok r je v procentech.`, steps: [
        n('Autonomní výdaje A = Cₐ − c·T + I₀ + G', A, 'část výdajů, která nezávisí na Y ani r', `${CA} − ${fmt(c)}·${T} + ${I0} + ${G_} = ${fmt(A)}`, 'Všechno, co se utratí bez ohledu na produkt a úrok. Z investic beru jen pevnou část I₀, část −b·r závisí na úroku.'),
        n('Křivka IS: Y = A/(1−c) − b/(1−c)·r. Kolik je A/(1−c)?', A * m, 'Y = (A − b·r)/(1 − c)', `${fmt(A)} / ${fmt(1 - c)} = ${fmt(A * m)}`, 'Rovnováha na trhu zboží: Y = C + I + G. Dosadím a vyjádřím Y. Vyjde přímka klesající v r.'),
        n('Rovnovážný produkt Y (IS = LM)', Yv, 'LM: r = (Y − M/P)/h, dosadit do IS', `Y = ${fmt(A * m)} − ${fmt(b * m)}·(Y − ${MP})/${h}  →  Y = ${fmt(Yv, 2)}`, 'Z trhu peněz vyjádřím r pomocí Y a dosadím do IS. Zbyde jedna rovnice s jedním Y.'),
        n('Rovnovážná úroková míra r (%)', rr, 'r = (Y − M/P)/h', `(${fmt(Yv, 2)} − ${MP}) / ${h} = ${fmt(rr, 2)} %`, 'Dosadím Y zpátky do LM.'),
        n(`Nové Y, když G vzroste o ${dG}`, Y2, 'A vzroste o ΔG, znovu IS = LM', `Y = ${fmt(Y2, 2)}, r = ${fmt(r2, 2)} %. Bez vytěsnění by Y vzrostlo o ${fmt(dG * m)}, ve skutečnosti jen o ${fmt(Y2 - Yv, 2)}.`, 'IS se posune doprava. Úrok vzroste, dražší úvěr sníží investice, takže produkt vzroste míň než o ΔG/(1−c). To je vytěsnění.', [[Yv + dG * m, 'To je růst bez vytěsnění. V IS-LM vzroste i úrok a část investic vypadne.']]),
      ] }
    } },
  ],
  mf: [
    { topic: 'Mundell-Fleming, plovoucí kurz', src: 'cv. 11', ep: null, sc: 0, gen(r) {
      let CA = 100, c = 0.8, T = 200, I0 = 300, b = 20, rs = 5, G_ = 200, MP = 800, h = 50, dG = 50
      if (r) { CA = pick(R(50, 200, 50)); c = pick([0.6, 0.75, 0.8]); T = pick(R(100, 300, 50)); I0 = pick(R(200, 400, 50)); b = pick([10, 20, 25]); rs = pick([3, 4, 5, 6]); G_ = pick(R(100, 300, 50)); MP = pick(R(600, 1200, 100)); h = pick([50, 100]); dG = pick(R(50, 150, 50)) }
      const Yv = MP + h * rs, C = CA + c * (Yv - T), I = I0 - b * rs, NX = Yv - C - I - G_
      return { text: `Malá otevřená ekonomika s dokonalou mobilitou kapitálu a plovoucím kurzem, fixní ceny. Světový úrok r* = ${rs} %. C = ${CA} + ${fmt(c)}·(Y − T), T = ${T}, I = ${I0} − ${b}·r, G = ${G_}. Poptávka po penězích L = Y − ${h}·r, M/P = ${MP}.`, steps: [
        n('Rovnovážný produkt Y (z LM*: M/P = L(r*, Y))', Yv, 'M/P = Y − h·r*  →  Y = M/P + h·r*', `${MP} + ${h}·${rs} = ${Yv}`, 'Úrok je daný světem. Trh peněz pak určí produkt sám: kolik peněz je, tolik transakcí se při r* dá udělat. Proto je LM* svislá.'),
        n('Spotřeba C', C, 'C = Cₐ + c·(Y − T)', `${CA} + ${fmt(c)}·(${Yv} − ${T}) = ${fmt(C)}`, 'Dosadím Y do spotřební funkce.'),
        n('Investice I při r*', I, 'I = I₀ − b·r*', `${I0} − ${b}·${rs} = ${I}`, 'Investice závisí na světovém úroku.'),
        n('Čistý export NX', NX, 'Y = C + I + G + NX  →  NX = Y − C − I − G', `${Yv} − ${fmt(C)} − ${I} − ${G_} = ${fmt(NX)}`, 'Z trhu zboží: co zbyde z produktu po domácích výdajích, musí koupit cizina. Kurz se nastaví tak, aby to vyšlo.'),
        ch(`Vláda zvýší G o ${dG}. Co se stane s Y a kurzem?`, ['Y se nezmění, měna posílí, NX klesne o ' + dG, 'Y vzroste o ' + fmt(dG / (1 - c)), 'Y vzroste, měna oslabí'], 0, 'LM* je svislá: Y = M/P + h·r* se nezměnilo. IS* jde doprava, měna posílí a NX klesne přesně o ΔG.', 'Při plovoucím kurzu a r = r* produkt určují jen peníze. Vyšší G jen vytlačí export přes silnější měnu.'),
      ] }
    } },
  ],
}

export const TAHAK2 = [
  ['s·f(k*) = (δ + n)·k*', 'stálý stav; y* = (δ+n)k*/s, c* = (1 − s)·y*'],
  ['y = √k  →  k* = (s/(δ + n))²', 'Cobb-Douglas α = 0,5; zlaté pravidlo MPK = δ + n'],
  ['Y = (Cₐ − c·T + c·TR + I + G)/(1 − c)', 'rovnováha na trhu zboží'],
  ['m_G = 1/(1−c), m_T = −c/(1−c), m_TR = c/(1−c)', 'multiplikátory'],
  ['IS klesá (trh zboží), LM roste (trh peněz M/P = L(r, Y))', 'G↑ → IS doprava: Y↑ r↑ · M↑ nebo P↓ → LM doprava: Y↑ r↓'],
  ['Mundell-Fleming: r = r*, LM* svislá', 'plovoucí kurz: fiskální jen hýbe kurzem, měnová mění Y · pevný kurz naopak'],
]
