import { SOURCES } from './sources.js';
import { FOOD_LANGS, greekFor, kindWord } from './foods.js';
// Παρόμοιες συνταγές και ανάγνωση υλικών από κείμενο. Χωρίς DOM.
const plain = s => String(s || '').toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Τι «είδους» είναι ένα φαγητό: [ετικέτα για αναζήτηση, μοτίβο, βάρος]
const KINDS = [
  ['μοσχάρι', /μοσχαρ|βοδιν|bulgogi/, 3], ['κοτόπουλο', /κοτοπουλ|chicken|φτερουγ/, 3],
  ['χοιρινό', /χοιριν|μπριζολ|ψαρονεφρι|πανσετα/, 3], ['λουκάνικο', /λουκανικ|σπετσοφαι/, 3],
  ['κιμά', /κιμα|μπιφτεκ|κεφτεδ|παστιτσο/, 3], ['ψάρι', /ψαρι(?!ου)|σολομ|μπακαλιαρ|σκουμπρι|fish/, 3],
  ['τόνο', /τονο/, 3], ['γαρίδες', /γαριδ|θαλασσιν/, 3],
  ['φακές', /φακ(ες|ης|η\b|ορυζ)/, 3], ['ρεβίθια', /ρεβ[ιυ]θ/, 3], ['φασόλια', /φασολαδ|φασολια(?!κ)|μαυροματ|οσπρι/, 3],
  ['πίτσα', /πιτσα|pizza|καλτσον/, 3], ['πίτα', /τυροπιτα|ντοματοπιτα|σφολιατα/, 2],
  ['noodles', /noodle|νουντλ/, 2], ['γιουβέτσι', /γιουβετσ|κριθαρακ/, 2],
  ['ρύζι', /ρυζι|ριζοτο|rice/, 1], ['πατάτες', /πατατ/, 1], ['λεμονάτο', /λεμονατ/, 1], ['κοκκινιστό', /κοκκινιστ/, 1],
  ['μπισκότα', /μπισκοτ/, 1], ['σοκολάτα', /σοκολατ|nutella|κουβερτουρ/, 1],
];
const both = s => plain(s + ' ' + greekFor(s));
const kinds = text => new Set(KINDS.filter(k => k[1].test(both(text))).map(k => k[0]));
const weight = Object.fromEntries(KINDS.map(k => [k[0], k[2]]));
// Από τα υλικά μετράνε μόνο τα κύρια (κρέας, ψάρι, όσπρια)· αλλιώς όλα θα έμοιαζαν λόγω πατάτας ή ρυζιού.
export function mealKinds(m) {
  const out = kinds(m.name);
  for (const g of m.ingredients || []) for (const k of kinds(g.name)) if (weight[k] === 3) out.add(k);
  return out;
}
const score = (a, aCat, b, bCat) => { let s = aCat === bCat ? 4 : 0; for (const k of a) if (b.has(k)) s += weight[k]; return s; };
const rank = (items, n, min) => items.filter(x => x.s >= min).sort((x, y) => y.s - x.s || x.t.localeCompare(y.t, 'el')).slice(0, n);

export function similarMeals(meal, meals, exclude = [], n = 4) {
  const k = mealKinds(meal);
  return rank(Object.values(meals).filter(m => m.id !== meal.id && !(m.like < 0) && !exclude.includes(m.id) && (m.cat === 'sweet') === (meal.cat === 'sweet'))
    .map(m => ({ m, t: m.name, s: score(k, meal.cat, mealKinds(m), m.cat) })), n, 4).map(x => x.m);
}
export function similarFrom(source, meal, n = 5) {
  const k = mealKinds(meal);
  return rank((source.recipes || []).filter(r => r.u !== meal.url && (r.c === 'sweet') === (meal.cat === 'sweet'))
    .map(r => ({ ...r, s: score(k, meal.cat, kinds(r.t), r.c) })), n, 4);
}
// Η βάση κρατά τη λίστα όπως ήταν την πρώτη φορά. Ό,τι προστέθηκε από τότε στην εφαρμογή έρχεται από εδώ, για όλα τα σπίτια.
export function upToDate(x) {
  const ours = SOURCES.find(y => y.domain === x.domain)?.recipes || [], have = new Set(ours.map(r => r.u));
  return { ...x, recipes: [...ours, ...(x.recipes || []).filter(r => !have.has(r.u))] };
}
export const activeSources = s => Object.values(s).filter(x => x.on).map(upToDate).sort((a, b) => (a.at || 0) - (b.at || 0));

