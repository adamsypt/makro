import { fmt, pick } from '../lib/util.js'
import { GB, GR2 } from './graphs.js'

// Zápočet (2. písemka) přesně podle papíru: otázky 1–4 (ANO/NE, a–e), úlohy 5–8 (grafy + tabulky).
// Správné odpovědi jsou ověřené. Kde se liší od kolujících řešení spolužáků, je to napsané ve vysvětlení.

// ---------- autoškola: otázky ----------
// k: 'yn' (ANO/NE) nebo 'abc'; o: možnosti; a: index správné; x: vysvětlení; src: varianta zápočtu; ep/sc: video
const yn = (id, q, ans, x, ep = null, sc = 0, src = null) => ({ id, k: 'yn', q, o: ['ANO', 'NE'], a: ans ? 0 : 1, x, ep, sc, src })
const abc = (id, q, o, a, x, ep = null, sc = 0, src = null) => ({ id, k: 'abc', q, o, a, x, ep, sc, src })

export const AUTO = [
  // --- přesně ze zápočtu ---
  yn('A1', 'Pokud je ekonomika na úrovni potenciálního produktu, pak je cyklická nezaměstnanost nulová.', true, 'Na potenciálu zbývá jen přirozená nezaměstnanost (frikční + strukturální). Cyklická je odchylka od ní, tedy nula.', 1, 0, 'A'),
  yn('A2', 'Pro keynesiánství je typický liberalismus.', false, 'Keynesiánci chtějí, aby stát aktivně zasahoval (intervencionismus), protože ceny a mzdy jsou strnulé a trh se sám rychle nevyrovná. Liberalismus je klasika a neoklasika.', null, 0, 'A'),
  abc('A3', 'V rámci modelu trhu peněz v dlouhém období závisí poptávka po reálných peněžních zůstatcích na:', ['reálné úrokové míře a nominálním důchodu', 'pouze na cenové hladině', 'nominální úrokové míře a cenové hladině', 'reálném důchodu a nominální úrokové míře', 'nic z výše uvedeného'], 3, '(M/P)ᵈ = L(i, Y). Nominální úrok i: držením hotovosti přicházím o nominální výnos. Reálný důchod Y: víc transakcí, víc peněz.', 4, 0, 'A'),
  abc('A4', 'Mezi předpoklady modelu mylného vnímání cenové hladiny pracovníky (model AS) nepatří:', ['pracovníci neznají přesně skutečnou cenovou hladinu', 'firmy neznají skutečnou cenovou hladinu', 'ekonomické subjekty tvoří adaptivní očekávání', 'nabídka práce závisí na očekávané reálné mzdě', 'poptávka po práci závisí na skutečné reálné mzdě'], 1, 'Mýlí se jen pracovníci, řídí se očekávanou cenovou hladinou Pᵉ. Firmy skutečné P znají, proto poptávka po práci závisí na skutečné reálné mzdě. Adaptivní očekávání (Pᵉ podle minulosti) předpokladem je. Pozor: v kolujícím řešení je „adaptivní očekávání“, správně je „firmy neznají P“.', 1, 0, 'A'),
  yn('B1', 'Pokud je ekonomika pod úrovní potenciálního produktu, pak je cyklická nezaměstnanost nulová.', false, 'Pod potenciálem je recese: nezaměstnanost je nad přirozenou, cyklická je kladná.', 1, 0, 'B'),
  yn('B2', 'Pro neoklasickou ekonomii je typický intervencionismus.', false, 'Neoklasici věří pružným cenám a mzdám, trh se vyrovná sám: liberalismus. Intervencionismus patří keynesiáncům.', null, 0, 'B'),
  abc('B3', 'Při negativním nabídkovém šoku dochází k:', ['poklesu cenové hladiny a růstu produktu', 'růstu cenové hladiny a poklesu produktu', 'růstu cenové hladiny i produktu', 'poklesu cenové hladiny i produktu', 'nic z výše uvedeného'], 1, 'SRAS jde doleva nahoru: ceny rostou, produkt klesá. Stagflace.', 1, 6, 'B'),
  abc('B4', 'Krátkodobá Phillipsova křivka znázorňuje:', ['negativní vztah mezi mírou nezaměstnanosti a mírou inflace', 'pozitivní vztah mezi mírou nezaměstnanosti a mírou inflace', 'vztah mezi produktem a cenovou hladinou', 'vztah mezi úrokovou mírou a investicemi', 'nezávislost inflace na nezaměstnanosti'], 0, 'Krátkodobě: nižší nezaměstnanost za cenu vyšší inflace (klesající křivka). Dlouhodobá Phillipsova křivka je svislá na přirozené míře.', null, 0, 'B'),
  yn('D1', 'Předpokladem modelů ekonomické rovnováhy v dlouhém období jsou pružné ceny a mzdy.', true, 'Dlouhé období = ceny a mzdy se stihnou přizpůsobit, trhy se vyčistí. Strnulé ceny jsou krátké období.', 0, 0, 'D'),
  yn('D2', 'Pokud se ekonomika v krátkém období dostává do expanze, přirozená míra nezaměstnanosti klesá.', false, 'V expanzi klesá skutečná nezaměstnanost pod přirozenou (cyklická je záporná). Přirozená míra se s cyklem nemění, závisí na fungování trhu práce.', 1, 0, 'D'),
  abc('D3', 'Jsou-li splněny podmínky teorie parity kupní síly, pak platí:', ['reálný měnový kurz se mění s inflací', 'nominální kurz je vždy roven 1', 'jednotka domácí měny má stejnou kupní sílu doma i v zahraničí', 'čistý export je vždy kladný', 'nic z výše uvedeného'], 2, 'Parita kupní síly = zákon jedné ceny: za korunu koupím doma i venku stejně. Reálný kurz je konstantní, nominální kurz kopíruje rozdíl cen.', 5, 0, 'D'),
  abc('D4', 'Pro hypotézu životního cyklu (F. Modigliani) neplatí:', ['spotřeba závisí na celoživotním důchodu a majetku', 'v aktivním věku jedinec spoří, v důchodu odspořuje', 'jedinec se snaží vyrovnávat spotřebu v čase', 'jedinec zvyšuje spotřebu s růstem úrokové sazby', 'v krátkém období průměrný sklon ke spotřebě s důchodem klesá'], 3, 'Životní cyklus: C = αW + βY, spotřebu vyhlazuji přes celý život. O úrokové sazbě tahle hypotéza nic neříká.', 2, 0, 'D'),
  yn('F1', 'Efektivní mzdy přispívají k pružnosti mezd a ke snížení jejich strnulosti.', false, 'Naopak: efektivní mzdy jsou důvod strnulosti. Firma platí víc než rovnovážnou mzdu, aby měla výkonnější a věrnější lidi, a nesnižuje ji ani při nezaměstnanosti. Pozor: v kolujícím řešení je ANO.', null, 0, 'F'),
  yn('F2', 'Národní důchod je rozdělován mezi poskytovatele výrobních faktorů podle jejich mezních produktivit.', true, 'Neoklasická teorie rozdělování: mzda = MPL, výnos kapitálu = MPK. Při konstantních výnosech z rozsahu se tím rozdělí celý důchod.', null, 0, 'F'),
  abc('F3', 'Z Fisherova efektu v modelu trhu peněz vyplývá:', ['reálná úroková míra roste s inflací 1 : 1', 'nominální úroková míra na inflaci nezávisí', 'růst inflace o 1 p. b. zvýší nominální úrokovou míru o 1 p. b.', 'růst peněžní zásoby sníží nominální úrokovou míru', 'žádná z výše uvedených odpovědí není správná'], 2, 'i = r + π. Reálný úrok r je daný trhem fondů, takže vyšší inflace se 1 : 1 propíše do nominálního úroku. Pozor: v kolujícím řešení je „žádná“, ale tahle odpověď platí.', 4, 0, 'F'),
  abc('F4', 'Mezi předpoklady Solowova neoklasického modelu dlouhodobého růstu nepatří:', ['klesající mezní produkt kapitálu', 'konstantní výnosy z rozsahu', 'exogenní míra úspor, růstu populace a pokroku', 'strnulé (nepružné) ceny a mzdy', 'vše výše uvedené patří mezi předpoklady modelu'], 3, 'Solow je dlouhé období: ceny a mzdy jsou pružné. Strnulé ceny patří ke krátkodobým modelům. Pozor: v kolujícím řešení je „vše patří“.', 7, 0, 'F'),
  yn('G1', 'V uzavřené ekonomice v modelu zapůjčitelných fondů dochází při monetární expanzi k růstu národních úspor.', false, 'Model fondů je dlouhé období a peníze jsou neutrální (klasická dichotomie). S = Y − C − G na penězích nezávisí.', 3, 0, 'G'),
  yn('G2', 'Dlouhodobá Phillipsova křivka je vertikálou, kde je míra inflace nezávislá na míře nezaměstnanosti.', true, 'Dlouhodobě je nezaměstnanost na přirozené míře, ať je inflace jakákoli. Proto svislá čára.', null, 0, 'G'),
  abc('G3', 'Pro model zapůjčitelných fondů v uzavřené ekonomice (ceteris paribus) platí:', ['fiskální expanze snižuje úrokovou sazbu', 'růst míry úspor zvyšuje úrokovou sazbu', 'fiskální expanze zvyšuje úrokovou sazbu', 'investiční optimismus snižuje úrokovou sazbu', 'nic z výše uvedeného neplatí'], 2, 'Fiskální expanze sníží národní úspory, S jde doleva a úrok roste (vytěsnění investic).', 3, 5, 'G'),
  abc('G4', 'Pro vymezení přirozené míry nezaměstnanosti platí:', ['zahrnuje frikční a strukturální nezaměstnanost', 'je to nezaměstnanost, při které je inflace nulová', 'zahrnuje i cyklickou nezaměstnanost', 'v expanzi klesá a v recesi roste', 'nic z výše uvedeného neplatí'], 0, 'Přirozená míra = frikční + strukturální, je to nezaměstnanost na potenciálu (cyklická je nulová). Inflace tam není nulová, jen stabilní. Pozor: kolující řešení má „nic neplatí“.', null, 0, 'G'),

  // --- ANO/NE navíc ---
  yn('y1', 'Ve stálém stavu Solowova modelu (bez pokroku) roste produkt na pracovníka y.', false, 'Ve stálém stavu jsou k* i y* konstantní. Roste jen celkový produkt Y, a to tempem n.', 7, 0),
  yn('y2', 'Ve stálém stavu Solowova modelu bez pokroku roste celkový produkt Y tempem n.', true, 'y je konstantní, pracovníků přibývá tempem n, takže Y = y·L roste tempem n.', 7, 0),
  yn('y3', 'Vyšší míra úspor trvale zvýší tempo růstu produktu na pracovníka.', false, 'Jen dočasně, při přechodu na vyšší k*. Ve stálém stavu je růst na pracovníka zase nulový. Úspory mění úroveň, ne trvalé tempo.', 12, 6),
  yn('y4', 'Zlaté pravidlo akumulace kapitálu maximalizuje spotřebu na pracovníka ve stálém stavu.', true, 'Zlaté pravidlo: MPK = δ + n. Tam je spotřeba na pracovníka ve stálém stavu největší.', 7, 0),
  yn('y5', 'V modelu endogenního růstu (Y = A·K) může míra úspor trvale ovlivnit tempo růstu.', true, 'Výnosy z kapitálu jsou konstantní, takže stálý stav není. Růst je sA − δ: vyšší s = trvale vyšší růst.', 12, 7),
  yn('y6', 'V keynesiánském kříži se při změně vládních výdajů posouvá čára 45°.', false, 'Čára 45° (Y = PE) se nehýbe nikdy. Posouvá se přímka plánovaných výdajů PE.', 8, 3),
  yn('y7', 'Daňový multiplikátor je v absolutní hodnotě menší než výdajový multiplikátor.', true, '|m_T| = c/(1 − c) < 1/(1 − c) = m_G. Z daňové úlevy lidé část uspoří.', 8, 0),
  yn('y8', 'Multiplikátor vyrovnaného rozpočtu je roven jedné.', true, 'ΔG = ΔT: 1/(1 − c) − c/(1 − c) = 1. Produkt vzroste přesně o ΔG.', 8, 0),
  yn('y9', 'Křivka IS zachycuje rovnováhu na trhu peněz.', false, 'IS je trh zboží (investice = úspory). Trh peněz je LM.', 9, 0),
  yn('y10', 'Křivka LM je rostoucí, protože s vyšším důchodem roste poptávka po penězích, a tím úrok.', true, 'Vyšší Y = víc transakcí = víc poptávky po penězích. Při stejné nabídce musí úrok vzrůst.', 9, 0),
  yn('y11', 'Fiskální expanze v modelu IS-LM zvýší úrokovou míru a část investic vytěsní.', true, 'IS doprava, Y i r rostou. Vyšší r sníží investice: vytěsňovací efekt.', 12, 8),
  yn('y12', 'Monetární expanze v IS-LM posune křivku IS doprava.', false, 'Peníze hýbou LM (doprava dolů). IS je trh zboží.', 9, 5),
  yn('y13', 'V Mundell-Flemingově modelu je při plovoucím kurzu fiskální politika neúčinná.', true, 'IS* doprava, ale LM* je svislá: Y se nezmění, jen měna posílí a NX klesne.', 10, 3),
  yn('y14', 'V Mundell-Flemingově modelu je při pevném kurzu monetární politika účinná.', false, 'Neúčinná: tlak na oslabení měny musí centrální banka vykoupit a peníze se vrátí. Y, ε i NX zůstanou.', 12, 10),
  yn('y15', 'Mundell-Flemingův model předpokládá dokonalou mobilitu kapitálu, takže r = r*.', true, 'Malá otevřená ekonomika, kapitál volně proudí: domácí úrok se rovná světovému.', 12, 11),
  yn('y16', 'V malé otevřené ekonomice v dlouhém období zvýší domácí fiskální expanze domácí úrokovou míru.', false, 'Úrok je daný světem: r = r*. Mění se S − I a NX, úrok ne.', 12, 2),
  yn('y17', 'V malé otevřené ekonomice platí NX = S − I.', true, 'Co se doma uspoří a neproinvestuje, odchází ven a odpovídá tomu přebytek vývozu.', 5, 0),
  yn('y18', 'Kladné S − I znamená čistý příliv kapitálu do země.', false, 'S − I je čistý odliv (čistá zahraniční investice). Příliv je I − S. Na zápočtu stojí „kapitálový příliv (S−I)“: piš, co se stane se S − I, a dodej, že příliv je opak.', 12, 4),
  yn('y19', 'Když v grafu fondů leží r* nad průsečíkem S a I (S > I), je země čistým vývozcem kapitálu.', true, 'Při vysokém r* se uspoří víc, než se proinvestuje. Přebytek jde ven, NX > 0.', 12, 5),
  yn('y20', 'Fiskální expanze ve velké zahraniční ekonomice zvýší světovou úrokovou míru r*.', true, 'Velká ekonomika (eurozóna, USA) sníží svoje úspory a zdraží peníze pro celý svět.', 12, 3),
  yn('y21', 'V uzavřené ekonomice v dlouhém období je křivka národních úspor S svislá.', true, 'S = Y − C − G, kde Y je dané výrobními faktory. Na úroku nezávisí.', 3, 0),
  yn('y22', 'Dlouhodobá křivka AS je svislá na úrovni potenciálního produktu.', true, 'Dlouhodobě produkt určují práce, kapitál a technologie, ne ceny.', 1, 0),
  yn('y23', 'Okunův zákon říká, že při růstu nezaměstnanosti o 1 p. b. HDP roste asi o 2 %.', false, 'Klesá. Vyšší nezaměstnanost = méně lidí pracuje = nižší produkt.', null, 0),
  yn('y24', 'Frikční nezaměstnanost vzniká, protože hledání práce chvíli trvá.', true, 'Lidé mění práci, absolventi hledají první místo. To je frikční nezaměstnanost.', null, 0),
  yn('y25', 'Minimální mzda může zvyšovat strukturální nezaměstnanost.', true, 'Mzda nad rovnovážnou úrovní: lidí, kteří chtějí pracovat, je víc než míst.', null, 0),
  yn('y26', 'Klasická dichotomie říká, že peníze (nominální veličiny) neovlivňují reálné veličiny.', true, 'Dlouhodobě jsou peníze neutrální: změní ceny, ne produkt ani úspory.', 4, 0),
  yn('y27', 'Podle kvantitativní teorie (MV = PY) vede při stálém V a Y růst M k růstu P.', true, 'V a Y stojí, takže víc peněz znamená jen vyšší ceny.', 4, 0),
  yn('y28', 'Nákup dluhopisů centrální bankou (operace na volném trhu) snižuje peněžní zásobu.', false, 'Nákup peníze do ekonomiky přidává. Snižuje je prodej dluhopisů.', 4, 4),
  yn('y29', 'Zvýšení povinných minimálních rezerv je nástroj monetární restrikce.', true, 'Banky musí víc držet, méně půjčí, multiplikátor i M klesne.', 12, 11),
  yn('y30', 'Ricardiánská ekvivalence tvrdí, že snížení daní financované dluhem zvýší spotřebu.', false, 'Naopak: lidé vědí, že daně později vzrostou, a úlevu uspoří. Spotřeba se nezmění.', null, 0),
  yn('y31', 'Podle hypotézy permanentního důchodu lidé spotřebovávají hlavně z dočasného důchodu.', false, 'Spotřeba závisí na permanentním (dlouhodobém) důchodu. Dočasný příjem lidé hlavně uspoří.', 2, 0),
  yn('y32', 'Keynesiánská spotřební funkce předpokládá, že průměrný sklon ke spotřebě s rostoucím důchodem klesá.', true, 'C = Cₐ + cY, tedy C/Y = Cₐ/Y + c. S vyšším Y klesá.', 2, 0),
  yn('y33', 'Při pevném kurzu fiskální expanze v Mundell-Flemingově modelu zvýší produkt Y.', true, 'IS* doprava, banka musí bránit kurz a přidá peníze, LM* jde také doprava. Y roste, ε i NX zůstávají.', 12, 10),
  yn('y34', 'Clo při plovoucím kurzu zlepší v Mundell-Flemingově modelu čistý export.', false, 'IS* doprava, měna posílí a NX se vrátí zpátky. Y ani NX se nezmění.', 10, 3),

  // --- a–e navíc ---
  abc('a1', 'Daňový multiplikátor je:', ['−c/(1 − c)', '1/(1 − c)', 'c/(1 − c)', '−1/(1 − c)', '1'], 0, 'Daně působí jen přes spotřebu (proto c v čitateli) a produkt snižují (proto mínus).', 8, 0),
  abc('a2', 'Mezní sklon ke spotřebě je 0,8. Výdajový multiplikátor je:', ['5', '4', '1,25', '0,8', '−4'], 0, 'm_G = 1/(1 − 0,8) = 1/0,2 = 5. Pozor: −4 je daňový multiplikátor.', 8, 0),
  abc('a3', 'Ve stálém stavu Solowova modelu (bez pokroku) platí:', ['s·f(k*) = (δ + n)·k*', 'f(k*) = δ·k*', 's·f(k*) = 0', 'k* roste tempem n', 'y* = s·k*'], 0, 'Investice na pracovníka přesně pokryjí opotřebení a vybavení nových pracovníků. Δk = 0.', 7, 0),
  abc('a4', 'Zvýšení míry růstu populace n v Solowově modelu:', ['otočí přímku (δ+n)k strměji, k* a y* klesnou', 'posune sf(k) nahoru, k* roste', 'nezmění k*, sníží jen y*', 'trvale zvýší tempo růstu produktu na obyvatele', 'nic z výše uvedeného'], 0, 'n je v přímce (δ+n)k. Strmější přímka = průsečík vlevo: k* i y* klesnou.', 12, 6),
  abc('a5', 'Zlaté pravidlo (bez pokroku) je dáno podmínkou:', ['MPK = δ + n', 'MPK = 0', 's = 1', 'MPK = r*', 'y = k'], 0, 'Spotřeba ve stálém stavu je největší, když mezní produkt kapitálu = δ + n.', 7, 0),
  abc('a6', 'Model endogenního růstu (Y = A·K) se od Solowa liší tím, že:', ['výnosy z kapitálu jsou konstantní a úspory mohou trvale zvýšit růst', 'kapitál má klesající mezní produkt', 'růst je dán jen exogenním pokrokem g', 've stálém stavu nic neroste', 'předpokládá strnulé ceny'], 0, 'Kapitál zahrnuje i znalosti, výnosy neklesají. Produkce i úspory jsou přímky z počátku a růst nikdy neskončí.', 12, 7),
  abc('a7', 'Vláda zvýší G o 20, mezní sklon ke spotřebě je 0,75. Produkt v keynesiánském kříži vzroste o:', ['80', '20', '60', '15', '26,7'], 0, 'm_G = 1/0,25 = 4. ΔY = 4 · 20 = 80. Pozor: 60 by byl daňový případ.', 8, 0),
  abc('a8', 'Fiskální expanze v IS-LM: multiplikační efekt je:', ['posun produktu při původní úrokové míře (celý vodorovný posun IS)', 'pokles investic kvůli vyššímu úroku', 'celkový posun z E₀ do E₁', 'posun LM doprava', 'nic z výše uvedeného'], 0, 'Multiplikační: E₀ → A (vodorovně, r stejné). Vytěsňovací: A → E₁ (úrok roste, Y o kus klesne). Celkový: E₀ → E₁.', 12, 8),
  abc('a9', 'Vytěsňovací efekt v IS-LM znamená:', ['vyšší úrok sníží investice, takže produkt vzroste méně, než slibuje multiplikátor', 'vláda vytlačí export kvůli posílení měny', 'centrální banka stáhne peníze', 'vyšší daně sníží spotřebu', 'nic z výše uvedeného'], 0, 'Úrok roste, protože s vyšším Y lidé chtějí víc peněz. Dražší úvěry = méně investic.', 12, 8),
  abc('a10', 'Fiskální expanze v modelu trhu peněz (krátké období):', ['posune poptávku po penězích L(r,Y) doprava, protože roste Y; úrok roste', 'posune nabídku peněz M/P doprava', 'posune nabídku peněz doleva', 'nic se nehýbe', 'posune poptávku po penězích doleva'], 0, 'Vláda peníze netiskne, nabídka stojí. Vyšší Y = víc transakcí = L doprava = r roste.', 12, 9),
  abc('a11', 'Monetární expanze při plovoucím kurzu (Mundell-Fleming):', ['ε ↓, NX ↑, Y ↑', 'ε ↑, NX ↓, Y =', 'ε =, NX =, Y =', 'ε ↓, NX ↓, Y ↓', 'ε ↑, NX ↑, Y ↑'], 0, 'LM* doprava: měna oslabí, export roste, produkt roste. Účinná.', 10, 4),
  abc('a12', 'Fiskální expanze při pevném kurzu (Mundell-Fleming):', ['IS* doprava a banka musí přidat peníze (LM* doprava): Y ↑, ε =', 'Y se nezmění, měna posílí', 'Y klesne', 'LM* doleva, Y klesne', 'nic se nestane'], 0, 'Měna by chtěla posílit, banka ji drží, a proto tiskne peníze. Obě křivky doprava, účinná.', 12, 10),
  abc('a13', 'Monetární expanze při pevném kurzu (Mundell-Fleming):', ['je neúčinná: tlak na oslabení banka vykoupí a peníze se vrátí', 'zvýší Y a sníží ε', 'zvýší ε', 'zvýší NX', 'zvýší r*'], 0, 'LM* by šla doprava, ale kurz by oslabil. Banka prodá devizy, stáhne peníze a LM* se vrátí.', 12, 10),
  abc('a14', 'Předpoklady Mundell-Flemingova modelu jsou:', ['malá otevřená ekonomika, dokonalá mobilita kapitálu (r = r*), fixní cenová hladina', 'uzavřená ekonomika a pružné ceny', 'velká ekonomika, která určuje r*', 'nulová mobilita kapitálu', 'dlouhé období a pružné ceny'], 0, 'Stačí napsat dva: fixní cenová hladina a dokonalá mobilita kapitálu.', 12, 11),
  abc('a15', 'Nástroje monetární politiky centrální banky jsou:', ['operace na volném trhu, povinné minimální rezervy, úrokové sazby', 'daně a vládní výdaje', 'cla a kvóty', 'transfery a dotace', 'státní rozpočet'], 0, 'Restrikce: prodej dluhopisů, vyšší rezervy, vyšší sazby. Expanze naopak.', 12, 11),
  abc('a16', 'Nástroje protekcionistické obchodní politiky jsou:', ['cla, dovozní kvóty, dotace exportu', 'operace na volném trhu', 'povinné minimální rezervy', 'snížení daní z příjmu', 'nákup deviz'], 0, 'Všechny zvýší NX při každém kurzu, takže IS* jde doprava.', 12, 11),
  abc('a17', 'V malé otevřené ekonomice (dlouhé období) je země čistým dovozcem kapitálu, když:', ['r* leží pod průsečíkem S a I, takže I > S a NX < 0', 'r* leží nad průsečíkem, S > I', 'S = I', 'NX > 0', 'domácí úrok je vyšší než r*'], 0, 'Při nízkém r* se chce investovat víc, než se doma uspoří. Rozdíl I − S přitéká ze zahraničí.', 12, 5),
  abc('a18', 'Domácí fiskální restrikce v malé otevřené ekonomice (dlouhé období):', ['S doprava: S − I ↑, NX ↑, r = r* beze změny', 'r klesne a I vzroste', 'I(r) doleva', 'r* klesne', 'NX klesne'], 0, 'Stát šetří, národní úspory rostou. Při daném r* je S − I větší, přebytek jde ven.', 12, 2),
  abc('a19', 'Fiskální expanze ve velké zahraniční ekonomice dopadne na malou otevřenou ekonomiku takto:', ['r* ↑ (i domácí r ↑), I ↓, S − I ↑, NX ↑', 'r ↓, I ↑, NX ↓', 'nic se nezmění', 'S doleva, NX ↓', 'I(r) doprava'], 0, 'Hýbe se r* nahoru. Doma se méně investuje, S − I i NX rostou.', 12, 3),
  abc('a20', 'Předpoklady krátkodobých modelů fluktuace produktu (kříž, IS-LM):', ['fixní cenová hladina, produkt určuje poptávka, uzavřená ekonomika', 'pružné ceny a mzdy', 'produkt je vždy na potenciálu', 'dokonalá mobilita kapitálu', 'peníze jsou neutrální'], 0, 'Krátké období = strnulé ceny. Kolik se koupí, tolik se vyrobí.', 12, 0),
  abc('a21', 'Vzroste míra úspor s. Tempo růstu produktu na obyvatele v Solowově modelu:', ['dočasně se zvýší, ve stálém stavu je opět nulové', 'trvale se zvýší', 'trvale klesne', 'nezmění se ani dočasně', 'vzroste na n'], 0, 'Úroveň y* je vyšší, ale cestou k ní se roste jen dočasně.', 12, 6),
  abc('a22', 'Vzroste míra opotřebení δ. Co platí v Solowově modelu?', ['(δ+n)k je strmější, k* ↓, y* ↓, růst dočasně ↓', 'sf(k) jde dolů, k* ↑', 'f(k) jde nahoru', 'k* ↑, y* ↓', 'nic se nezmění'], 0, 'δ je v přímce. Strmější přímka = průsečík vlevo.', 12, 6),
  abc('a23', 'Okunův zákon říká:', ['růst nezaměstnanosti o 1 p. b. sníží HDP zhruba o 2 %', 'růst inflace sníží nezaměstnanost', 'HDP roste s nezaměstnaností', 'nezaměstnanost nezávisí na HDP', 'přirozená míra je nula'], 0, 'Proto při fiskální expanzi (Y ↑) nezaměstnanost klesá.', null, 0),
  abc('a24', 'Reálný měnový kurz ε je:', ['e · P / P*', 'e · P* / P', 'P / P*', 'e / P', 'i − π'], 0, 'Kolik zahraničního zboží dostanu za jednotku domácího. ε ↑ = silnější měna, NX klesá.', 5, 0),
]
export const AUTO_SRC = ['A', 'B', 'D', 'F', 'G']

