import { fmt, pick, R } from '../lib/util.js'

// Příklady 2. písemky (cv. 8–11). Bez videí (ep: null), místo nich tahák se vzorci.
const n = (q, a, h, w, l, m = []) => ({ q, a, h, w, l, m })
const ch = (q, opts, a, w, l) => ({ q, opts, a, w, l })
const cz = (x) => x.toLocaleString('cs-CZ')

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
    { topic: 'Solow: zapiš funkce (i s pokrokem g)', src: '2. písemka', real: true, ep: null, sc: 0, gen(r) {
      let s = 0.15, d = 0.06, nn = 0.01, g = 0.02
      if (r) { s = pick([0.15, 0.2, 0.25, 0.3]); d = pick([0.04, 0.05, 0.06]); nn = pick([0, 0.01, 0.02]); g = pick([0, 0.01, 0.02, 0.03]) }
      const sum = d + nn + g, F = (x) => fmt(x, 3)
      return { text: `Míra úspor ${fmt(s * 100)} %, opotřebení kapitálu ${fmt(d * 100)} %, růst populace ${fmt(nn * 100)} %. ${g ? `Technologický pokrok zvyšuje produktivitu práce mírou ${fmt(g * 100)} %.` : 'Technologický pokrok neprobíhá.'} Zapište produkční funkci, investiční funkci a podmínku stálého stavu.`, steps: [
        ch('a) Produkční funkce na pracovníka', ['y = f(k)', `y = ${F(s)}·f(k)`, `y = ${F(sum)}·k`], 0, 'Produkční funkce je jen y = f(k): z kapitálu na pracovníka se vyrobí produkt. Žádné číslo sem nepřijde.', 'Šablona: y = f(k), i = s·f(k), s·f(k) = (δ + n + g)·k.'),
        ch('b) Investiční funkce', [`i = ${F(s)}·f(k)`, 'i = f(k)', `i = ${F(1 - s)}·f(k)`], 0, `Investuje se, co se uspoří: i = s·f(k) = ${F(s)}·f(k).`, '1 − s je spotřeba, ne investice.'),
        n('Kolik je δ + n + g? (číslo do závorky)', sum, 'δ + n + g, procenta jako desetinná čísla', `${F(d)} + ${F(nn)} + ${F(g)} = ${F(sum)}`, g ? 'g je technologický pokrok, je přímo v zadání. Když v zadání není nebo „neprobíhá“, je g = 0.' : 'Pokrok neprobíhá, takže g = 0 a ze vzorce zmizí.', [[sum * 100, 'Procenta převeď na desetinná čísla.'], [d + nn, 'Chybí g: technologický pokrok taky patří do závorky.']]),
        ch('c) Podmínka stálého stavu', [`${F(s)}·f(k) = ${F(sum)}·k`, `f(k) = ${F(sum)}·k`, `${F(s)}·f(k) = ${F(d + nn + g + s)}·k`], 0, `Investice = potřeba na udržení: s·f(k) = (δ + n + g)·k, tedy ${F(s)}·f(k) = ${F(sum)}·k.`, 'Vlevo investice s·f(k), vpravo přímka (δ + n + g)·k z grafu.'),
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
    { topic: 'Kolik musí stát přidat: ΔG, ΔT a vyrovnaný rozpočet', src: 'cv. 9, př. 2', ep: null, sc: 0, gen(r) {
      let c = 0.8, Y0 = 4000, Ys = 4200
      if (r) { c = pick([0.6, 0.75, 0.8, 0.9]); Y0 = pick(R(3000, 6000, 500)); Ys = Y0 + pick(R(100, 500, 100)) }
      const dY = Ys - Y0, mG = 1 / (1 - c), mT = -c / (1 - c)
      return { text: `Uzavřená ekonomika s fixními cenami, mezní sklon ke spotřebě ${fmt(c * 100)} %. Rovnovážný produkt je ${Y0} mld., potenciální produkt ${Ys} mld. Vláda chce mezeru zavřít.`, steps: [
        n('Výdajový multiplikátor m_G', mG, 'm_G = 1/(1 − c)', `1 / ${fmt(1 - c)} = ${fmt(mG, 2)}`, 'Každá koruna vládních nákupů se v ekonomice protočí víckrát.'),
        n(`O kolik musí vzrůst G, aby Y vzrostlo o ${dY}?`, dY / mG, 'ΔG = ΔY / m_G = ΔY·(1 − c)', `${dY} · ${fmt(1 - c)} = ${fmt(dY / mG)}`, 'Mezeru vydělím multiplikátorem. Stačí přidat jen (1 − c) z ní, zbytek dodělá multiplikace.', [[dY * mG, 'Opačně: ΔG = ΔY / m_G, děl, nenásob.']]),
        n('Daňový multiplikátor m_T (záporné číslo)', mT, 'm_T = −c/(1 − c)', `−${fmt(c)} / ${fmt(1 - c)} = ${fmt(mT, 2)}`, 'Daně působí přes spotřebu, proto je v čitateli c a znaménko mínus.', [[-mT, 'Vyšší daně produkt snižují, multiplikátor je záporný.']]),
        n(`O kolik musí vláda snížit daně, aby Y vzrostlo o ${dY}? (kladné číslo)`, dY / (c / (1 - c)), 'ΔT = ΔY / m_T  →  snížení o ΔY·(1 − c)/c', `${dY} · ${fmt(1 - c)} / ${fmt(c)} = ${fmt(dY / (c / (1 - c)))}`, 'Snížení daní je slabší nástroj než G, protože část z daňové úlevy lidé uspoří. Proto je potřeba větší změna.', [[dY / mG, 'To je změna G. U daní je multiplikátor menší, proto musí být změna větší.']]),
        ch(`Vláda zvýší G i T o stejnou částku ${fmt(dY)}. O kolik se změní Y?`, [`Y vzroste o ${fmt(dY)} (multiplikátor vyrovnaného rozpočtu = 1)`, `Y se nezmění`, `Y vzroste o ${fmt(dY * mG)}`], 0, 'm_G + m_T = 1/(1−c) − c/(1−c) = 1. Vyrovnané zvýšení rozpočtu zvedne produkt přesně o tu částku.', 'G působí celé, daně jen c-násobkem. Rozdíl 1/(1−c) − c/(1−c) = (1−c)/(1−c) = 1.'),
      ] }
    } },
    { topic: 'Z písemky: snížení daní, kříž a IS-LM', src: '2. písemka, varianta D', real: true, ep: null, sc: 0, gen(r) {
      let c = 0.6, kind = 'T', d = -40
      if (r) { c = pick([0.5, 0.6, 0.75, 0.8]); kind = pick(['T', 'T', 'G', 'TR']); d = pick([20, 30, 40, 50, 60, 80]) * (kind === 'T' ? pick([-1, -1, 1]) : pick([1, 1, -1])) }
      const m = kind === 'G' ? 1 / (1 - c) : kind === 'TR' ? c / (1 - c) : -c / (1 - c), dY = m * d, dPE = kind === 'G' ? d : kind === 'TR' ? c * d : -c * d
      const co = Math.abs(d), what = kind === 'T' ? (d < 0 ? `sníží majetkové daně o ${co} mld.` : `zvýší daně o ${co} mld.`) : kind === 'G' ? (d > 0 ? `zvýší vládní výdaje o ${co} mld.` : `sníží vládní výdaje o ${co} mld.`) : (d > 0 ? `zvýší transfery (důchody) o ${co} mld.` : `sníží transfery o ${co} mld.`)
      const mName = kind === 'G' ? 'Výdajový multiplikátor m_G' : kind === 'TR' ? 'Transferový multiplikátor m_TR' : 'Daňový multiplikátor m_T (záporné číslo)'
      const mF = kind === 'G' ? 'm_G = 1/(1 − c)' : kind === 'TR' ? 'm_TR = c/(1 − c)' : 'm_T = −c/(1 − c)'
      const mW = kind === 'G' ? `1 / ${fmt(1 - c)} = ${fmt(m, 2)}` : kind === 'TR' ? `${fmt(c)} / ${fmt(1 - c)} = ${fmt(m, 2)}` : `−${fmt(c)} / ${fmt(1 - c)} = ${fmt(m, 2)}`
      const lo = Math.min(0, dY), hi = Math.max(0, dY), rng = dY > 0 ? `0 < ΔY < ${fmt(dY)}` : `${fmt(dY)} < ΔY < 0`
      return { text: `Vláda ${what} Mezní sklon ke spotřebě je ${fmt(c * 100)} %. Nic jiného zadané není. Spočítej změnu produktu a zakresli ji do keynesiánského kříže a pod něj do IS-LM.`, steps: [
        n('Mezní sklon ke spotřebě c jako desetinné číslo', c, 'procenta / 100', `${fmt(c * 100)} % = ${fmt(c)}`, 'Procenta vždycky napiš jako desetinné číslo. Do vzorců se dosazuje 0,6, ne 60.', [[c * 100, 'Procenta převeď na desetinné číslo: vyděl stem.']]),
        n(mName, m, mF, mW, kind === 'T' ? 'Daně působí jen přes spotřebu: z koruny úlevy lidé utratí c a zbytek uspoří. Proto je v čitateli c. Mínus proto, že vyšší daně produkt snižují.' : kind === 'TR' ? 'Transfery působí přes spotřebu jako daně, jen s opačným znaménkem.' : 'Každá koruna výdajů se stane něčím důchodem a z něj se c utratí znovu: 1 + c + c² + … = 1/(1 − c).', [[-m, 'Pozor na znaménko: u daní je multiplikátor záporný, u G a TR kladný.'], [1 / c, 'Dělí se (1 − c), ne c.'], [kind === 'G' ? -1 : 1 / (1 - c), kind === 'G' ? 'To nesedí.' : 'To je výdajový multiplikátor m_G. Tady jde o ' + (kind === 'T' ? 'daně: −c/(1 − c).' : 'transfery: c/(1 − c).')]]),
        n('Změna produktu ΔY (mld., se znaménkem)', dY, 'ΔY = multiplikátor × změna', `${fmt(m, 2)} · (${fmt(d)}) = ${fmt(dY)}`, (kind === 'T' && d < 0 ? 'Daně klesají, takže ΔT je záporné. Mínus krát mínus je plus: produkt roste. ' : '') + 'Trojúhelníček Δ znamená změna.', [[-dY, 'Zkontroluj znaménka: ' + (kind === 'T' ? 'snížení daní je ΔT záporné a m_T je taky záporný.' : 'změna a multiplikátor.')], [d, 'To je jen změna ' + kind + '. Ještě ji vynásob multiplikátorem.']]),
        n('O kolik se posune přímka PE v keynesiánském kříži? (nahoru = kladné)', dPE, kind === 'G' ? 'ΔPE = ΔG' : kind === 'TR' ? 'ΔPE = c·ΔTR' : 'ΔPE = −c·ΔT', `${kind === 'G' ? fmt(d) : kind === 'TR' ? fmt(c) + ' · ' + fmt(d) : '−' + fmt(c) + ' · (' + fmt(d) + ')'} = ${fmt(dPE)}`, kind === 'G' ? 'Vládní výdaje jsou v PE celé.' : 'Daně a transfery mění výdaje jen o c-násobek, protože zbytek lidé uspoří. PE se posune o ' + fmt(Math.abs(dPE)) + ', produkt se pak změní o ' + fmt(Math.abs(dY)) + ': to je multiplikátor v grafu.', kind === 'G' ? [] : [[d, 'PE se posune jen o c-násobek: část lidé uspoří.'], [dY, 'To je změna produktu Y. PE se posune o méně: jen o ' + (kind === 'T' ? '−c·ΔT.' : 'c·ΔTR.')]]),
        ch(`Jak se změní produkt v modelu IS-LM?`, [rng, `ΔY = ${fmt(dY)} přesně`, 'ΔY = 0', dY > 0 ? `ΔY > ${fmt(dY)}` : `ΔY < ${fmt(dY)}`], 0, `IS se posune vodorovně o ${fmt(dY)}, ale změní se i úrok r. ${dY > 0 ? 'Vyšší úrok vytlačí část investic, takže Y vzroste méně' : 'Nižší úrok část investic přidá, takže Y klesne méně'}. Zapíšeš ${rng}.`, 'V kříži je úrok pevný, v IS-LM ne. Proto je změna v IS-LM menší než v kříži, ale stejným směrem.'),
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
    { topic: 'IS-LM: měnová expanze', src: 'cv. 10, př. 2', ep: null, sc: 0, gen(r) {
      let CA = 100, c = 0.8, T = 100, I0 = 300, b = 50, G_ = 100, MP = 600, h = 100, dM = 200
      if (r) { CA = pick(R(50, 250, 50)); c = pick([0.6, 0.75, 0.8]); T = pick(R(100, 300, 50)); I0 = pick(R(200, 400, 50)); b = pick([25, 50]); G_ = pick(R(100, 300, 50)); MP = pick(R(400, 1000, 100)); h = pick([50, 100]); dM = pick(R(100, 300, 50)) }
      const A = CA - c * T + I0 + G_, m = 1 / (1 - c)
      const solve = (mp) => { const Y = (A * m + (b * m * mp) / h) / (1 + (b * m) / h); return [Y, (Y - mp) / h] }
      const [Y0, r0] = solve(MP), [Y1, r1] = solve(MP + dM)
      return { text: `Uzavřená ekonomika, fixní ceny. C = ${CA} + ${fmt(c)}·(Y − T), T = ${T}, I = ${I0} − ${b}·r, G = ${G_}. Poptávka po penězích L = Y − ${h}·r, M/P = ${MP}. Centrální banka zvýší reálnou nabídku peněz o ${dM}. Úrok r je v procentech.`, steps: [
        n('Původní rovnovážný produkt Y₀', Y0, 'IS: Y = (A − b·r)/(1 − c), LM: r = (Y − M/P)/h', `A = ${fmt(A)}, Y₀ = ${fmt(Y0, 2)}`, 'Dosadím r z LM do IS a vyřeším jednu rovnici pro Y.'),
        n('Původní úrok r₀ (%)', r0, 'r = (Y − M/P)/h', `(${fmt(Y0, 2)} − ${MP}) / ${h} = ${fmt(r0, 2)}`, 'Dosadím Y₀ zpátky do LM.'),
        n(`Nový produkt Y₁ po zvýšení M/P o ${dM}`, Y1, 'LM se posune doprava: r = (Y − (M/P + ΔM))/h', `Y₁ = ${fmt(Y1, 2)}`, 'Víc peněz = při každém Y nižší úrok = LM doprava dolů. Stejný postup, jen s větším M/P.'),
        n('Nový úrok r₁ (%)', r1, 'r = (Y − M/P₁)/h', `(${fmt(Y1, 2)} − ${MP + dM}) / ${h} = ${fmt(r1, 2)}`, 'Úrok klesl, proto firmy investují víc a produkt roste.'),
        n('O kolik vzrostly investice? ΔI = b·(r₀ − r₁)', b * (r0 - r1), 'I = I₀ − b·r', `${b} · (${fmt(r0, 2)} − ${fmt(r1, 2)}) = ${fmt(b * (r0 - r1), 2)}`, 'To je celý mechanismus měnové politiky v IS-LM: M↑ → r↓ → I↑ → Y↑.'),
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
    { topic: 'Mundell-Fleming: měnová expanze a pevný kurz', src: 'cv. 11, př. 2', ep: null, sc: 0, gen(r) {
      let c = 0.75, rs = 4, MP = 900, h = 50, dM = 100, CA = 100, T = 200, I0 = 250, b = 25, G_ = 150
      if (r) { c = pick([0.6, 0.75, 0.8]); rs = pick([3, 4, 5]); MP = pick(R(600, 1200, 100)); h = pick([50, 100]); dM = pick(R(50, 200, 50)); CA = pick(R(50, 200, 50)); T = pick(R(100, 300, 50)); I0 = pick(R(200, 400, 50)); b = pick([10, 20, 25]); G_ = pick(R(100, 300, 50)) }
      const Y0 = MP + h * rs, Y1 = Y0 + dM, NX0 = Y0 - (CA + c * (Y0 - T)) - (I0 - b * rs) - G_, NX1 = Y1 - (CA + c * (Y1 - T)) - (I0 - b * rs) - G_
      return { text: `Malá otevřená ekonomika, dokonalá mobilita kapitálu, plovoucí kurz, fixní ceny. r* = ${rs} %. C = ${CA} + ${fmt(c)}·(Y − T), T = ${T}, I = ${I0} − ${b}·r, G = ${G_}, L = Y − ${h}·r, M/P = ${MP}. Centrální banka zvýší M/P o ${dM}.`, steps: [
        n('Původní produkt Y₀ (z LM*)', Y0, 'Y = M/P + h·r*', `${MP} + ${h}·${rs} = ${Y0}`, 'Při r = r* určí produkt trh peněz.'),
        n('Nový produkt Y₁ po zvýšení M/P', Y1, 'Y₁ = (M/P + ΔM) + h·r*', `${MP + dM} + ${h}·${rs} = ${Y1}`, 'LM* se posune doprava přesně o ΔM. Úrok zůstává r*, takže celá změna jde do produktu.', [[Y0, 'Při plovoucím kurzu měnová politika Y mění. LM* jde doprava.']]),
        n('Původní čistý export NX₀', NX0, 'NX = Y − C − I − G', `${Y0} − ${fmt(CA + c * (Y0 - T))} − ${I0 - b * rs} − ${G_} = ${fmt(NX0)}`, 'Z trhu zboží: co doma neutratíme, koupí cizina.'),
        n('Nový čistý export NX₁', NX1, 'NX₁ = Y₁ − C(Y₁) − I(r*) − G', `${Y1} − ${fmt(CA + c * (Y1 - T))} − ${I0 - b * rs} − ${G_} = ${fmt(NX1)}`, 'Vyšší produkt zvedne spotřebu jen o c-násobek, zbytek (1 − c)·ΔY musí jít do exportu. Měna oslabila, proto export vzrostl.', [[NX0, 'NX se změní: víc peněz = slabší měna = vyšší export.']]),
        ch('Stejná měnová expanze při pevném kurzu. Co se stane s Y?', ['Y se nezmění: banka musí měnu bránit a peníze zase stáhnout', `Y vzroste o ${dM}`, 'Y vzroste víc než při plovoucím kurzu'], 0, 'Víc peněz tlačí na oslabení měny. Při pevném kurzu centrální banka musí kurz bránit, prodává devizy a M se vrátí zpátky. LM* se vrátí na původní místo.', 'Pevný kurz: měnová politika neúčinná, fiskální účinná. Plovoucí kurz: naopak.'),
      ] }
    } },
  ],
}

// odkazy na scény videí 2. písemky
;[['solow', 7, [5, 6]], ['trhzbozi', 8, [5, 4]], ['islm', 9, [6, 5]], ['mf', 10, [6, 5]]].forEach(([k, ep, scs]) => GENS2[k].forEach((g, i) => { g.ep = g.real ? 11 : ep; g.sc = g.real ? (k === 'solow' ? 9 : 4) : scs[i] ?? 0 }))

export const TAHAK2 = [
  ['s·f(k*) = (δ + n)·k*', 'stálý stav; y* = (δ+n)k*/s, c* = (1 − s)·y*'],
  ['y = √k  →  k* = (s/(δ + n))²', 'Cobb-Douglas α = 0,5; zlaté pravidlo MPK = δ + n'],
  ['Y = (Cₐ − c·T + c·TR + I + G)/(1 − c)', 'rovnováha na trhu zboží'],
  ['m_G = 1/(1−c), m_T = −c/(1−c), m_TR = c/(1−c)', 'multiplikátory'],
  ['IS klesá (trh zboží), LM roste (trh peněz M/P = L(r, Y))', 'G↑ → IS doprava: Y↑ r↑ · M↑ nebo P↓ → LM doprava: Y↑ r↓'],
  ['Mundell-Fleming: r = r*, LM* svislá', 'plovoucí kurz: fiskální jen hýbe kurzem, měnová mění Y · pevný kurz naopak'],
]

// Další typy pro 1. písemku, ať se varianty liší
export const GENS1X = {
  open: [
    { topic: 'Vyšší světový úrok a NX', src: 'cv. 6, varianta', ep: 5, sc: 5, gen(r) {
      let S = 300, I0 = 500, b = 40, r0 = 4, r1 = 6
      if (r) { S = pick(R(200, 500, 50)); I0 = pick(R(400, 700, 50)); b = pick([20, 30, 40, 50]); r0 = pick([3, 4, 5]); r1 = r0 + pick([1, 2, 3]) }
      const I0v = I0 - b * r0, I1v = I0 - b * r1
      return { text: `Malá otevřená ekonomika s dokonalou mobilitou kapitálu. Národní úspory S = ${S} nezávisí na úroku, investice I = ${I0} − ${b}·r*. Světová úroková míra vzroste z ${r0} % na ${r1} %.`, steps: [
        n('Investice při původním r*', I0v, 'I = I₀ − b·r*', `${I0} − ${b}·${r0} = ${I0v}`, 'Dosadím světový úrok do investiční funkce.'),
        n('Původní čistý export NX₀ = S − I', S - I0v, 'NX = S − I', `${S} − ${I0v} = ${S - I0v}`, 'Co se doma uspoří a neproinvestuje, odchází ven jako vývoz kapitálu. Záporné číslo = dovoz kapitálu.'),
        n('Investice při novém r*', I1v, 'I = I₀ − b·r*', `${I0} − ${b}·${r1} = ${I1v}`, 'Dražší úvěr = méně investic.'),
        n('Nový čistý export NX₁', S - I1v, 'NX = S − I', `${S} − ${I1v} = ${S - I1v}`, 'S se nezměnilo, I kleslo, takže S − I vzrostlo. Křivka S − I jde doprava.'),
        ch('Co se stane s reálným kurzem?', ['Měna oslabí (ε klesne), aby vzrostl NX', 'Měna posílí', 'Kurz se nezmění'], 0, 'Vyšší NX = S − I se musí „prodat“: to jde jen přes levnější měnu. S − I doprava, nová rovnováha níž na NX(ε).', 'Víc vývozu kapitálu = víc nabízené koruny na trhu = koruna zlevní.'),
      ] }
    } },
  ],
  invest: [
    { topic: 'Současná hodnota a rozhodnutí', src: 'cv. 4, varianta', ep: 3, sc: 3, gen(r) {
      let Z1 = 40000, Z2 = 40000, Z3 = 40000, rr = 0.04, cost = 110000
      if (r) { Z1 = pick(R(30000, 60000, 5000)); Z2 = pick(R(30000, 60000, 5000)); Z3 = pick(R(30000, 60000, 5000)); rr = pick([0.03, 0.04, 0.05, 0.06, 0.08]); cost = pick(R(90000, 150000, 5000)) }
      const p1 = Z1 / (1 + rr), p2 = Z2 / (1 + rr) ** 2, p3 = Z3 / (1 + rr) ** 3, PV = p1 + p2 + p3
      return { text: `Firma zvažuje stroj za ${cz(cost)} Kč. Přinese zisk ${cz(Z1)} Kč za rok, ${cz(Z2)} Kč za dva roky a ${cz(Z3)} Kč za tři roky. Úroková míra je ${fmt(rr * 100)} %.`, steps: [
        n('Současná hodnota zisku za 1 rok', p1, 'Z₁/(1 + r)', `${cz(Z1)} / ${fmt(1 + rr, 2)} = ${fmt(p1)}`, 'Peníze za rok mají dnes menší cenu, dělím jedna plus úrok.'),
        n('Současná hodnota zisku za 2 roky', p2, 'Z₂/(1 + r)²', `${cz(Z2)} / ${fmt(1 + rr, 2)}² = ${fmt(p2)}`, 'Za dva roky se diskontuje dvakrát: na druhou.', [[Z2 / (1 + rr), 'Za dva roky děl (1 + r) na druhou.']]),
        n('Současná hodnota zisku za 3 roky', p3, 'Z₃/(1 + r)³', `${cz(Z3)} / ${fmt(1 + rr, 2)}³ = ${fmt(p3)}`, 'Na třetí.'),
        n('Celková současná hodnota PV', PV, 'PV = součet', `${fmt(p1)} + ${fmt(p2)} + ${fmt(p3)} = ${fmt(PV)}`, 'Sečtu všechny diskontované zisky.'),
        ch('Má firma stroj koupit?', PV > cost ? ['Ano, PV je vyšší než cena', 'Ne, PV je nižší než cena'] : ['Ne, PV je nižší než cena', 'Ano, PV je vyšší než cena'], 0, `PV = ${fmt(PV)} Kč, cena ${cz(cost)} Kč. ${PV > cost ? 'Investice se vyplatí.' : 'Investice se nevyplatí.'}`, 'Kupuj, když dnešní hodnota budoucích zisků přesahuje cenu.'),
      ] }
    } },
  ],
}
