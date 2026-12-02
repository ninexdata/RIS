# Auto servis RIS

Sajt za auto limariju i farbanje u Vrbovnu kod Lazarevca. Astro (statički build) + Tailwind CSS. Autor sajta: NinexData.

## Objava na GitHub Pages

1. Na GitHub-u napravi prazan repozitorijum (Public), na primer `RIS`.
2. Pošalji ovaj kod na granu `main`.
3. U repozitorijumu: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
4. Posle svakog push-a na `main` sajt se sam izgradi i objavi na `https://<korisnik>.github.io/<repozitorijum>/`.

## Gde se šta menja

| Šta | Fajl |
|---|---|
| Telefon, adresa, radno vreme, Instagram, Facebook | `src/data/site.ts` |
| **Cene i opis radova** | `src/data/cenovnik.csv` |
| Podaci o radnji (naziv, MB, PIB), prikazuju se kad se popune | `src/data/site.ts`, `FIRM` |
| Slike radova pre i posle (sekcija je skrivena dok je lista prazna) | `public/radovi/` i `src/data/site.ts`, `PHOTOS` |
| Veličine vozila, vrste oštećenja, delovi na kalkulatoru | `src/data/prices.ts` |
| Tekstovi stranica | `src/pages/*.astro` |
| Boje i fontovi | `src/styles/global.css` |
| Logo i ikonice | `public/logo.png`, `public/favicon.png`, `public/icon-*.png` |

## Kako se menja cenovnik

Otvori `src/data/cenovnik.csv` u VS Code-u. Jedan red je jedna usluga, kolone su odvojene znakom `;`:

| Kolona | Šta upisati |
|---|---|
| kategorija | farbanje, poliranje, farovi, plastika ili limarija |
| id | kratka oznaka bez razmaka, ne menjati kod postojećih redova (koristi ih kalkulator) |
| naziv | naziv usluge |
| od | najniža cena u dinarima, bez tačke. Prazno znači „po slici ili pregledu“ |
| do | najviša cena. Prazno znači da se prikazuje „od“ |
| ulazi | šta ulazi u cenu, u punim rečenicama, bez znaka `;` |

Cene u CSV-u važe za auto srednje veličine. Kalkulator ih množi sa 0,9 za mali i 1,2 za veliki auto (`SIZES` u `src/data/prices.ts`).
Ako red nije ispravan, build se zaustavlja i javlja tačan red sa greškom, pa greška ne stiže na sajt.

## Slike radova

1. Ubaci slike u `public/radovi/`, na primer `branik-pre.jpg` i `branik-posle.jpg` (širina do 1200 px).
2. U `src/data/site.ts` u `PHOTOS` dodaj red:
   `{ before: '/radovi/branik-pre.jpg', after: '/radovi/branik-posle.jpg', label: 'Prednji branik, varenje i farbanje' }`

## Lokalno (opciono)

```
npm ci
npm run dev
```

Potreban je Node.js 22.23.4 ili noviji. Na GitHub-u build radi sa Node.js 26.

## Prelazak na sopstveni domen (cPanel)

Build sa promenljivom `SITE_URL`, na primer `SITE_URL=https://risservis.rs npm run build`, pa se sadržaj foldera `dist/` postavi u `public_html`.