// ---------- grafové úlohy se zněním ze zápočtu ----------
// also: druhá křivka, která se pohne „sama“ (pevný kurz: banka dorovná peníze)
const z = (id, market, q, curve, dir, eff, d, ep, sc, also = null) => ({ id, kind: 'shift', topic: 'zap', market, q, ans: { curve, dir, eff, also }, d, ep, sc })
const B5 = 'Malá otevřená ekonomika, dlouhé období. Rovnováha, kdy se domácí úrok rovná zahraničnímu (země není vývozcem ani dovozcem).'
const I5 = 'Malá otevřená ekonomika, dlouhé období. Země je čistým dovozcem kapitálu (r* leží pod průsečíkem).'
const SI = 'Pozor na papír: „kapitálový příliv (S − I)“. S − I je čistý ODLIV, příliv je I − S. Piš, co se stane se S − I, a dodej slovy, co to znamená.'
export const GRZ = [
  z('lfo_dfx', 'LFO', B5 + ' Znázorni dopady domácí fiskální expanze.', 'S', -1, ['↓', '↓', '=', '='], ['Fiskální expanze (G ↑ nebo T ↓) sníží národní úspory S = Y − C − G. Hýbe se S(r).', 'Méně úspor při každém úroku = S(r) doleva.', 'Úrok je daný světem, r = r* se nemění. Při r* je teď I > S: S − I ↓ (záporné), kapitál přitéká (příliv I − S roste) a NX = S − I ↓. ' + SI], 12, 2),
  z('lfo_ffx', 'LFO', B5 + ' Znázorni dopady fiskální expanze v zahraničí.', 'r*', 1, ['↑', '↑', '↑', '↑'], ['Zahraničí nemění naše úspory ani chuť investovat. Mění světový úrok: hýbe se r*.', 'Velká zahraniční ekonomika méně spoří, peníze zdraží: r* nahoru.', 'Domácí r = r* roste. Při vyšším úroku se doma uspoří víc a investuje míň: S − I ↑ a NX ↑. ' + SI], 12, 3),
  z('lfo_dfr', 'LFO', B5 + ' Znázorni dopady fiskální restrikce v domácí ekonomice.', 'S', 1, ['↑', '↑', '=', '='], ['Restrikce (G ↓ nebo T ↑) zvýší národní úspory. Hýbe se S(r).', 'Víc úspor = S(r) doprava.', 'r = r* stojí. S > I, přebytek odchází ven: S − I ↑, NX ↑. ' + SI], 12, 2),
  z('lfo_ffr', 'LFO', B5 + ' Znázorni dopady fiskální restrikce v zahraničí.', 'r*', -1, ['↓', '↓', '↓', '↓'], ['Zahraničí mění světový úrok: hýbe se r*.', 'Zahraničí víc spoří, peníze zlevní: r* dolů.', 'Domácí r klesá, doma se investuje víc a spoří míň: S − I ↓, NX ↓.'], 12, 3),
  z('lfo_inv', 'LFO', B5 + ' Firmy dostanou daňovou úlevu na investice.', 'I(r)', 1, ['↓', '↓', '=', '='], ['Úleva mění chuť firem investovat: hýbe se I(r).', 'Víc investic při každém úroku = I(r) doprava.', 'r = r* stojí. I > S, chybějící peníze přitečou: S − I ↓, NX ↓.'], 12, 2),
  z('lfoi_ffx', 'LFOi', I5 + ' Znázorni dopady fiskální expanze ve velké zahraniční ekonomice (třeba eurozóně).', 'r*', 1, ['↑', '↑', '↑', '↑'], ['Eurozóna mění světový úrok, ne naše úspory: hýbe se r*.', 'Fiskální expanze tam sníží úspory, r* jde nahoru.', 'Domácí r roste, I klesá, S roste. Mezera I − S se zmenší: S − I ↑ (méně záporné), NX ↑ (méně záporný). Pozor: kolující řešení říká „NX se nezmění“, ale NX roste.'], 12, 5),
  z('lfoi_dfr', 'LFOi', I5 + ' Znázorni dopady fiskální restrikce v domácí ekonomice.', 'S', 1, ['↑', '↑', '=', '='], ['Domácí restrikce zvýší národní úspory: hýbe se S(r).', 'S(r) doprava.', 'r = r* stojí. Úspor je víc, dovoz kapitálu klesá: S − I ↑ a NX ↑ (méně záporný). Pozor: kolující řešení má „NX se nemění“ a „S − I se sníží“, obojí je opačně.'], 12, 5),
  z('lfoi_dfx', 'LFOi', I5 + ' Znázorni dopady domácí fiskální expanze.', 'S', -1, ['↓', '↓', '=', '='], ['Domácí expanze sníží národní úspory: hýbe se S(r).', 'S(r) doleva.', 'r = r* stojí. Dovoz kapitálu ještě vzroste: S − I ↓, NX ↓.'], 12, 5),

  z('so_s_up', 'SO', 'Solowův model. Znázorni stálý stav a dopady zvýšení míry úspor.', 'sf(k)', 1, ['↑', '↑'], ['Úspory určují investice i = s·f(k). Hýbe se sf(k).', 'Vyšší s = sf(k) nahoru.', 'Průsečík vpravo: k* ↑ a y* ↑ (promítni na f(k)).'], 12, 6),
  z('so_n_up', 'SO', 'Solowův model. Znázorni stálý stav a dopady růstu populace. Vyznač kapitálovou zásobu a HDP.', '(δ+n)k', 1, ['↓', '↓'], ['n je v přímce (δ+n)k. Hýbe se přímka.', 'Vyšší n = přímka strmější.', 'Průsečík vlevo: k* ↓, y* ↓.'], 12, 6),
  z('so_d_up', 'SO', 'Solowův model. Znázorni stálý stav a dopady zvýšení míry opotřebení (depreciace) kapitálu.', '(δ+n)k', 1, ['↓', '↓'], ['δ je v přímce (δ+n)k. Hýbe se přímka.', 'Vyšší δ = přímka strmější.', 'k* ↓, y* ↓.'], 12, 6),
  z('so_s_dn', 'SO', 'Solowův model. Znázorni stálý stav a změny způsobené poklesem míry úspor.', 'sf(k)', -1, ['↓', '↓'], ['Úspory = investice s·f(k). Hýbe se sf(k).', 'Nižší s = sf(k) dolů.', 'Průsečík vlevo: k* ↓, y* ↓.'], 12, 6),
  z('so_n_dn', 'SO', 'Solowův model. Znázorni stálý stav a dopady poklesu růstu populace.', '(δ+n)k', -1, ['↑', '↑'], ['n je v přímce (δ+n)k.', 'Nižší n = přímka plošší.', 'k* ↑, y* ↑.'], 12, 6),
  z('so_d_dn', 'SO', 'Solowův model. Znázorni stálý stav a dopady poklesu míry opotřebení kapitálu.', '(δ+n)k', -1, ['↑', '↑'], ['δ je v přímce (δ+n)k.', 'Nižší δ = přímka plošší.', 'k* ↑, y* ↑.'], 12, 6),

  z('kc_G', 'KC', 'Uzavřená ekonomika, krátké období. Znázorni dopady fiskální expanze v keynesiánském kříži a vyznač dopad na rovnovážný důchod.', 'PE', 1, ['↑'], ['G je přímo v plánovaných výdajích PE = C + I + G. Čára 45° se nehýbe.', 'PE nahoru o ΔG (svislý kus = ΔG).', 'Nový průsečík s 45° je vpravo: ΔY = ΔG/(1 − c), tedy víc než ΔG.'], 8, 3),
  z('kc_Gm', 'KC', 'Uzavřená ekonomika, krátké období. Znázorni dopady fiskální restrikce v keynesiánském kříži.', 'PE', -1, ['↓'], ['G je v PE. Čára 45° stojí.', 'PE dolů.', 'Průsečík vlevo: Y klesá o ΔG/(1 − c).'], 8, 3),
  z('kc_I', 'KC', 'Uzavřená ekonomika, krátké období. Znázorni dopady zvýšení soukromých investičních výdajů v keynesiánském kříži.', 'PE', 1, ['↑'], ['Investice jsou v PE = C + I + G.', 'PE nahoru o ΔI.', 'Y roste o ΔI/(1 − c).'], 8, 3),
  z('mm_Y', 'MM', 'Uzavřená ekonomika, krátké období. Znázorni dopady fiskální expanze v modelu trhu peněz a vyznač dopad na úrokovou míru.', 'L(r,Y)', 1, ['↑'], ['Vláda peníze netiskne, nabídka stojí. Fiskální expanze zvýší Y a lidé chtějí víc peněz: hýbe se poptávka L(r,Y).', 'L doprava.', 'Úrok roste.'], 12, 9),
  z('mm_Ym', 'MM', 'Uzavřená ekonomika, krátké období. Znázorni dopady fiskální restrikce v modelu trhu peněz.', 'L(r,Y)', -1, ['↓'], ['Restrikce sníží Y, lidé chtějí míň peněz: hýbe se L(r,Y).', 'L doleva.', 'Úrok klesá.'], 12, 9),
  z('il_G', 'IL', 'Uzavřená ekonomika, krátké období. Znázorni dopady fiskální expanze v IS-LM (multiplikační, vytěsňovací a celkový efekt).', 'IS', 1, ['↑', '↑'], ['G je trh zboží = IS. LM stojí.', 'IS doprava, vodorovně o celý multiplikátor (multiplikační efekt E₀ → A).', 'Y ↑ a r ↑. Vyšší r vytěsní část investic (A → E₁), celkový efekt E₀ → E₁ je menší než multiplikační.'], 12, 8),
  z('il_Gm', 'IL', 'Uzavřená ekonomika, krátké období. Znázorni dopady fiskální restrikce v IS-LM.', 'IS', -1, ['↓', '↓'], ['G je trh zboží = IS.', 'IS doleva.', 'Y ↓ a r ↓. Nižší úrok část poklesu vyrovná (investice rostou).'], 12, 8),
  z('il_I', 'IL', 'Uzavřená ekonomika, krátké období. Znázorni dopady zvýšení soukromých investičních výdajů v IS-LM.', 'IS', 1, ['↑', '↑'], ['Investice jsou výdaj na trhu zboží = IS.', 'IS doprava.', 'Y ↑ a r ↑.'], 9, 3),
  z('lf_G', 'LF', 'Uzavřená ekonomika. Znázorni dopady fiskální expanze v modelu zapůjčitelných fondů a vyznač dopad na úrokovou míru.', 'S', -1, ['↑', '↓'], ['Fiskální expanze sníží národní úspory S = Y − C − G. Hýbe se S (svislá).', 'S doleva.', 'r ↑, objem investic (= úspor) ↓. Vytěsnění.'], 3, 5),
  z('lf_I', 'LF', 'Uzavřená ekonomika. Znázorni dopady zvýšení soukromých investičních výdajů v modelu fondů a vyznač dopad na úrokovou míru, úspory a investice.', 'I(r)', 1, ['↑', '='], ['Chuť investovat = křivka I(r).', 'I(r) doprava.', 'r ↑. S je svislá, takže úspory i objem investic zůstanou stejné.'], 3, 6),
  z('as_I', 'AS', 'Uzavřená ekonomika, krátké období. Znázorni dopady zvýšení investičních výdajů v AS-AD a vyznač dopad na výstup a cenovou hladinu.', 'AD', 1, ['↑', '↑'], ['Investice jsou kus poptávky: hýbe se AD.', 'AD doprava.', 'P ↑ a Y ↑.'], 1, 4),

  // minimum podle Káji (opravdové zadání D): Solow ve 2 grafech, daně → kříž → IS-LM
  z('k_so_n', 'SO', 'Bez technologického pokroku. Znázorni stálý stav a účinek nárůstu populace n. Na zápočtu chtěli 2 stejné grafy: v prvním posun přímky, ve druhém nové k*₁ a y*₁.', '(δ+n)k', 1, ['↓', '↓'], ['n je v přímce (δ+n)k, kolik investic je potřeba na udržení kapitálu na pracovníka. Hýbe se přímka, ne sf(k) ani f(k).', 'Vyšší n = přímka strmější (otočí se nahoru). To je graf 1.', 'Graf 2: nový průsečík je vlevo, k*₁ < k*₀, a když ho promítneš na f(k), y*₁ < y*₀. Nic se nepočítá.'], 11, 2),
  z('k_kc', 'KC', 'Výsledek z výpočtu zakresli do keynesiánského kříže.', 'PE', 1, ['↑'], ['Daně (přes spotřebu C) i vládní výdaje G jsou v plánovaných výdajích PE = C + I + G. Čára 45° (Y = PE) se nehýbe nikdy.', 'PE jde nahoru: u daní o c·ΔT, u výdajů o celé ΔG. To je ten menší svislý kus z výpočtu.', 'Nový průsečík s 45° je vpravo přesně o ΔY z výpočtu. Produkt vzroste víc, než se posunulo PE: multiplikátor.'], 11, 5),
  z('k_il', 'IL', 'Pod kříž zakresli stejnou situaci do IS-LM.', 'IS', 1, ['↑', '↑'], ['Daně i G jsou trh zboží = křivka IS. LM (peníze) se nehýbe.', 'IS doprava, vodorovně přesně o ΔY z kříže.', 'Y i r rostou. Vyšší úrok vytlačí část investic, takže Y vzroste méně: zapiš 0 < ΔY < (výsledek z kříže).'], 11, 6),
  z('mf_flexM', 'MF3', 'Mundell-Fleming, plovoucí kurz. Znázorni dopady monetární expanze.', 'LM*', 1, ['↓', '↑', '↑'], ['Peníze = LM*.', 'Víc M/P = LM* doprava.', 'Měna oslabí (ε ↓), NX ↑, Y ↑. Účinná.'], 12, 10),
  z('mf_flexMm', 'MF3', 'Mundell-Fleming, plovoucí kurz. Znázorni dopady monetární restrikce.', 'LM*', -1, ['↑', '↓', '↓'], ['Peníze = LM*.', 'Méně M/P = LM* doleva.', 'Měna posílí (ε ↑), NX ↓, Y ↓. Účinná (produkt se změní).'], 12, 10),
  z('mf_flexG', 'MF3', 'Mundell-Fleming, plovoucí kurz. Znázorni dopady fiskální expanze.', 'IS*', 1, ['↑', '↓', '='], ['G = trh zboží = IS*.', 'IS* doprava.', 'LM* je svislá: Y se nezmění. Měna posílí, NX klesne o tolik, o kolik vzrostlo G. Neúčinná.'], 10, 3),
  z('mf_fixG', 'MFfix', 'Mundell-Fleming, pevný kurz. Znázorni dopady fiskální expanze.', 'IS*', 1, ['=', '=', '↑'], ['G = trh zboží = IS*.', 'IS* doprava. Měna by posílila, banka kurz drží a přitiskne peníze: LM* jde také doprava (zelená).', 'ε = (drží ho banka), NX = (závisí jen na ε), Y ↑. Účinná. Pozor: kolující řešení říká NX ↑, správně je beze změny.'], 12, 10, { curve: 'LM*', dir: 1 }),
  z('mf_fixM', 'MFfix', 'Mundell-Fleming, pevný kurz. Znázorni dopady monetární expanze.', 'LM*', 1, ['=', '=', '='], ['Peníze = LM*.', 'LM* by šla doprava, měna by oslabila. Banka kurz brání: prodá devizy, stáhne peníze a LM* se vrátí zpět.', 'Nakonec se nic nezmění: ε =, NX =, Y =. Neúčinná.'], 12, 10),
  z('mf_fixP', 'MFfix', 'Mundell-Fleming, pevný kurz. Znázorni zavedení protekcionistických nástrojů (cla, kvóty).', 'IS*', 1, ['=', '↑', '↑'], ['Clo zvýší NX při každém kurzu = trh zboží = IS*.', 'IS* doprava, banka drží kurz a přidá peníze: LM* také doprava.', 'ε =, NX ↑ (clo omezilo dovoz), Y ↑. Účinná.'], 12, 10, { curve: 'LM*', dir: 1 }),
  z('mf_flexP', 'MF3', 'Mundell-Fleming, plovoucí kurz. Znázorni zavedení protekcionistických nástrojů (cla, kvóty).', 'IS*', 1, ['↑', '=', '='], ['Clo zvýší NX při každém kurzu = IS*.', 'IS* doprava.', 'LM* svislá, Y se nezmění. Měna posílí a NX se vrátí. Neúčinná.'], 10, 3),
]
export const grz = (id) => GRZ.find((x) => x.id === id)

