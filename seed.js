// Starter data. Amounts are for 2 servings; the app adjusts them.
import EN from './seed-en.js';
import FR from './seed-fr.js';
import DE from './seed-de.js';
import ES from './seed-es.js';
import PT from './seed-pt.js';
import IT from './seed-it.js';
export const CATS = {
  batch: 'Μαγειρευτό ΣΚ', pasta: 'Ζυμαρικά', wok: 'Γουόκ / Τηγάνι',
  legumes: 'Όσπρια / Σούπα', eggs: 'Ομελέτα / Αυγά', oven: 'Air Fryer / Ταψί',
  comfort: 'Πίτσα / Comfort', sweet: 'Γλυκά',
};
// Desserts don't go on a day; they're chosen for the whole week.
export const DAY_CATS = Object.keys(CATS).filter(c => c !== 'sweet');
export const CAT_TIME = {
  batch: 'για 2+ μέρες', pasta: '≤20′', wok: '≤15′', legumes: '≤15′', eggs: '≤10′', oven: '≤15′ προετοιμασία', comfort: 'όταν υπάρχει λίγος χρόνος', sweet: '',
};
export const AISLES = ['Μανάβικο', 'Κρέας & ψάρι', 'Ψυγείο', 'Κατεψυγμένα', 'Ράφι', 'Ντουλάπι'];
export const UNITS = ['', 'γρ', 'ml', 'τεμ', 'σκελίδες', 'κ.σ.', 'κ.γ.', 'φέτες', 'κονσέρβα', 'ματσάκι', 'πακέτο'];
// Saturday → Friday. 'left' = leftovers from the batch-cooked meal.
// 'mix' = Air Fryer / Oven or Pizza / Comfort, whichever we haven't eaten for longest.
export const TEMPLATE = ['batch', 'mix', 'left', 'legumes', 'pasta', 'eggs', 'wok'];

const byAisle = {
  'Μανάβικο': 'κρεμμύδι,σκόρδο,καρότο,πατάτες,λεμόνι,ντοματίνια,ντομάτα,πιπεριές,πράσο,σέλινο,σέλερι,μπρόκολο,κολοκυθάκια,μαϊντανός,άνηθος,βασιλικός,κρεμμυδάκι φρέσκο,τζίντζερ,κολοκύθα,αχλάδι,δενδρολίβανο,μανιτάρια,μαρούλι,δυόσμος,κινέζικο λάχανο ή σέσκουλα,μαραθόριζα,θυμάρι φρέσκο,καυτερή πιπεριά,μήλο',
  'Κρέας & ψάρι': 'μοσχάρι για κοκκινιστό,μπούτια κοτόπουλου,χοιρινό για κατσαρόλα,λουκάνικο χωριάτικο,κιμάς μοσχαρίσιος,φιλέτο κοτόπουλο,χοιρινές λωρίδες,μπριζόλες λαιμού ή ψαρονέφρι,μπουτάκια κοτόπουλου,μπιφτέκια,φιλέτο σολομού ή μπακαλιάρου,φιλέτο μπούτι κοτόπουλο,χοιρινό σε λεπτές φέτες,μοσχάρι σε λεπτές φέτες',
  'Ψυγείο': 'αυγά,φέτα,κασέρι,κεφαλοτύρι,πεκορίνο,γιαούρτι στραγγιστό,πέστο,μπέικον ή πανσέτα,αλλαντικό,κρέμα γάλακτος,μπλε τυρί,παρμεζάνα,γκοργκοντζόλα,βούτυρο,γάλα,ρεγκάτο,τσένταρ,μοτσαρέλα,γραβιέρα light,kimchi,τόφου μαλακό,βραστή γαλοπούλα ή κοτόπουλο',
  'Κατεψυγμένα': 'λαχανικά για γουόκ,αρακάς,γαρίδες,σπανάκι,φασολάκια,σφολιάτα',
  'Ράφι': 'κοφτό μακαρονάκι,πένες,σπαγγέτι,noodles,κριθαράκι,ρύζι μπασμάτι,ρύζι,φακές,ρεβίθια βρασμένα,φασόλια βρασμένα,μαυρομάτικα βρασμένα,τριμμένη ντομάτα,τόνος,ελιές,κάπαρη,ψωμί,ψωμί του τοστ,ριγκατόνι,πλιγούρι,ρύζι γλασέ,λευκά φασόλια ξερά,αλεύρι,μαγιά ξηρή,σπόροι (ηλιόσποροι ή κολοκυθόσποροι),μπισκότα πτι μπερ,κουβερτούρα,άνθος αραβοσίτου βανίλια',
  'Ντουλάπι': 'ελαιόλαδο,σόγια,μουστάρδα,μέλι,πάπρικα,ρίγανη,κύμινο,πελτές ντομάτας,δάφνη,μαύρο πιπέρι,ξύδι,κόκκινο κρασί,μπούκοβο,ζάχαρη,βανίλια,κονιάκ,κανέλα & μπαχάρι,θυμάρι,μαγιονέζα,σουσάμι,σησαμέλαιο,γλυκόξινη σάλτσα,κρέμα βαλσάμικο,gochujang,gochugaru,σάλτσα ψαριού',
};
export const KNOWN = {};
for (const [a, list] of Object.entries(byAisle)) for (const n of list.split(',')) KNOWN[n] = a;

