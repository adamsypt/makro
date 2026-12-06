import { fmt, pick, R } from '../lib/util.js'
import { GENS2, GENS1X } from './examples2.js'
export { TAHAK2 } from './examples2.js'

// n(q, a, h, w, l, m): číselný krok (h vzorec, w dosazení, l lidsky, m [[chybná hodnota, proč]])
const n = (q, a, h, w, l, m = []) => ({ q, a, h, w, l, m })
// ch(q, opts, a, w, l): volba
const ch = (q, opts, a, w, l) => ({ q, opts, a, w, l })
const cz = (x) => x.toLocaleString('cs-CZ')

const GENS1 = {
  uspory: [
    { topic: 'Národní účty a úspory', src: 'cv. 3, př. 1', ep: 2, sc: 3, gen(r) {
      let C = 500, I = 100, G_ = 300, Tn = 200, Tp = 150, TR = 100, Yv = 1000
      if (r) { C = pick(R(400, 700, 10)); I = pick(R(100, 250, 10)); G_ = pick(R(200, 400, 10)); Tn = pick(R(100, 250, 10)); Tp = pick(R(100, 250, 10)); TR = pick(R(50, 200, 10)); Yv = C + I + G_ + pick(R(-60, 120, 10)) }
      const NX = Yv - C - I - G_, Sn = Yv - C - G_, Sp = Tn + Tp - TR - G_, Ss = Yv - Tn - Tp + TR - C
      return { text: `Domácí produkt je ${Yv} mld. Kč (HDP = HNP), veřejné výdaje na zboží a služby ${G_} mld., spotřeba ${C} mld., investice ${I} mld., nepřímé daně ${Tn} mld., přímé daně ${Tp} mld., transfery ${TR} mld. Odpisy zanedbej.`, steps: [
        n('Jak velký je čistý export NX?', NX, 'Y = C + I + G + NX  →  NX = Y − C − I − G', `${Yv} − ${C} − ${I} − ${G_} = ${NX}`, 'Všechno, co se vyrobilo (Y), někdo koupil: lidi (C), firmy (I), stát (G) nebo cizina (NX). NX je to, co zbyde na cizinu.', [[-NX, 'Máš opačné znaménko. NX je to, co zbyde z Y po C, I a G.']]),
        n('Jak velké jsou národní úspory S?', Sn, 'S = Y − C − G', `${Yv} − ${C} − ${G_} = ${Sn}. Kontrola: S = I + NX = ${I} + ${NX}.`, 'Země vydělá Y. Lidi utratí C, stát G. Co nikdo neutratil, to se uspořilo. Investice se neodečítají: ty se z úspor platí.', [[Yv - C, 'Zapomněl jsi odečíst G. Národní úspory jsou to, co zbyde po spotřebě lidí I státu.'], [Yv - C - I - G_, 'To je NX. Úspory se počítají bez investic: S = Y − C − G.']]),
        n('Jak velké jsou veřejné úspory Sᵥ?', Sp, 'Sᵥ = T_nepřímé + T_přímé − TR − G', `${Tn} + ${Tp} − ${TR} − ${G_} = ${Sp}${Sp < 0 ? ' → stát má schodek' : ''}`, 'Stát má příjem z daní, obou druhů. Z toho vyplatí dávky (TR) a nakoupí (G). Když vyjde mínus, hospodaří na dluh.', [[Tp - TR - G_, 'Zapomněl jsi nepřímé daně. Stát vybírá přímé i nepřímé, obě patří do T.'], [Tn + Tp + TR - G_, 'Transfery stát vyplácí, takže se odečítají.']]),
        n('Jak velké jsou soukromé úspory Sₛ?', Ss, 'Sₛ = Y − T_nepř − T_přímé + TR − C', `${Yv} − ${Tn} − ${Tp} + ${TR} − ${C} = ${Ss}. Kontrola: Sₛ + Sᵥ = ${Ss} + (${Sp}) = ${Sn} = S ✓`, 'Lidi vydělají Y, zaplatí daně, dostanou dávky a utratí C. Zbytek uspoří. Kontrola: úspory lidí + úspory státu = úspory celé země.', [[Yv - Tp + TR - C, 'Odečti i nepřímé daně: disponibilní důchod = Y − všechny daně + TR.'], [Yv - Tn - Tp - TR - C, 'Transfery lidi dostávají, takže se přičítají.']]),
      ] }
    } },
    { topic: 'Národní účty zpětně', src: 'cv. 3, př. 2', ep: 2, sc: 2, gen(r) {
      let C = 500, I = 100, G_ = 200, NX = 50, Tn = 200, Tp = 100, TR = 150
      if (r) { C = pick(R(400, 600, 10)); I = pick(R(80, 200, 10)); G_ = pick(R(150, 300, 10)); NX = pick(R(-40, 80, 10)); Tn = pick(R(100, 250, 10)); Tp = pick(R(80, 200, 10)); TR = pick(R(50, 200, 10)) }
      const Yv = C + I + G_ + NX, NI = Yv - Tn, Ss = Yv - Tn - Tp + TR - C, Sp = Tn + Tp - TR - G_, Sn = I + NX
      return { text: `Domácí produkt je ${Yv} mld. Kč (HDP = HNP), národní důchod ${NI} mld., přímé daně ${Tp} mld., transfery ${TR} mld., investice ${I} mld., čistý export ${NX} mld., soukromé úspory ${Ss} mld. Odpisy zanedbej.`, steps: [
        n('Kolik jsou nepřímé daně?', Tn, 'národní důchod = Y − nepřímé daně  →  T_nepř = Y − ND', `${Yv} − ${NI} = ${Tn}`, 'Národní důchod je produkt bez nepřímých daní (DPH, spotřební daně). Rozdíl mezi Y a ND jsou tedy právě nepřímé daně.'),
        n('Jak velké jsou národní úspory S?', Sn, 'S = I + NX', `${I} + ${NX} = ${Sn}`, 'Úspory celé země vždycky financují investice a čistý export. Když neznám C a G, jdu na to přes I + NX.', [[I - NX, 'NX se přičítá: S = I + NX.']]),
        n('Jak velké jsou veřejné úspory Sᵥ?', Sp, 'Sᵥ = S − Sₛ', `${Sn} − ${Ss} = ${Sp}`, 'Znám úspory celé země a úspory lidí. Úspory státu jsou rozdíl.', [[-Sp, 'Obrácené pořadí: veřejné = národní − soukromé.']]),
        n('Jak velké jsou veřejné výdaje G?', G_, 'Sᵥ = T_nepř + T_přímé − TR − G  →  G = T_nepř + T_přímé − TR − Sᵥ', `${Tn} + ${Tp} − ${TR} − (${Sp}) = ${G_}`, 'Otočím vzorec pro úspory státu: G = daně − transfery − Sᵥ. Pozor na mínus před záporným číslem.', [[Tn + Tp - TR + Sp, 'Pozor na znaménko: G = T − TR − Sᵥ.'], [Tp - TR - Sp, 'Zapomněl jsi nepřímé daně z prvního kroku.']]),
        n('Jak velká je spotřeba C?', C, 'C = Y − I − G − NX', `${Yv} − ${I} − ${G_} − ${NX} = ${C}`, 'Produkt se rozdělí na C, I, G a NX. Když znám tři, čtvrtý dopočítám.'),
      ] }
    } },
    { topic: 'Mezičasová volba', src: 'cv. 3, př. 3 (Petra)', ep: 2, sc: 5, gen(r) {
      let Y1 = 200, Y2 = 250, rr = 0.1
      if (r) { Y1 = pick(R(150, 600, 50)); Y2 = Math.round(Y1 * (1 + pick([-0.2, -0.1, 0.1, 0.2, 0.25]))); rr = pick([0.05, 0.08, 0.1]) }
      const PV = Y1 + Y2 / (1 + rr), C2 = Y1 * (1 + rr) + Y2, Cs = PV / (1 + 1 / (1 + rr)), s1 = Y1 - Cs
      return { text: `Současný důchod je ${Y1} tis. Kč, budoucí důchod ${Y2} tis. Kč, reálná úroková míra ${fmt(rr * 100)} %. Člověk chce mít dnes i zítra stejnou spotřebu (C₁ = C₂).`, steps: [
        n('Maximální přítomná spotřeba C₁ (průsečík přímky s osou C₁)', PV, 'C₁ max = Y₁ + Y₂/(1+r)', `${Y1} + ${Y2}/${fmt(1 + rr)} = ${fmt(PV)}`, 'Kdyby chtěl utratit všechno dnes, půjčí si na zítřejší příjem. Banka mu ale nedá celých Y₂, chce úrok. Proto zítřejší příjem dělím (1 + r).', [[Y1 + Y2, 'Budoucí důchod musíš diskontovat: vydělit (1+r). Banka ti dnes nepůjčí celých ' + Y2 + ', bude chtít úrok.'], [Y1 + Y2 * (1 + rr), 'Budoucí příjem se dělí (1+r), ne násobí.']]),
        n('Maximální budoucí spotřeba C₂ (průsečík s osou C₂)', C2, 'C₂ max = Y₁·(1+r) + Y₂', `${Y1}·${fmt(1 + rr)} + ${Y2} = ${fmt(C2)}`, 'Kdyby dnes neutratil nic, uloží Y₁ do banky, naroste to o úrok, a zítra k tomu přidá Y₂.', [[Y1 + Y2, 'Dnešní příjem uložený v bance naroste o úrok: Y₁·(1+r).']]),
        n('Spotřeba v každém období, když C₁ = C₂', Cs, 'C·(1 + 1/(1+r)) = C₁ max', `C = ${fmt(PV)} / ${fmt(1 + 1 / (1 + rr), 4)} = ${fmt(Cs)}`, 'Chce stejně dnes i zítra, tak do rozpočtu dosadím C₁ = C₂ = C: C + C/(1+r) = C₁ max. Vytknu C a vydělím.', [[(Y1 + Y2) / 2, 'Prostý průměr nestačí, budoucí peníze mají dnes menší hodnotu. Dosaď C₁ = C₂ = C do rozpočtového omezení.']]),
        ch('Bude z přítomného důchodu spořit, nebo si půjčovat?', ['Spořit', 'Půjčovat si'], s1 >= 0 ? 0 : 1, `C₁ = ${fmt(Cs)} je ${s1 >= 0 ? 'menší' : 'větší'} než Y₁ = ${Y1}, takže ${s1 >= 0 ? 'spoří ' + fmt(s1) : 'si půjčuje ' + fmt(-s1)}. V grafu: optimum ${s1 >= 0 ? 'vlevo' : 'vpravo'} od bodu (Y₁, Y₂).`, 'Když chce dnes utratit víc, než dnes vydělá, musí si půjčit. Když míň, spoří.'),
      ] }
    } },
  ],
  invest: [
    { topic: 'Tobinovo q', src: 'cv. 4, př. 1', ep: 3, sc: 0, gen(r) {
      let nA = 650, pA = 10000, Rc = 5600000
      if (r) { nA = pick(R(400, 1000, 50)); pA = pick(R(5000, 15000, 500)); Rc = Math.round((nA * pA) / pick([0.7, 0.8, 0.9, 1.1, 1.2, 1.3]) / 10000) * 10000 }
      const MV = nA * pA, q = MV / Rc
      return { text: `Firma vydala ${nA} akcií, tržní cena akcie je ${cz(pA)} Kč. Reprodukční náklady na vytvoření identické firmy jsou ${cz(Rc)} Kč.`, steps: [
        n('Tržní hodnota kapitálu firmy (Kč)', MV, 'počet akcií × cena akcie', `${nA} × ${pA} = ${cz(MV)}`, 'Kolik firma stojí na burze: všechny akcie krát cena jedné.'),
        n('Tobinovo q', q, 'q = tržní hodnota / reprodukční náklady', `${cz(MV)} / ${cz(Rc)} = ${fmt(q, 3)}`, 'Porovnám, co za firmu dá trh, s tím, co by stálo postavit ji znovu.', [[1 / q, 'Máš to obráceně: tržní hodnota je nahoře.']]),
        ch('Má firma investici provést?', ['Ano, investovat', 'Ne, neinvestovat'], q > 1 ? 0 : 1, q > 1 ? 'q > 1: trh cení kapitál víc, než stojí jeho pořízení, takže se investice vyplatí.' : 'q < 1: kapitál stojí víc, než kolik za něj dá trh, takže neinvestovat.', 'q > 1 znamená, že každá koruna vložená do strojů má na trhu větší cenu než koruna. Takže investovat.'),
      ] }
    } },
    { topic: 'Současná hodnota zisků', src: 'cv. 4, př. 2', ep: 3, sc: 2, gen(r) {
      let a = 50000, b = 60000, cc = 70000, rr = 0.05
      if (r) { a = pick(R(30, 90, 10)) * 1000; b = pick(R(30, 90, 10)) * 1000; cc = pick(R(30, 90, 10)) * 1000; rr = pick([0.03, 0.04, 0.06, 0.08]) }
      const p1 = a / (1 + rr), p2 = b / (1 + rr) ** 2, p3 = cc / (1 + rr) ** 3
      return { text: `Pobočka přinese zisk ${cz(a)} Kč v 1. roce, ${cz(b)} Kč ve 2. roce a ${cz(cc)} Kč ve 3. roce. Reálná úroková míra je ${fmt(rr * 100)} %, inflace nulová.`, steps: [
        n('Současná hodnota zisku z 1. roku', p1, 'Z₁ / (1+r)', `${a} / ${fmt(1 + rr)} = ${fmt(p1)}`, 'Peníze za rok mají dnes menší cenu, protože dnešní koruna by v bance za rok narostla o úrok. Proto dělím (1+r).'),
        n('Současná hodnota zisku z 2. roku', p2, 'Z₂ / (1+r)²', `${b} / ${fmt(1 + rr)}² = ${fmt(p2)}`, 'Za dva roky by koruna narostla o úrok dvakrát, proto dělím (1+r) na druhou.', [[b / (1 + rr), 'Druhý rok se diskontuje dvakrát: (1+r)².']]),
        n('Současná hodnota zisku z 3. roku', p3, 'Z₃ / (1+r)³', `${cc} / ${fmt(1 + rr)}³ = ${fmt(p3)}`, 'Tři roky = (1+r) na třetí.', [[cc / (1 + rr), 'Třetí rok: (1+r)³.']]),
        n('Celková současná hodnota PV (Kč)', p1 + p2 + p3, 'PV = součet tří čísel nahoře', `${fmt(p1)} + ${fmt(p2)} + ${fmt(p3)} = ${fmt(p1 + p2 + p3)} Kč. Investice se vyplatí, pokud stojí méně než PV.`, 'Sečtu dnešní hodnoty všech zisků. Kdyby pobočka stála víc než PV, nevyplatí se.', [[a + b + cc, 'Bez diskontování. Budoucí peníze mají dnes menší hodnotu.']]),
      ] }
    } },
    { topic: 'Trh fondů, otevřená ekonomika', src: 'cv. 4 (Narnie)', ep: 3, sc: 7, gen(r) {
      let I = 650, Sv = 590, dd = 20, di = 30
      if (r) { I = pick(R(300, 700, 10)); Sv = I - pick([-60, -40, -20, 20, 40, 60, 80]); dd = pick(R(10, 40, 10)); di = pick(R(10, 50, 10)) }
      const m0 = I - Sv, S1 = Sv + dd, I1 = I + di, m1 = I1 - S1
      return { text: `V Narnii (malá otevřená ekonomika, r = r*) jsou investice ${I} mld. EUR a národní úspory ${Sv} mld. EUR. Pak se podaří snížit schodek rozpočtu o ${dd} mld. a vzniknou investiční příležitosti za ${di} mld.`, steps: [
        n('Původní čistý dovoz kapitálu (I − S; záporné = vývoz)', m0, 'čistý dovoz kapitálu = I − S', `${I} − ${Sv} = ${m0}`, 'Firmy chtějí investovat víc, než země uspoří. Chybějící peníze přijdou ze zahraničí = dovoz kapitálu.', [[-m0, 'Obráceně. Když firmy investují víc, než se doma uspoří, kapitál se dováží: I − S.']]),
        ch('Byla země původně čistým dovozcem, nebo vývozcem kapitálu?', ['Čistý dovozce', 'Čistý vývozce'], m0 > 0 ? 0 : 1, m0 > 0 ? 'I > S, takže chybějící peníze přitékají ze zahraničí. NX = S − I < 0.' : 'S > I, přebytek úspor odtéká do zahraničí. NX > 0.', 'Dovozce = investuje víc, než spoří. Vývozce = spoří víc, než investuje.'),
        n('Nové národní úspory S₁', S1, 'nižší schodek = vyšší veřejné úspory = vyšší S', `${Sv} + ${dd} = ${S1}`, 'Menší schodek = stát méně prodělává = úspory celé země rostou.', [[Sv - dd, 'Snížení schodku úspory zvyšuje, nesnižuje.']]),
        n('Nové investice I₁', I1, 'I₁ = I + nové příležitosti', `${I} + ${di} = ${I1}`, 'Nové příležitosti = firmy chtějí investovat víc.'),
        n('O kolik se změní čistý dovoz kapitálu?', m1 - m0, '(I₁ − S₁) − (I − S)', `(${I1} − ${S1}) − (${m0}) = ${m1} − ${m0} = ${m1 - m0}`, 'Nová mezera mezi I a S mínus stará mezera.'),
      ] }
    } },
    { topic: 'Trh fondů, uzavřená ekonomika', src: 'cv. 4 (vytěsnění)', ep: 3, sc: 5, gen(r) {
      let Yv = 5000, Ca = 250, cm = 0.75, G_ = 1000, T = 1000, Ia = 1000, Ib = 50, dG = 250
      if (r) { Yv = pick(R(4000, 8000, 500)); Ca = pick(R(200, 500, 50)); cm = pick([0.6, 0.75, 0.8]); T = pick(R(800, 1500, 100)); G_ = pick(R(800, 1500, 100)); Ia = pick(R(900, 1500, 100)); Ib = pick([40, 50, 100]); dG = pick(R(100, 300, 50)) }
      const C = Ca + cm * (Yv - T), S = Yv - C - G_, r0 = (Ia - S) / Ib, S2 = S - dG, r1 = (Ia - S2) / Ib
      return { text: `Uzavřená ekonomika: Y = ${Yv}, spotřeba C = ${Ca} + ${fmt(cm)}·(Y − T), G = ${G_}, T = ${T}. Investice I = ${Ia} − ${Ib}·r (r v procentech). Potom vláda zvýší G o ${dG}.`, steps: [
        n('Spotřeba C', C, 'C = Cₐ + c·(Y − T)', `${Ca} + ${fmt(cm)} · (${Yv} − ${T}) = ${fmt(C)}`, 'Lidi utratí pevnou část plus kus z toho, co jim zbyde po daních.'),
        n('Národní úspory S', S, 'S = Y − C − G', `${Yv} − ${fmt(C)} − ${G_} = ${fmt(S)}`, 'Co zbyde po spotřebě lidí a státu.', [[Yv - C, 'Odečti i G.']]),
        n('Rovnovážná úroková míra r (%)', r0, 'S = I  →  ' + `${Ia} − ${Ib}·r = ${fmt(S)}`, `r = (${Ia} − ${fmt(S)}) / ${Ib} = ${fmt(r0)} %`, 'Na trhu fondů se úspory rovnají investicím. Dosadím S a vyřeším r.'),
        n(`Nová úroková míra po zvýšení G o ${dG} (%)`, r1, 'S klesne o ΔG, pak S₁ = I', `S₁ = ${fmt(S2)}; r = (${Ia} − ${fmt(S2)}) / ${Ib} = ${fmt(r1)} %`, 'Vyšší G sníží úspory přesně o ΔG. Méně úspor = vyšší úrok. Investice klesnou o celých ΔG: úplné vytěsnění.', [[r0, 'Úspory se změnily, úrok musí být jiný.']]),
      ] }
    } },
  ],
  penize: [
    { topic: 'Peněžní báze a multiplikátor', src: 'cv. 5, př. 1–2', ep: 4, sc: 0, gen(r) {
      let R0 = 100, C0 = 200, D0 = 600, C1 = 100, D1 = 400, rr = 0.125, dB = 20
      if (r) { R0 = pick(R(50, 200, 10)); C0 = pick(R(100, 400, 10)); D0 = pick(R(300, 900, 50)); C1 = pick(R(100, 300, 50)); D1 = pick(R(400, 1000, 100)); rr = pick([0.05, 0.1, 0.125, 0.2, 0.25]); dB = pick(R(10, 80, 10)) }
      const cr = C1 / D1, m = (cr + 1) / (cr + rr)
      return { text: `a) Bankovní rezervy jsou ${R0} mld. Kč, oběživo ${C0} mld. Kč, bankovní vklady ${D0} mld. Kč.  b) Oběživo je ${C1} mld. Kč, vklady ${D1} mld. Kč, míra bankovních rezerv ${fmt(rr * 100, 1)} %. Centrální banka nakoupí vládní dluhopisy za ${dB} mld. Kč.`, steps: [
        n('a) Peněžní báze B', C0 + R0, 'B = oběživo + rezervy', `${C0} + ${R0} = ${C0 + R0}`, 'Báze jsou peníze, které vydala centrální banka: hotovost v oběhu plus rezervy bank.', [[C0 + D0, 'To je peněžní zásoba M. Báze = oběživo + REZERVY.']]),
        n('a) Peněžní zásoba M', C0 + D0, 'M = oběživo + vklady', `${C0} + ${D0} = ${C0 + D0}`, 'Zásoba jsou peníze, které lidi reálně mají: hotovost plus to, co mají na účtech.', [[C0 + R0, 'To je báze B. Zásoba = oběživo + VKLADY.']]),
        n('b) Peněžní zásoba M', C1 + D1, 'M = oběživo + vklady', `${C1} + ${D1} = ${C1 + D1}`, 'Hotovost plus vklady.'),
        n('b) Bankovní rezervy R', rr * D1, 'R = rr · vklady', `${fmt(rr)} · ${D1} = ${fmt(rr * D1)}`, 'Banky musí z vkladů část držet stranou. Rezervy = míra rezerv krát vklady.'),
        n('b) Poměr oběživa k vkladům cr', cr, 'cr = oběživo / vklady', `${C1} / ${D1} = ${fmt(cr, 4)}`, 'Kolik hotovosti lidi drží na každou korunu na účtu.', [[D1 / C1, 'Obráceně: cr = C / D.']]),
        n('b) Peněžní multiplikátor m', m, 'm = (cr + 1) / (cr + rr)', `(${fmt(cr, 4)} + 1) / (${fmt(cr, 4)} + ${fmt(rr)}) = ${fmt(m, 4)}`, 'Kolikrát se znásobí každá koruna, kterou centrální banka přidá. Čím víc hotovosti lidi drží (cr) a čím víc rezerv banky musí držet (rr), tím míň se půjčuje dál a tím menší m.', [[1 / rr, 'To je jednoduchý multiplikátor 1/rr. V tomhle předmětu se počítá i s oběživem: (cr+1)/(cr+rr).']]),
        n('b) Přírůstek peněžní zásoby ΔM', m * dB, 'ΔM = m · ΔB', `${fmt(m, 4)} · ${dB} = ${fmt(m * dB)}. Na trhu peněz: (M/P)ˢ doprava, úrok klesá.`, 'Nákup dluhopisů přidá do báze. Banky z nových peněz půjčují dál, takže M vzroste m-krát.', [[dB, 'Zapomněl jsi multiplikátor: banky z nových peněz půjčují dál, takže M vzroste m-krát.']]),
      ] }
    } },
    { topic: 'Multiplikátor a trh peněz', src: 'cv. 5, př. 3', ep: 4, sc: 1, gen(r) {
      let M = 4500, C = 900, rr = 0.05, dB = 60
      if (r) { C = pick(R(500, 1200, 100)); M = C + pick(R(2000, 5000, 500)); rr = pick([0.05, 0.1, 0.2]); dB = pick(R(20, 100, 10)) * pick([1, -1]) }
      const D = M - C, cr = C / D, m = (cr + 1) / (cr + rr)
      return { text: `Peněžní zásoba je ${M} mld. Kč, z toho ${C} mld. je oběživo. Rovnovážná úroková míra je 8 %. Centrální banka ${dB > 0 ? 'nakoupí' : 'prodá'} cenné papíry za ${Math.abs(dB)} mld. Kč, povinná míra rezerv je ${fmt(rr * 100)} %.`, steps: [
        n('Jak velké jsou vklady klientů D?', D, 'M = C + D  →  D = M − C', `${M} − ${C} = ${D}`, 'Zásoba je hotovost plus vklady. Vklady = zásoba mínus hotovost.'),
        n('Peněžní multiplikátor m', m, 'm = (cr + 1)/(cr + rr), cr = C/D', `cr = ${fmt(cr, 4)}; m = ${fmt(cr + 1, 4)}/${fmt(cr + rr, 4)} = ${fmt(m, 4)}`, 'Nejdřív cr = hotovost / vklady, pak dosadím do vzorce.', [[1 / rr, 'Použij (cr+1)/(cr+rr), ne 1/rr.']]),
        n(`Změna peněžní zásoby ΔM (${dB > 0 ? 'kladná' : 'záporná'} hodnota)`, m * dB, 'ΔM = m · ΔB', `${fmt(m, 4)} · ${dB} = ${fmt(m * dB)}`, 'Změna báze krát multiplikátor. Nákup přidává, prodej stahuje.', [[-m * dB, 'Znaménko: nákup cenných papírů peníze přidává, prodej je stahuje.']]),
        ch('Co se stane s úrokovou mírou?', ['Klesne pod 8 %', 'Vzroste nad 8 %', 'Zůstane 8 %'], dB > 0 ? 0 : 1, dB > 0 ? 'Víc peněz → (M/P)ˢ doprava → úrok klesá.' : 'Méně peněz → (M/P)ˢ doleva → úrok roste.', 'Víc peněz = levnější peníze = nižší úrok. Míň peněz = dražší = vyšší úrok.'),
      ] }
    } },
    { topic: 'Kvantitativní teorie a Fisher', src: 'cv. 5', ep: 4, sc: 7, gen(r) {
      let gm = 8, gy = 3, rr = 2, C = 300, D = 800, rq = 0.25
      if (r) { gm = pick(R(3, 12, 1)); gy = pick(R(1, 4, 0.5)); rr = pick(R(1, 4, 0.5)); C = pick(R(200, 500, 50)); D = pick(R(600, 1200, 100)); rq = pick([0.1, 0.2, 0.25]) }
      const pi = gm - gy, cr = C / D, m = (cr + 1) / (cr + rq)
      return { text: `Peněžní zásoba roste o ${gm} % ročně, reálný produkt o ${fmt(gy, 1)} %, rychlost oběhu peněz je stálá. Reálná úroková míra je ${fmt(rr, 1)} %. Oběživo je ${C} mld., vklady ${D} mld., míra rezerv ${fmt(rq * 100)} %.`, steps: [
        n('Míra inflace π (%)', pi, 'MV = PY  →  %ΔM + %ΔV = %ΔP + %ΔY  →  π = %ΔM − %ΔY', `${gm} − ${fmt(gy, 1)} = ${fmt(pi, 1)} %`, 'Když peněz přibývá rychleji než zboží, rostou ceny. Inflace = růst peněz mínus růst produktu.', [[gm + gy, 'Růst produktu se odečítá: víc zboží „spotřebuje“ část nových peněz.']]),
        n('Nominální úroková míra i (%)', rr + pi, 'Fisher: i = r + π', `${fmt(rr, 1)} + ${fmt(pi, 1)} = ${fmt(rr + pi, 1)} %`, 'Banka chce reálný výnos r a navíc náhradu za inflaci. Nominální = reálný + inflace.', [[rr - pi, 'i = r + π, inflace se přičítá.']]),
        n('Peněžní báze B', C + rq * D, 'B = C + R, R = rr·D', `${C} + ${fmt(rq)}·${D} = ${fmt(C + rq * D)}`, 'Rezervy = míra rezerv krát vklady. Báze = hotovost + rezervy.', [[C + D, 'To je zásoba M. Báze = oběživo + rezervy.']]),
        n('Peněžní multiplikátor m', m, 'm = (cr + 1)/(cr + rr), cr = C/D', `cr = ${fmt(cr, 4)}; m = ${fmt(cr + 1, 4)} / ${fmt(cr + rq, 4)} = ${fmt(m, 4)}`, 'Kontrola: m · B = M = C + D.', [[1 / rq, 'Ne 1/rr. Použij (cr+1)/(cr+rr).']]),
      ] }
    } },
  ],
  open: [
    { topic: 'Malá otevřená ekonomika', src: 'cv. 6', ep: 5, sc: 6, gen(r) {
      let Yv = 1000, C = 600, G_ = 200, I = 250
      if (r) { Yv = pick(R(800, 1500, 50)); C = pick(R(400, 700, 10)); G_ = pick(R(150, 300, 10)); I = pick(R(100, 300, 10)) }
      const Sv = Yv - C - G_, NX = Sv - I
      return { text: `Malá otevřená ekonomika s dokonalou mobilitou kapitálu: Y = ${Yv}, C = ${C}, G = ${G_}. Při světové úrokové míře r* jsou investice I(r*) = ${I}.`, steps: [
        n('Národní úspory S', Sv, 'S = Y − C − G', `${Yv} − ${C} − ${G_} = ${Sv}`, 'Co zbyde po spotřebě lidí a státu.'),
        n('Čistý export NX', NX, 'NX = S − I(r*)', `${Sv} − ${I} = ${NX}`, 'Co země uspoří navíc nad investice, půjčí ven a tomu odpovídá přebytek vývozu. Když investuje víc, než spoří, je NX záporný.', [[I - Sv, 'Obráceně: NX = S − I.']]),
        ch('Kapitál do země přitéká, nebo odtéká?', ['Přitéká (čistý dovoz kapitálu)', 'Odtéká (čistý vývoz kapitálu)'], NX < 0 ? 0 : 1, NX < 0 ? 'S < I: chybějící úspory se půjčují ze zahraničí, NX < 0 (schodek obchodní bilance).' : 'S > I: přebytek úspor jde do zahraničí, NX > 0.', 'Záporný NX = země si půjčuje venku = kapitál přitéká. Kladný NX = půjčuje ven.'),
        ch('Co se stane, když vláda zvýší schodek rozpočtu (úrok je daný světem)?', ['Měna posílí, NX klesne', 'Úrok vzroste, investice klesnou', 'NX vzroste'], 0, 'S klesne, S − I jde doleva. Úrok je r*, takže se nevytěsní investice, ale export: měna posílí a NX klesne.', 'V otevřené ekonomice se schodek neprojeví na úroku, ten je ze světa. Projeví se na kurzu a exportu.'),
      ] }
    } },
    { topic: 'Dovoz kapitálu a kurz', src: 'cv. 6 (Gondor, Rohan)', ep: 5, sc: 2, gen(r) {
      let K0 = 50, dI = 30, kurz = 30, kind = 0
      if (r) { K0 = pick(R(30, 100, 10)); dI = pick(R(10, 60, 10)); kurz = pick([24, 25, 27, 30]); kind = pick([0, 1]) }
      const K1 = K0 + dI, cur = kind === 0 ? 'GDT' : 'RHG'
      const txt = kind === 0
        ? `V Gondoru (malá otevřená ekonomika) je čistý dovoz kapitálu ${K0} mld. GDT. Objeví se naleziště a investice vzrostou o ${dI} mld., úspory se nezmění. Kurz je ${kurz} GDT/EUR.`
        : `V Rohanu (malá otevřená ekonomika) je čistý dovoz kapitálu ${K0} mld. RHG. Schodek rozpočtu se prohloubí o ${dI} mld., investice zůstanou stejné. Kurz je ${kurz} RHG/EUR.`
      return { text: txt, steps: [
        n('Původní čistý export NX', -K0, 'NX = S − I = −(čistý dovoz kapitálu)', `NX = −${K0}`, 'Dovoz kapitálu je přesně to, co chybí v obchodní bilanci. Dovoz 50 = NX mínus 50.', [[K0, 'NX má opačné znaménko než dovoz kapitálu.']]),
        n('Nový čistý dovoz kapitálu', K1, kind === 0 ? 'I vzrostlo o ΔI, S stejné → mezera I − S se zvětší' : 'S kleslo o ΔG, I stejné → mezera I − S se zvětší', `${K0} + ${dI} = ${K1}`, kind === 0 ? 'Firmy chtějí investovat víc a doma se nespoří víc. Rozdíl musí přijít ze zahraničí.' : 'Stát spoří míň, takže úspor je míň. Rozdíl mezi I a S se zvětší a musí přijít ze zahraničí.', [[K0 - dI, 'Mezera mezi I a S se zvětšuje, ne zmenšuje.']]),
        n('Nový čistý export NX', -K1, 'NX = −(čistý dovoz kapitálu)', `NX = −${K1}`, 'Větší dovoz kapitálu = horší obchodní bilance.'),
        ch('Co udělá domácí měna?', ['Reálně zhodnotí (posílí)', 'Reálně znehodnotí (oslabí)'], 0, 'S − I jde doleva, průsečík s NX(ε) je výš: měna posílí.', 'Cizinci kupují domácí aktiva a k tomu potřebují naši měnu, ta proto zdraží. Silná měna zdraží vývoz a NX klesne.'),
        ch(`Kurz je zapsaný jako ${cur}/EUR. Co udělá číslo kurzu?`, [`Klesne pod ${kurz}`, `Vzroste nad ${kurz}`], 0, `Posílení domácí měny = za 1 EUR se platí méně domácí měny, číslo klesne pod ${kurz}.`, 'Když je kurz zapsaný jako „kolik našich za 1 euro“, silnější měna = menší číslo. Popiš osu, ať je jasné, co myslíš.'),
      ] }
    } },
  ],
}