// ---------- výběrové části (tabulky, předpoklady) ----------
const ch = (q, opts, a, w, l) => ({ q, opts, a, w, l })
const gz = (id, topic, ep, sc, text, steps) => ({ id, topic, src: 'zápočet', ep, sc, gen: () => ({ text, steps }) })
const Z6 = {
  's+': ['zvýšení míry úspor', 'dočasně se zvýší, ve stálém stavu je opět nulové (na obyvatele)', 'nezmění se', 'Vyšší s posune k* a y* výš. Cestou tam ekonomika roste rychleji, pak se růst na obyvatele vrátí na nulu.', 'δ je parametr, úspory ho nemění.'],
  's-': ['poklesu míry úspor', 'dočasně se sníží, ve stálém stavu je opět nulové (na obyvatele)', 'nezmění se', 'Nižší s: k* a y* klesnou. Při přechodu ekonomika roste pomaleji (dokonce klesá).', 'δ je parametr, úspory ho nemění.'],
  'n+': ['růstu populace', 'na obyvatele dočasně klesne; celkové HDP ve stálém stavu roste rychleji (tempem n)', 'nezmění se', 'Pozor na rozdíl: HDP na obyvatele klesne a jeho růst je dočasně záporný, ale celkový produkt Y roste tempem n, tedy rychleji než dřív.', 'δ se nemění. V přímce (δ+n)k se změnilo jen n. Kolující řešení „δ se zvýší“ je chyba.'],
  'n-': ['poklesu růstu populace', 'na obyvatele dočasně vzroste; celkové HDP ve stálém stavu roste pomaleji (tempem n)', 'nezmění se', 'k* a y* rostou, cestou je růst na obyvatele dočasně vyšší. Celkový produkt ve stálém stavu roste tempem n, tedy pomaleji.', 'δ se nemění, změnilo se n.'],
  'd+': ['zvýšení míry opotřebení', 'dočasně se sníží, ve stálém stavu je opět nulové (na obyvatele)', 'zvýší se (to je ta změna)', 'k* a y* klesnou, při přechodu ekonomika roste pomaleji.', 'δ vzrostlo, to je samotný šok.'],
  'd-': ['poklesu míry opotřebení', 'dočasně se zvýší, ve stálém stavu je opět nulové (na obyvatele)', 'sníží se (to je ta změna)', 'k* a y* rostou, cestou je růst dočasně rychlejší.', 'δ kleslo, to je samotný šok.'],
}
const OPP = (s) => s.replace('zvýší', '§').replace('sníží', 'zvýší').replace('§', 'sníží').replace('vzroste', '§').replace('klesne', 'vzroste').replace('§', 'klesne')
const nn = (q, a, h, w, l, m = []) => ({ q, a, h, w, l, m })
export const ZGENS = [
  { id: 'zk:mult', topic: 'Multiplikátor jako u Káji', src: '2. zápočet, varianta D', ep: 11, sc: 4, gen(r) {
    let c = 0.6, kind = 'T', d = 40
    if (r) { c = pick([0.5, 0.6, 0.75, 0.8]); kind = pick(['T', 'T', 'G']); d = pick([20, 30, 40, 50, 60, 80]) }
    const m = kind === 'G' ? 1 / (1 - c) : -c / (1 - c), dX = kind === 'G' ? d : -d, dY = m * dX, dPE = kind === 'G' ? d : c * d
    return { text: kind === 'T' ? `Vláda sníží majetkové daně o ${d} mld. Mezní sklon ke spotřebě je ${fmt(c * 100)} %. Nic jiného zadané není.` : `Vláda zvýší vládní výdaje na zboží a služby o ${d} mld. Mezní sklon ke spotřebě je ${fmt(c * 100)} %. Nic jiného zadané není.`, steps: [
      nn('Mezní sklon ke spotřebě c jako desetinné číslo', c, 'procenta / 100', `${fmt(c * 100)} % = ${fmt(c)}`, 'Kája: „procenta napíšeš jako desetinný čísla“. Do vzorce dosazuješ ' + fmt(c) + ', ne ' + fmt(c * 100) + '.', [[c * 100, 'Vyděl stem: procenta jako desetinné číslo.']]),
      nn(kind === 'T' ? 'Daňový multiplikátor m_T (záporné číslo)' : 'Výdajový multiplikátor m_G', m, kind === 'T' ? 'm_T = −c / (1 − c)' : 'm_G = 1 / (1 − c)', kind === 'T' ? `−${fmt(c)} / ${fmt(1 - c)} = ${fmt(m, 2)}` : `1 / ${fmt(1 - c)} = ${fmt(m, 2)}`, kind === 'T' ? 'Daně jdou přes spotřebu, proto c nahoře. Mínus, protože vyšší daně produkt snižují.' : 'Celý výdaj státu je hned poptávka, proto 1 nahoře.', kind === 'T' ? [[-m, 'Daňový multiplikátor je záporný: m_T = −c/(1 − c).'], [1 / (1 - c), 'To je výdajový multiplikátor. U daní je nahoře c a mínus.']] : [[-c / (1 - c), 'To je daňový. U vládních výdajů je nahoře 1.']]),
      nn('Změna produktu ΔY (mld., se znaménkem)', dY, 'ΔY = multiplikátor × změna (trojúhelníček Δ = změna)', `${fmt(m, 2)} · (${fmt(dX)}) = ${fmt(dY)}`, kind === 'T' ? 'Daně klesly, takže změna je mínus ' + d + '. Mínus krát mínus je plus: produkt roste.' : 'Výdaje vzrostly o ' + d + ', produkt vzroste multiplikátor-krát víc.', kind === 'T' ? [[-dY, 'Znaménko: daně klesly (−' + d + ') a m_T je záporný, mínus krát mínus je plus.']] : []),
      nn('O kolik se v kříži posune přímka PE nahoru?', dPE, kind === 'T' ? 'ΔPE = c · ΔT' : 'ΔPE = ΔG', kind === 'T' ? `${fmt(c)} · ${d} = ${fmt(dPE)}` : `${d}`, kind === 'T' ? 'Lidi z úlevy utratí jen část c, zbytek uspoří. Proto PE jde nahoru jen o ' + fmt(dPE) + ', ale produkt o ' + fmt(dY) + '.' : 'Stát utratí celých ' + d + ', o tolik jde PE nahoru. Produkt vzroste o ' + fmt(dY) + '.', kind === 'T' ? [[d, 'Ne celých ' + d + ': lidi utratí jen c-násobek úlevy.']] : []),
      { q: 'Jak zapíšeš změnu produktu v IS-LM?', opts: [`0 < ΔY < ${fmt(dY)}`, `ΔY = ${fmt(dY)}`, `ΔY > ${fmt(dY)}`], a: 0, w: `0 < ΔY < ${fmt(dY)}: úrok roste a vytlačí část investic.`, l: 'Kája: „ty lidi to neutratí celé, realita bude někde mezi“. V IS-LM roste i úrok, proto produkt vzroste méně než v kříži, ale pořád vzroste.' },
    ] }
  } },
  gz('z5:bal', 'Úloha 5: rovnováha', 12, 1, 'a) Znázorni rovnováhu, kdy se domácí úroková míra rovná zahraniční (země není vývozcem ani dovozcem kapitálu).', [
    ch('Co je na osách grafu zapůjčitelných fondů?', ['vodorovně S, I (fondy), svisle r (reálná úroková míra)', 'vodorovně r, svisle S, I', 'vodorovně Y, svisle r'], 0, 'Vodorovně množství fondů S a I, svisle úrok r.', 'Stejně jako v uzavřené ekonomice. Novinka je vodorovná čára r*.'),
    ch('Kde nakreslíš vodorovnou čáru r*?', ['přesně přes průsečík S(r) a I(r): S = I, NX = 0', 'nad průsečíkem: S > I', 'pod průsečíkem: I > S'], 0, 'Není vývozcem ani dovozcem = S = I = NX nula. r* jde průsečíkem.', 'Nad průsečíkem by země kapitál vyvážela, pod ním dovážela.'),
  ]),
  gz('z5:imp', 'Úloha 5: rovnováha', 12, 5, 'a) Znázorni rovnováhu, kdy je země čistým dovozcem kapitálu.', [
    ch('Kde nakreslíš r* u čistého dovozce kapitálu?', ['pod průsečíkem S a I: při r* je I > S', 'přes průsečík', 'nad průsečíkem: S > I'], 0, 'Při nízkém r* se chce investovat víc, než se doma uspoří. Rozdíl přitéká ze zahraničí.', 'Dovozce kapitálu = málo vlastních úspor = r* pod průsečíkem.'),
    ch('Jaký je u dovozce kapitálu čistý export a S − I?', ['NX = S − I < 0 (schodek obchodní bilance)', 'NX > 0', 'NX = 0'], 0, 'Dovezený kapitál zaplatí přebytek dovozu: NX = S − I je záporné.', 'Na zápočtu vyznač na ose úsek mezi S a I a napiš NX < 0.'),
  ]),
  ...Object.entries(Z6).map(([k, [what, tempo, dl, l1, l2]]) => gz('z6:' + k, 'Úloha 6: tabulka', 12, 6, `Stručně uveď dopady ${what} v Solowově modelu (zbytek tabulky: HDP a kapitál na obyvatele jsi určil v grafu).`, [
    ch('Tempo růstu HDP', [tempo, OPP(tempo) === tempo ? 'trvale se zvýší' : OPP(tempo), 'trvale se změní a zůstane změněné'], 0, l1, 'V Solowovi bez pokroku je ve stálém stavu y konstantní. Změny tempa jsou jen dočasné, při přechodu.'),
    ch('Míra opotřebení (depreciace) kapitálu δ', [dl, dl.startsWith('nezmění') ? 'zvýší se' : 'nezmění se', dl.startsWith('sníží') ? 'zvýší se' : 'sníží se'], 0, l2, 'δ se mění jen tehdy, když je to přímo v zadání.'),
  ])),
  gz('z6:endo', 'Úloha 6: endogenní růst', 12, 7, 'c) V novém obrázku znázorni produkční funkci a funkci úspor v endogenním modelu růstu (konstantní výnosy z kapitálu).', [
    ch('Produkční funkce v endogenním modelu', ['Y = A·K: přímka z počátku (konstantní výnosy z kapitálu)', 'Y = f(K): křivka, která se ohýbá (klesající výnosy)', 'vodorovná přímka'], 0, 'Konstantní výnosy = každý další stroj přidá stejně. Proto přímka.', 'Kapitál tu zahrnuje i znalosti a lidský kapitál.'),
    ch('Funkce úspor (investic)', ['s·A·K: také přímka z počátku, jen plošší', 'křivka s klesajícím sklonem', 'svislá přímka'], 0, 'Úspory jsou podíl s z produkce: přímka se sklonem sA.', 'Opotřebení δ·K je další přímka z počátku. Když sA > δ, investice vždycky převýší opotřebení.'),
    ch('Co z toho plyne pro růst?', ['když sA > δ, produkt roste trvale tempem sA − δ; vyšší s = trvale vyšší růst', 'ekonomika dojde do stálého stavu s nulovým růstem', 'růst určuje jen n'], 0, 'Přímky se nikdy neprotnou, stálý stav není. Růst trvá věčně.', 'To je hlavní rozdíl proti Solowovi.'),
  ]),
  gz('z6:diff', 'Úloha 6: Solow × endogenní', 12, 7, 'c) Uveď alespoň 3 rozdíly (v předpokladech i závěrech) mezi Solowovým modelem a modelem endogenního růstu.', [
    ch('Výnosy z kapitálu', ['Solow: klesající; endogenní: konstantní (Y = A·K)', 'Solow: konstantní; endogenní: klesající', 'v obou klesající'], 0, 'Solow: každý další stroj přidá míň. Endogenní: kapitál zahrnuje znalosti, výnosy neklesají.', 'Předpoklad č. 1.'),
    ch('Odkud se bere dlouhodobý růst produktu na obyvatele', ['Solow: jen z exogenního pokroku g; endogenní: vzniká uvnitř modelu (úspory, znalosti, výzkum)', 'Solow: z úspor; endogenní: z ničeho', 'v obou z růstu populace'], 0, 'Solow ho bere jako zadaný zvenku (exogenní). Endogenní ho vysvětluje uvnitř.', 'Odtud název „endogenní“.'),
    ch('Vliv míry úspor s', ['Solow: mění jen úroveň y*, růst dočasně; endogenní: trvale mění tempo růstu', 'v obou trvale mění tempo růstu', 'v obou nemá vliv'], 0, 'Solow: vyšší s = vyšší úroveň, ale stálý stav s nulovým růstem. Endogenní: růst sA − δ, vyšší s = rychlejší růst navždy.', 'Závěr č. 3. Ještě: Solow předpovídá konvergenci chudých a bohatých zemí, endogenní ne.'),
  ]),
  ...[['exp', 1], ['res', -1], ['inv', 1]].map(([k, d]) => gz('z7:' + k, 'Úloha 7: tabulka', 12, 8, `Stručně uveď dopady ${k === 'exp' ? 'fiskální expanze' : k === 'res' ? 'fiskální restrikce' : 'zvýšení investic'} a vyznač efekty v IS-LM.`, [
    ch('Rovnovážný důchod (produkt)', [d > 0 ? 'roste' : 'klesá', d > 0 ? 'klesá' : 'roste', 'nezmění se'], 0, d > 0 ? 'IS doprava, Y roste.' : 'IS doleva, Y klesá.', 'Krátké období: produkt určuje poptávka.'),
    ch('Míra nezaměstnanosti', [d > 0 ? 'klesá' : 'roste', d > 0 ? 'roste' : 'klesá', 'nezmění se'], 0, 'Okunův zákon: víc produktu = víc práce = nižší nezaměstnanost (a naopak).', 'Tohle se v grafu nevidí, musíš to napsat.'),
    ch('Úroková sazba', [d > 0 ? 'roste' : 'klesá', d > 0 ? 'klesá' : 'roste', 'nezmění se'], 0, d > 0 ? 'Vyšší Y = víc poptávky po penězích = úrok roste.' : 'Nižší Y = méně poptávky po penězích = úrok klesá.', 'Trh peněz: L(r,Y) se posune, nabídka stojí.'),
    ch('Kde je v IS-LM multiplikační, vytěsňovací a celkový efekt?', ['multiplikační E₀ → A (vodorovně při původním r), vytěsňovací A → E₁, celkový E₀ → E₁', 'multiplikační E₀ → E₁, vytěsňovací 0', 'vytěsňovací E₀ → A, multiplikační A → E₁'], 0, 'Bod A leží na nové IS ve výšce původního úroku. Tam by se produkt dostal bez růstu úroku.', 'Celkový = multiplikační − vytěsňovací.'),
  ])),
  gz('z7:pred', 'Úloha 7: předpoklady', 12, 0, 'a) Uveď alespoň 2 předpoklady krátkodobých modelů fluktuace produktu (keynesiánský kříž, IS-LM).', [
    ch('První předpoklad', ['fixní (strnulá) cenová hladina P', 'pružné ceny a mzdy', 'produkt je vždy na potenciálu'], 0, 'Krátké období = ceny se nestihnou přizpůsobit.', 'Pružné ceny jsou dlouhé období.'),
    ch('Druhý předpoklad', ['produkt je určen agregátní poptávkou (kolik se koupí, tolik se vyrobí)', 'peníze jsou neutrální', 'dokonalá mobilita kapitálu'], 0, 'Firmy mají volné kapacity a vyrábějí podle poptávky.', 'Dokonalá mobilita kapitálu je Mundell-Fleming.'),
    ch('Co v kříži vyznačíš?', ['ΔG svisle (posun PE) a ΔY vodorovně; ΔY = ΔG/(1 − c) > ΔG', 'ΔY = ΔG', 'ΔY < ΔG'], 0, 'Multiplikátor: produkt vzroste víc, než kolik vláda utratila navíc.', 'Kolující řešení uvádí „fixní objem peněz, fixní úroková sazba“: za to body nečekej.'),
  ]),
  gz('z8:pred', 'Úloha 8: předpoklady', 12, 11, 'a) Uveď alespoň 2 předpoklady Mundell-Flemingova modelu.', [
    ch('Předpoklady', ['fixní cenová hladina a dokonalá mobilita kapitálu (r = r*)', 'pružné ceny a uzavřená ekonomika', 'velká ekonomika, která určuje r*'], 0, 'Malá otevřená ekonomika, krátké období (fixní P), kapitál volně proudí (r = r*).', 'Stačí dva.'),
  ]),
  gz('z8:nastr', 'Úloha 8: nástroje', 12, 11, 'a) Uveď alespoň 2 nástroje monetární politiky centrální banky a jak se použijí při monetární restrikci.', [
    ch('Nástroje a restrikce', ['operace na volném trhu (prodej dluhopisů), povinné minimální rezervy (zvýšit), úrokové sazby (zvýšit)', 'daně (zvýšit) a vládní výdaje (snížit)', 'cla a kvóty'], 0, 'Restrikce = stáhnout peníze: prodat dluhopisy, zvednout rezervy a sazby.', 'Daně a výdaje jsou fiskální politika vlády, ne centrální banky.'),
  ]),
  gz('z8:prot', 'Úloha 8: nástroje', 12, 11, 'a) Uveď alespoň 2 nástroje protekcionistické mezinárodně-obchodní politiky státu.', [
    ch('Nástroje', ['cla, dovozní kvóty, dotace exportu', 'operace na volném trhu, rezervy', 'snížení daní z příjmu'], 0, 'Všechno, co omezí dovoz nebo podpoří vývoz.', 'V M-F to zvýší NX při každém kurzu: IS* doprava.'),
  ]),
  ...[['yes', 'ANO', 'Produkt se změnil, politika je účinná.'], ['no', 'NE', 'Produkt se nezměnil, politika je neúčinná.']].map(([k, a, l]) => gz('z8:' + k, 'Úloha 8: účinnost', 12, 10, 'd) Je tato politika účinná (ANO/NE)?', [
    ch('Účinná = mění rovnovážný produkt Y', a === 'ANO' ? ['ANO', 'NE'] : ['NE', 'ANO'], 0, l, 'Pamatuj: plovoucí kurz = účinné jsou peníze. Pevný kurz = účinná je fiskální politika (a clo).'),
  ])),
]

