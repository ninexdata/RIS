// Prices are edited in cenovnik.csv (one row per service, ";" separated, UTF-8).
// This file reads the CSV at build time and checks it. A broken row stops the build
// with a clear message, so a mistake never reaches the live site.
// Market analysis behind the numbers: ris/analiza-cena.md in the project.
import csvText from './cenovnik.csv?raw';

export interface Service {
  id: string;
  cat: string;
  name: string;
  min: number | null; // null = price after a photo or inspection
  max: number | null; // null = shown as "od min"
  includes: string;
}

export interface Category {
  id: string;
  name: string;
  items: Service[];
}

const categoryNames: Record<string, string> = {
  farbanje: 'Farbanje',
  poliranje: 'Poliranje',
  farovi: 'Farovi',
  plastika: 'Varenje plastike',
  limarija: 'Limarija',
  slep: 'Šlep',
};

const COLUMNS = ['kategorija', 'id', 'naziv', 'od', 'do', 'ulazi'];

function num(v: string, row: number, col: string): number | null {
  if (v === '') return null;
  const n = Number(v.replace(/\./g, ''));
  if (!Number.isFinite(n) || n < 0) throw new Error(`cenovnik.csv, red ${row}: kolona "${col}" mora biti broj ili prazno.`);
  return n;
}

function parseCsv(text: string): Category[] {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim() !== '');
  const header = lines[0].split(';').map((h) => h.trim());
  if (COLUMNS.some((c, i) => header[i] !== c)) throw new Error(`cenovnik.csv: prvi red mora biti: ${COLUMNS.join(';')}`);
  const byCat = new Map<string, Service[]>();
  const ids = new Set<string>();
  lines.slice(1).forEach((line, idx) => {
    const row = idx + 2;
    const f = line.split(';').map((v) => v.trim());
    if (f.length !== COLUMNS.length) throw new Error(`cenovnik.csv, red ${row}: treba ${COLUMNS.length} kolona, a ima ${f.length}. Da li je negde ostao znak ";" u tekstu?`);
    const [cat, id, name, od, to, includes] = f;
    if (!categoryNames[cat]) throw new Error(`cenovnik.csv, red ${row}: nepoznata kategorija "${cat}". Dozvoljeno: ${Object.keys(categoryNames).join(', ')}.`);
    if (ids.has(id)) throw new Error(`cenovnik.csv, red ${row}: id "${id}" se ponavlja.`);
    ids.add(id);
    const min = num(od, row, 'od');
    const max = num(to, row, 'do');
    if (min === null && max !== null) throw new Error(`cenovnik.csv, red ${row}: kolona "do" ne može bez kolone "od".`);
    if (min !== null && max !== null && max < min) throw new Error(`cenovnik.csv, red ${row}: "do" je manje od "od".`);
    const list = byCat.get(cat) ?? [];
    list.push({ id, cat, name, min, max, includes });
    byCat.set(cat, list);
  });
  return Object.entries(categoryNames)
    .filter(([id]) => byCat.has(id))
    .map(([id, name]) => ({ id, name, items: byCat.get(id)! }));
}

export const categories = parseCsv(csvText);
export const allServices = categories.flatMap((c) => c.items);
export const service = (id: string) => {
  const s = allServices.find((x) => x.id === id);
  if (!s) throw new Error(`cenovnik.csv: nedostaje usluga "${id}", koju koristi kalkulator.`);
  return s;
};

export const formatRsd = (n: number) => `${Math.round(n).toLocaleString('sr-RS').replace(/,/g, '.')} RSD`;

export function priceText(s: Service) {
  if (s.min === null) return s.cat === 'slep' ? 'po dogovoru' : 'po slici ili pregledu';
  if (s.max === null) return `od ${formatRsd(s.min)}`;
  return `${s.min.toLocaleString('sr-RS').replace(/,/g, '.')} do ${formatRsd(s.max)}`;
}

