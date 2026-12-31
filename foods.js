// Οι συνταγές κάθε σπιτιού γράφονται σε μία γλώσσα. Εδώ είναι ό,τι χρειάζεται για να αναγνωρίζονται υλικά που δεν είναι γραμμένα ελληνικά. Χωρίς DOM.
// ai: πώς ζητάμε τη γλώσσα από το AI. Τα υπόλοιπα πάνε στην αναζήτηση και στο κοινό ημερολόγιο.
export const FOOD_LANGS = {
  el: { name: 'Ελληνικά', ai: 'ελληνικά', recipe: 'συνταγή' },
  en: { name: 'English', ai: 'αγγλικά', recipe: 'recipe', left: 'Leftovers', cook: 'Cook it' },
  fr: { name: 'Français', ai: 'γαλλικά', recipe: 'recette', left: 'Restes', cook: 'Cuisiner' },
  de: { name: 'Deutsch', ai: 'γερμανικά', recipe: 'Rezept', left: 'Reste', cook: 'Kochen' },
  es: { name: 'Español', ai: 'ισπανικά (Ισπανίας)', recipe: 'receta', left: 'Sobras', cook: 'Cocinar' },
  pt: { name: 'Português', ai: 'πορτογαλικά (Πορτογαλίας)', recipe: 'receita', left: 'Sobras', cook: 'Cozinhar' },
  it: { name: 'Italiano', ai: 'ιταλικά', recipe: 'ricetta', left: 'Avanzi', cook: 'Cucina' },
};
export const foodOf = s => Object.hasOwn(FOOD_LANGS, s?.food || '') ? s.food : 'el';
// Για καινούργιο σπίτι: ελληνικά αν το κινητό τα ξέρει ή βρίσκεται στην Ελλάδα ή την Κύπρο, αλλιώς η γλώσσα του κινητού.
export function guessFood(langs = globalThis.navigator?.languages || [], zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const own = langs.map(l => l.slice(0, 2).toLowerCase());
  return own.includes('el') || /^(Europe\/Athens|Asia\/(Nicosia|Famagusta)|Europe\/Nicosia)$/.test(zone || '') ? 'el' : own.find(l => Object.hasOwn(FOOD_LANGS, l)) || 'en';
}

