// Αρχικές πηγές. Αντιγράφονται στη βάση την πρώτη φορά· μετά τις διαχειρίζεστε από τις Ρυθμίσεις.
// Ανά κατηγορία: «τίτλος | διαδρομή στο site».
const list = (domain, text) => {
  let c = ''; const out = [];
  for (const line of text.trim().split('\n').map(s => s.trim())) {
    if (line.startsWith('#')) { c = line.slice(1); continue; }
    const [t, p] = line.split('|'); out.push({ t: t.trim(), u: `https://${domain}/${p.trim()}`, c });
  }
  return out;
};
// Links που άλλαξαν ή δεν υπάρχουν πια (''), για όσους έχουν ήδη τα παλιά στη βάση τους.
export const MOVED = {
};
export const SOURCES = [
  { id: 'gastronomos', name: 'Γαστρονόμος', domain: 'gastronomos.gr', on: true, at: 1, recipes: [] },
  { id: 'akis', name: 'Άκης Πετρετζίκης', domain: 'akispetretzikis.com', on: true, at: 2, recipes: list('akispetretzikis.com', `
#batch
Μοσχαράκι κοκκινιστό|el/categories/kreas/moschari-kokkinisto
Γιουβέτσι χοιρινό|recipe/8538/giouvetsi-choirino
Μοσχαράκι γιουβέτσι στην κατσαρόλα|recipe/4362/moscharaki-gioyvetsi-sthn-katsarola
Μοσχάρι λεμονάτο|el/categories/kreas/moschari-lemonato
Γιουβέτσι στη χύτρα ταχύτητας|recipe/4662/gioyvetsi-sth-chytra
Μοσχαράκι κοκκινιστό σε 15 λεπτά|recipe/8464/moscharaki-kokkinisto-se-15-lepta
Μοσχαράκι κοκκινιστό με δαμάσκηνα|recipe/moscharaki-kokkinisto-me-damaskhna
Χοιρινό λεμονάτο|el/categories/kreas/choirino-lemonato
Μοσχαράκι λεμονάτο με αρακά|recipe/7996/moscharaki-lemonato-me-araka
#pasta
Μακαρόνια με κιμά κοτόπουλου σε 1 σκεύος|recipe/8305/makaronia-me-kima-kotopoulou-se-ena-skevos
Μακαρονάδα light με κοτόπουλο και μπρόκολο|recipe/makaronada-light-me-kotopoylo-mprokolo
Ριγκατόνι Alfredo με κοτόπουλο|recipe/7990/rigatoni-alfredo-me-kotopoulo
Μακαρονάδα με τόνο στον φούρνο|recipe/makaronada-me-tono-ston-foyrno
Παστιτσομακαρονάδα με κιμά|recipe/9374/pastitsomakaronada
#wok
Τηγανητό ρύζι|recipe/thganhto-ryzi
Noodles με θαλασσινά|recipe/noodles-me-thalassina
Τηγανητό ρύζι με γαρίδες|recipe/6741/thganhto-ryzi-me-garides
Τηγανητό ρύζι με γαρίδες στο air fryer|recipe/8164/thganhto-ryzi-me-garides-sto-air-fryer
Noodles με χοιρινό|recipe/8277/noodles-me-choirino
Τηγανητό ρύζι με κοτόπουλο και γαρίδες|recipe/4091/thganhto-ryzi-me-kotopoylo-kai-garides
Χοιρινή τηγανιά με ρύζι και λαχανικά|recipe/7476/choirinh-thgania-me-ryzi-kai-lachanika
Τηγανητό βοδινό σατάι με noodles|recipe/thganhto-vodino-satay-me-noodles
Φτερούγες κοτόπουλου με noodles stir fry|recipe/9247/fterouges-kotopoulou-me-noodles-stir-fry
#legumes
Οσπριάδα σούπα|recipe/ospriada-soupa
Ρεβιθάδα|el/categories/ospria/revithada
Φακές σούπα|el/categories/soypes/fakes-soypa
Ρεβιθάδα στη χύτρα ταχύτητας|el/categories/ospria/revithada-sth-chytra-tachythtas
Vegan σούπα κόκκινης φακής|recipe/vegan-soypa-kokkinhs-fakhs
Φασολάδα με λουκάνικα|el/categories/ospria/fasolada-me-loykanika
Ρεβίθια στον φούρνο|el/categories/ospria/revithia-ston-foyrno
#eggs
Ιταλική ομελέτα με κολοκυθάκια και δυόσμο|el/categories/snak-santoyits/italikh-omeleta-me-kolokythakia-kai-dyosmo-frittata
Καγιανάς (στραπατσάδα)|el/categories/snak-santoyits/kagiana-strapatsada
Ομελέτα|recipe/2618/omeleta
Ομελέτα με σπαράγγια|recipe/6384/omeleta-me-sparagia
#oven
Μπιφτέκια κοτόπουλο|recipe/2988/mpiftekia-kotopoylo
Μπιφτέκια με πατάτες στον φούρνο|recipe/2159/mpiftekia-sto-foyrno-me-patates
Κοτόπουλο με πατάτες στον φούρνο|recipe/kotopoulo-me-patates-ston-fourno
Μπιφτέκια κοτόπουλου με πιπεριές Φλωρίνης|recipe/mpiftekia-kotopoyloy-me-piperies-flwrinis
Σολομός με πατάτες στον φούρνο|el/categories/thalassina-psaria/solomos-me-patates-ston-foyrno
Κοτόπουλο με ψητά λαχανικά και φέτα|recipe/7040/kotopoylo-me-psita-laxanika-kai-feta
Κοτόπουλο με γλυκοπατάτες στον φούρνο|recipe/5678/kotopoylo-me-glykopatates-ston-foyrno
Τα μπιφτέκια της μαμάς|recipe/6261/ta-mpiftekia-ths-mamas
Ολόκληρο κοτόπουλο στο air fryer|recipe/olokliro-kotopoulo-sto-air-fryer
Sesame chicken: κοτόπουλο με σουσάμι στο air fryer|recipe/8324/sesame-chicken-sto-air-fryer
Buttermilk chicken fingers: κοτόπουλο στο air fryer|recipe/8138/buttermilk-chicken-fingers-sto-air-fryer
Χοιρινές μπριζόλες με πατάτες στο air fryer|recipe/8769/choirines-mprizoles-me-patates-sto-air-fryer
Μπακαλιάρος στο air fryer με σκορδαλιά|recipe/8946/mpakaliaros-sto-air-fryer-me-skordalia
Γύρος χοιρινός στο air fryer|recipe/gyros-choirinos-sto-air-fryer
BBQ ribs: χοιρινά παϊδάκια στο air fryer|recipe/8210/bbq-ribs-sto-air-fryer
Γλυκόξινες χοιρινές μπριζόλες στον φούρνο|recipe/4373/glykoxines-choirines-mprizoles-ston-foyrno
Χοιρινά μπριζολάκια BBQ στον φούρνο|recipe/7576/choirina-mprizolakia-bbq-ston-fourno
#comfort
Εύκολη πίτσα|recipe/3164/eykolh-pitsa
Ανάποδη πίτσα|recipe/anapodh-pitsa
Πίτσα express|el/categories/snak-santoyits/pitsa-express
Τυρόπιτα|recipe/tyropita
Ζαμπονοτυρόπιτα|recipe/zamponotyropita
Τυρόπιτα με 4 τυριά|el/categories/almyres-pites-tartes/tyropita-me-4-tyria
Χωριάτικη στριφτή τυρόπιτα|el/categories/almyres-pites-tartes/chwriatikh-strifth-tyropita
Mac 'n' cheese light|el/categories/zymarika/mac-n-cheese-light
#sweet
Σοκολατένιο γλυκό ψυγείου|recipe/sokolatenio-gliko-psigiou
Γλυκό ψυγείου με μπισκότα σε 10′|recipe/4251/sokolatenio-glykisma-se-10
Γλυκό ψυγείου λάιμ|recipe/gluko-psigiou-lime-carlota-de-limon
Semifreddo τιραμισού|recipe/semifreddo-tiramisoy
Banoffee με σοκολάτα|recipe/695/banoffee-me-sokolata
Γλυκό ψυγείου με 5 υλικά|recipe/7249/glyko-psygeiou-me-5-ulika`) },
  { id: 'argiro', name: 'Αργυρώ Μπαρμπαρίγου', domain: 'argiro.gr', on: true, at: 3, recipes: list('www.argiro.gr', `
#batch
Πατατάτο: μοσχάρι με πατάτες|recipe/kukladitiko-patatato/
Σούπα μοσχάρι με λαχανικά|recipe/moschari-soupa-lachanika/
Μοσχάρι με φασολάκια|recipe/fasolakia-me-moschari-kokkinisto/
Χοιρινό λεμονάτο με ρύζι|recipe/choirino-lemonato/
Μοσχάρι κοκκινιστό με μακαρόνια στον φούρνο|recipe/moschari-kokkinisto-me-makaronia-sto-fourno/
Χοιρινό κοκκινιστό της γιαγιάς|recipe/choirino-kokkinisto-tis-giagias/
#pasta
Μακαρόνια με κιμά κοτόπουλο|recipe/makaronia-me-kima-kotopoulo/
Μακαρονάδα με τόνο|recipe/makaronada-me-tono/
Μακαρόνια με τόνο και κόκκινη σάλτσα|recipe/makaronia-tono-kokkini-saltsa/
Μακαρόνια με κιμά σόγιας|recipe/makaronia-me-kima-sogias/
Ταλιατέλες με κοτόπουλο|recipe/taliateles-me-kotopoulo-kai-pikantiki-krema-laxanikon/
Στριφτάρια με κοτόπουλο|recipe/striftaria-me-kotopoulo/
Μακαρόνια με κιμά, μελιτζάνα και γιαούρτι|recipe/makaronada-me-kima-melitzana-kai-giaourti/
Μακαρόνια με ρεβίθια και τόνο|recipe/makaronada-me-tono-kai-rebithia/
#wok
Νουντλς με γαρίδες|recipe/nountls-garides-noodles/
Ρύζι στο τηγάνι|recipe/tiganito-ruzi/
Fried rice με γαρίδες|recipe/fried-rice-me-garides/
Τηγανητό ρύζι με κοτόπουλο και γαρίδες|recipe/tiganito-ruzi-me-kotopoulo-garides-kai-kalokairina-laxanika/
Γαρίδες με ρύζι|recipe/garides-me-ryzi/
Κινέζικο ρύζι με χοιρινό|recipe/kineziko-ruzi-sote/
Γαρίδες τηγανητές|recipe/garides-tiganites/
Ριζότο με γαρίδες|recipe/rizoto-me-garides/
#legumes
Σούπα με κόκκινες φακές|recipe/soupa-me-kokkines-fakes/
Βελουτέ φακής με καπνιστό σκουμπρί|recipe/beloute-fakis-me-kapnisto-skoumpri-kai-kremmudia/
Ρεβίθια και φακές με μελιτζάνες στη γάστρα|recipe/rebuthia-kai-fakes-me-melitzanes-sti-gastra/
Φασολάδα άσπρη|recipe/fasolada-aspri-anoiksiatiki/
Ρεβίθια σούπα με ντομάτα|recipe/revythia-soupa-me-ntomata/
#eggs
Ομελέτα|recipe/omeleta/
Φριτάτα|recipe/fritata/
Ομελέτα με πατάτες|recipe/omeleta-me-patates/
Ομελέτα με σπαράγγια|recipe/omeleta-me-sparangia/
Ισπανική ομελέτα|recipe/ispaniki-omeleta/
Ομελέτα φούρνου με πατάτες|recipe/omeleta-fournou-me-patates/
Εύκολη ομελέτα φούρνου (ιταλική στράτα)|recipe/efkoli-omeleta-fournou/
Ομελέτα φούρνου με λαχανικά|recipe/omeleta-fournou-me-lachanika/
Ομελέτα στο air fryer|recipe/omeleta-sto-air-fryer/
#oven
Σνίτσελ κοτόπουλο στον φούρνο ή στο τηγάνι|recipe/snitsel-kotopoulo-sto-fourno-sto-tigani/
Κεφτεδάκια κοτόπουλο|recipe/keftedakia-kotopoulo/
Σολομός στον φούρνο με πατάτες|recipe/solomos-sto-fourno-patates/
Κοτόπουλο με γλυκοπατάτες στον φούρνο|recipe/kotopoulo-me-glikopatates-sto-fourno/
Παϊδάκια κοτόπουλο|recipe/paidakia-kotopoulo/
Ρολό με κιμά κοτόπουλο|recipe/rolo-kimas-kotopoulo/
Φτερούγες κοτόπουλο στον φούρνο|recipe/fterouges-kotopoulo-glukoksini-saltsa/
Κοτόπουλο με λαχανικά στον φούρνο|recipe/kotopoulo-me-lachanika-sto-fourno/
Χοιρινά μπριζολάκια στο air fryer|recipe/xoirina-brizolakia-sto-air-fryer/
Fish sticks: ψάρι στο air fryer|recipe/fish-sticks/
Χοιρινές μπριζόλες στον φούρνο με πατάτες|recipe/choirines-mprizoles-sto-fourno-patates/
Μπριζόλες με ρύζι στον φούρνο|recipe/brizoles-me-rizi-sto-fourno/
Μπριάμ στο air fryer|recipe/briam-sto-air-fryer/
Μπακαλιάρος στον φούρνο|recipe/mpakaliaros-sto-fourno/
#comfort
Καλτσόνε πίτσα|recipe/pitsa-kaltsone/
Εύκολη πίτσα για παιδιά|recipe/efkoli-pitsa-gia-paidia/
Οικογενειακή πίτσα|recipe/oikogeneiaki-pitsa/
Πίτσα πεπερόνι|recipe/pitsa-peperoni/
Πίτσα με μπέικον και αυγό|recipe/pitsa-me-mpeikon-kai-avgo/
Πίτα-πίτσα Μακεδονίας|recipe/pita-pitsa-makedonias/
Πίτσα με λουκάνικο|recipe/pitsa-pita-me-xoriatika-loukanika/
Πίτσα με σαλάμι και φέτα|recipe/pitsa-me-salami-kai-feta/
#sweet
Μπισκοτογλυκό ψυγείου|recipe/mpiskotogluko-psigeiou/
Γλυκό ψυγείου εύκολο με μπισκότα|recipe/glyko-psugeiou-eukolo-me-mpiskota/
Γρήγορο γλυκό ψυγείου|recipe/to-grigoro-gluko-tis-efis/
Τούρτα ψυγείου|recipe/tourta-psygeiou/
Μαρκίζ σοκολάτας με μπισκότα|recipe/markiz-sokolatas-me-mpiskota/
Cheesecake nutella|recipe/cheesecake-nutella/`) },
];