const HINT = { batch: 'κατσαρόλας', pasta: 'μακαρονάδα', wok: 'τηγάνι', legumes: 'σούπα', eggs: 'ομελέτα', oven: 'φούρνου', comfort: '', sweet: 'γλυκό' };
// Στα δικά μας (ελληνικά) sites ψάχνουμε ελληνικά, στα υπόλοιπα στη γλώσσα του σπιτιού.
const tongue = (source, food) => SOURCES.some(y => y.domain === source.domain) ? 'el' : food;
const google = (source, food, q) => `https://www.google.com/search?q=${encodeURIComponent(`site:${source.domain} ${FOOD_LANGS[tongue(source, food)].recipe} ${q}`)}`;
export const nameSearch = (source, name, food = 'el') => google(source, food, name);
export function searchUrl(source, meal, food = 'el') {
  const own = tongue(source, food), main = [...mealKinds(meal)].sort((a, b) => weight[b] - weight[a]).slice(0, 1).map(k => kindWord(k, own));
  return google(source, food, [...main, own === 'el' ? HINT[meal.cat] : ''].filter(Boolean).join(' ') || meal.name);
}
// «https://www.Site.gr/x» → «site.gr»· '' αν δεν είναι διεύθυνση.
export function toDomain(s) {
  try {
    const h = new URL(/^https?:\/\//i.test(s.trim()) ? s.trim() : 'https://' + s.trim()).hostname.replace(/^www\./, '');
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h) && !/^[\d.]+$/.test(h) ? h : '';
  } catch { return ''; }
}

