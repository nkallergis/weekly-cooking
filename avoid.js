// «Τι δεν τρώτε»: ποια φαγητά και ποιες κάρτες δεν προτείνονται. Κρίνει από ονόματα, δεν είναι έλεγχος για αλλεργίες. Χωρίς DOM.
import { greekFor } from './foods.js';
const plain = s => String(s || '').toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const AVOID = {
  pork: ['Χοιρινό', /χοιριν|μπεικον|πανσετα|λουκανικ|ζαμπον|αλλαντικ|προσουτο|πανσετ|καρμποναρα|σπετσοφαι|\bpork|carbonara/],
  beef: ['Μοσχάρι & αρνί', /μοσχαρ|βοδιν|κιμα|μπιφτεκ|κεφτεδ|σουτζουκακ|(^|\s)αρν[ια]|κατσικ|παστιτσιο|μουσακα|μπολονεζ|burger|bolognese|bulgogi/],
  chicken: ['Κοτόπουλο', /κοτοπουλ|κοτοσουπ|γαλοπουλ/],
  fish: ['Ψάρι', /ψαρι|σολομ|μπακαλιαρ|τονο|σαρδελ|γαυρο|τσιπουρ|λαβρακ|ξιφια|πεστροφ|sardin|anchov|anchois|sardelle|anchoa|boqueron|acciugh|alici\b|trout|forelle|trucha|truta|tilapia|^dorada|^dourada|\borata|branzino|seabass|sea bass|pescad|merluz|fish sauce|sauce poisson|fischsauce|molho de peixe|salsa di pesce/],
  seafood: ['Θαλασσινά', /γαριδ|καλαμαρ|χταποδ|σουπι[αε]|(^|\s)μυδι|θαλασσιν|οστρακ|seafood|squid|calamar|kalmar|octopus|poulpe|krake|pulpo|polvo|polpo|mussel|moules|muschel|mejillon|mexilh|cozze|\bclam|palourde|almeja|ameijoa|vongole|scallop|saint.jacques|vieira|capesante|crab|krabbe|cangrejo|caranguejo|granchio|fruits de mer|meeresfruchte|marisco|frutti di mare|sepia|seppie|\bchocos?\b|totani/],
  mushrooms: ['Μανιτάρια', /μανιταρ|porcini|funghi/],
  pulses: ['Όσπρια', /φακες|φακορυζο|φακο|ρεβιθ|φασολ(?!ακ)|μαυροματ|οσπρι|φαβα|γιγαντες|χουμους|hummus|houmous|kidney|split pea|erbsensuppe/],
  spicy: ['Καυτερά', /καυτερ|πικαντικ|τσιλι|μπουκοβο|gochu|jigae|jeyuk|jikobah|kimchi|spicy|chilli|chili|epicee|\bepice\b|piment en|guindilla|malagueta|peperoncin|scharf|picante|piccante|arrabb?iata|diavola|harissa|sriracha|buffalo (chicken|wing|sauce|cauli)/],
};
// Κιμάς, μπιφτέκια και burger χωρίς μοσχάρι ή αρνί.
const OTHER = /κοτοπουλ|γαλοπουλ|ψαρι|μπακαλιαρ|σολομ|τονο|θαλασσιν|γαριδ|σογια|merluz/, SURE = /μοσχαρ|βοδιν|(^|\s)αρν[ια]/;
export const cleanAvoid = a => (Array.isArray(a) ? a : []).filter((k, i, all) => Object.hasOwn(AVOID, k) && all.indexOf(k) === i);
export function avoided(list, ...texts) {
  if (!list?.length) return false;
  return texts.some(x => {
    x = String(x || '').replace(/jamoncitos|palatschinken/gi, ''); // μπουτάκια κοτόπουλο και κρέπες, όχι ζαμπόν
    const s = plain(x + ' ' + greekFor(x));
    return list.some(k => AVOID[k]?.[1].test(s) && !(k === 'beef' && OTHER.test(s) && !SURE.test(s)));
  });
}
// Για τις προτάσεις: όσα δεν τρώτε μετράνε σαν «Όχι ξανά», χωρίς να αλλάζει τίποτα στη βάση.
export const menuFor = (meals, list) => !list?.length ? meals : Object.fromEntries(Object.entries(meals).map(([id, m]) => [id, avoided(list, m.name, ...(m.ingredients || []).map(g => g.name)) ? { ...m, like: -1 } : m]));