export const GENS = { ...GENS1, ...GENS2 }
for (const k in GENS1X) GENS[k] = [...GENS[k], ...GENS1X[k]]

export const TOPICS = [
  { k: 'quiz', t: 'Testové otázky', max: 2.5, ep: 0, hint: '5 otázek po 0,5 b', test: 1 },
  { k: 'asad', t: 'Model AS-AD', max: 2.5, ep: 1, hint: 'posuň křivku', test: 1 },
  { k: 'uspory', t: 'Spotřeba a úspory', max: 5, ep: 2, hint: 'graf 2 b + výpočet 3 b', test: 1 },
  { k: 'invest', t: 'Investice a trh fondů', max: 5, ep: 3, hint: 'graf 2 b + výpočet 3 b', test: 1 },
  { k: 'penize', t: 'Peníze a trh peněz', max: 5, ep: 4, hint: 'graf 2 b + výpočet 3 b', test: 1 },
  { k: 'open', t: 'Malá otevřená ekonomika', max: 5, ep: 5, hint: 'graf 2 b + výpočet 3 b', test: 1 },
  { k: 'quiz2', t: 'Testové otázky', max: 5, ep: null, hint: '5 otázek po 1 b', test: 2 },
  { k: 'solow', t: 'Solowův model', max: 5, ep: null, hint: 'cv. 8 · graf 2 b + výpočet 3 b', test: 2 },
  { k: 'trhzbozi', t: 'Trh zboží a multiplikátory', max: 5, ep: null, hint: 'cv. 9 · graf 2 b + výpočet 3 b', test: 2 },
  { k: 'islm', t: 'Model IS-LM', max: 5, ep: null, hint: 'cv. 10 · graf 2 b + výpočet 3 b', test: 2 },
  { k: 'mf', t: 'Mundell-Fleming', max: 5, ep: null, hint: 'cv. 11 · graf 2 b + výpočet 3 b', test: 2 },
]
