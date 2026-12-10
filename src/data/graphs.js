import { AX, c } from '../lib/Graph.jsx'

// Základní trhy: {ax, cur, movable, eq:[a,b], ef:[názvy veličin]}
export const GB = {
  AS: { ax: AX.asad, cur: [c('AD', 'D', 0, 'AD'), c('SRAS', 'U', 0, 'SRAS'), c('LRAS', 'V', 5, 'LRAS')], movable: ['AD', 'SRAS'], eq: ['AD', 'SRAS'], ef: ['P', 'Y'] },
  LF: { ax: AX.lf, cur: [c('S', 'V', 5, 'S'), c('I(r)', 'D', 0, 'I(r)')], movable: ['S', 'I(r)'], eq: ['S', 'I(r)'], ef: ['r', 'objem I'] },
  MM: { ax: AX.mm, cur: [c('(M/P)ˢ', 'V', 5, '(M/P)ˢ'), c('L(r,Y)', 'D', 0, 'L(r,Y)')], movable: ['(M/P)ˢ', 'L(r,Y)'], eq: ['(M/P)ˢ', 'L(r,Y)'], ef: ['r'] },
  EX: { ax: AX.ext, cur: [c('S − I', 'V', 5, 'S − I'), c('NX(ε)', 'D', 0, 'NX(ε)')], movable: ['S − I', 'NX(ε)'], eq: ['S − I', 'NX(ε)'], ef: ['ε (síla měny)', 'NX'] },
  SO: { ax: AX.so, cur: [c('f(k)', 'SQ', 5, 'f(k)', 'k'), c('sf(k)', 'SQ', 0, 'sf(k)'), c('(δ+n)k', 'RAY', 0, '(δ+n)k')], movable: ['sf(k)', '(δ+n)k'], eq: ['sf(k)', '(δ+n)k'], up: 'f(k)', ef: ['k*', 'y*'] },
  // zápočet, úloha 5: zapůjčitelné fondy v malé otevřené ekonomice (S rostoucí, I klesající, r* vodorovně)
  LFO: { ax: AX.lfo, cur: [c('S', 'U', 0, 'S(r)'), c('I(r)', 'D', 0, 'I(r)'), c('r*', 'H', 5, 'r*', 'k')], movable: ['S', 'I(r)', 'r*'], eq: ['S', 'r*'], eqs: [['S', 'r*', '', 'S'], ['I(r)', 'r*', '', 'I']], ef: ['NX', 'S − I', 'r (domácí)', 'r*'] },
  LFOi: { ax: AX.lfo, cur: [c('S', 'U', 0, 'S(r)'), c('I(r)', 'D', 0, 'I(r)'), c('r*', 'H', 3.4, 'r*', 'k')], movable: ['S', 'I(r)', 'r*'], eq: ['S', 'r*'], eqs: [['S', 'r*', '', 'S'], ['I(r)', 'r*', '', 'I']], ef: ['NX', 'S − I', 'r (domácí)', 'r*'] },
  // zápočet, úloha 8: Mundell-Fleming s tabulkou ε, NX, Y
  MF3: { ax: AX.mf, cur: [c('IS*', 'D', 0, 'IS*'), c('LM*', 'V', 5, 'LM*')], movable: ['IS*', 'LM*'], eq: ['IS*', 'LM*'], ef: ['ε (kurz)', 'NX', 'Y'] },
  // pevný kurz: vodorovná čára ε̄, kterou centrální banka drží
  MFfix: { ax: AX.mf, cur: [c('IS*', 'D', 0, 'IS*'), c('LM*', 'V', 5, 'LM*'), c('ε̄', 'H', 5, 'ε̄ (pevný)', 'k')], movable: ['IS*', 'LM*'], eq: ['IS*', 'LM*'], ef: ['ε (kurz)', 'NX', 'Y'] },
  KC: { ax: AX.kc, cur: [c('Y=PE', 'RAY', 0.8333, 'Y = PE', 'k'), c('PE', 'PE', 0, 'PE')], movable: ['PE', 'Y=PE'], eq: ['PE', 'Y=PE'], ef: ['Y'] },
  IL: { ax: AX.il, cur: [c('IS', 'D', 0, 'IS'), c('LM', 'U', 0, 'LM')], movable: ['IS', 'LM'], eq: ['IS', 'LM'], ef: ['Y', 'r'] },
  MF: { ax: AX.mf, cur: [c('IS*', 'D', 0, 'IS*'), c('LM*', 'V', 5, 'LM*')], movable: ['IS*', 'LM*'], eq: ['IS*', 'LM*'], ef: ['ε (síla měny)', 'Y'] },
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
  g('asad', 'AS', 'Domácnosti začnou víc spořit a méně utrácet. Krátké období.', 'AD', -1, ['↓', '↓'], ['Spotřeba C je kus poptávky. Méně utrácení = hýbe se AD.', 'Méně nákupů = AD doleva.', 'Ceny i produkt klesnou. Dlouhodobě se Y vrátí na Y*, zůstanou nižší ceny.'], 1, 7),
  g('asad', 'AS', 'Zahraničí víc nakupuje naše zboží (NX roste). Krátké období.', 'AD', 1, ['↑', '↑'], ['Čistý export NX je součást poptávky Y = C + I + G + NX. Hýbe se AD.', 'Víc nákupů = AD doprava.', 'Ceny i produkt rostou.'], 1, 4),
  g('asad', 'AS', 'Odbory vyjednají vyšší nominální mzdy. Krátké období.', 'SRAS', -1, ['↑', '↓'], ['Mzdy jsou náklady firem. Náklady hýbou SRAS.', 'Vyšší náklady = SRAS doleva nahoru.', 'P roste a Y klesá: stagflace v malém.'], 1, 6),
  g('invest', 'LF', 'Uzavřená ekonomika: firmy jsou pesimistické a chtějí investovat méně.', 'I(r)', -1, ['↓', '='], ['Chuť firem investovat = křivka I(r).', 'Méně investic při každém úroku = I(r) doleva.', 'Úrok klesne. Objem investic se nezmění, protože S je svislá a víc ani míň se půjčit nedá.'], 3, 6),
  g('invest', 'LF', 'Uzavřená ekonomika: vláda sníží výdaje G, daně zůstanou.', 'S', 1, ['↓', '↑'], ['Nižší G zvýší národní úspory S = Y − C − G. Hýbe se S.', 'Víc úspor = S doprava.', 'Úrok klesá a firmy investují víc: opak vytěsnění.'], 3, 5),
  g('penize', 'MM', 'Ekonomika je v recesi, důchod Y klesne.', 'L(r,Y)', -1, ['↓'], ['Méně nákupů = lidé potřebují méně peněz = poptávka L(r,Y).', 'Menší poptávka = L doleva.', 'Při stejné nabídce úrok klesne.'], 4, 5),
  g('penize', 'MM', 'Centrální banka zvýší povinné minimální rezervy.', '(M/P)ˢ', -1, ['↑'], ['Vyšší rr sníží multiplikátor, banky půjčí míň a M klesne. Hýbe se nabídka.', 'Méně peněz = nabídka doleva.', 'Úrok roste.'], 4, 1),
  g('open', 'EX', 'Domácnosti začnou méně spořit (S klesne).', 'S − I', -1, ['↑', '↓'], ['Úspory jsou v S − I. Hýbe se svislá čára.', 'S kleslo, S − I je menší = doleva.', 'Měna posílí a NX klesne: chybějící úspory se dovezou.'], 5, 2),
  g('open', 'EX', 'Světová úroková míra r* klesne.', 'S − I', -1, ['↑', '↓'], ['Nižší světový úrok zvýší domácí investice I, mění se S − I.', 'I vzrostlo, S − I je menší = doleva.', 'Měna posílí, NX klesne.'], 5, 5),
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

// 2. písemka: Solow (cv. 8), trh zboží / IS (cv. 9), IS-LM (cv. 10), Mundell-Fleming (cv. 11). f = vzorec do vysvětlení.
const g2 = (topic, market, q, curve, dir, eff, d, f) => ({ kind: 'shift', topic, market, q, ans: { curve, dir, eff }, d, f, ep: null, sc: 0 })
export const GR2 = [
  g2('solow', 'SO', 'Míra úspor s vzroste.', 'sf(k)', 1, ['↑', '↑'], ['Úspory určují, kolik se investuje na pracovníka: i = s·f(k). Hýbe se investiční křivka sf(k).', 'Vyšší s = při každém k se investuje víc = křivka jde nahoru.', 'Průsečík s (δ+n)k je víc vpravo: k* roste a s ním y* = f(k*). Růst se ale zrychlí jen dočasně, ve stálém stavu je zase nulový (resp. g).'], 's·f(k*) = (δ + n)·k*'),
  g2('solow', 'SO', 'Míra růstu populace n vzroste.', '(δ+n)k', 1, ['↓', '↓'], ['n je v přímce (δ+n)k: kolik investic je potřeba, aby kapitál na pracovníka neklesal. Hýbe se přímka.', 'Vyšší n = přímka strmější.', 'Průsečík je víc vlevo: k* klesá a y* klesá. Víc lidí se dělí o stejný kapitál.'], 'Δk = s·f(k) − (δ + n)·k'),
  g2('solow', 'SO', 'Míra opotřebení kapitálu δ vzroste.', '(δ+n)k', 1, ['↓', '↓'], ['δ je v přímce (δ+n)k. Hýbe se přímka.', 'Vyšší δ = na udržení kapitálu je třeba víc investic = přímka strmější.', 'k* klesá, y* klesá.'], 'Δk = s·f(k) − (δ + n)·k'),
  g2('solow', 'SO', 'Míra úspor s klesne.', 'sf(k)', -1, ['↓', '↓'], ['Úspory určují investice na pracovníka i = s·f(k). Hýbe se sf(k).', 'Nižší s = křivka dolů.', 'Průsečík vlevo: k* i y* klesnou.'], 's·f(k*) = (δ + n)·k*'),
  g2('trhzbozi', 'IL', 'Vláda zvýší vládní výdaje G.', 'IS', 1, ['↑', '↑'], ['G je výdaj na trhu zboží. Trh zboží = křivka IS.', 'Při každém úroku je rovnovážný produkt vyšší o ΔG·1/(1−c): IS doprava.', 'Y roste a r roste. Vyšší r část investic vytěsní, takže Y vzroste míň než multiplikátor slibuje.'], 'm_G = 1/(1 − c)'),
  g2('trhzbozi', 'IL', 'Vláda zvýší daně T.', 'IS', -1, ['↓', '↓'], ['Daně snižují disponibilní důchod a spotřebu C. Trh zboží = IS.', 'Spotřeba klesne o c·ΔT, produkt o c·ΔT/(1−c): IS doleva.', 'Y klesá a r klesá.'], 'm_T = −c/(1 − c)'),
  g2('trhzbozi', 'IL', 'Vláda zvýší transfery TR.', 'IS', 1, ['↑', '↑'], ['Transfery zvyšují disponibilní důchod a spotřebu. Trh zboží = IS.', 'Spotřeba vzroste o c·ΔTR: IS doprava.', 'Y roste a r roste.'], 'm_TR = c/(1 − c)'),
  g2('trhzbozi', 'IL', 'Firmy jsou pesimistické a sníží autonomní investice I.', 'IS', -1, ['↓', '↓'], ['Investice jsou výdaj na trhu zboží. Trh zboží = IS.', 'Méně výdajů při každém úroku: IS doleva.', 'Y klesá a r klesá.'], 'm_I = 1/(1 − c)'),
  g2('islm', 'IL', 'Centrální banka sníží peněžní zásobu M.', 'LM', -1, ['↓', '↑'], ['Peníze patří na trh peněz. Trh peněz = křivka LM.', 'Méně reálných peněz M/P = při každém Y je úrok vyšší = LM doleva nahoru.', 'r roste, dražší úvěry sníží investice a Y klesá.'], 'M/P = L(r, Y)'),
  g2('islm', 'IL', 'Centrální banka zvýší peněžní zásobu M.', 'LM', 1, ['↑', '↓'], ['Peníze = trh peněz = LM.', 'Víc reálných peněz = LM doprava dolů.', 'r klesá, investice rostou, Y roste. Měnová expanze.'], 'M/P = L(r, Y)'),
  g2('islm', 'IL', 'Cenová hladina P klesne, M je stejné.', 'LM', 1, ['↑', '↓'], ['Nižší P znamená víc reálných peněz M/P. Trh peněz = LM.', 'Víc reálných peněz = LM doprava.', 'r klesá a Y roste. Takhle vzniká klesající křivka AD.'], 'M/P ↑ → LM doprava'),
  g2('islm', 'IL', 'Vláda zvýší vládní výdaje G (sleduj vytěsnění).', 'IS', 1, ['↑', '↑'], ['G je výdaj na trhu zboží = IS.', 'IS doprava.', 'Y i r rostou. Část investic vyšší úrok vytěsní, proto Y vzroste míň než o ΔG/(1−c).'], 'm_G = 1/(1 − c)'),
  g2('mf', 'MF', 'Plovoucí kurz: vláda zvýší daně T.', 'IS*', -1, ['↓', '='], ['Daně mění spotřebu, tedy trh zboží = IS*.', 'Méně výdajů = IS* doleva.', 'LM* je svislá (Y určuje jen M/P při r*), takže Y se nezmění. Měna jen oslabí (ε klesne) a vyšší NX nahradí chybějící spotřebu. Fiskální politika je při plovoucím kurzu neúčinná.'], 'LM*: M/P = L(r*, Y) → Y dané'),
  g2('mf', 'MF', 'Plovoucí kurz: vláda zvýší vládní výdaje G.', 'IS*', 1, ['↑', '='], ['G = výdaj na trhu zboží = IS*.', 'IS* doprava.', 'Y se nezmění, měna posílí (ε roste) a NX klesne přesně o ΔG: úplné vytěsnění exportu.'], 'IS*: Y = C + I(r*) + G + NX(ε)'),
  g2('mf', 'MF', 'Plovoucí kurz: centrální banka zvýší peněžní zásobu M.', 'LM*', 1, ['↓', '↑'], ['Peníze = trh peněz = LM*.', 'Víc M/P = LM* doprava.', 'Měna oslabí (ε klesá), NX roste a Y roste. Měnová politika je při plovoucím kurzu účinná.'], 'M/P ↑ → Y ↑ při r*'),
  g2('mf', 'MF', 'Plovoucí kurz: centrální banka sníží peněžní zásobu M.', 'LM*', -1, ['↑', '↓'], ['Peníze = LM*.', 'Méně M/P = LM* doleva.', 'Měna posílí, NX klesne, Y klesne.'], 'M/P ↓ → Y ↓ při r*'),
  g2('mf', 'MF', 'Plovoucí kurz: vláda zavede dovozní clo.', 'IS*', 1, ['↑', '='], ['Clo zvýší NX při každém kurzu = trh zboží = IS*.', 'IS* doprava.', 'Y se nezmění (LM* svislá), měna posílí tak, aby NX klesl zpátky. Clo obchodní bilanci nezlepší.'], 'NX(ε) ↑ → IS* doprava'),
]
// další situace pro 2. písemku
GR2.push(
  g2('solow', 'SO', 'Míra růstu populace n klesne.', '(δ+n)k', -1, ['↑', '↑'], ['n je v přímce (δ+n)k. Hýbe se přímka.', 'Nižší n = přímka plošší.', 'Průsečík je víc vpravo: k* i y* rostou. Méně lidí se dělí o kapitál.'], 'Δk = s·f(k) − (δ + n)·k'),
  g2('solow', 'SO', 'Míra opotřebení kapitálu δ klesne.', '(δ+n)k', -1, ['↑', '↑'], ['δ je v přímce (δ+n)k. Hýbe se přímka.', 'Nižší δ = na udržení stačí míň investic = přímka plošší.', 'k* i y* rostou.'], 'Δk = s·f(k) − (δ + n)·k'),
  g2('trhzbozi', 'IL', 'Vláda sníží transfery TR.', 'IS', -1, ['↓', '↓'], ['Transfery mění disponibilní důchod a spotřebu. Trh zboží = IS.', 'Spotřeba klesne o c·ΔTR: IS doleva.', 'Y i r klesají.'], 'm_TR = c/(1 − c)'),
  g2('trhzbozi', 'IL', 'Domácnosti jsou optimistické, autonomní spotřeba Cₐ vzroste.', 'IS', 1, ['↑', '↑'], ['Spotřeba je výdaj na trhu zboží = IS.', 'Víc výdajů při každém úroku: IS doprava.', 'Y i r rostou.'], 'm = 1/(1 − c)'),
  g2('islm', 'IL', 'Cenová hladina P vzroste, M je stejné.', 'LM', -1, ['↓', '↑'], ['Vyšší P = méně reálných peněz M/P. Trh peněz = LM.', 'Méně reálných peněz = LM doleva.', 'r roste, investice klesají, Y klesá.'], 'M/P ↓ → LM doleva'),
  g2('islm', 'IL', 'Vláda sníží daně T.', 'IS', 1, ['↑', '↑'], ['Daně mění spotřebu, tedy trh zboží = IS.', 'Víc spotřeby = IS doprava.', 'Y i r rostou, část investic se vytěsní.'], 'm_T = −c/(1 − c)'),
  g2('mf', 'MF', 'Plovoucí kurz: vláda sníží daně T.', 'IS*', 1, ['↑', '='], ['Daně mění spotřebu = trh zboží = IS*.', 'Víc spotřeby = IS* doprava.', 'LM* je svislá, Y se nezmění. Měna posílí a NX klesne o tolik, o kolik vzrostla spotřeba.'], 'LM*: Y = M/P + h·r*'),
  g2('mf', 'MF', 'Plovoucí kurz: zahraničí víc kupuje naše zboží při každém kurzu.', 'IS*', 1, ['↑', '='], ['Export je součást trhu zboží = IS*.', 'Vyšší NX při každém kurzu = IS* doprava.', 'Y se nezmění, měna posílí, až NX klesne zpátky.'], 'IS*: Y = C + I(r*) + G + NX(ε)'),
)
// keynesiánský kříž a úlohy přesně podle opravdové 2. písemky (varianta D)
GR2.push(
  g2('trhzbozi', 'KC', 'Vláda sníží majetkové daně o 40 mld. Mezní sklon ke spotřebě je 60 %. Zakresli do keynesiánského kříže.', 'PE', 1, ['↑'], ['Daně mění disponibilní důchod a tím spotřebu C. Spotřeba je v plánovaných výdajích PE = C + I + G. Čára 45° (Y = PE) se nikdy nehýbe.', 'Spotřeba vzroste o c·ΔT = 0,6·40 = 24 mld.: PE jde nahoru o 24.', 'Nový průsečík s čarou 45° je vpravo: Y vzroste o m_T·ΔT = −1,5·(−40) = 60 mld. Výdaje stouply o 24, produkt o 60: to je multiplikátor.'], 'ΔY = −c/(1 − c) · ΔT'),
  g2('trhzbozi', 'KC', 'Vláda zvýší vládní výdaje G o 20 mld. Zakresli do keynesiánského kříže.', 'PE', 1, ['↑'], ['G je přímo v plánovaných výdajích PE = C + I + G. Čára 45° se nehýbe.', 'PE jde nahoru o celé ΔG = 20.', 'Průsečík s 45° je vpravo: Y vzroste o ΔG/(1 − c).'], 'ΔY = 1/(1 − c) · ΔG'),
  g2('trhzbozi', 'KC', 'Vláda zvýší daně T. Zakresli do keynesiánského kříže.', 'PE', -1, ['↓'], ['Daně snižují spotřebu C, ta je v PE.', 'PE jde dolů o c·ΔT.', 'Průsečík s 45° je vlevo: Y klesá o c·ΔT/(1 − c).'], 'ΔY = −c/(1 − c) · ΔT'),
  g2('trhzbozi', 'KC', 'Vláda zvýší transfery TR (důchody, dávky). Zakresli do keynesiánského kříže.', 'PE', 1, ['↑'], ['Transfery zvýší disponibilní důchod a spotřebu, ta je v PE.', 'PE jde nahoru o c·ΔTR (část lidé uspoří).', 'Y roste o c·ΔTR/(1 − c).'], 'ΔY = c/(1 − c) · ΔTR'),
  g2('trhzbozi', 'KC', 'Firmy jsou pesimistické a sníží plánované investice I. Zakresli do keynesiánského kříže.', 'PE', -1, ['↓'], ['Investice jsou v PE = C + I + G.', 'PE jde dolů o celé ΔI.', 'Y klesá o ΔI/(1 − c).'], 'ΔY = 1/(1 − c) · ΔI'),
  g2('islm', 'IL', 'Vláda sníží majetkové daně o 40 mld., c = 0,6. Zakresli pod kříž do IS-LM.', 'IS', 1, ['↑', '↑'], ['Daně jsou trh zboží = křivka IS. LM (peníze) se nehýbe.', 'IS jde doprava, a to vodorovně přesně o multiplikátor × změna = 60 mld.', 'Y i r rostou. Vyšší úrok ale vytlačí část investic, takže produkt v IS-LM vzroste méně než o 60: zapíšeš 0 < ΔY < 60.'], '0 < ΔY < m_T·ΔT = 60'),
  g2('solow', 'SO', 'Bez technologického pokroku. Znázorni stálý stav a účinek nárůstu populace (n). Kam se posune k* a y*?', '(δ+n)k', 1, ['↓', '↓'], ['n je v přímce (δ+n)k (kolik investic je potřeba na udržení kapitálu na pracovníka). Hýbe se přímka, ne sf(k) ani f(k).', 'Vyšší n = přímka strmější (otočí se nahoru). To je první graf.', 'Ve druhém grafu vyznač nový průsečík: je vlevo, takže k*₁ < k*₀, a když ho promítneš nahoru na f(k), y*₁ < y*₀. Nic se nepočítá.'], 's·f(k*) = (δ + n)·k*'),
)
// odkazy z úloh 2. písemky na scény nových videí
const VID2 = { solow: { 'sf(k)': 3, '(δ+n)k': 4, ep: 7 }, trhzbozi: { ep: 8, IS: 3, PE: 3 }, islm: { ep: 9, IS: 3, LM: 5 }, mf: { ep: 10, 'IS*': 3, 'LM*': 4 } }
GR2.forEach((x) => { const v = VID2[x.topic]; x.ep = v.ep; x.sc = x.topic === 'islm' && x.ans.curve === 'LM' && x.ans.dir < 0 ? 4 : v[x.ans.curve] ?? 0 })
// úlohy z opravdové písemky ukazují na rychlokurz (video 11)
export const REAL2 = { solow: GR2[GR2.length - 1], kc: GR2[GR2.length - 7], islm: GR2[GR2.length - 2] }
REAL2.solow.ep = 11; REAL2.solow.sc = 2; REAL2.kc.ep = 11; REAL2.kc.sc = 5; REAL2.islm.ep = 11; REAL2.islm.sc = 6
export const graphsFor = (topic) => [...GR.filter((x) => x.topic === topic), ...GR2.filter((x) => x.topic === topic), ...BL.filter((x) => x.topic === topic)]
export const dirWord = (d) => (d > 0 ? 'doprava' : 'doleva')

// ---------- popisky os a křivek (úloha „nejdřív popiš, pak posouvej“) ----------
const nrm = (x) => String(x || '').toLowerCase().replace(/delta/g, 'd').replace(/epsilon/g, 'e').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').replace(/[₀₁₂]/g, (m) => '012'['₀₁₂'.indexOf(m)]).replace(/ˢ/g, 's').replace(/[−–]/g, '-').replace(/[·×]/g, '').replace(/δ/g, 'd').replace(/ε/g, 'e').replace(/[„“"'’]/g, '')
const CUR_ALIAS = {
  AD: ['ad', 'agregatnipoptavka', 'poptavka'], SRAS: ['sras', 'sas', 'kratkodobanabidka', 'kratkodobaas'], LRAS: ['lras', 'las', 'dlouhodobanabidka', 'dlouhodobaas'],
  S: ['s', 'uspory', 'narodniuspory'], I: ['i', 'i(r)', 'investice'], MS: ['m/p', '(m/p)s', 'm/ps', 'ms', 'nabidkapenez', '(m/p)'], L: ['l', 'l(r,y)', 'md', 'poptavkapopenezich', 'l(r)'],
  SI: ['s-i', 's−i', 'si', 'uspory-investice'], NX: ['nx', 'nx(e)', 'cistyexport'], BL: ['rozpocet', 'rozpoctovaprimka', 'bl', 'rozpoctoveomezeni', 'rozpoctovaprimka'],
  'sf(k)': ['sf(k)', 'sf', 'i', 'investice', 's*f(k)', 'sfk'], '(δ+n)k': ['(d+n)k', 'd+n', '(d+n)*k', 'opotrebeni', 'd+nk', '(d+n)', '(n+d)k', 'n+d', '(n+d)', '(n+d)*k', 'dk+nk', 'nk+dk', '(dn)k', 'dnk', 'ndk', '(d+n+g)k', 'depreciace', 'udrzovaciinvestice', 'potrebneinvestice'],
  IS: ['is'], LM: ['lm'], 'IS*': ['is*', 'is'], 'LM*': ['lm*', 'lm'],
}
// stejné křivky pod názvy, které používají testové grafy
Object.assign(CUR_ALIAS, { 'f(k)': ['f(k)', 'f', 'y', 'produkce', 'fk', 'y=f(k)', 'produkcnifunkce'], 'Y=PE': ['y=pe', 'pe=y', '45', '45°', 'osa45', 'y=ae', 'y'], PE: ['pe', 'planovanevydaje', 'c+i+g', 'ae', 'vydaje', 'pe=c+i+g'],  'ε̄': ['e', 'e*', 'ebar', 'e-', 'pevnykurz', 'fixnikurz', 'pevny', 'e(pevny)', 'e(fixni)'], 'r*': ['r*', 'svetovyurok', 'svetovauroskovamira', 'svetovaurokovamira', 'zahranicniurok', 'zahranicniurokovamira', 'r*svet', 'rsvet', 'r*=r'], '(M/P)ˢ': CUR_ALIAS.MS, 'L(r,Y)': CUR_ALIAS.L, 'I(r)': CUR_ALIAS.I, 'S − I': CUR_ALIAS.SI, 'NX(ε)': CUR_ALIAS.NX })
const AX_ALIAS = [
  [/^Y /, ['y', 'produkt', 'hdp', 'duchod']], [/^P /, ['p', 'cenovahladina', 'ceny', 'cena']], [/^S, I/, ['s,i', 'si', 's/i', 'fondy', 'zapujcitelnefondy', 'uspory,investice', 'usporyainvestice', 's;i']],
  [/^r /, ['r', 'urok', 'realnyurok', 'urokovamira', 'urokmira']], [/^M\/P/, ['m/p', 'realnepenize', 'penize', 'm', 'mp']], [/^NX/, ['nx', 'cistyexport', 'export']],
  [/^ε/, ['e', 'kurz', 'realnykurz', 'epsilon', 'menovykurz']], [/^C₁/, ['c1', 'spotrebadnes', 'spotreba1']], [/^C₂/, ['c2', 'spotrebazitra', 'spotreba2']],
  [/^k /, ['k', 'kapital', 'kapitalnapracovnika']], [/^y, i/, ['y,i', 'yi', 'y;i', 'y/i', 'i,y', 'y', 'i', 'produkt', 'investice', 'produktainvestice']], [/^PE/, ['pe', 'planovanevydaje', 'vydaje', 'ae', 'e']], [/^i /, ['i', 'investice', 'investicenapracovnika', 'sf(k)']],
]
export const curveOk = (id, label, v) => { const n = nrm(v); if (!n) return false; const set = new Set([...(CUR_ALIAS[id] || []), nrm(label), nrm((label || '').split('(')[0]), nrm(id)]); set.delete(''); return set.has(n) }
export const axisOk = (label, v) => { const n = nrm(v); if (!n) return false; const al = (AX_ALIAS.find(([re]) => re.test(label)) || [0, []])[1]; const set = new Set([...al, nrm(label), nrm(label.split(' (')[0]), nrm((label.match(/\((.*)\)/) || [0, ''])[1])]); set.delete(''); return set.has(n) }

// nápověda, když popisek nesedí: řecká písmena se píšou latinkou
export const labelTip = (label) => (/δ/.test(label) ? `Správně je ${label}. Písmeno δ napiš jako d (nebo delta): (d+n)k.` : /ε/.test(label) ? 'Písmeno ε napiš jako e (nebo „kurz“).' : /\*/.test(label) ? `Správně je ${label}. Hvězdičku vložíš tlačítkem * pod políčky (nebo klávesou * na numerické klávesnici).` : '')