// ---------- úlohy 5–8: sekce ----------
// ['g', id grafové úlohy, body] nebo ['x', id výběrové části, body]
export const TASKS = {
  5: { t: 'Úloha 5 · Zapůjčitelné fondy v malé otevřené ekonomice', ep: 12, sc: 1, v: {
    A: [['x', 'z5:bal', 2], ['g', 'lfo_dfx', 6]], B: [['x', 'z5:bal', 2], ['g', 'lfo_ffx', 6]], D: [['x', 'z5:bal', 2], ['g', 'lfo_dfr', 6]],
    F: [['x', 'z5:imp', 2], ['g', 'lfoi_ffx', 6]], G: [['x', 'z5:imp', 2], ['g', 'lfoi_dfr', 6]],
    X1: [['x', 'z5:bal', 2], ['g', 'lfo_ffr', 6]], X2: [['x', 'z5:imp', 2], ['g', 'lfoi_dfx', 6]], X3: [['x', 'z5:bal', 2], ['g', 'lfo_inv', 6]],
  } },
  6: { t: 'Úloha 6 · Solowův model', ep: 12, sc: 6, v: {
    A: [['g', 'so_s_up', 6], ['x', 'z6:s+', 4]], B: [['g', 'so_n_up', 6], ['x', 'z6:n+', 4]], D: [['g', 'so_d_up', 6], ['x', 'z6:d+', 4]],
    F: [['g', 'so_d_up', 5], ['x', 'z6:d+', 2], ['x', 'z6:endo', 3]], G: [['g', 'so_s_dn', 5], ['x', 'z6:s-', 2], ['x', 'z6:diff', 3]],
    X1: [['g', 'so_n_dn', 6], ['x', 'z6:n-', 4]], X2: [['g', 'so_d_dn', 6], ['x', 'z6:d-', 4]],
  } },
  7: { t: 'Úloha 7 · Uzavřená ekonomika v krátkém období', ep: 12, sc: 8, v: {
    A: [['g', 'kc_G', 3], ['g', 'mm_Y', 3], ['g', 'il_G', 3], ['x', 'z7:exp', 3]], B: [['g', 'kc_G', 3], ['g', 'mm_Y', 3], ['g', 'il_G', 3], ['x', 'z7:exp', 3]],
    D: [['x', 'z7:pred', 3], ['g', 'kc_G', 3], ['g', 'il_G', 3], ['g', 'lf_G', 3]],
    F: [['g', 'kc_I', 3], ['g', 'il_I', 3], ['g', 'lf_I', 3], ['g', 'as_I', 3]],
    G: [['g', 'kc_G', 3], ['g', 'mm_Y', 3], ['g', 'il_G', 3], ['g', 'lf_G', 3]],
    X1: [['g', 'kc_Gm', 3], ['g', 'mm_Ym', 3], ['g', 'il_Gm', 3], ['x', 'z7:res', 3]],
  } },
  8: { t: 'Úloha 8 · Mundell-Fleming', ep: 12, sc: 10, v: {
    A: [['x', 'z8:pred', 2], ['g', 'mf_fixG', 6], ['x', 'z8:yes', 2]], B: [['x', 'z8:pred', 2], ['g', 'mf_flexM', 6], ['x', 'z8:yes', 2]],
    D: [['x', 'z8:pred', 2], ['g', 'mf_fixM', 6], ['x', 'z8:no', 2]], F: [['x', 'z8:nastr', 2], ['g', 'mf_flexMm', 6], ['x', 'z8:yes', 2]],
    G: [['x', 'z8:prot', 2], ['g', 'mf_fixP', 6], ['x', 'z8:yes', 2]],
    X1: [['x', 'z8:pred', 2], ['g', 'mf_flexG', 6], ['x', 'z8:no', 2]], X2: [['x', 'z8:prot', 2], ['g', 'mf_flexP', 6], ['x', 'z8:no', 2]],
  } },
}
// minimum podle Káji: S = Solow, K = multiplikátor + kříž + IS-LM (první kolo přesně jako na zápočtu)
TASKS.S = { t: 'Kája · Solow: stálý stav a posun ve 2 grafech', ep: 11, sc: 1, first: 'n', v: {
  n: [['g', 'k_so_n', 6], ['x', 'z6:n+', 4]], s: [['g', 'so_s_up', 6], ['x', 'z6:s+', 4]], d: [['g', 'so_d_up', 6], ['x', 'z6:d+', 4]], s2: [['g', 'so_s_dn', 6], ['x', 'z6:s-', 4]], n2: [['g', 'so_n_dn', 6], ['x', 'z6:n-', 4]],
} }
TASKS.K = { t: 'Kája · Multiplikátor, kříž a IS-LM', ep: 11, sc: 4, first: 'a', rnd: true, v: { a: [['x', 'zk:mult', 4], ['g', 'k_kc', 3], ['g', 'k_il', 3]] } }
export const ZVARS = ['A', 'B', 'D', 'F', 'G']
// co padlo v kterém zadání (krátce na tlačítko)
export const ZDESC = {
  A: 'fondy: domácí fisk. expanze · Solow s↑ · kříž, peníze, IS-LM · M-F pevný kurz, fisk. expanze',
  B: 'fondy: expanze v zahraničí · Solow n↑ · kříž, peníze, IS-LM · M-F plovoucí, monet. expanze',
  D: 'fondy: domácí restrikce · Solow δ↑ · předpoklady, kříž, IS-LM, fondy · M-F pevný, monet. expanze',
  F: 'fondy: dovozce + expanze v eurozóně · Solow δ↑ + endogenní · investice ve 4 grafech · M-F monet. restrikce',
  G: 'fondy: dovozce + domácí restrikce · Solow s↓ + rozdíly · fisk. expanze ve 4 grafech · M-F pevný, clo',
}

