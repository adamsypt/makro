// Rychlovka: slovo ze zadání → která křivka a kam. Jedno kliknutí, hned další.
// Každý model: možnosti (křivka + směr), pravidla (tahák) a situace [text, index správné možnosti, co se stane].
export const RM = [
  {
    m: 'SO', t: 'Solow', kaja: true,
    g: 'SO', mv: [[['sf(k)', 1]], [['sf(k)', -1]], [['(δ+n)k', 1]], [['(δ+n)k', -1]]],
    o: ['sf(k) nahoru', 'sf(k) dolů', '(δ+n)k strměji', '(δ+n)k plošeji'],
    r: ['s (míra úspor) mění sf(k): s ↑ = nahoru, s ↓ = dolů.', 'n (populace) a δ (opotřebení) mění přímku (δ+n)k: ↑ = strměji, ↓ = plošeji.', 'f(k) se kvůli s, n ani δ nehýbe.', 'Průsečík doprava = k* ↑ a y* ↑, doleva = k* ↓ a y* ↓.'],
    s: [
      ['Míra úspor s vzroste.', 0, 'k* ↑, y* ↑'], ['Míra úspor s klesne.', 1, 'k* ↓, y* ↓'], ['Domácnosti začnou víc spořit.', 0, 'k* ↑, y* ↑'],
      ['Růst populace n vzroste.', 2, 'k* ↓, y* ↓'], ['Růst populace n klesne.', 3, 'k* ↑, y* ↑'],
      ['Míra opotřebení (depreciace) δ vzroste.', 2, 'k* ↓, y* ↓'], ['Míra opotřebení δ klesne.', 3, 'k* ↑, y* ↑'],
    ],
  },
  {
    m: 'KC', t: 'Keynesiánský kříž', kaja: true,
    g: 'KC', mv: [[['PE', 1]], [['PE', -1]], [['Y=PE', 1]]],
    o: ['PE nahoru', 'PE dolů', 'čára 45° se pohne'],
    r: ['Hýbe se jen PE = C + I + G. Čára 45° (Y = PE) nikdy.', 'G ↑, I ↑, C ↑, daně ↓, transfery ↑ = PE nahoru, Y ↑.', 'G o ΔG posune PE o ΔG. Daně o ΔT posunou PE jen o c·ΔT.', 'ΔY = ΔG/(1 − c), ΔY = −c/(1 − c)·ΔT. Kája: c = 0,6, daně −40 → PE +24, Y +60.'],
    s: [
      ['Vláda zvýší vládní výdaje G.', 0, 'Y ↑ o ΔG/(1 − c)'], ['Vláda sníží vládní výdaje G.', 1, 'Y ↓'],
      ['Vláda sníží daně T.', 0, 'Y ↑ (PE nahoru o c·ΔT)'], ['Vláda zvýší daně T.', 1, 'Y ↓'],
      ['Firmy víc investují (I ↑).', 0, 'Y ↑'], ['Vláda zvýší transfery (důchody, dávky).', 0, 'Y ↑'],
      ['Spotřebitelé jsou pesimističtí, spotřeba C klesne.', 1, 'Y ↓'], ['Fiskální expanze.', 0, 'Y ↑'], ['Fiskální restrikce.', 1, 'Y ↓'],
    ],
  },
  {
    m: 'IL', t: 'IS-LM', kaja: true,
    g: 'IL', mv: [[['IS', 1]], [['IS', -1]], [['LM', 1]], [['LM', -1]]],
    o: ['IS doprava', 'IS doleva', 'LM doprava', 'LM doleva'],
    r: ['Zboží (G, daně, transfery, I, C) = IS. Expanze doprava: Y ↑, r ↑.', 'Peníze (M, centrální banka, dluhopisy, P) = LM.', 'M ↑, nákup dluhopisů, P ↓ = LM doprava: Y ↑, r ↓.', 'M ↓, prodej dluhopisů, P ↑ = LM doleva: Y ↓, r ↑.'],
    s: [
      ['Vláda zvýší G.', 0, 'Y ↑, r ↑'], ['Vláda sníží daně.', 0, 'Y ↑, r ↑'], ['Vláda zvýší daně.', 1, 'Y ↓, r ↓'], ['Vláda sníží G.', 1, 'Y ↓, r ↓'],
      ['Vláda zvýší transfery.', 0, 'Y ↑, r ↑'], ['Firmy jsou optimistické, investice I rostou.', 0, 'Y ↑, r ↑'], ['Firmy jsou pesimistické, investice klesnou.', 1, 'Y ↓, r ↓'],
      ['Centrální banka zvýší peněžní zásobu M.', 2, 'Y ↑, r ↓'], ['Centrální banka nakoupí vládní dluhopisy.', 2, 'Y ↑, r ↓'],
      ['Centrální banka prodá vládní dluhopisy.', 3, 'Y ↓, r ↑'], ['Centrální banka sníží M.', 3, 'Y ↓, r ↑'],
      ['Cenová hladina P vzroste (M stejné).', 3, 'M/P ↓: Y ↓, r ↑'], ['Cenová hladina P klesne (M stejné).', 2, 'M/P ↑: Y ↑, r ↓'],
    ],
  },
  {
    m: 'MF', t: 'Mundell-Fleming, plovoucí kurz', kaja: true,
    g: 'MF3', mv: [[['IS*', 1]], [['IS*', -1]], [['LM*', 1]], [['LM*', -1]]],
    o: ['IS* doprava', 'IS* doleva', 'LM* doprava', 'LM* doleva'],
    r: ['Osy: Y vodorovně, ε svisle. IS* klesá, LM* je svislá.', 'Fiskál a clo = IS*. Peníze = LM*.', 'Plovoucí kurz: účinné jsou peníze. Fiskál jen posílí měnu (ε ↑), Y se nezmění.'],
    s: [
      ['Plovoucí kurz: fiskální expanze (G ↑).', 0, 'ε ↑, NX ↓, Y = · neúčinná'], ['Plovoucí kurz: vláda sníží daně.', 0, 'ε ↑, NX ↓, Y = · neúčinná'],
      ['Plovoucí kurz: vláda zvýší daně.', 1, 'ε ↓, NX ↑, Y = · neúčinná'], ['Plovoucí kurz: clo nebo dovozní kvóty.', 0, 'ε ↑, NX =, Y = · neúčinné'],
      ['Plovoucí kurz: monetární expanze (M ↑).', 2, 'ε ↓, NX ↑, Y ↑ · účinná'], ['Plovoucí kurz: monetární restrikce (M ↓).', 3, 'ε ↑, NX ↓, Y ↓ · účinná'],
    ],
  },
  {
    m: 'MFF', t: 'Mundell-Fleming, pevný kurz', kaja: true,
    g: 'MFfix', mv: [[['IS*', 1], ['LM*', 1]], [['IS*', -1], ['LM*', -1]], [], [['IS*', 1]]],
    o: ['IS* doprava a LM* taky doprava', 'IS* doleva a LM* taky doleva', 'LM* tam a hned zpátky (nic)', 'jen IS* doprava'],
    r: ['Pevný kurz: banka drží ε na ε̄ (vodorovná čára).', 'Fiskál nebo clo: IS* doprava, banka přitiskne peníze a LM* jde doprava taky. Y ↑, účinná.', 'Peníze: LM* by šla doprava, banka kurz brání a peníze stáhne. Nic se nezmění, neúčinná.'],
    s: [
      ['Pevný kurz: fiskální expanze (G ↑).', 0, 'ε =, NX =, Y ↑ · účinná'], ['Pevný kurz: vláda sníží daně.', 0, 'ε =, NX =, Y ↑ · účinná'],
      ['Pevný kurz: clo nebo dovozní kvóty.', 0, 'ε =, NX ↑, Y ↑ · účinné'], ['Pevný kurz: fiskální restrikce.', 1, 'ε =, NX =, Y ↓ · účinná'],
      ['Pevný kurz: monetární expanze (M ↑).', 2, 'ε =, NX =, Y = · neúčinná'], ['Pevný kurz: monetární restrikce.', 2, 'nic se nezmění · neúčinná'],
    ],
  },
  {
    m: 'LF', t: 'Fondy, uzavřená ekonomika',
    g: 'LF', mv: [[['S', 1]], [['S', -1]], [['I(r)', 1]], [['I(r)', -1]]],
    o: ['S doprava', 'S doleva', 'I(r) doprava', 'I(r) doleva'],
    r: ['S je svislá. Vláda a domácnosti mění úspory S, firmy mění I(r).', 'Fiskální expanze (schodek) = S doleva: r ↑, I ↓.', 'Restrikce nebo víc spoření = S doprava: r ↓, I ↑.'],
    s: [
      ['Uzavřená ekonomika: fiskální expanze (schodek roste).', 1, 'r ↑, I ↓'], ['Uzavřená ekonomika: fiskální restrikce.', 0, 'r ↓, I ↑'],
      ['Uzavřená ekonomika: domácnosti víc spoří.', 0, 'r ↓, I ↑'], ['Uzavřená ekonomika: daňová úleva na investice.', 2, 'r ↑, objem I = (S je svislá)'],
      ['Uzavřená ekonomika: firmy jsou pesimistické.', 3, 'r ↓, objem I ='],
    ],
  },
  {
    m: 'LFO', t: 'Fondy, malá otevřená ekonomika',
    g: 'LFO', mv: [[['S', 1]], [['S', -1]], [['I(r)', 1]], [['I(r)', -1]], [['r*', 1]], [['r*', -1]]],
    o: ['S doprava', 'S doleva', 'I(r) doprava', 'I(r) doleva', 'r* nahoru', 'r* dolů'],
    r: ['Úrok určuje svět: vodorovná čára r*. NX = S − I (mezera mezi S a I při r*).', 'Domácí fiskál = S. Expanze S doleva: NX ↓. Restrikce S doprava: NX ↑.', 'Cokoli v zahraničí (eurozóna) = r*. Expanze tam = r* nahoru: NX ↑.'],
    s: [
      ['Malá otevřená: domácí fiskální expanze.', 1, 'S − I ↓, NX ↓, r ='], ['Malá otevřená: domácí fiskální restrikce.', 0, 'S − I ↑, NX ↑, r ='],
      ['Malá otevřená: fiskální expanze v zahraničí (eurozóně).', 4, 'r ↑, I ↓, S − I ↑, NX ↑'], ['Malá otevřená: fiskální restrikce v zahraničí.', 5, 'r ↓, NX ↓'],
      ['Malá otevřená: daňová úleva na investice.', 2, 'S − I ↓, NX ↓'],
    ],
  },
  {
    m: 'MM', t: 'Trh peněz',
    g: 'MM', mv: [[['(M/P)ˢ', 1]], [['(M/P)ˢ', -1]], [['L(r,Y)', 1]], [['L(r,Y)', -1]]],
    o: ['(M/P)ˢ doprava', '(M/P)ˢ doleva', 'L(r,Y) doprava', 'L(r,Y) doleva'],
    r: ['Centrální banka a cenová hladina = nabídka (M/P)ˢ (svislá).', 'Důchod Y = poptávka L(r,Y). Fiskální expanze zvedne Y: L doprava, r ↑.'],
    s: [
      ['Centrální banka nakoupí dluhopisy (M ↑).', 0, 'r ↓'], ['Centrální banka prodá dluhopisy.', 1, 'r ↑'], ['Cenová hladina P vzroste.', 1, 'r ↑'],
      ['Fiskální expanze (důchod Y roste).', 2, 'r ↑'], ['Recese, důchod Y klesne.', 3, 'r ↓'],
    ],
  },
  {
    m: 'AS', t: 'AS-AD',
    g: 'AS', mv: [[['AD', 1]], [['AD', -1]], [['SRAS', 1]], [['SRAS', -1]]],
    o: ['AD doprava', 'AD doleva', 'SRAS doprava', 'SRAS doleva'],
    r: ['Poptávka (G, daně, M, C, I, NX) = AD.', 'Náklady firem (ropa, mzdy, vstupy) = SRAS. Dražší = doleva.'],
    s: [
      ['Vláda zvýší G (krátké období).', 0, 'P ↑, Y ↑'], ['Vláda zvýší daně.', 1, 'P ↓, Y ↓'], ['Firmy víc investují.', 0, 'P ↑, Y ↑'],
      ['Prudce zdraží ropa.', 3, 'P ↑, Y ↓'], ['Odbory vyjednají vyšší mzdy.', 3, 'P ↑, Y ↓'], ['Zlevní vstupy a mzdy.', 2, 'P ↓, Y ↑'],
    ],
  },
]
export const RITEMS = RM.flatMap((M) => M.s.map(([q, a, e], i) => ({ id: M.m + i, m: M.m, q, a, e })))
