// Times inside a recipe's steps, and the countdown format. No DOM.
export const MAX = 12 * 3600, KEEP = 6 * 3600e3; // over 12 hours isn't a timer; anything that finished more than 6 hours ago is forgotten
// Lower case without accents, same length, so the positions also hold in the original text.
const plain = s => s.replace(/[^\x00-\x60]/g, c => c.normalize('NFD')[0].toLowerCase()[0]).toLowerCase();
const WORDS = { ενα: 1, ενας: 1, μια: 1, μιας: 1, δυο: 2, τρια: 3, τρεις: 3, τεσσερα: 4, τεσσερις: 4, πεντε: 5, εξι: 6, επτα: 7, εφτα: 7, οκτω: 8, οχτω: 8, εννεα: 9, εννια: 9, δεκα: 10, δωδεκα: 12, δεκαπεντε: 15, εικοσι: 20, τριαντα: 30, σαραντα: 40, πενηντα: 50, εξηντα: 60,
  μιση: .5, μισης: .5, μιαμιση: 1.5, μιαμισης: 1.5, δυομισι: 2.5, δυομιση: 2.5, τρεισημισι: 3.5, τρεισιμισι: 3.5,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, half: .5, une: 1, eine: 1, einer: 1, una: 1, uma: 1, un: 1, um: 1 };
const FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '1/2': .5, '1/4': .25, '3/4': .75 };
const any = o => Object.keys(o).sort((a, b) => b.length - a.length).join('|'), END = '(?![\\p{L}\\d])';
const F = any(FRAC), W = `(?:${any(WORDS)})${END}`;
const NUM = `(?:\\d+:\\d\\d(?!\\d)|(?:${F})(?!\\d)|\\d+(?:[.,]\\d+)?(?:\\s*(?:[½¼¾⅓⅔])|\\s+(?:${F})(?!\\d))?|${W}(?:[\\s-]+${W})?)`;
const TO = '(?:-|–|—|~|εως|μεχρι|ως|με|η|to|or|a|ou|bis|oder|hasta|ate|o)';
// "3 λεπτά φύλλα" are thin sheets (λεπτά also means "thin"), not 3 minutes.
const THIN = '(?!\\s+(?:κομματ|φυλλ|φιλετ|φετ|στρωμ|ροδελ|λωριδ|μπαστουν|στικ|πιτ|ζυμαρ|σνιτσελ))';
const UNIT = `(?:(?<h>(?:ωρες|ωρας|ωρων|ωρα|ωρο|ωριτσα|hours?|hrs?|heures?|stunden?|std|horas?|ore|ora|h)(?!\\p{L}))|(?<m>λεπτ(?:α|ο|ων|ου|ακια)(?!\\p{L})${THIN}|(?:λεπ|minute[ns]?|minut[oi]s?|mins?|m)(?!\\p{L})|['′’´\`](?!['′’´\`\\p{L}]))|(?<s>(?:δευτερολεπτ(?:α|ο|ων|ου)|δευτ|seconds?|secs?|secondes?|sekunden?|segundos?|second[oi])(?!\\p{L})|″|''|′′|’’))`;
const PART = new RegExp(`(?:(?:(?<a>${NUM})(?:\\s*${TO}\\s*(?<b>${NUM}))?[\\s-]*(?:an?\\s+)?|(?<one>an?)\\s+)${UNIT}|(?<fix>demi-heure|halbe\\s+stunde|halben\\s+stunde|media\\s+hora|meia\\s+hora|mezz.ora|mezza\\s+ora|viertelstunde|trois\\s+quarts\\s+d.heure|quart\\s+d.heure|un.ora|cuarto\\s+de\\s+hora|quarto\\s+de\\s+hora|quarto\\s+d.ora|μισαωρο|ημιωρο|πενταλεπτο|δεκαλεπτο|δεκαπενταλεπτο|εικοσαλεπτο|(?:(?:τρια|three)\\s+)?(?:τεταρτ[οα]\\s+της\\s+ωρας|quarters?\\s+of\\s+an\\s+hour))${END})`, 'gu');
const FIX = { μισαωρο: 1800, ημιωρο: 1800, πενταλεπτο: 300, δεκαλεπτο: 600, δεκαπενταλεπτο: 900, εικοσαλεπτο: 1200 };
const HALF = /^\s+(?:και|and|et|y|e)\s+(?:an?\s+|ενα\s+)?(?:(μιση|half|demie?|media|meia|mezzo|mezza)|τεταρτο|quarter)(?![\p{L}\d])(?!\s+(?:κουπ|φλιτζ|κιλ|κουτ|ποτηρ|δοσ|ποσοτ|cup|tea|table|of|the|ωρ|hour))/u;
const RANGE = new RegExp(`^\\s*${TO}\\s*$`);

