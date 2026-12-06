import { AX, c } from '../lib/Graph.jsx'

// Základní trhy: {ax, cur, movable, eq:[a,b], ef:[názvy veličin]}
export const GB = {
  AS: { ax: AX.asad, cur: [c('AD', 'D', 0, 'AD'), c('SRAS', 'U', 0, 'SRAS'), c('LRAS', 'V', 5, 'LRAS')], movable: ['AD', 'SRAS'], eq: ['AD', 'SRAS'], ef: ['P', 'Y'] },
  LF: { ax: AX.lf, cur: [c('S', 'V', 5, 'S'), c('I(r)', 'D', 0, 'I(r)')], movable: ['S', 'I(r)'], eq: ['S', 'I(r)'], ef: ['r', 'objem I'] },
  MM: { ax: AX.mm, cur: [c('(M/P)ˢ', 'V', 5, '(M/P)ˢ'), c('L(r,Y)', 'D', 0, 'L(r,Y)')], movable: ['(M/P)ˢ', 'L(r,Y)'], eq: ['(M/P)ˢ', 'L(r,Y)'], ef: ['r'] },
  EX: { ax: AX.ext, cur: [c('S − I', 'V', 5, 'S − I'), c('NX(ε)', 'D', 0, 'NX(ε)')], movable: ['S − I', 'NX(ε)'], eq: ['S − I', 'NX(ε)'], ef: ['ε (síla měny)', 'NX'] },
}
// Úkol "posuň křivku": topic (klíč tématu), market, q, ans:{curve,dir,eff}, d:[proč křivka, proč směr, proč efekty], ep, sc
const g = (topic, market, q, curve, dir, eff, d, ep, sc) => ({ kind: 'shift', topic, market, q, ans: { curve, dir, eff }, d, ep, sc })
export const GR = [
  g('asad', 'AS', 'Vláda zvýší vládní výdaje G. Krátké období.', 'AD', 1, ['↑', '↑'], ['G je kus poptávky (Y = C + I + G + NX). Hýbe se AD, ne nabídka.', 'Víc nákupů = při každé ceně se chce koupit víc = AD doprava.', 'Nová rovnováha je výš a víc vpravo: ceny P rostou a produkt Y roste.'], 1, 4),
  g('asad', 'AS', 'Prudce zdraží ropa (nabídkový šok). Krátké období.', 'SRAS', -1, ['↑', '↓'], ['Ropa je náklad firem. Náklady hýbou SRAS, ne AD.', 'Vyšší náklady = firmy při stejné ceně vyrobí míň = SRAS doleva nahoru.', 'Rovnováha jde nahoru a doleva: P roste, Y klesá. Stagflace.'], 1, 6),
  g('asad', 'AS', 'Centrální banka sníží peněžní zásobu M. Krátké období.', 'AD', -1, ['↓', '↓'], ['Peníze hýbou poptávkou (MV = PY). Méně peněz = méně se utratí = AD.', 'Méně nákupů = AD doleva.', 'P klesá i Y klesá. Dlouhodobě se Y vrátí na Y* a zůstane jen nižší P.'], 1, 7),
  g('asad', 'AS', 'Vláda zvýší daně z příjmu. Krátké období.', 'AD', -1, ['↓', '↓'], ['Vyšší daně vezmou lidem peníze na spotřebu C. C je součást AD.', 'Méně spotřeby = AD doleva.', 'Ceny i produkt klesnou.'], 1, 7),
  g('asad', 'AS', 'Klesnou mzdy a ceny vstupů (pozitivní nabídkový šok). Krátké období.', 'SRAS', 1, ['↓', '↑'], ['Mzdy a vstupy jsou náklady firem = SRAS.', 'Nižší náklady = firmy vyrobí víc při každé ceně = SRAS doprava dolů.', 'P klesne, Y vzroste.'], 1, 6),
  g('asad', 'AS', 'Spotřebitelé jsou optimističtí a víc utrácejí. Krátké období.', 'AD', 1, ['↑', '↑'], ['Spotřeba C je kus poptávky. Hýbe se AD.', 'Víc nákupů = AD doprava.', 'Ceny i produkt rostou. Dlouhodobě se Y vrátí na Y*.'], 1, 4),
  g('invest', 'LF', 'Uzavřená ekonomika: vláda zvýší rozpočtový schodek (G roste, daně stejné).', 'S', -1, ['↑', '↓'], ['Schodek mění úspory státu, a tím národní úspory S = Y − C − G. Hýbe se křivka S.', 'Úspor je míň = S doleva.', 'Míň peněz na půjčení = úrok r roste. Dražší půjčky = firmy investují míň. Vytěsnění.'], 3, 5),
  g('invest', 'LF', 'Uzavřená ekonomika: daňová úleva na investice zvýší poptávku firem po investicích.', 'I(r)', 1, ['↑', '='], ['Úleva mění chuť firem investovat = křivka I(r).', 'Firmy chtějí investovat víc při každém úroku = I(r) doprava.', 'Úrok vzroste. Objem investic ale zůstane stejný, protože S je svislá: víc peněz na půjčení prostě není.'], 3, 6),
  g('invest', 'LF', 'Uzavřená ekonomika: vláda sníží daně a domácnosti část utratí (C roste).', 'S', -1, ['↑', '↓'], ['Nižší daně zvýší spotřebu C. S = Y − C − G klesne. Hýbe se S.', 'Méně úspor = S doleva.', 'Úrok roste, investice klesají.'], 3, 5),
  g('invest', 'LF', 'Uzavřená ekonomika: domácnosti začnou víc spořit.', 'S', 1, ['↓', '↑'], ['Víc úspor domácností = vyšší národní úspory S.', 'Víc úspor = S doprava.', 'Víc peněz na půjčení = úrok klesá a firmy investují víc.'], 3, 4),
  g('penize', 'MM', 'Centrální banka nakoupí vládní dluhopisy.', '(M/P)ˢ', 1, ['↓'], ['Centrální banka mění množství peněz = nabídka (M/P)ˢ.', 'Víc peněz = nabídka doprava.', 'Peněz je víc, jsou levnější: úrok klesá.'], 4, 4),
  g('penize', 'MM', 'Centrální banka prodá vládní dluhopisy.', '(M/P)ˢ', -1, ['↑'], ['Centrální banka stahuje peníze = nabídka (M/P)ˢ.', 'Méně peněz = nabídka doleva.', 'Peněz je míň, jsou dražší: úrok roste.'], 4, 4),
  g('penize', 'MM', 'Roste důchod Y, lidé víc nakupují.', 'L(r,Y)', 1, ['↑'], ['Lidi víc nakupují a potřebují víc peněz = poptávka L(r,Y).', 'Víc poptávky = L doprava.', 'Při stejné nabídce roste úrok.'], 4, 5),
  g('penize', 'MM', 'Vzroste cenová hladina P, nominální M zůstane stejná.', '(M/P)ˢ', -1, ['↑'], ['M je stejné, ale ceny vzrostly, takže reálných peněz M/P je míň. Hýbe se nabídka.', 'Méně reálných peněz = (M/P)ˢ doleva.', 'Úrok roste. Vždycky sleduj M/P, ne jen M.'], 4, 6),
  g('penize', 'MM', 'Centrální banka sníží povinné minimální rezervy.', '(M/P)ˢ', 1, ['↓'], ['Nižší rr zvýší multiplikátor, banky půjčují víc a M roste. Hýbe se nabídka.', 'Víc peněz = nabídka doprava.', 'Úrok klesá.'], 4, 1),
  g('open', 'EX', 'Gondor: objeví se naleziště, domácí investice vzrostou, úspory ne.', 'S − I', -1, ['↑', '↓'], ['Investice jsou v S − I. Hýbe se svislá čára S − I.', 'I vzrostlo, takže S − I je menší = doleva.', 'Měna posílí (ε roste) a NX klesá: země dováží víc, kapitál přitéká.'], 5, 2),
  g('open', 'EX', 'Rohan: fiskální expanze prohloubí schodek rozpočtu.', 'S − I', -1, ['↑', '↓'], ['Schodek snižuje národní úspory S, tedy S − I.', 'S − I menší = doleva.', 'Měna posílí, NX klesá. Úrok se nemění, je daný světem, takže investice se nevytěsní.'], 5, 3),
  g('open', 'EX', 'Vláda zavede dovozní clo.', 'NX(ε)', 1, ['↑', '='], ['Clo omezí dovoz při každém kurzu = křivka NX(ε).', 'Při každém kurzu je NX vyšší = NX(ε) doprava.', 'S − I se nezměnilo, takže NX zůstane stejný. Jen měna posílí.'], 5, 4),
  g('open', 'EX', 'Světová úroková míra r* vzroste.', 'S − I', 1, ['↓', '↑'], ['Vyšší světový úrok sníží domácí investice I, tedy mění S − I.', 'I kleslo, S − I je větší = doprava.', 'Měna oslabí, NX roste.'], 5, 5),
  g('open', 'EX', 'Domácnosti začnou víc spořit (S roste).', 'S − I', 1, ['↓', '↑'], ['Úspory jsou v S − I. Hýbe se svislá čára.', 'S vzrostlo, S − I je větší = doprava.', 'Měna oslabí, NX roste: přebytek úspor jde ven.'], 5, 5),
]