// Increased when meals are added, so that people who already have data on the device get them too.
export const SEED = 5;
// name | amount | unit
const M = (id, cat, name, ing, note = '', url = '') => ({
  id, cat, name, note, url,
  ingredients: ing.split(';').filter(Boolean).map(s => {
    const [n, q, u] = s.split('|').map(x => x.trim());
    return { name: n, qty: q ? Number(q) : null, unit: u || '', aisle: KNOWN[n] || 'Ράφι' };
  }),
});
export const MEALS = [
  M('kokkinisto', 'batch', 'Κοκκινιστό μοσχάρι', 'μοσχάρι για κοκκινιστό|400|γρ;κρεμμύδι|1|τεμ;σκόρδο|2|σκελίδες;τριμμένη ντομάτα|400|γρ;ρύζι|150|γρ;πελτές ντομάτας;κόκκινο κρασί;δάφνη;ελαιόλαδο', 'Σερβίρεται με ρύζι, πουρέ ή μακαρόνια· άλλαξε συνοδευτικό τη δεύτερη μέρα.', 'https://akispetretzikis.com/recipe/moschari-kokkinisto'),
  M('lemonato', 'batch', 'Κοτόπουλο λεμονάτο με πατάτες', 'μπούτια κοτόπουλου|600|γρ;πατάτες|600|γρ;λεμόνι|1|τεμ;σκόρδο|2|σκελίδες;ρίγανη;μουστάρδα;ελαιόλαδο', 'Κατσαρόλας ή φούρνου.', 'https://akispetretzikis.com/recipe/kotopoylo-lemonato-me-patates'),
  M('prasoselino', 'batch', 'Χοιρινό πρασοσέλινο', 'χοιρινό για κατσαρόλα|400|γρ;πράσο|2|τεμ;σέλινο|1|ματσάκι;κρεμμύδι|1|τεμ;λεμόνι|1|τεμ;αυγά|1|τεμ;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/choirino-prasoselino'),
  M('spetsofai', 'batch', 'Σπετσοφάι', 'λουκάνικο χωριάτικο|350|γρ;πιπεριές|4|τεμ;κρεμμύδι|1|τεμ;σκόρδο|2|σκελίδες;τριμμένη ντομάτα|400|γρ;ψωμί|4|φέτες;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/spetzofai'),
  M('giouvetsi', 'batch', 'Γιουβέτσι μοσχάρι ή κοτόπουλο', 'μοσχάρι για κοκκινιστό|400|γρ;κριθαράκι|200|γρ;τριμμένη ντομάτα|400|γρ;κρεμμύδι|1|τεμ;σκόρδο|1|σκελίδες;κεφαλοτύρι|50|γρ;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/gioyvetsi-moschari'),
  M('ladero', 'batch', 'Φασολάκια λαδερά με μοσχάρι', 'μοσχάρι για κοκκινιστό|300|γρ;φασολάκια|500|γρ;πατάτες|300|γρ;κρεμμύδι|1|τεμ;τριμμένη ντομάτα|400|γρ;μαϊντανός|0.5|ματσάκι;ελαιόλαδο', '', 'https://www.argiro.gr/recipe/fasolakia-me-moschari-kokkinisto/'),

  M('kofto', 'pasta', 'One-pot κοφτό μακαρονάκι με κιμά', 'κοφτό μακαρονάκι|200|γρ;κιμάς μοσχαρίσιος|250|γρ;τριμμένη ντομάτα|400|γρ;κρεμμύδι|1|τεμ;σκόρδο|1|σκελίδες;κεφαλοτύρι|40|γρ;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/makaronia-se-kima-se-ena-skevos'),
  M('penes', 'pasta', 'Πένες με κοτόπουλο & πέστο', 'πένες|200|γρ;φιλέτο κοτόπουλο|250|γρ;πέστο|80|γρ;γιαούρτι στραγγιστό|80|γρ;ελαιόλαδο', 'Με λίγη κρέμα αντί για γιαούρτι, αν προτιμάτε.'),
  M('tonos', 'pasta', 'Μακαρόνια με τόνο, κάπαρη & ελιές', 'σπαγγέτι|200|γρ;τόνος|1|κονσέρβα;ντοματίνια|250|γρ;ελιές|50|γρ;κάπαρη|20|γρ;σκόρδο|1|σκελίδες;ελαιόλαδο', 'Έτοιμο σε 12′.', 'https://www.argiro.gr/recipe/makaronia-tono-kokkini-saltsa/'),
  M('cacio', 'pasta', 'Cacio e pepe', 'σπαγγέτι|200|γρ;πεκορίνο|100|γρ;μαύρο πιπέρι', '', 'https://akispetretzikis.com/recipe/makaronada-cacio-e-pepe'),
  M('carbonara', 'pasta', 'Καρμπονάρα', 'σπαγγέτι|200|γρ;μπέικον ή πανσέτα|100|γρ;αυγά|3|τεμ;πεκορίνο|60|γρ;μαύρο πιπέρι', '', 'https://akispetretzikis.com/recipe/aythentikh-karmponara'),

  M('stirfry-akis', 'wok', 'Stir-fry με κοτόπουλο & noodles', 'φιλέτο μπούτι κοτόπουλο|250|γρ;αυγά|1|τεμ;καρότο|1|τεμ;μανιτάρια|100|γρ;πιπεριές|2|τεμ;noodles|150|γρ;κρεμμυδάκι φρέσκο|1|τεμ;αλεύρι;πάπρικα;σόγια;γλυκόξινη σάλτσα;κρέμα βαλσάμικο;ζάχαρη;σησαμέλαιο;σουσάμι', 'Για πιο γρήγορα, με κατεψυγμένα λαχανικά.', 'https://akispetretzikis.com/recipe/5472/stir-fry-me-kotopoylo'),
  M('xoirines', 'wok', 'Χοιρινές λωρίδες με μέλι-μουστάρδα', 'χοιρινές λωρίδες|300|γρ;πιπεριές|2|τεμ;κρεμμύδι|1|τεμ;ρύζι μπασμάτι|150|γρ;μέλι;μουστάρδα;ελαιόλαδο'),
  M('tiganito', 'wok', 'Τηγανητό ρύζι', 'ρύζι μπασμάτι|150|γρ;αυγά|2|τεμ;αρακάς|150|γρ;καρότο|1|τεμ;κρεμμυδάκι φρέσκο|2|τεμ;σόγια;ελαιόλαδο', 'Ιδανικό με ρύζι που περίσσεψε· τότε σβήσε το ρύζι από τη λίστα.', 'https://akispetretzikis.com/recipe/thganhto-ryzi'),
  M('garides', 'wok', 'Γαρίδες με σκόρδο & λεμόνι', 'γαρίδες|300|γρ;σπαγγέτι|200|γρ;σκόρδο|2|σκελίδες;λεμόνι|1|τεμ;μαϊντανός|0.5|ματσάκι;ελαιόλαδο', 'Με ζυμαρικό ή ρύζι.', 'https://akispetretzikis.com/recipe/makaronada-lemonath-me-garides'),

  M('fakes', 'legumes', 'Φακές σούπα', 'φακές|200|γρ;κρεμμύδι|1|τεμ;σκόρδο|2|σκελίδες;καρότο|1|τεμ;πελτές ντομάτας;δάφνη;ξύδι;πάπρικα;ελαιόλαδο', 'Κόλπο των Βάσκων: στο τέλος ρίξε σκόρδο σοταρισμένο σε ελαιόλαδο με πάπρικα.', 'https://cookout.skai.gr/articles/fakes-ta-mystika-ton-vaskon-pou-tis-kanoun-pentanostimes'),
  M('fakoryzo', 'legumes', 'Φακόρυζο', 'φακές|150|γρ;ρύζι|100|γρ;κρεμμύδι|2|τεμ;κύμινο;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/fakoryzo'),
  M('revithia', 'legumes', 'Ρεβίθια με λεμόνι & κύμινο', 'ρεβίθια βρασμένα|2|κονσέρβα;κρεμμύδι|1|τεμ;σκόρδο|1|σκελίδες;λεμόνι|1|τεμ;κύμινο;ελαιόλαδο', 'Κοκκινιστά στο τηγάνι ή σε σούπα.', 'https://akispetretzikis.com/recipe/revithada'),
  M('fasolada', 'legumes', 'Φασολάδα express', 'φασόλια βρασμένα|2|κονσέρβα;καρότο|2|τεμ;σέλερι|1|τεμ;κρεμμύδι|1|τεμ;τριμμένη ντομάτα|200|γρ;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/fasolada'),
  M('salata', 'legumes', 'Σαλάτα με μαυρομάτικα, τόνο & φέτα', 'μαυρομάτικα βρασμένα|1|κονσέρβα;τόνος|1|κονσέρβα;φέτα|100|γρ;κρεμμύδι|1|τεμ;ντοματίνια|150|γρ;άνηθος|0.5|ματσάκι;ξύδι;ελαιόλαδο', 'Γίνεται και με φακές.'),

  M('xoriatiki', 'eggs', 'Χωριάτικη ομελέτα με φέτα', 'αυγά|4|τεμ;φέτα|100|γρ;ντοματίνια|150|γρ;ρίγανη;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/ellhnikh-omeleta'),
  M('prasini', 'eggs', 'Πράσινη ομελέτα με σπανάκι & κασέρι', 'αυγά|4|τεμ;σπανάκι|200|γρ;κασέρι|80|γρ;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/afrath-omeleta-me-spanaki'),
  M('fritata', 'eggs', 'Φριτάτα φούρνου', 'αυγά|5|τεμ;πατάτες|300|γρ;αλλαντικό|80|γρ;κασέρι|60|γρ;ελαιόλαδο', 'Με ό,τι πατάτα ή αλλαντικό έμεινε.', 'https://akispetretzikis.com/recipe/fritata-me-patates-kai-feta'),
  M('kagianas', 'eggs', 'Στραπατσάδα (καγιανάς)', 'αυγά|4|τεμ;ντομάτα|3|τεμ;φέτα|100|γρ;ψωμί|4|φέτες;ρίγανη;ελαιόλαδο', '', 'https://akispetretzikis.com/recipe/kagiana-strapatsada'),

  M('mprizoles', 'oven', 'Χοιρινό με πατάτες κυδωνάτες', 'μπριζόλες λαιμού ή ψαρονέφρι|400|γρ;πατάτες|500|γρ;ρίγανη;ελαιόλαδο', 'Μπριζόλες λαιμού ή ψαρονέφρι.', 'https://akispetretzikis.com/recipe/choirines-mprizoles-me-patates-se-30-lepta'),
  M('mpoutakia', 'oven', 'Κοτόπουλο μαριναρισμένο με πάπρικα', 'μπουτάκια κοτόπουλου|600|γρ;λεμόνι|1|τεμ;πατάτες|400|γρ;πάπρικα;ελαιόλαδο', 'Μπουτάκια ή φιλέτο.'),
  M('mpiftekia', 'oven', 'Μπιφτέκια με λαχανικά', 'μπιφτέκια|4|τεμ;κολοκυθάκια|2|τεμ;πιπεριές|2|τεμ;ρίγανη;ελαιόλαδο', 'Νωπά ή κατεψυγμένα.', 'https://akispetretzikis.com/recipe/mpiftekia-galopoylas-me-psita-laxanika'),
  M('psari', 'oven', 'Ψάρι με μπρόκολο & λεμόνι', 'φιλέτο σολομού ή μπακαλιάρου|350|γρ;μπρόκολο|1|τεμ;λεμόνι|1|τεμ;ελαιόλαδο'),

  // From your links
  M('kima-patates', 'batch', 'Πατάτες με κιμά & τυριά στον φούρνο', 'κιμάς μοσχαρίσιος|375|γρ;πατάτες|500|γρ;κρεμμύδι|0.5|τεμ;πιπεριές|0.5|τεμ;σκόρδο|1|σκελίδες;φέτα|75|γρ;μοτσαρέλα|90|γρ;μαϊντανός|0.5|ματσάκι;πελτές ντομάτας;ρίγανη;θυμάρι;κανέλα & μπαχάρι;ελαιόλαδο', 'Σαν γρήγορος μουσακάς, χωρίς μπεσαμέλ.', 'https://www.iefimerida.gr/gastronomie/kima-patates-kai-tyri-basika-ylika-fagito-foyrno'),
  M('fasolia-pekorino', 'batch', 'Φασολάδα με κινέζικο λάχανο & πεκορίνο', 'λευκά φασόλια ξερά|250|γρ;μαραθόριζα|0.5|τεμ;κρεμμύδι|0.5|τεμ;σκόρδο|2.5|σκελίδες;κινέζικο λάχανο ή σέσκουλα|140|γρ;πεκορίνο|20|γρ;λεμόνι|0.5|τεμ;ψωμί|2|φέτες;θυμάρι;μπούκοβο;ελαιόλαδο', 'Περίπου 1½ ώρα βράσιμο, σχεδόν χωρίς δουλειά.', 'https://www.lifo.gr/blogs/nothing-days/pos-ta-fasolia-eginan-kreas-toy-ftohoy-kai-allaxan-tin-eyropi'),
  M('jikobah', 'batch', 'Jikobah: πικάντικο κορεάτικο κοτόπουλο', 'μπούτια κοτόπουλου|500|γρ;πατάτες|150|γρ;κρεμμύδι|0.5|τεμ;καρότο|0.5|τεμ;καυτερή πιπεριά|1|τεμ;κρεμμυδάκι φρέσκο|1|τεμ;σκόρδο|2|σκελίδες;τζίντζερ|0.5|τεμ;ρύζι|150|γρ;gochugaru;σόγια;ζάχαρη;σησαμέλαιο;σουσάμι', 'Καυτερό· με λιγότερο gochugaru γίνεται πιο ήπιο.'),
  M('gorgonzola', 'pasta', 'Ριγκατόνι με γκοργκοντζόλα & αχλάδι', 'ριγκατόνι|250|γρ;αχλάδι|2|τεμ;γκοργκοντζόλα|120|γρ;κρέμα γάλακτος|80|ml;βούτυρο|20|γρ;δενδρολίβανο|1|ματσάκι;κονιάκ;μαύρο πιπέρι', 'Έτοιμο σε 20′.', 'https://www.ow.gr/sintages/grigori-sintagi-gia-rigkatoni-me-gkorgkontzola-kai-axladi/'),
  M('jeyuk', 'wok', 'Jeyuk bokkeum: πικάντικο χοιρινό', 'χοιρινό σε λεπτές φέτες|300|γρ;κρεμμύδι|0.5|τεμ;πιπεριές|0.5|τεμ;κρεμμυδάκι φρέσκο|1|τεμ;σκόρδο|1|σκελίδες;τζίντζερ|0.5|τεμ;ρύζι|150|γρ;gochugaru;σόγια;ζάχαρη;σησαμέλαιο;σουσάμι', 'Θέλει 20′ μαρινάρισμα.'),
  M('bulgogi', 'wok', 'Bulgogi: κορεάτικο μαριναρισμένο μοσχάρι', 'μοσχάρι σε λεπτές φέτες|300|γρ;κρεμμύδι|0.5|τεμ;κρεμμυδάκι φρέσκο|2|τεμ;μήλο|0.5|τεμ;σκόρδο|2|σκελίδες;τζίντζερ|0.5|τεμ;ρύζι|150|γρ;σόγια;μέλι;σησαμέλαιο;μαύρο πιπέρι', 'Μαρινάρισέ το από το πρωί.'),
  M('chamchi-jjigae', 'legumes', 'Κορεάτικη σούπα με τόνο & πατάτα', 'τόνος|1|κονσέρβα;πατάτες|300|γρ;κρεμμύδι|0.5|τεμ;kimchi|50|γρ;σκόρδο|1|σκελίδες;κρεμμυδάκι φρέσκο|1|τεμ;gochujang;gochugaru;σόγια', 'Chamchi gamja jjigae. Περίπου 25′.'),
  M('sundubu', 'legumes', 'Sundubu jjigae: σούπα με μαλακό τόφου', 'τόφου μαλακό|1|πακέτο;κολοκυθάκια|1|τεμ;μανιτάρια|100|γρ;κρεμμύδι|0.5|τεμ;κρεμμυδάκι φρέσκο|2|τεμ;σκόρδο|2|σκελίδες;αυγά|2|τεμ;gochugaru;σόγια;σάλτσα ψαριού', 'Καυτερή και ζεστή, έτοιμη σε 20′.'),
  M('gyeran-mari', 'eggs', 'Gyeran-mari: ρολό ομελέτας', 'αυγά|6|τεμ;καρότο|0.5|τεμ;κρεμμυδάκι φρέσκο|1|τεμ;ρύζι|100|γρ;σόγια', 'Θέλει χαμηλή φωτιά και υπομονή.'),
  M('krousta-giaourti', 'oven', 'Κοτόπουλο με κρούστα γιαουρτιού', 'φιλέτο κοτόπουλο|300|γρ;γιαούρτι στραγγιστό|100|γρ;αυγά|0.5|τεμ;γραβιέρα light|25|γρ;πλιγούρι|200|γρ;ντοματίνια|150|γρ;κρεμμυδάκι φρέσκο|1|τεμ;δυόσμος|0.5|ματσάκι;ελαιόλαδο', 'Στο air fryer, με πλιγούρι στο πλάι.', 'https://akispetretzikis.com/recipe/8786/kotopoulo-me-krousta-sto-air-fryer'),
  M('ntomatopita', 'oven', 'Ντοματόπιτα με σφολιάτα & φέτα', 'σφολιάτα|0.5|πακέτο;ντομάτα|1.5|τεμ;φέτα|125|γρ;ρίγανη;ελαιόλαδο', 'Ψήνεται 20′.', 'https://www.iefimerida.gr/gastronomie/eykoli-ntomatopita-me-sfoliata-kai-feta'),
  M('kolokytha', 'comfort', 'Ριγκατόνι με ψητή κολοκύθα & μπλε τυρί', 'ριγκατόνι|200|γρ;κολοκύθα|300|γρ;κρεμμύδι|0.5|τεμ;σκόρδο|1|σκελίδες;κρέμα γάλακτος|30|ml;μπλε τυρί|75|γρ;παρμεζάνα|50|γρ;σπόροι (ηλιόσποροι ή κολοκυθόσποροι)|15|γρ;μπούκοβο;ελαιόλαδο', '35′.', 'https://www.ow.gr/sintages/fthinoporina-rigkatoni-me-psiti-kolokitha-ena-comfort-piato-me-xaraktira/'),
  M('ntomatoryzo', 'comfort', 'Ντοματόρυζο', 'ρύζι γλασέ|150|γρ;ντοματίνια|500|γρ;κρεμμύδι|0.5|τεμ;σκόρδο|0.5|σκελίδες;βασιλικός|0.5|ματσάκι;ζάχαρη;ελαιόλαδο', 'Νηστίσιμο· αλλιώς με κεφαλοτύρι από πάνω.', 'https://www.iefimerida.gr/gastronomie/eykoli-syntagi-ntomatoryzo-aromatiko-zoymero'),
  M('mac-cheese', 'comfort', 'Mac ’n’ cheese με ρεγκάτο & τσένταρ', 'κοφτό μακαρονάκι|200|γρ;γάλα|400|ml;ρεγκάτο|140|γρ;τσένταρ|25|γρ;βούτυρο|10|γρ;αλεύρι|10|γρ;θυμάρι φρέσκο;πάπρικα', '20-25′ στον φούρνο.', 'https://cookout.skai.gr/articles/mac-n-cheese-me-regkato-kai-tsentar'),
  M('pizza', 'comfort', 'Σπιτική πίτσα', 'αλεύρι|250|γρ;μαγιά ξηρή|0.5|πακέτο;τριμμένη ντομάτα|150|γρ;μοτσαρέλα|200|γρ;αλλαντικό|80|γρ;ζάχαρη;ρίγανη;ελαιόλαδο', 'Τα υλικά από πάνω είναι ενδεικτικά, άλλαξέ τα όπως σας αρέσει.', 'https://www.iefimerida.gr/gastronomie/syntagi-expres-ftiahnoyme-spitiki-zymi-gia-pitsa'),
  M('pizza-chicago', 'comfort', 'Πίτσα Σικάγο', 'αλεύρι|250|γρ;μαγιά ξηρή|0.5|πακέτο;βούτυρο|35|γρ;τριμμένη ντομάτα|200|γρ;μοτσαρέλα|200|γρ;παρμεζάνα|50|γρ;αλλαντικό|60|γρ;σκόρδο|0.5|σκελίδες;πελτές ντομάτας;ζάχαρη;ρίγανη;θυμάρι;ελαιόλαδο', 'Περίπου 1½ ώρα.', 'https://cookout.skai.gr/recipes/pitsa-sikago-chicago-style-pizza'),
  M('club', 'comfort', 'Club sandwich', 'ψωμί του τοστ|6|φέτες;βραστή γαλοπούλα ή κοτόπουλο|150|γρ;μπέικον ή πανσέτα|80|γρ;ντομάτα|1|τεμ;μαρούλι|0.5|τεμ;μαγιονέζα', 'Το link έχει 14 αμερικάνικα σάντουιτς για ιδέες. Οι ποσότητες είναι ενδεικτικές.', 'https://cookout.skai.gr/articles/14-diasima-amerikanika-santouits'),
  M('eli-bogrunde', 'comfort', 'Eli böğründe bun', '', 'Από το βίντεο. Λείπουν τα υλικά: δες το και συμπλήρωσέ τα από τα Φαγητά.', 'https://www.youtube.com/shorts/k51Cdx-QVTI'),
  M('gemistes-patates', 'comfort', 'Ψητές πατάτες με τσένταρ & μπέικον', 'πατάτες|600|γρ;μπέικον ή πανσέτα|80|γρ;τσένταρ|80|γρ;γιαούρτι στραγγιστό|80|γρ;κρεμμυδάκι φρέσκο|1|τεμ;ελαιόλαδο', 'Περίπου 1¼ ώρα στον φούρνο, σχεδόν χωρίς δουλειά.'),
  // Desserts: amounts for the whole batch
  M('mpiskotoglyko', 'sweet', 'Μπισκοτογλυκό ψυγείου', 'μπισκότα πτι μπερ|2|πακέτο;γάλα|1200|ml;άνθος αραβοσίτου βανίλια|2|πακέτο;κουβερτούρα|200|γρ;κρέμα γάλακτος|200|ml;βούτυρο|30|γρ;ζάχαρη;βανίλια', 'Χωρίς ψήσιμο, τουλάχιστον 4 ώρες στο ψυγείο.', 'https://www.alfavita.gr/koinonia/516906_mpiskotoglyko-psygeioy-poy-oloi-ftiahnoyn-xana-kai-xana'),
  M('nata', 'sweet', 'Pasteis de nata', 'αλεύρι|185|γρ;βούτυρο|120|γρ;γάλα|300|ml;αυγά|5|τεμ;λεμόνι|1|τεμ;ζάχαρη|130|γρ;κανέλα & μπαχάρι;βανίλια', '12 κομμάτια. Από τα αυγά θέλει μόνο τους κρόκους.', 'https://akispetretzikis.com/recipe/9811/pasteis-de-nata'),
];

