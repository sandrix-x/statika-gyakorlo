# Statika & épületszerkezet gyakorló

Böngészős gyakorló/szimulátor program a **BKSZC Schulek Frigyes Két Tanítási Nyelvű
Építőipari Technikum** végzős tanulói számára, szakmai vizsga felkészítéshez.

> Oktatási célú egyszerűsített eszköz – **nem helyettesíti** a hiteles statikai
> tervezést vagy engedélyezési dokumentációt.

## Modulok

### 1. Statika alapok
- Egyszerű tartó (csukló + görgő) és konzol (befogott tartó)
- Koncentrált erő és egyenletesen megoszló teher tetszőleges kombinációja
- Támaszreakciók, nyíróerő (V) és hajlítónyomatéki (M) ábra
- Minta feladatok, megoldás elrejtve/felfedve (önálló gyakorláshoz)

### 2. Épületszerkezet-méretezés
- Egyszerűsített fa gerenda hajlítási ellenőrzés az EC5 (MSZ EN 1995-1-1)
  alapelvei szerint (k_mod, γ_M = 1,3, karakterisztikus hajlítószilárdság
  szilárdsági osztályonként)
- A statika modul számítási magját használja a mértékadó nyomaték meghatározásához

## Fejlesztés

```bash
npm install
npm run dev      # fejlesztői szerver
npm run build    # production build a dist/ mappába
```

Tech stack: React + TypeScript + Vite, saját SVG-alapú ábrázolás, külön
választott (UI-tól független) számítási mag a `src/calc/` mappában.

## Következő lépések (tételsor alapján bővítendő)

- Vasbeton és acél keresztmetszet-ellenőrzés
- Teherszámítás modul (hó-/szélteher táblázatok, MSZ EN 1991)
- Bővebb feladatbank, nehézségi szintek
- Haladáskövetés