// ---- Calculator ----

// Vehicle size changes painting and polishing prices. Middle class (Golf, Astra, Focus) = 1.
export const SIZES = [
  { id: 'm', label: 'Mali', hint: 'Clio, Polo, Punto', factor: 0.9 },
  { id: 's', label: 'Srednji', hint: 'Golf, Astra, Focus', factor: 1 },
  { id: 'v', label: 'Veliki ili SUV', hint: 'Passat, Tucson, kombi', factor: 1.2 },
] as const;

// Damage types a visitor can mark on a panel. color = how the panel is painted on the car map.
export const DAMAGES = [
  { id: 'f', label: 'Ogrebano do boje', short: 'Farbanje', hint: 'Vidi se podloga ili lim', color: '#0a94e0' },
  { id: 'u', label: 'Udubljenje', short: 'Limarija i farbanje', hint: 'Lim je ugnut', color: '#ff8a1f' },
  { id: 'o', label: 'Sitna ogrebotina', short: 'Poliranje', hint: 'Samo u laku, ne zakači se noktom', color: '#7fd4ff' },
  { id: 'p', label: 'Napukla plastika', short: 'Varenje i farbanje', hint: 'Branici i retrovizori', color: '#b07cff', plasticOnly: true },
  { id: 'z', label: 'Deo za zamenu', short: 'Farbanje novog dela', hint: 'Deo se plaća po računu', color: '#ff5a4f' },
] as const;

// Panels on the car map. price = which CSV row is used for painting that panel.
export const PANELS = [
  { id: 'bp', label: 'Prednji branik', price: 'farb-branik', plastic: true },
  { id: 'ha', label: 'Hauba', price: 'farb-veliki' },
  { id: 'bpl', label: 'Prednji levi blatobran', price: 'farb-element' },
  { id: 'bpd', label: 'Prednji desni blatobran', price: 'farb-element' },
  { id: 'vpl', label: 'Prednja leva vrata', price: 'farb-element' },
  { id: 'vpd', label: 'Prednja desna vrata', price: 'farb-element' },
  { id: 'vzl', label: 'Zadnja leva vrata', price: 'farb-element' },
  { id: 'vzd', label: 'Zadnja desna vrata', price: 'farb-element' },
  { id: 'kr', label: 'Krov', price: 'farb-veliki' },
  { id: 'bzl', label: 'Zadnji levi blatobran', price: 'farb-element' },
  { id: 'bzd', label: 'Zadnji desni blatobran', price: 'farb-element' },
  { id: 'ge', label: 'Gepek', price: 'farb-element' },
  { id: 'bz', label: 'Zadnji branik', price: 'farb-branik', plastic: true },
  { id: 'rl', label: 'Levi retrovizor', price: 'farb-retro', plastic: true },
  { id: 'rd', label: 'Desni retrovizor', price: 'farb-retro', plastic: true },
] as const;

// Everything the browser script needs, already resolved from the CSV.
export function calcData() {
  const r = (id: string) => {
    const s = service(id);
    return { name: s.name, min: s.min ?? 0, max: s.max ?? s.min ?? 0 };
  };
  return {
    sizes: SIZES,
    damages: DAMAGES,
    panels: PANELS.map((p) => ({ ...p, plastic: 'plastic' in p ? p.plastic : false, paint: r(p.price) })),
    polishPart: r('pol-deo'),
    extras: {
      far: [
        { id: '', label: 'Bez farova' },
        { id: 'p', label: 'Poliranje farova', ...r('far-pol') },
        { id: 'm', label: 'Polimerizacija farova', ...r('far-polim') },
      ],
      pol: [
        { id: '', label: 'Bez poliranja' },
        { id: '1', label: 'Jednoslojno', ...r('pol-1') },
        { id: 'v', label: 'Višeslojno', ...r('pol-v') },
      ],
    },
    full: r('farb-komplet'),
  };
}