const FR = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
const UNIT = [
  [/^(kilos?|quilos?|chili?|chilo)(?=\s|$)/, 'γρ', 1000], [/^(gram(me|o|m|as|os|mes|mi|s)?|grs?)(?=\s|$|\.)\.?/, 'γρ', 1], [/^(cl)(?=\s|$)/, 'ml', 10], [/^(dl)(?=\s|$)/, 'ml', 100], [/^(litres?|liters?|litros?|litr[oi]|litre)(?=\s|$)/, 'ml', 1000],
  [/^(tbsps?|tablespoons?|el|essloffel|cuill?eres? a soupe|c\. ?a ?\.?s\.?|cas|cucharadas?|cdas?|colher(es)? de sopa|c\. ?sopa|cucchiai[o]?)(?=\s|$|\.)\.?/, 'κ.σ.', 1],
  [/^(tsps?|teaspoons?|tl|teeloffel|cuill?eres? a cafe|c\. ?a ?\.?c\.?|cac|cucharaditas?|cdtas?|colher(es)? de cha|c\. ?cha|cucchiaini?o?)(?=\s|$|\.)\.?/, 'κ.γ.', 1],
  [/^(cloves?|gousses?|zehen?|dientes?|dentes?|spicchi[o]?)(?=\s|$)/, 'σκελίδες', 1], [/^(slices?|tranches?|scheiben?|rebanadas?|lonchas?|fatias?|fett[ae])(?=\s|$)/, 'φέτες', 1], [/^(tins?|cans?|boites?|dosen?|latas?|lattin[ae]|scatol[ae])(?=\s|$)/, 'κονσέρβα', 1],
  [/^(bunch(es)?|bouquets?|bottes?|bund|manojos?|molhos?|ramos?|mazz[oi]|mazzett[oi])(?=\s|$)/, 'ματσάκι', 1], [/^(packets?|packs?|sachets?|paquets?|packung(en)?|pack?chen|paquetes?|sobres?|pacotes?|saquetas?|pacchett[oi]|bustin[ae])(?=\s|$)/, 'πακέτο', 1], [/^(pieces?|stuck|stk|unidades?|uds?|pezz[oi])(?=\s|$|\.)\.?/, 'τεμ', 1],
  [/^(κιλ[αό]|κιλο|kg)(?=\s|$|\.)\.?/, 'γρ', 1000], [/^(γραμμαρια|γραμμαριο|γρ|gr|g)(?=\s|$|\.)\.?/, 'γρ', 1],
  [/^(λιτρ[αο]|lt|l)(?=\s|$|\.)\.?/, 'ml', 1000], [/^ml(?=\s|$|\.)\.?/, 'ml', 1],
  [/^(κ\. ?σ\.?|κουταλι(α|ες) της σουπας)/, 'κ.σ.', 1], [/^(κ\. ?γ\.?|κουταλακι(α)? του γλυκου)/, 'κ.γ.', 1],
  [/^σκελιδ(α|ες)/, 'σκελίδες', 1], [/^φετ(α|ες)(?= )/, 'φέτες', 1], [/^(κονσερβ(α|ες))/, 'κονσέρβα', 1],
  [/^(ματσακι(α)?|ματσο)/, 'ματσάκι', 1], [/^(πακετ(ο|α)|φακελακι(α)?)/, 'πακέτο', 1], [/^(τεμαχι(ο|α)|τεμ)(?=\s|$|\.)\.?/, 'τεμ', 1],
];
const PANTRY = /ελαιολαδο|ριγανη|πιπερι(?!α|ε)|ζαχαρη|ξιδι|ξυδι|κυμινο|δαφν|μουσταρδα|μπουκοβο|πελτε|θυμαρι|κανελα/;
// Υλικά αντιγραμμένα από σελίδα → γραμμές για τη φόρμα, μετατρεμμένες σε 2 μερίδες.
export function parseIngredients(text, servings, aisles = {}, factor = 2 / servings) {
  const out = [];
  for (let line of text.split(/\r?\n/)) {
    line = line.replace(/^\s*[-*•◦–☐]\s*/, '').replace(/\s+/g, ' ').trim();
    if (!line || /^(ingredient|zutaten|preparation|zubereitung|preparacion|preparacao|preparazione|υλικα|για (τη|το|την|τον|τις|τα)\b|εκτελεση)/.test(plain(line)) || /:$/.test(line)) continue;
    const m = line.match(/^(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔])?(\d+\/\d+)?\s*(?:[-–]\s*\d+(?:[.,]\d+)?)?\s*/);
    let q = 0, rest = line;
    if (m && m[0]) {
      if (m[3] && m[1]) { q = parseFloat(m[1]); const [a, b] = m[3].split('/'); q += a / b; }
      else if (/^\d+\/\d+/.test(line)) { const f = line.match(/^(\d+)\/(\d+)/); q = f[1] / f[2]; m[0] = f[0]; }
      else q = parseFloat((m[1] || '0').replace(',', '.')) + (FR[m[2]] || 0);
      rest = line.slice(m[0].length).trim();
    }
    let unit = q ? 'τεμ' : '';
    if (q) for (const [re, u, k] of UNIT) {
      const hit = plain(rest).match(re);
      if (hit) { unit = u; q *= k; rest = rest.slice(hit[0].length).trim(); break; }
    }
    const name = rest.replace(/\s*\([^)]*\)/g, '').split(',')[0].replace(/^((από|του|της|of|de la|de|du|des|di)\s+|d['’]\s*)/i, '').trim().toLocaleLowerCase('el');
    if (!name || name.length > 60 || /(^| )αλατι( |$)/.test(both(name)) && !/πιπερι/.test(both(name))) continue;
    const p = PANTRY.test(both(name)) || /^αλατ/.test(plain(name));
    out.push({ name, qty: q && !p ? Math.round(q * factor * 100) / 100 : null, unit: p ? '' : unit, aisle: aisles[name] || (p ? 'Ντουλάπι' : 'Ράφι') });
  }
  return out;
}
