# Planéta Martin

Martinov vlastný digitálny svet: planéta so šiestimi mesiacmi, kde každý mesiac je jeden jeho svet.

| Svet | Čo v ňom je |
|---|---|
| Hviezdna observatória | interaktívna Slnečná sústava, Hviezdna váha, astrofotky z DwarfLab, denník objavov |
| Ateliér farieb | galéria kresieb a malieb, kresliaca doska, nápadník |
| Kocková dielňa | výstava LEGO stavieb, generátor staviteľských výziev |
| Kartová komnata | album Pokémon kartičiek (vlastný dizajn rámika), Pokémon kvíz |
| Veža čísel | 6 poschodí úloh pre 3. ročník, hlavolamy |
| Expedície | mapa objavov, denník dobrodružstiev, Terryho chata, objaviteľské tipy |
| Veliteľský mostík | avatar, úroveň, odznaky, hviezdne kryštály, denná výzva, lodný denník |
| Rodičovská zóna (PIN) | pridávanie fotiek a obsahu, správa, nastavenia, záloha |

## Spustenie

```bash
npm install
npm run dev            # vývoj na http://localhost:5173
npm run build          # bežný build do dist/
npm run build:single   # celý web v jednom súbore dist-single/index.html
```

## Pridávanie obsahu

1. **Najjednoduchšie:** Rodičovská zóna (odkaz dole na stránke) → Pridať obsah. Fotky sa zmenšia a odstráni sa z nich GPS poloha.
2. **V kóde:** do `src/data/demo.ts` (alebo nového súboru) pridajte položky typu `Item` (`src/lib/types.ts`) a obrázky do `public/`.
3. Ukážkový obsah (označený DEMO) vypnete v Rodičovská zóna → Nastavenia.

## Ukladanie dát a súkromie

- Obsah: IndexedDB v prehliadači, postup a nastavenia: localStorage. Nič sa neodosiela na server.
- Žiadne reklamy, analytika, chat ani externé obrázky. Na mape sú len regióny, nikdy adresy. Škola ani mesto sa nikde nezobrazujú.
- Prenos medzi zariadeniami: Rodičovská zóna → Záloha (export/import JSON).
- Neskorší backend: stačí nahradiť funkcie v `src/lib/db.ts`.

## Štruktúra

```
src/
  App.tsx            úvodná obrazovka, smerovanie, pripomienka prestávky
  lib/               store (stav + XP), db (úložisko), game (úrovne, odznaky), math (generátory úloh)
  data/              svety, vesmírne fakty, kvízy, hlavolamy, miesta, výzvy, demo obsah
  components/        Starfield, Logo, Shell (HUD, rámec sveta, galéria), WorldMap, ui
  worlds/            jednotlivé svety
```

Mapa: Natural Earth (public domain) cez balík `world-atlas`. Ikony: Lucide (ISC). Žiadne oficiálne grafiky Pokémon ani LEGO.

## Nahratie na GitHub

```bash
cd planeta-martin
git remote add origin https://github.com/<vas-ucet>/planeta-martin.git
git push -u origin main
```

Potom na GitHube: **Settings → Pages → Source: GitHub Actions**. Workflow `.github/workflows/deploy.yml` web pri každom pushi postaví a zverejní na `https://<vas-ucet>.github.io/planeta-martin/`.

Pozor: GitHub Pages je verejný web. Obsah pridaný v Rodičovskej zóne sa ale nikam nenahráva – zostáva iba v prehliadači, v ktorom ho pridáte. Verejne je teda len kód a demo obsah.