// Mezičasová volba: přímka se otočí nebo posune. tr: ven | dovnitr | strmeji | ploseji
export const BLBASE = { ax: AX.mz, base: { px: 4, py: 5, m: 1.1 }, ef: ['C₁ max', 'C₂ max'] }
export const BLTR = {
  ven: { l: 'rovnoběžně ven', p: 1.2, m: 1.1 },
  dovnitr: { l: 'rovnoběžně dovnitř', p: -1.2, m: 1.1 },
  strmeji: { l: 'otočí se, strmější', p: 0, m: 1.6 },
  ploseji: { l: 'otočí se, plošší', p: 0, m: 0.7 },
}
const b = (q, tr, eff, d, sc) => ({ kind: 'bl', topic: 'uspory', q, ans: { tr, eff }, d, ep: 2, sc })
export const BL = [
  b('Úroková míra r vzroste.', 'strmeji', ['↓', '↑'], ['Úrok mění sklon přímky: sklon je −(1 + r). Přímka se otáčí kolem bodu příjmů (Y₁, Y₂), protože ten si člověk může dovolit vždycky.', 'Vyšší r = strmější přímka.', 'Dnes si půjčím míň (C₁ max = Y₁ + Y₂/(1+r) klesne), ale zítra mám z uložených peněz víc (C₂ max = Y₁(1+r) + Y₂ roste).'], 9),
  b('Úroková míra r klesne.', 'ploseji', ['↑', '↓'], ['Úrok mění sklon přímky −(1 + r). Otáčí se kolem bodu příjmů.', 'Nižší r = plošší přímka.', 'Půjčka je levnější, takže C₁ max roste. Z uložených peněz je zítra míň, C₂ max klesá.'], 9),
  b('Oba příjmy Y₁ i Y₂ vzrostou o 20 %.', 'ven', ['↑', '↑'], ['Příjmy neovlivní sklon, jen to, kolik si celkem můžu dovolit. Přímka se posune, ne otočí.', 'Víc příjmů = rovnoběžně ven od počátku.', 'Obě maxima rostou: dnes i zítra si můžu dovolit víc.'], 9),
  b('Oba příjmy Y₁ i Y₂ klesnou o 20 %.', 'dovnitr', ['↓', '↓'], ['Příjmy posouvají přímku rovnoběžně, sklon (úrok) zůstává.', 'Míň příjmů = rovnoběžně dovnitř.', 'Obě maxima klesají.'], 9),
]

export const graphsFor = (topic) => [...GR.filter((x) => x.topic === topic), ...BL.filter((x) => x.topic === topic)]
export const dirWord = (d) => (d > 0 ? 'doprava' : 'doleva')