function value(s) {
  if (s in FRAC) return FRAC[s];
  if (/^\d+:/.test(s)) { const [a, b] = s.split(':'); return +a + b / 60; }
  if (/^\d/.test(s)) { const [, n, f] = s.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/); return parseFloat(n.replace(',', '.')) + (FRAC[f] || 0); }
  const [a, b] = s.split(/[\s-]+/).map(x => WORDS[x]);
  return b == null ? a : a >= 20 && b < 10 ? a + b : Math.min(a, b); // "είκοσι πέντε" (twenty-five) or "δύο τρία" (two or three)
}
// The times found, in order: seconds (the smallest of each range) and the part of the step they refer to.
export function parseTimes(text) {
  const s = String(text ?? '').normalize('NFC'), low = plain(s), found = [];
  for (const m of low.matchAll(PART)) {
    const g = m.groups, from = m.index, p = found.at(-1); let to = m.index + m[0].length, unit = g.h ? 3600 : g.m ? 60 : 1, secs;
    if (/\d[/.,:]?$/.test(low.slice(0, from)) || (/\p{L}$/u.test(low.slice(0, from)) && p?.to !== from)) continue; // part of another number or word
    if (g.fix) { unit = 3600; secs = FIX[g.fix] || (/^(demi|halbe|media|meia|mezz)/.test(g.fix) ? 1800 : /^un.ora/.test(g.fix) ? 3600 : 0) || (/^(τρια|three|trois)/.test(g.fix) ? 2700 : 900); }
    else secs = unit * (g.one ? 1 : Math.min(value(g.a), g.b ? value(g.b) : Infinity));
    let weak = g.m === 'm' || (/^[″'′’]/.test(g.s || '') && !/(?:για|for)\s+$/.test(low.slice(0, from))); // 2 m, 30″ tin
    if (g.h) {
      const half = low.slice(to).match(HALF), min = /^(h|heures?)$/.test(g.h) && low.slice(to).match(/^(?:\s(?!\d\d\s?(?:min|[-–′'’]|a\s|ou\s|to\s)))?([0-5]\d)(?![\d\p{L}'′’])/u);
      if (half) { secs += half[1] ? 1800 : 900; to += half[0].length; } else if (min) { secs += min[1] * 60; to += min[0].length; }
    }
    if (p && !p.weak && secs < p.unit && /^\s*(?:(?:και|and|&|et|und|y|e)\s+)?$/.test(low.slice(p.to, from))) { p.secs += secs; p.to = to; p.unit = unit; } // 1 hour and 15 minutes
    else found.push({ secs, unit, from, to, weak });
  }
  const out = [];
  for (const x of found) {
    const p = out.at(-1);
    if (p && !x.weak && RANGE.test(low.slice(p.to, x.from))) { p.secs = Math.min(p.secs, x.secs); p.to = x.to; } // 45′ to 1 hour
    else if (!x.weak) out.push(x);
  }
  return out.map((x, i) => ({ secs: Math.round(x.secs), label: piece(s, x, out[i - 1]?.to || 0) }))
    .filter((x, i, all) => x.secs >= 5 && x.secs <= MAX && all.findIndex(y => y.secs === x.secs) === i);
}
// The time's sentence, from after the previous time, up to 60 characters.
function piece(s, x, prev) {
  const start = Math.max(prev, ...[...s.slice(0, x.from).matchAll(/[.;!·:]\s+/g)].map(m => m.index + m[0].length)), end = s.slice(x.to).search(/[.;!·](?:\s|$)/);
  const p = s.slice(start, end < 0 ? undefined : x.to + end).replace(/^[\s,.;:)–—-]+(?:(?:και|and|et|und|y|e)\s+)?/i, '').trim();
  return p.length <= 60 ? p : p.slice(0, 60).replace(/\s+\S*$/, '') + '…';
}

// 75 seconds → 1:15. Rounds up: 0:00 means it has finished.
export function countdown(ms) {
  const n = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, two = x => String(x).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(n % 60)}` : `${m}:${two(n % 60)}`;
}
// Whatever was found stored on the phone: only complete entries, without those that finished long ago.
export function readTimers(json, now) {
  let a; try { a = JSON.parse(json); } catch {}
  return (Array.isArray(a) ? a : []).filter(x => x && ['id', 'key', 'label', 'dish'].every(k => typeof x[k] === 'string') && Number.isFinite(x.end) && x.end > now - KEEP && x.end <= now + MAX * 1000);
}