const low = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/ß/g, 'ss');
// Ελληνική λέξη → πώς γράφεται αλλού (αγγλικά, γαλλικά, γερμανικά, ισπανικά, πορτογαλικά, ιταλικά), χωρίς τόνους.
const WORDS = [
  ['γαρίδες', /shrimp|prawn|crevette|garnele|\bgambas?\b|langostino|camar(ao|oes)|gamber/],
  ['ψάρι', /(salmon|saumon|lachs|salmao|\bcod\b|cabillaud|kabeljau|bacal|merlu|pescad|poisson|\bpeixes?\b|truite|\bcolin\b|fisch|\bfish\b(?! sauce)|\bpesce\b)(?!sosse|sauce)/],
  ['τόνος', /\btuna|\bthon\b|thunfisch|\batun\b|\batum\b|\btonno/],
  ['κοτόπουλο', /chicken|poulet|hahnchen|huhn|\bpollo|frango|turkey|\bdinde|\bpute|\bpavo\b|\bperu\b|tacchino/],
  ['μπιφτέκια', /\bpatt(y|ies)\b|meatball|steaks? hach|boulette|frikadelle|bulette|hackballchen|hamburgues|hamburguer|albondiga|almondeg|polpett|\bhamburger\b/],
  ['λουκάνικο', /sausage|saucisse|wurst|salchich|longaniza|chorizo|chourico|linguica|salsicc|salsicha/],
  ['μπέικον', /bacon|poitrine fumee|lardon|\bspeck|pancett?a|tocino|toucinho|\bham\b|jambon|schinken|\bjamon|presunto|fiambre|prosciutto|charcut|cold cuts|aufschnitt/],
  ['μοσχάρι', /\bbeef|\bboeuf|\brind|ternera|\bvaca\b|bovin|manzo|vitell|\bveau\b|\bkalb|novilho/],
  ['κιμάς', /\bminced?\b|hackfleisch|\bhack\b|(viande|boeuf|porc) hach|carne (picada|molida)|macinat|ground (beef|pork|meat)/],
  ['χοιρινό', /\bpork|\bporc\b|schwein|cerdo|\bporco\b|maiale|suino/],
  ['αρνί', /\blamb|agneau|\blamm|cordero|borrego|cordeiro|agnello/],
  ['κολοκύθα', /(pumpkin(?! seed)|butternut|citrouille|courge(?!tte)|potimarron|potiron|kurbis(?!kern)|calabaza|abobora|zucca\b)/],
  ['αχλάδι', /\bpears?\b|\bpoires?\b|\bbirne|\bperas?\b|\bpere\b/],
  ['λεμόνι', /lemon|\bcitrons?\b|zitrone|\blimon(es|e|i)?\b|limao|limoes/],
  ['μπρόκολο', /broccol|brocoli|brokkoli|brocul|brocol/],
  ['ντομάτα', /tomat|pomodor/],
  ['αυγά', /\beggs?\b|\boeufs?\b|\beier\b|\bei\b|\bhuevos?\b|\bovos?\b|\buov[ao]\b/],
  ['πατάτες', /potato|pommes? de terre|kartoffel|\bpatat[ae]|\bbatatas?\b/],
  ['μανιτάρια', /mushroom|champi[gñn]|\bpilze?\b|\bsetas?\b|cogumelo|\bfungh/],
  ['ελιές', /\bolives\b|\bolive\b(?! oil)|\boliven\b|aceituna|azeitona/],
  ['πιπεριές', /bell pepper|\bpeppers\b|poivron|paprikaschote|(rote|gelbe|grune|bunte)n? paprika\b|\bpaprikas\b|pimientos?\b|\bpimentos\b|pimento (verde|vermelho)|peperon[ei]\b/],
  ['καρότο', /carrot|carotte|karotte|\bmohre|zanahoria|cenoura|\bcarot[ae]\b/],
  ['τυρί', /cheese|fromage|kase(\b|scheiben)|\bqueso|queijo|formaggio|\bfeta\b|tofu|mozzarell?a|halloumi|cheddar|comte\b|emmental|cantal\b|parmesa|parmigian|gouda|gorgonzola|pecorino|gruyere/],
  ['σπανάκι', /spinach|epinard|spinat|espinaca|espinafre|spinac/],
  ['φασολάκια', /green bean|haricots? verts?|grune bohnen|judias verdes|feijao.verde|fagiolini/],
  ['μαϊντανός', /parsley|persil|^salsa$|salsa (fresca|picada)|petersilie|perejil|salsinha|prezzemolo|\bdill\b|\baneth\b|eneldo|\bendro\b|aneto|basil|albahaca|manjericao|lettuce|laitue|kopfsalat|lechuga|alface|lattuga|\bleeks?\b|poireau|\blauch|\bporree|puerro|alho.frances|\bporr[oi]\b|celer|sellerie|\bapio\b|\baipo\b|sedano|cabbage|\bchou\b|kohl\b|repollo|\bcouve|cavolo|zucchin|courgette|curgete|\bhortela|calabacin|spring onion|scallion|\bmint\b|\bmenthe\b|\bminze\b/],
  ['κρεμμύδι', /\bonion|oignon|zwiebel|cebolla|cebola|cipoll/],
  ['σκόρδο', /garlic|\bail\b|knoblauch|\bajos?\b|\balho\b(?!.frances)|\baglio/],
  ['φακές', /lentil|linsen|lenteja|lentilha|lenticchi/],
  ['ρεβίθια', /chickpea|pois chiche|kichererbse|garbanzo|grao.de.bico|\bgrao\b|\bceci\b/],
  ['φασόλια', /\bbeans?\b|haricots?\b(?! vert)|bohnen|alubia|judias?\b(?! verde)|frijol|\bfeij(ao|oes)\b(?!.verde)|fagioli\b/],
  ['ρύζι', /\brice\b|\briz\b|reis\b|\barroz|\briso\b|risotto/],
  ['σοκολάτα', /chocol|schoko|ciocc|kuverture|couverture/], ['μπισκότα', /biscui|cookie|keks|galleta|bolacha|biscott/], ['πίτσα', /pizza/],
  ['ελαιόλαδο', /\boil\b|\bhuile|ol\b|aceite\b|azeite|\boleo\b|\bolio\b/], ['πιπέρι', /black pepper|\bpoivre\b|pfeffer\b|pimienta|pimenta\b(?!.da.jamaica)|\bpepe\b/],
  ['ζάχαρη', /sugar|\bsucre|zucker|azucar|acucar|zucchero/], ['ξύδι', /vinegar|vinaigre|essig\b|vinagre|\baceto/], ['ρίγανη', /oregan|origan|oregao/],
  ['κύμινο', /\bcumin|comino|cominho|kreuzkummel/], ['μουστάρδα', /mustard|moutarde|\bsenf|mostaza|mostarda|senape/], ['κανέλα', /cinnamon|cannell|\bzimt|canela/],
  ['θυμάρι', /\bthym|tomillo|tomilho|\btimo\b/], ['δάφνη', /bay lea|laurier|lorbeer|laurel|\blouro\b|alloro/], ['αλάτι', /\bsalt\b|\bsel\b|\bsalz\b|\bsal\b|\bsale\b/],
];
// «Zwiebeln und Kartoffeln» → «κρεμμύδι πατάτες». Κείμενο που έχει ελληνικά το καταλαβαίνουν ήδη οι ελληνικοί κανόνες.
// Σύνθετα που περιέχουν το όνομα άλλου υλικού. Φεύγουν πριν από τους κανόνες (χωρίς lookbehind, που δεν το ξέρουν παλιότερα iPhone).
const NOT = [
  ['ψάρι', /\b(sauce|sosse|salsa|molho) (de |di )?(poisson|peixe|pescado|pesce)|thunfisch/g], ['κολοκύθα', /\b(pipas|sementes|semi|graines) .{0,16}\b(de|di) \S+/g],
  ['ελαιόλαδο', /girassol/g], ['ελιές', /\bd.olive\b/g], ['φασόλια', /(green |grune )(beans?|bohnen)/g],
];
const seen = new Map();
export function greekFor(text) {
  if (seen.has(text)) return seen.get(text);
  const s = low(text), out = /[\u0370-\u03ff]/.test(s) ? '' : WORDS.filter(([k, re]) => re.test(NOT.reduce((x, [n, cut]) => n === k ? x.replace(cut, ' ') : x, s))).map(x => x[0]).join(' ');
  if (seen.size > 5000) seen.clear();
  seen.set(text, out); return out;
}
// Το κύριο υλικό για αναζήτηση σε site άλλης γλώσσας: αγγλικά, γαλλικά, γερμανικά, ισπανικά, πορτογαλικά, ιταλικά.
const KIND = Object.fromEntries(Object.entries({
  'μοσχάρι': 'beef,bœuf,Rindfleisch,ternera,vaca,manzo', 'κοτόπουλο': 'chicken,poulet,Hähnchen,pollo,frango,pollo', 'χοιρινό': 'pork,porc,Schweinefleisch,cerdo,porco,maiale',
  'λουκάνικο': 'sausage,saucisse,Wurst,salchicha,salsicha,salsiccia', 'κιμά': 'mince,viande hachée,Hackfleisch,carne picada,carne picada,macinato', 'ψάρι': 'fish,poisson,Fisch,pescado,peixe,pesce',
  'τόνο': 'tuna,thon,Thunfisch,atún,atum,tonno', 'γαρίδες': 'prawns,crevettes,Garnelen,gambas,camarão,gamberi', 'φακές': 'lentils,lentilles,Linsen,lentejas,lentilhas,lenticchie',
  'ρεβίθια': 'chickpeas,pois chiches,Kichererbsen,garbanzos,grão-de-bico,ceci', 'φασόλια': 'beans,haricots,Bohnen,alubias,feijão,fagioli', 'πίτσα': 'pizza,pizza,Pizza,pizza,pizza,pizza', 'πίτα': 'pie,tarte salée,Quiche,empanada,tarte salgada,torta salata',
  'noodles': 'noodles,nouilles,Nudeln,fideos,noodles,noodles', 'γιουβέτσι': 'orzo,orzo,Orzo,orzo,orzo,orzo', 'ρύζι': 'rice,riz,Reis,arroz,arroz,riso', 'πατάτες': 'potatoes,pommes de terre,Kartoffeln,patatas,batatas,patate',
  'λεμονάτο': 'lemon,citron,Zitrone,limón,limão,limone', 'κοκκινιστό': 'tomato sauce,sauce tomate,Tomatensoße,salsa de tomate,molho de tomate,salsa di pomodoro', 'μπισκότα': 'biscuits,biscuits,Kekse,galletas,bolachas,biscotti', 'σοκολάτα': 'chocolate,chocolat,Schokolade,chocolate,chocolate,cioccolato',
}).map(([k, v]) => [k, v.split(',')]));
export const kindWord = (k, food) => food === 'el' ? k : KIND[k]?.[Object.keys(FOOD_LANGS).indexOf(food) - 1] || '';