// The same meals in the home's language. Categories, shelves and units are keys and stay Greek.
const TR = { en: EN, fr: FR, de: DE, es: ES, pt: PT, it: IT };
// eli-bogrunde exists only in the first home: it has no ingredients, and new homes don't need it.
const START = MEALS.filter(m => m.ingredients.length);
export const starters = (food, steps = {}) => START.map(m => {
  const own = steps[m.id] && { steps: steps[m.id] };
  if (!TR[food]) return { ...m, ...own };
  const [name, note = ''] = TR[food].meals[m.id].split('|');
  return { ...m, name, note, ingredients: m.ingredients.map(g => ({ ...g, name: TR[food].foods[g.name] })), ...own };
});
// The steps are downloaded only in the language that's needed.
export const stepsIn = food => import(`./steps-${TR[food] ? food : 'el'}.js`).then(m => m.default);
// Same meal as the one we put in? Name and ingredients are compared.
export const untouched = (m, a) => { const g = m?.ingredients || []; return !!m && m.name === a.name && g.length === a.ingredients.length && a.ingredients.every((x, i) => ['name', 'qty', 'unit', 'aisle'].every(k => (x[k] ?? null) === (g[i][k] ?? null))); };
export const knownFoods = food => !TR[food] ? KNOWN : Object.fromEntries(Object.entries(KNOWN).map(([n, a]) => [TR[food].foods[n], a]));
// The recipe language changed: starter meals that are still as we put them are translated. → [[id, change, how it was]]
// stepsFrom, stepsTo: the steps in the two languages. Steps you wrote or the AI read are left alone.
export function retell(meals, from, to, stepsFrom = {}, stepsTo = {}) {
  const next = Object.fromEntries(starters(to, stepsTo).map(m => [m.id, m]));
  return starters(from, stepsFrom).flatMap(a => {
    const m = meals[a.id]; if (!untouched(m, a) || m.steps && m.steps !== a.steps) return [];
    const b = next[a.id]; return [[m.id, { name: b.name, ingredients: b.ingredients, steps: b.steps || '', ...((m.note || '') === a.note && { note: b.note }) }, { name: m.name, ingredients: m.ingredients, note: m.note || '', steps: m.steps || '' }]];
  });
}
