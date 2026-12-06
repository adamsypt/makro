# Makro 2 videa a test

Videolekce s animovanými grafy a písemka nanečisto k opravě 1. průběžné písemky z Makroekonomie 2 (cvičení 2–6).

- **Videa:** 6 dílů (pravidla, AS-AD, spotřeba a úspory, investice a fondy, peníze, malá otevřená ekonomika), hlas prohlížeče, kontrolní otázka na konci.
- **Test:** 5 testovek, graf AS-AD a čtyři početně-grafické příklady (graf trhu + výpočet po krocích), bodování jako na písemce, vysvětlení ke každému kroku s odkazem na scénu videa.

## Spuštění

```bash
npm install
npm run dev
```

Produkční build: `npm run build` (výstup v `dist/`). Pro GitHub Pages se staví s `BASE_PATH=/makro/`.

## GitHub Pages

Workflow `.github/workflows/pages.yml` sestaví a nasadí stránku při každém pushi. Jednou je potřeba v repozitáři zapnout Pages: **Settings → Pages → Source: GitHub Actions**. Stránka pak běží na `https://adamsypt.github.io/makro/`.