// ---------- podotázky ke Kájiným grafům (samostatný dril po desítkách) ----------
// Šipky k*, y*, Y, r, ε, NX; tabulka u Solowa; multiplikátor; účinnost politiky v M-F.
// Pořadí: Solow, kříž a multiplikátor, IS-LM, Mundell-Fleming.
const short = (n) => n.split(' (')[0]
const FLIP = { '↑': '↓', '↓': '↑', '=': '=' }
const combos = (n) => (n === 0 ? [[]] : combos(n - 1).flatMap((c) => ['↑', '↓', '='].map((v) => [...c, v])))
function effQ(id, grp, pre, sit, ef, eff, x, ep, sc) {
  const names = ef.map(short), say = (e) => names.map((nm, i) => `${nm} ${e[i]}`).join(', ')
  const right = say(eff), flip = say(eff.map((v) => FLIP[v]))
  // rušivé: nejdřív opačné znaménko, pak „vše roste“ a další kombinace v pevném pořadí
  const others = combos(ef.length).map(say).filter((t) => t !== right && t !== flip)
  others.sort((a, b) => (b.match(/↑/g) || []).length - (a.match(/↑/g) || []).length)
  const o = [right, ...(flip !== right ? [flip] : []), ...others].slice(0, 4)
  return { id, grp, k: 'abc', q: `${pre}${sit} Co se stane s ${names.join(names.length > 2 ? ', ' : ' a ').replace(/, ([^,]*)$/, ' a $1')}?`, o, a: 0, x, ep, sc }
}
const pyn = (id, grp, q, ans, x, ep, sc) => ({ id, grp, k: 'yn', q, o: ['ANO', 'NE'], a: ans ? 0 : 1, x, ep, sc })
const pabc = (id, grp, q, o, x, ep, sc) => ({ id, grp, k: 'abc', q, o, a: 0, x, ep, sc })
const clean = (q) => q.replace(/\s*Zakresli[^.]*\./g, '').replace(/^Plovoucí kurz: /, 'plovoucí kurz, ').trim()
const SO_SIT = { so_s_up: 'Míra úspor s vzroste.', so_n_up: 'Růst populace n vzroste.', so_d_up: 'Míra opotřebení δ vzroste.', so_s_dn: 'Míra úspor s klesne.', so_n_dn: 'Růst populace n klesne.', so_d_dn: 'Míra opotřebení δ klesne.' }
const MF_SIT = { mf_flexM: 'plovoucí kurz, monetární expanze (M ↑).', mf_flexMm: 'plovoucí kurz, monetární restrikce (M ↓).', mf_flexG: 'plovoucí kurz, fiskální expanze (G ↑).', mf_flexP: 'plovoucí kurz, clo nebo dovozní kvóty.', mf_fixG: 'pevný kurz, fiskální expanze (G ↑).', mf_fixM: 'pevný kurz, monetární expanze (M ↑).', mf_fixP: 'pevný kurz, clo nebo dovozní kvóty.' }
const Z6K = { so_s_up: 's+', so_s_dn: 's-', so_n_up: 'n+', so_n_dn: 'n-', so_d_up: 'd+', so_d_dn: 'd-' }
const TEMPOS = [...new Set(Object.values(Z6).map((v) => v[1]))]
const DLS = ['nezmění se', 'zvýší se (to je ta změna)', 'sníží se (to je ta změna)']
const exOf = (g) => `${g.d[0]} ${g.d[2]}`
export const PODO = [
  // Solow: šipky a tabulka
  ...Object.entries(SO_SIT).flatMap(([id, sit]) => {
    const g = grz(id), [what, tempo, dl, l1, l2] = Z6[Z6K[id]]
    return [
      effQ('p_' + id, 'Solow', 'Solow: ', sit, GB.SO.ef, g.ans.eff, exOf(g), g.ep, g.sc),
      pabc('pt_' + id, 'Solow', `Solow, tabulka: co se při ${what} stane s tempem růstu HDP na obyvatele?`, [tempo, ...TEMPOS.filter((t) => t !== tempo).slice(0, 2)], l1, 12, 6),
      pabc('pd_' + id, 'Solow', `Solow, tabulka: co se při ${what} stane s mírou opotřebení δ?`, [dl, ...DLS.filter((t) => t !== dl)], l2, 12, 6),
    ]
  }),
  // keynesiánský kříž a multiplikátor
  ...GR2.filter((g) => g.market === 'KC').map((g, i) => effQ('pk' + i, 'kříž', 'Kříž: ', clean(g.q), GB.KC.ef, g.ans.eff, exOf(g), g.ep, g.sc)),
  pabc('pm1', 'kříž', 'Kříž: c = 0,6 a vláda sníží daně o 40 mld. Jaký je daňový multiplikátor?', ['−1,5', '2,5', '−0,6', '1,5'], 'm_T = −c/(1 − c) = −0,6/0,4 = −1,5. Záporný, protože vyšší daně Y snižují.', 11, 4),
  pabc('pm2', 'kříž', 'Kříž: c = 0,6 a vláda sníží daně o 40 mld. O kolik vzroste rovnovážný důchod Y?', ['o 60 mld.', 'o 40 mld.', 'o 100 mld.', 'o 24 mld.'], 'ΔY = m_T · ΔT = −1,5 · (−40) = 60 mld.', 11, 4),
  pabc('pm3', 'kříž', 'Kříž: c = 0,6 a vláda sníží daně o 40 mld. O kolik se posune PE nahoru?', ['o 24 mld.', 'o 40 mld.', 'o 60 mld.', 'o 16 mld.'], 'Daně hýbou PE jen přes spotřebu: ΔPE = c · 40 = 0,6 · 40 = 24 mld. Y pak vzroste o 60, víc než PE: to je multiplikátor.', 11, 5),
  pabc('pm4', 'kříž', 'Kříž: c = 0,6. Jaký je výdajový multiplikátor (vládní výdaje G)?', ['2,5', '1,5', '−1,5', '0,6'], 'm_G = 1/(1 − c) = 1/0,4 = 2,5.', 8, 3),
  pabc('pm5', 'kříž', 'Kříž: c = 0,8 a vláda zvýší G o 20 mld. O kolik se změní Y?', ['vzroste o 100 mld.', 'vzroste o 20 mld.', 'vzroste o 80 mld.', 'vzroste o 16 mld.'], 'm_G = 1/(1 − 0,8) = 5; ΔY = 5 · 20 = 100 mld.', 8, 3),
  pabc('pm6', 'kříž', 'Kříž: c = 0,75 a vláda zvýší daně o 20 mld. O kolik se změní Y?', ['klesne o 60 mld.', 'klesne o 80 mld.', 'vzroste o 60 mld.', 'klesne o 15 mld.'], 'm_T = −0,75/0,25 = −3; ΔY = −3 · 20 = −60 mld.', 8, 3),
  pabc('pm7', 'kříž', 'Kříž: c = 0,5 a vláda sníží daně o 40 mld. O kolik se změní Y?', ['vzroste o 40 mld.', 'vzroste o 80 mld.', 'klesne o 40 mld.', 'vzroste o 20 mld.'], 'm_T = −0,5/0,5 = −1; ΔY = −1 · (−40) = 40 mld.', 8, 3),
  pabc('pm8', 'kříž', 'Proč v kříži vzroste Y víc, než o kolik se posunula PE?', ['multiplikátor: vyšší Y zvedne spotřebu a ta znovu Y', 'protože se posune i čára 45°', 'protože klesne úroková míra'], 'Každá koruna navíc je něčí příjem, část z něj lidé utratí, a tak dál. Čára 45° se nehýbe nikdy.', 8, 3),
  // IS-LM
  ...GR2.filter((g) => g.market === 'IL').map((g, i) => effQ('pi' + i, 'IS-LM', 'IS-LM: ', clean(g.q), GB.IL.ef, g.ans.eff, exOf(g), g.ep, g.sc)),
  pabc('pi_tax', 'IS-LM', 'IS-LM: daně −40 mld., c = 0,6 (v kříži ΔY = 60). O kolik vzroste Y v IS-LM?', ['víc než 0, ale méně než 60 (vytěsnění)', 'přesně o 60', 'víc než o 60', 'vůbec, Y = 0'], 'IS jde doprava o 60, ale úrok vzroste a vytlačí část investic. Proto 0 < ΔY < 60.', 11, 6),
  pabc('pi_ef', 'IS-LM', 'IS-LM, fiskální expanze: kde je multiplikační, vytěsňovací a celkový efekt?', ['multiplikační E₀ → A (vodorovně při původním r), vytěsňovací A → E₁, celkový E₀ → E₁', 'multiplikační E₀ → E₁, vytěsňovací žádný', 'vytěsňovací E₀ → A, multiplikační A → E₁'], 'Bod A je, kam by Y došel bez růstu úroku (posun IS). Vyšší r pak část investic vytlačí: zpátky do E₁.', 12, 8),
  // Mundell-Fleming: šipky a účinnost
  ...Object.entries(MF_SIT).map(([id, sit]) => { const g = grz(id); return effQ('pf_' + id, 'M-F', 'Mundell-Fleming, ', sit, GB[g.market].ef, g.ans.eff, exOf(g), g.ep, g.sc) }),
  ...GR2.filter((g) => g.market === 'MF' && /daně|zahraničí/.test(g.q)).map((g, i) => effQ('pg' + i, 'M-F', 'Mundell-Fleming, ', clean(g.q), GB.MF.ef, g.ans.eff, exOf(g), g.ep, g.sc)),
  pyn('pu1', 'M-F', 'Mundell-Fleming: při plovoucím kurzu je monetární expanze účinná (mění Y).', true, 'LM* doprava, měna oslabí, NX roste, Y roste. Plovoucí kurz = účinné jsou peníze.', 12, 11),
  pyn('pu2', 'M-F', 'Mundell-Fleming: při plovoucím kurzu je fiskální expanze účinná (mění Y).', false, 'IS* doprava, ale LM* je svislá: měna posílí, NX klesne o tolik, o kolik vzrostlo G. Y stejný.', 12, 11),
  pyn('pu3', 'M-F', 'Mundell-Fleming: při pevném kurzu je fiskální expanze účinná (mění Y).', true, 'IS* doprava, měna by posílila, banka kurz drží a přitiskne peníze: LM* jde taky doprava. Y roste.', 12, 10),
  pyn('pu4', 'M-F', 'Mundell-Fleming: při pevném kurzu je monetární expanze účinná (mění Y).', false, 'LM* by šla doprava a měna oslabila. Banka kurz brání, prodá devizy a peníze stáhne zpátky. Y stejný.', 12, 11),
  pyn('pu5', 'M-F', 'Mundell-Fleming: při pevném kurzu clo zvýší Y.', true, 'IS* doprava, banka udrží kurz a LM* jde doprava taky. NX i Y rostou.', 12, 11),
  pyn('pu6', 'M-F', 'Mundell-Fleming: při plovoucím kurzu clo zvýší Y.', false, 'IS* doprava, LM* svislá: měna posílí, NX klesne zpátky. Y ani NX se nezmění.', 12, 11),
]
