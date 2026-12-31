// Αρχικές πηγές. Αντιγράφονται στη βάση την πρώτη φορά· μετά τις διαχειρίζεστε από τις Ρυθμίσεις.
// Ανά κατηγορία: «τίτλος | διαδρομή στο site». Αστεράκι = γρήγορη, περίπου έως 30 λεπτά. Εκτίμηση από το είδος του φαγητού, όπου δεν το γράφει το site.
export const list = (domain, text) => {
  let c = ''; const out = [];
  for (const line of text.trim().split('\n').map(s => s.trim())) {
    if (line.startsWith('#')) { c = line.slice(1); continue; }
    const [t, p] = line.replace(/^\*/, '').split('|'); out.push({ t: t.trim(), u: /^https:/.test(p) ? p.trim() : `https://${domain}/${p.trim()}`, c, ...(line[0] === '*' && { q: true }) });
  }
  return out;
};
// Στη βάση κάθε σπιτιού μπαίνει μόνο η πηγή, χωρίς τη λίστα: αυτή έρχεται πάντα από εδώ (alternatives.js, upToDate).
export const bare = () => SOURCES.map(x => ({ ...x, recipes: [] }));
export const SOURCES = [
  { id: 'gastronomos', name: 'Γαστρονόμος', domain: 'gastronomos.gr', on: true, at: 1, recipes: [] },
  { id: 'akis', name: 'Άκης Πετρετζίκης', domain: 'akispetretzikis.com', on: true, at: 2, recipes: list('akispetretzikis.com', `
#batch
Γιουβέτσι με γαρίδες|recipe/5971/gioyvetsi-me-garides
Κοκκινιστό χοιρινό με δαμάσκηνα|recipe/kokkinisto-choirino-me-damaskhna
Μοσχαράκι μπουργκινιόν με κάστανα|recipe/moscharaki-mpoyrgkinion-me-kastana
Μοσχάρι στιφάδο στη χύτρα ταχύτητας|recipe/9523/moschari-stifado-sth-chytra-tachythtas
Χοιρινό με δαμάσκηνα|recipe/choirino-me-damaskhna
Κοκκινιστό κοτόπουλο με τραχανότο|recipe/kokkinisto-kotopoulo-me-trachanoto
Αρνίσια κεφτεδάκια κοκκινιστά|el/categories/kreas/arnisia-keftedakia-kokkinista
Κοτόπουλο φρικασέ με σπανάκι|el/categories/kotopoylo-galopoyla/kotopoylo-frikase-me-spanaki
Μπεκρή μεζέ|recipe/5755/mpekrh-meze
Γιουβέτσι θαλασσινών|recipe/4888/gioyvetsi-thalassinwn
Χοιρινό φρικασέ στη χύτρα ταχύτητας|recipe/7120/choirino-frikase-sth-chytra-tachythtas
Μοσχαράκι με πετιμέζι|recipe/moschari-me-petimezi-kai-zymarika
Γιουβέτσι κοτόπουλο|recipe/gioyvetsi-kotopoylo
Λεμονάτο κοτόπουλο γιουβέτσι|recipe/lemonato-kotopoulo-giouvetsi
Κοτόπουλο κοκκινιστό|el/categories/kotopoylo-galopoyla/kotopoylo-kokkinisto
Κοτόπουλο κατσαρόλας με χορταρικά|el/categories/kotopoylo-galopoyla/kotopoylo-katsarolas-me-chortarika
Γιουβέτσι με κιμά στην κατσαρόλα|recipe/8270/giouvetsi-me-kima-sthn-katsarola
Γεμιστά|recipe/608/gemista
Σουτζουκάκια|el/categories/kreas/soytzoykakia
Μοσχαράκι κοκκινιστό|el/categories/kreas/moschari-kokkinisto
Γιουβέτσι χοιρινό|recipe/8538/giouvetsi-choirino
Μοσχαράκι γιουβέτσι στην κατσαρόλα|recipe/4362/moscharaki-gioyvetsi-sthn-katsarola
Μοσχάρι λεμονάτο|el/categories/kreas/moschari-lemonato
Γιουβέτσι στη χύτρα ταχύτητας|recipe/4662/gioyvetsi-sth-chytra
*Μοσχαράκι κοκκινιστό σε 15 λεπτά|recipe/8464/moscharaki-kokkinisto-se-15-lepta
Μοσχαράκι κοκκινιστό με δαμάσκηνα|recipe/moscharaki-kokkinisto-me-damaskhna
Χοιρινό λεμονάτο|el/categories/kreas/choirino-lemonato
Μοσχαράκι λεμονάτο με αρακά|recipe/7996/moscharaki-lemonato-me-araka
#pasta
*Σπαγγέτι ολικής με γαρίδες και κολοκυθάκια|recipe/3764/spaggeti-olikhs-me-garides-kai-kolokythakia
*Νηστίσιμη γαριδομακαρονάδα|recipe/nhstisimh-garidomakaronada
*Γαριδομακαρονάδα με γαρίδες σαγανάκι|recipe/garidomakaronada-me-garides-saganaki
*Παπαρδέλες με κοτόπουλο αλά κρεμ|recipe/3204/papardeles-me-kotopoylo-ala-krem
*Healthy πένες με κοτόπουλο (High protein)|recipe/4438/healthy-penes-me-kotopoylo-high-protein
*Πένες με κιμά κοτόπουλου|recipe/5592/penes-me-kima-kotopoyloy
*Πένες με κοτόπουλο και τυρί cottage|recipe/7721/penes-me-kotopoulo-kai-tyri-cottage
*Πένες με γαρίδες αλά κρεμ|recipe/5952/penes-me-garides-ala-krem
*Κριθαράκι ολικής με ντομάτα και βασιλικό|el/categories/zymarika/kritharaki-olikhs-me-ntomata-kai-vasiliko
*Νιόκι με σάλτσα γιαουρτιού, κατσικίσιο τυρί και σπανάκι|recipe/nioki-me-saltsa-giaourtiou-katsikisio-tyri-kai-spanaki
*Νιόκι με κοτόπουλο, λευκή σάλτσα και λάδι τρούφας|recipe/8917/nioki-me-kotopoulo-leukh-saltsa-kai-ladi-troufas
*Νιόκι από τυρί ρικότα, ντοματίνια και βασιλικό|recipe/nioki-apo-tyri-rikota-ntomatinia-kai-vasiliko
Νιόκι με ρικότα και ελαφριά σάλτσα ντομάτας|el/categories/zymarika/nioki-me-rikota-kai-elafria-saltsa-ntomatas
*Νιόκι ρικότας|recipe/nioki-rikotas
*Μακαρονοσαλάτα με πέστο δυόσμου και καπνιστό τόνο|recipe/8811/makaronosalata-me-pesto-dyosmou-kai-kapnisto-tono
*High protein μακαρονοσαλάτα|recipe/8557/high-protein-makaronosalata
*Μακαρονοσαλάτα με ζαμπόν|recipe/makaronosalata-me-zampon
*Τονοσαλάτα με ζυμαρικά ολικής αλέσεως|recipe/3867/tonosalata-me-zymarika-olikhs-alesews
*Μακαρονάδα με καπνιστό τόνο και κόκκινη σάλτσα|recipe/7539/makaronanda-me-kapnisto-tono-kai-kokkinh-saltsa
*Μακαρονοσαλάτα με καραμελωμένα μανιτάρια και χαλούμι|recipe/9460/makaronosalata-me-karamelwmena-manitaria-kai-chaloumi
*Καλοκαιρινή χωριάτικη μακαρονοσαλάτα|recipe/4024/kalokairinh-chwriatikh-makaronada
*Λιγκουίνι με πέστο βασιλικού και αβοκάντο|recipe/ligkouini-me-pesto-vasilikou-kai-avocado
*Λιγκουίνι με πέστο μπρόκολου|recipe/3037/ligkoyini-me-pesto-mprokoloy
*Λιγκουίνι ολικής με πέστο αβοκάντο|recipe/5415/ligkoyini-olikhs-me-pesto-avokanto
*Λιγκουίνι με πέστο καρυδιού|el/categories/zymarika/ligkoyini-me-pesto-karydioy
*Λιγκουίνι με πέστο αβοκάντο|el/categories/zymarika/ligkoyini-me-pesto-avokanto
*Λιγκουίνι με καλαμαράκια|recipe/ligkoyini-me-kalamarakia
Ριγκατόνι με μελιτζάνα|recipe/248/rigkatoni-me-melitzana
*Ριγκατόνι με τόνο και λιαστές ντομάτες στον φούρνο|el/categories/zymarika/rigkatoni-me-tono-kai-liastes-ntomates-sto-foyrno
*Ταλιατέλες με σολομό|recipe/5565/taliateles-me-solomo
*Αυθεντική καρμπονάρα|el/categories/zymarika/aythentikh-karmponara
*Καρμπονάρα|el/categories/zymarika/karmponara
*Καρμπονάρα στο τηγάνι σε 10 λεπτά|recipe/7523/karbonara-sto-thgani-se-10-lepta
*Ζυμαρικά με τόνο, κάππαρη και πορτοκάλι|recipe/zymarika-me-tono-kapparh-kai-portokali
Ζυμαρικά αλά πολίτα με κοτόπουλο|recipe/zymarika-ala-polita-me-kotopoulo
*Ζυμαρικά με μανιτάρια και σπανάκι|recipe/zymarika-me-manitaria-kai-spanaki
*Amatriciana|recipe/amatriciana
*Ζυμαρικά με μανιτάρια και λάδι τρούφας|recipe/zymarika-me-manitaria-kai-ladi-troufas
Νηστίσιμη μακαρονάδα ρατατούι|recipe/5865/nhstisimh-makaronada-ratatoyi
*Μακαρονάδα με σάλτσα μανιταριών|recipe/3912/makaronada-me-saltsa-manitariwn
*Μακαρονάδα τσουχτή|recipe/8105/makaronada-tsouchth
*Μακαρονάδα καπονάτα με κολοκύθια|recipe/3160/makaronada-kaponata-me-kolokythia
*Φαρφάλες με κοτόπουλο αλά κρεμ|el/categories/zymarika/farfales-me-kotopoylo-ala-krem
*Σπαγγέτι με σολομό και τσίπουρο|recipe/4180/spaggeti-me-solomo-kai-tsipoyro
Μπολονέζ|el/categories/zymarika/makaronia-me-kima
*Μακαρονάδα με κιμά από λουκάνικο|recipe/5590/makaronada-me-kima-apo-loykaniko
*Μακαρονάδα cacio e pepe|recipe/4463/makaronada-cacio-e-pepe
*Σπαγγέτι Alfredo|el/categories/zymarika/spaggeti-alfredo
*Σπαγγέτι aglio e olio|recipe/1788/spaggeti-aglio-e-olio
*Σπαγγέτι από κολοκυθάκια με πέστο|el/categories/lachanika/spaggeti-apo-kolokythakia-me-pesto
*Τορτελίνι mac 'n' cheese με 4 τυριά|recipe/5223/tortelinia-mac-n-cheese-me-4-tyria
*Τορτελίνι ολικής με κολοκυθάκια, λεμόνι και κοτόπουλο|recipe/tortelini-olikhs-me-kolokithakia-lemoni-kai-kotopoulo
*Μακαρονοσαλάτα με κοτόπουλο και dressing γιαουρτιού|recipe/makaronosalata-me-kotopoulo-kai-dressing-giaourtiou
*Healthy μακαρονοσαλάτα με πέστο πιπεριάς (high protein)|recipe/6842/healthy-makaronosalata-me-pesto-piperias-high-protein
*Σαλάτα με ζυμαρικά και κοτόπουλο|recipe/1790/salata-me-zymarika-kai-kotopoylo
*Μακαρονάδα με πικάντικο λουκάνικο|recipe/8153/makaronada-me-pikantiko-loukaniko
*Μακαρονάδα σπετζοφάι|recipe/7422/makaronada-spentzofai
*Mac 'n' cheese με μπέικον στο τηγάνι|recipe/mac-n-cheese-me-mpeikon-sto-thgani
*Χωριάτικη μακαρονάδα με φασολάκια|el/categories/zymarika/chwriatikh-makaronada-me-fasolakia
*Μακαρόνια με κουνουπίδι και κόκκινη σάλτσα με λουκάνικο|recipe/1227/makaronia-me-koynoypidi-kai-kokkinh-saltsa-me-loykaniko-chwriatiko-kaytero
*Σπαγγέτι με κολοκυθάκι και ανθότυρο|recipe/6806/spaghetti-me-kolokythaki-kai-anthotyro
*Σπαγγέτι με κολοκυθάκια και σπανάκι|recipe/3525/spaggeti-me-kolokythakia-kai-spanaki
*Healthy shakshuka με πένες (high protein)|el/categories/zymarika/healthy-shakshuka-me-penes-high-protein
*Πλεξούδες αρακά με σάλτσα ντομάτας, άνηθο και φέτα|recipe/9396/plexoudes-araka-me-saltsa-ntomatas-anhtho-kai-feta
*Ζυμαρικά με κιμά θαλασσινών|recipe/8435/zymarika-me-kima-thalassinwn
Αστακομακαρονάδα με λευκή σάλτσα|el/categories/zymarika/astakomakaronada-me-leykh-saltsa
*Πικάντικη γαριδομακαρονάδα|recipe/6100/pikantikh-garidomakaronada
*Σπαγγέτι με σπανάκι με πέστο χαρουπιού|recipe/5972/spaggeti-me-spanaki-me-pesto-charoypioy
*Healthy mac 'n' cheese|recipe/8371/healthy-mac-n-cheese
*Mac 'n' cheese με τυρί κρέμα|recipe/7752/mac-n-cheese-me-tyri-krema
*Εύκολο mac 'n' cheese|recipe/5429/eykolo-mac-n-cheese
*Μακαρονάδα με σάλτσα λαχανικών|recipe/makaronada-me-saltsa-lachanikwn
*Σκιουφιχτά μακαρόνια με τόνο|recipe/sioyfichta-makaronia-me-tono-alonnhsoy
*Σπαγγέτι με μπρόκολο με κοτόπουλο αλά κρεμ|recipe/6878/spaghetti-me-mprokolo-me-kotopoulo-ala-krem
*Πένες με τόνο|recipe/3310
*Πένες τρικολόρε με τόνο|recipe/4317/penes-trikolore-me-tono-2
*Πένες με τόνο, curry και δάφνη|recipe/4309/penes-me-tono-curry-kai-dafnh
*Pizza pasta|recipe/pizza-pasta
*Σαλάτα ζυμαρικών με πέστο από φιστίκι Αιγίνης|recipe/4090/krya-salata-me-zymarika-kai-saltsa-pesto
*Light ζυμαρικά με κοτόπουλο, ντομάτα και μοτσαρέλα|recipe/8321/light-zymarika-me-kotopoulo-kai-motsarela
*Ζυμαρικά alfredo με γαλοπούλα|recipe/8598/zymarika-alfredo-me-galopoula
*Σπαγγέτι με μύδια στο τηγάνι|recipe/spaggeti-me-mydia-sto-thgani
*Γαριδομακαρονάδα με ντομάτα και κρέμα γάλακτος|recipe/7367/garidomakaronada-me-ntomata-kai-krema-galaktos
*Γαριδομακαρονάδα|recipe/2480/garidomakaronada
*Γαριδομακαρονάδα σε 1 σκεύος|recipe/8179/garidomakaronada-se-1-skevos
*Σπαγγέτι ολικής με σάλτσα ντομάτας|recipe/6090/spaggeti-olikhs-me-saltsa-ntomatas
*Healthy σπαγγέτι με σάλτσα ροδιού (high protein)|recipe/6166/healthy-spaggeti-me-saltsa-rodioy-high-protein
*Κριθαράκι ολικής, υγιεινό και εύκολο|el/categories/zymarika/kritharaki-olikhs-ygieino-kai-eykolo
*Κρύα σαλάτα με ζυμαρικά|recipe/3667/krya-salata-me-zymarika
*Light μακαρονοσαλάτα με λαχανικά|recipe/light-makaronosalata-me-lachanika
*Μακαρονοσαλάτα|recipe/5434/makaronosalata
*Λιγκουίνι με σπανάκι και τηγανητά αυγά|recipe/5427/ligkoyini-me-spanaki-kai-thganhta-avga
*Σκιουφιχτά καρμπονάρα με βασιλομανίταρα|recipe/5746/skioyfichta-karmponara-me-vasilomanitara
*Πέννες με λαχανικά και τυρί γκοργκοντζόλα|el/categories/zymarika/pennes-me-lachanika-kai-tyri-gkorgkontzola
*Μακαρονάδα ολικής με πέστο αβοκάντο|recipe/3911/makaronada-olikhs-me-pesto-avokanto
*Vegan spaghetti Alfredo|recipe/4273/vegan-spaghetti-alfredo
*Creamy steak pasta|recipe/6133/creamy-steak-pasta
*Fagottini με γαρίδες και σάλτσα καρύδας|recipe/8907/fagottini-me-garides-kai-saltsa-karudas
*Ζυμαρικά με τυρί κρέμα και καπνιστό σολομό|recipe/9653/zymarika-me-tyri-krema-kai-kapnisto-solomo
*Πένες ολικής με σολομό στο wok|el/categories/zymarika-2/penes-olikhs-me-solomo-sto-wok
Πένες ολικής με σολομό και μπρόκολο|recipe/8465/penes-olikhs-me-solomo-kai-mprokolo
*Μακαρόνια με καπνιστό σολομό|el/categories/zymarika/makaronia-me-kapnisto-solwmo
*Πένες με βότκα και σολομό|el/categories/zymarika/penes-me-votka-kai-solomo
*Healthy πένες με σολομό|recipe/4431/healthy-penes-me-solomo-high-protein
*Ζυμαρικά ολικής αλέσεως με σολομό|el/categories/zymarika/zymarika-olikhs-alesews-me-solwmo
*Υγιεινός σολομός με πένες|el/categories/zymarika/ygieinos-solomos-me-penes
*Φαρφάλες με τόνο και βότκα|el/categories/zymarika/farfales-me-tono-kai-votka
*Πένες αραμπιάτα|recipe/520/penes-arampiata
*Σπαγγέτι πουτανέσκα|recipe/spaggeti-poytaneska
*Σπαγγέτι πουτανέσκα σε 10 λεπτά|el/categories/zymarika-2/spaggeti-poytaneska-se-10-lepta
*Πουτανέσκα με ταλιατέλες|el/categories/zymarika/poytaneska-me-taliateles
Σπαγγέτι με μελιτζάνα και σάλτσα ντομάτας (αλά Νόρμα)|recipe/617/spaggeti-ala-norma
Σπαγγέτι Ναπολιτάνα με ψητά ντοματίνια|recipe/7232/spaggeti-napolitana-me-pshta-ntomatinia
*Σπαγγέτι με σάλτσα λαχανικών και γκρεμολάτα μαϊντανού|el/categories/zymarika/spaggeti-me-saltsa-lachanikwn-kai-gkremolata-maintanoy
Τορτελίνι με τυρί στον φούρνο|recipe/4708/tortelinia-me-tyri-ston-foyrno
Ριγκατόνι μπολονέζ|recipe/7211/rigkatoni-mpolonez
Σουφλέ ζυμαρικών|recipe/soufle-zymarikwn
*Μακαρονοσαλάτα Caesar|recipe/makaronosalata-caesar
Ελληνική μακαρονάδα με θαλασσινά|recipe/5890/ellhnikh-makaronada-me-thalassina
*Μακαρόνια με κιμά σόγιας|recipe/makaronia-me-kima-sogias
*Πένες primavera|recipe/5439/penes-primavera
*Ελληνική καρμπονάρα|el/categories/zymarika/ellhnikh-karmponara
*Σπαγγέτι με πέστο αλά Τζενοβέζε|recipe/9391/spaggeti-me-pesto-alla-genovese
*Μακαρονάδα με 4 τυριά|recipe/makaronada-me-4-tyria
*Σπαγγέτι ολικής με πέστο από κέιλ|el/categories/zymarika-2/spaggeti-olikhs-me-pesto-apo-kale
*Μακαρονάδα λεμονάτη με γαρίδες|recipe/4019/makaronada-lemonath-me-garides
*Γαριδομακαρονάδα με λευκή σάλτσα|recipe/6602/garidomakaronada-me-leuki-saltsa
*Λιγκουίνι με γαρίδες και σάλτσα καρύδας|recipe/5888/ligkoyini-me-garides-kai-saltsa-karydas
*Λιγκουίνι με γαρίδες, λάιμ και σπαράγγια|recipe/3993/ligkoyini-me-garides-laim-kai-sparaggia
*Healthy μακαρονάδα με γαρίδες|recipe/4727/healthy-makaronada-me-garides-high-protein
*Χωριάτικη μακαρονάδα με λουκάνικο|recipe/3558/xwriatikh-makaronada
*Ελληνική μακαρονάδα με λουκάνικο και μελιτζάνα|recipe/4061/ellhnikh-makaronada
*Σκιουφιχτά με χοιρινό ψαρονέφρι και τυρί κρέμα|recipe/8076/skioufichta-me-choirino-psaronefri-kai-tyri-krema
Λαζάνια με κιμά|el/categories/zymarika/lazania-me-kima
*Μακαρόνια με κιμά κοτόπουλου σε 1 σκεύος|recipe/8305/makaronia-me-kima-kotopoulou-se-ena-skevos
*Μακαρονάδα light με κοτόπουλο και μπρόκολο|recipe/makaronada-light-me-kotopoylo-mprokolo
*Ριγκατόνι Alfredo με κοτόπουλο|recipe/7990/rigatoni-alfredo-me-kotopoulo
Μακαρονάδα με τόνο στον φούρνο|recipe/makaronada-me-tono-ston-foyrno
Παστιτσομακαρονάδα με κιμά|recipe/9374/pastitsomakaronada
#wok
*Τηγανιά κοτόπουλο αλά κρεμ|recipe/thgania-kotopoulo-ala-krem
*Ριζότο μανιταριών|recipe/175
*Κριθαρότο με σπανάκι και φέτα|recipe/169/kritharoto-me-spanaki-kai-feta
*Κριθαρότο με καλαμαράκια και σπανάκι|el/categories/ryzi-amp-patates/kritharoto-me-kalamarakia-kai-spanaki
*Κριθαρότο με καλαμαράκια|el/categories/zymarika/kritharoto-me-kalamarakia
*Κριθαρότο cacio e pepe|recipe/9333/kritharoto-cacio-e-pepe
*Noodles με αυγό ποσέ|recipe/4222/noodles-me-aygo-pose
*Noodles με κοτόπουλο και λαχανικά|el/categories/kotopoylo-galopoyla/noodles-me-kotopoylo-kai-lachanika
*Stir fry λαχανικών με καστανό ρύζι|el/categories/ryzi-amp-patates/stir-fry-lachanikwn-me-kastano-ryzi
*Ριζότο καρμπονάρα|recipe/6280/rizoto-carbonara
*Κινέζικο ρύζι με λαχανικά|recipe/3639/kineziko-ryzi-me-lachanika
*Κοτόπουλο με κουσκούς|recipe/kotopoulo-me-kouskous
*Γλυκόξινο κοτόπουλο με κουσκούς και σάλτσα μάνγκο|recipe/7705/glukoxino-kotopoulo-me-kouskous-kai-saltsa-mango
*Ριζότο με γαρίδες (Μιλανέζε)|recipe/171/rizoto-milaneze
Ριζότο κολοκύθας|recipe/4348/rizoto-kolokythas
*Ριζότο λαχανικών (Νηστίσιμο)|recipe/1513/rizoto-lachanikwn-nhstisimo
Κριθαράκι με γαρίδες και κρόκο Κοζάνης|recipe/7622/kritharaki-me-garides-kai-kroko-kozanhs
*Ταϊλανδέζικο Pad Thai|el/categories/zymarika/tailandeziko-pad-thai
*Noodles με γαρίδες και μπρόκολο|recipe/4644/noodles-me-garides-kai-mprokolo
*Poke bowl με τόνο|recipe/6151/poke-bowl-me-tono
*Poke bowl με φρέσκο τόνο|recipe/4801/poke-bowl-me-fresko-tono
*Κινόα με μανιτάρια και λαχανάκια Βρυξελλών|recipe/kinoa-me-manitaria-kai-lachanakia-vryxellwn
*Μεξικάνικη κινόα|recipe/3716/mexikanikh-kinoa
*Ριζότο με σπαράγγια|recipe/172/rizoto-me-sparaggia
*Ριζότο αλ λιμόνε|recipe/2672/rizoto-me-lemoni
*Ριζότο με ντοματίνια|recipe/170/rizoto-me-ntomatinia
*Καλοκαιρινό ριζότο|el/categories/ryzi-amp-patates/kalokairino-rizoto
*Κουσκούς με τζίντζερ και φουντούκια|recipe/3111/koyskoys-me-tzintzer-kai-foyntoykia
*Κριθαράκι με καπνιστό τόνο|recipe/6331/kritharaki-me-kapnisto-tono
*Κοτόπουλο με σάλτσα μουστάρδα-μέλι|recipe/kotopoylo-me-saltsa-moystarda-meli
*Σνίτσελ κοτόπουλο|recipe/5141/klasiko-snitsel-kotopoylo
Σνίτσελ αλά κρεμ με πατάτες τηγανητές|recipe/7740/snitsel-ala-krem-me-patates-thganhtes
*Κλασικό σνίτσελ|recipe/5076/klasiko-snitsel
*Χοιρινό σνίτσελ πανέ με κανταΐφι|recipe/9065/choirino-snitsel-pane-me-kantaifi
*Κεφτεδάκια γαλοπούλας|recipe/4650/keftedakia-galopoylas
Κεφτεδάκια με σάλτσα ντομάτας|el/categories/kreas/keftedakia-me-saltsa-ntomatas
*Γεμιστά κεφτεδάκια κοτόπουλο|el/categories/kotopoylo-galopoyla/gemista-keftedakia-kotopoylo
*Γεμιστά μπιφτέκια κοτόπουλου|recipe/7558/gemista-mpiftekia-kotopoulou
*Μοσχαρίσιο ribeye|recipe/9592/moscharisio-ribeye
*Μοσχαρίσια μπριζόλα με σος hollandaise|recipe/moscharisia-mprizola-me-sws-hollandaise
*Μοσχαρίσιο ribeye με γλυκόξινη σάλτσα|recipe/5033/moscharisio-ribeye-me-glykoxinh-saltsa
*Μοσχαρίσιο steak με λαχανικά|recipe/3243/moschari-me-lachanika
*Μοσχαρίσια μπριζόλα με πικάντικη σάλτσα|el/categories/saltses-marinades/mosxarisia-mprizola-me-pikantiki-saltsa
*Μοσχαρίσιες μπριζόλες με γλάσο σόγιας|recipe/1376/moscharisies-mprizoles-me-glaso-sogias
*Γαρίδες με καστανό ρύζι|recipe/kastano-ryzi-me-garides
*Καραμελωμένος σολομός|recipe/karamelwmenos-solomos
*Σολομός με σπανάκι|recipe/solomos-me-spanaki
*Σολομός με αβοκάντο και γκρέιπφρουτ|recipe/5193/solomos-me-avokanto-kai-gkreipfroyt
*Τσιπούρα με σάλτσα λεμονιού και κουσκούς|recipe/9079/tsipoura-me-saltsa-lemoniou-kai-kouskous
*Λαβράκι με σπανάκι|recipe/4096/lavraki-me-spanaki
*Λαβράκι με beurre blanc|recipe/4402/lavraki-me-beurre-blanc
*Λαβράκι με χόρτα και αυγολέμονο|recipe/9817/lavraki-me-chorta-kai-avgolemono
*Χοιρινές μπριζόλες με σάλτσα τσιμιτσούρι και φράουλες|recipe/7260/choirines-mprizoles-me-saltsa-tsimitsouri-kai-fraoules
Χοιρινά μπριζολάκια με σάλτσα βουτύρου|recipe/8755/choirina-mprizolakia-me-saltsa-vouturou
*Μεξικάνικες χοιρινές μπριζόλες με σάλτσα αβοκάντο|recipe/3996/mexikanikes-choirines-mprizoles-me-saltsa-avokanto
*Χοιρινές μπριζόλες προβενσάλ με καυτερό μπρόκολο|recipe/2081/choirines-mprizoles-provensal-me-kaytero-mprokolo
*Χοιρινό με σάλτσα μουστάρδας|recipe/5044/choirino-me-saltsa-moystardas
*Μπριζόλα με γρήγορη σάλτσα μήλου|recipe/4635/mprizola-me-grhgorh-saltsa-mhloy
*Γρήγορο χοιρινό με δαμάσκηνα και πουρέ παστινάκι|recipe/grhgoro-xoirino-me-damaskina-kai-poure-pastinaki
*Stir fry με κοτόπουλο|recipe/5472/stir-fry-me-kotopoylo
*Ψάρι πανέ με sauce tartar|el/categories/thalassina-psaria/tragano-fileto-psarioy
*Μπακαλιάρος με κρούστα και σαλάτα με κολοκυθάκια|recipe/5960/mpakaliaros-se-kroysta-kai-salata-me-kolokythakia
*Κοτόπουλο αλά κρεμ|el/categories/kotopoylo-galopoyla/kotopoylo-ala-krem
*Κοτόπουλο με μανιτάρια και φασολάκια|recipe/3503/kotopoylo-me-manitaria-kai-fasolakia
*Κοτόπουλο με μανιτάρια και μαυροδάφνη|el/categories/kotopoylo-galopoyla/kotopoylo-me-manitaria-kai-mayrodafnh
*Κοτόπουλο αλά κρεμ με 4 υλικά|recipe/5562/kotopoylo-ala-krem-me-4-ylika
*Χτένια με βούτυρο και λεμόνι|recipe/4934/chtenia-me-voytyro-kai-lemoni
*Μοσχαράκι Στρογγανόφ|el/categories/kreas/moscharaki-strogganof
*Μοσχαρίσιο συκώτι στο τηγάνι|recipe/4971/moscharisio-sykwti-sto-thgani
*Pepper steak|recipe/pepper-steak
*Ταλιάτα τόνου με σάλτσα ρόδι|recipe/4422/taliata-tonoy-me-saltsa-rodi
*Καλαμαράκια τηγανητά|recipe/kalamarakia-thganhta
*Καλαμαράκια τηγανιά|recipe/kalamarakia-thgania
*Καλαμαράκια τηγανητά με πικάντικη σάλτσα|recipe/4193/kalamarakia-thganhta-me-pikantikh-saltsa
*Κοτομπουκιές|el/categories/kotopoylo-galopoyla/kotompoykies
*Πικάντικο κοτόπουλο|el/categories/kotopoylo-galopoyla/pikantiko-kotopoylo
*Τηγανιά με κιμά και ρύζι|recipe/5464/thgania-me-kima-kai-ryzi
*Ψάρι πανέ με παρμεζάνα|recipe/5784/psari-pane-me-parmezana
*Γλώσσα μενιέρ με πουρέ αρακά|recipe/3604/glwssa-menier-me-poyre-araka
*Ψαροκροκέτες|el/categories/thalassina-psaria/psarokroketes
*Μύδια αχνιστά|recipe/3917/mydia-achnista
*Τηγανιά με λουκάνικα και φασόλια|recipe/8789/thgania-me-loukanika-kai-fasolia
*Γλυκόξινο κοτόπουλο|recipe/5474/glykoxino-kotopoylo
*Σολομός με κάρι|recipe/solomos-me-kari
*Σολομός σοτέ με σπανάκι και ντοματίνια|el/categories/thalassina-psaria/solomos-sote-me-spanaki-kai-ntomatinia
*Πικάντικες γαρίδες με καρύδα και κουρκουμά|recipe/4758/pikantikes-garides-me-karyda-kai-koyrkoyma
*Γαρίδες τεμπούρα|recipe/3031/garides-tempoyra
*Μοσχαρίσιο φιλέτο σοτέ με σάλτσα Bearnaise|recipe/5758/moscharisio-fileto-sote-me-saltsa-bearnaise
*Μοσχάρι φιλέτο με σάλτσα εσπεριδοειδών|el/categories/kreas/moschari-fileto-me-saltsa-esperidoeidwn
*Αρνίσια παϊδάκια με φιστίκια Αιγίνης|recipe/arnisia-paidakia-me-fistikia-aiginhs
*Γαύρος τηγανητός|el/categories/thalassina-psaria/gayros-thganitos-me-myrwdika
*Γλυκόξινο χοιρινό με λαχανικά|el/categories/kreas/glykoxino-choirino-me-lachanika
*Χοιρινά μπριζολάκια|recipe/choirina-mprizolakia
*Σολομός σε σάλτσα από βούτυρο ghee|el/categories/thalassina-psaria/solomos-se-saltsa-apo-voytyro-ghee
*Μοσχαρίσιο συκώτι με μέλι και μουστάρδα|recipe/8656/moscharisio-sukwti-me-meli-kai-moustarda
*Ινδικό κοτόπουλο κόρμα|el/categories/kotopoylo-galopoyla/indiko-kotopoylo-korma
*Κοτόπουλο με κόκκινο κάρι|recipe/8407/kotopoulo-me-kokkino-kari
*Κοτόπουλο με πράσινο κάρι|recipe/6743/kotopoylo-me-prasino-kari
*Κοτόπουλο πανέ με ινδοκάρυδο|recipe/3486/kotopoylo-pane-me-indokarydo
*Κεφτεδάκια με σάλτσα μουστάρδας|recipe/184/keftedakia-me-saltsa-moystardas
*Μπιφτέκια αλά κρεμ|recipe/mpiftekia-ala-crem
*Μπιφτέκια λαχανικών|recipe/mpiftekia-lachanikwn
*Μπιφτέκια γαλοπούλας|recipe/mpiftekia-galopoylas
*Κολοκυθοκεφτέδες της ταβέρνας|recipe/9076/kolokythokeftedes-ths-tavernas
*Κεφτεδάκια λαχανικών|recipe/3240/keftedakia-lachanikwn
*Poke bowl με ταρτάρ σολομού|recipe/7320/poke-bowl-me-tartar-solomou
*Poke bowl με καβούρι|recipe/4802/poke-bowl-me-kavoyri
*Ντοματοκεφτέδες|recipe/2149/ntomatokeftedes
*Γρήγορος γύρος κοτόπουλο|recipe/2684/grhgoros-gyros-kotopoylo
*Χοιρινό με πιπεριές και φέτα|recipe/9164/xoirino-me-piperies-kai-feta
*Χοιρινό με γλυκόξινη σάλτσα|recipe/choirino-me-glykoxinh-saltsa
*Μπακαλιάρος πανέ|el/categories/thalassina-psaria/mpakaliaros-pane
*Γρήγορος μπακαλιάρος σκορδαλιά|el/categories/thalassina-psaria/grhgoros-mpakaliaros-me-skordalia
*Φιλέτα μπακαλιάρου σε αρωματική κόκκινη σάλτσα|el/categories/thalassina-kai-psaria/fileta-mpakaliaroy-se-arwmatikh-kokkinh-saltsa
*Σολομός σοτέ με σάλτσα σύκο|recipe/solomos-sote-me-saltsa-syko
Ριζότο με θαλασσινά|recipe/2805/rizoto-me-thalassina
*Κριθαρότο με μανιτάρια|recipe/5743/kritharoto-me-manitaria
*Κριθαρότο σε 15 λεπτά|el/categories/ryzi-amp-patates/kritharoto-se-15-lepta
*Εύκολο ριζότο μανιταριών|recipe/8977/efkolo-rizoto-manitariwn
Ριζότο με μανιτάρια και μπέικον|el/categories/ryzi-amp-patates/rizoto-me-manitaria-kai-mpeikon
Ριζότο με κοτόπουλο και μανιτάρια|recipe/9177/rizoto-me-kotopoylo-kai-manitaria
*Σαλάτα με noodles, κοτόπουλο και σάλτσα τεριγιάκι|recipe/salata-me-noodles-kotopoulo-kai-saltsa-terigiaki
*Κολοκυθοκεφτέδες|el/categories/lachanika/kolokythokeftedes
*Γαρίδες βουτύρου σοτέ με σκόρδο και μυρωδικά|recipe/2896/garides-voytyroy-sote-me-skordo-kai-myrwdika
Γαρίδες μπιριάνι|recipe/5967/garides-mpiriani
*Γαριδοκεφτέδες|recipe/8504/garidokeftedes
*Τηγανητό ρύζι από κουνουπίδι|el/categories/ryzi-amp-patates/thganhto-ryzi-apo-koynoypidi
*Γαρίδες σαγανάκι|el/categories/thalassina-psaria/garides-saganaki-2
*Γλυκόξινη τηγανιά κοτόπουλου|recipe/3526/glykoxinh-thgania-kotopoyloy
*Κοτόπουλο κάρι με ρύζι σε 15 λεπτά|recipe/kotopoylo-kari-me-ryzi-se-15-lepta
*Τηγανιά κοτόπουλο|recipe/3357/thgania-kotopoylo
*Τηγανητό ρύζι με κοτόπουλο|recipe/6069/thganhto-ryzi-me-kotopoylo
*Κοτόπουλο αλά κρεμ στο τηγάνι|recipe/7481/kotopoulo-ala-krem-sto-thgani
*Τηγανιά με κοτόπουλο, πατάτες και αυγά|el/categories/kotopoylo-galopoyla/thgania-me-kotopoulo-patates-kai-avga
*Noodles με λαχανικά|el/categories/zymarika/noodles-me-lachanika
*Noodles με κοτόπουλο|el/categories/kotopoylo-galopoyla/noodles-me-kotopoylo
Noodles με μοσχάρι sriracha|el/categories/kreas/noodles-me-moschari-sriracha
*Γλυκόξινα χοιρινά φιλετάκια|recipe/glykoxina-choirina-filetakia
*Κοτόπουλο στο τηγάνι με βούτυρο ghee|el/categories/kotopoylo-galopoyla/kotopoylo-sto-thgani-me-voytyro-ghee
*Γιορτινή τηγανιά κοτόπουλο|recipe/8675/giortinh-thgania-kotopoulo
*Κοτόπουλο με κάρι|el/categories/kotopoylo-galopoyla/kotopoylo-me-kary
*Τηγανητό ρύζι|recipe/thganhto-ryzi
*Noodles με θαλασσινά|recipe/noodles-me-thalassina
*Τηγανητό ρύζι με γαρίδες|recipe/6741/thganhto-ryzi-me-garides
*Τηγανητό ρύζι με γαρίδες στο air fryer|recipe/8164/thganhto-ryzi-me-garides-sto-air-fryer
*Noodles με χοιρινό|recipe/8277/noodles-me-choirino
*Τηγανητό ρύζι με κοτόπουλο και γαρίδες|recipe/4091/thganhto-ryzi-me-kotopoylo-kai-garides
*Χοιρινή τηγανιά με ρύζι και λαχανικά|recipe/7476/choirinh-thgania-me-ryzi-kai-lachanika
*Τηγανητό βοδινό σατάι με noodles|recipe/thganhto-vodino-satay-me-noodles
Φτερούγες κοτόπουλου με noodles stir fry|recipe/9247/fterouges-kotopoulou-me-noodles-stir-fry
#legumes
*Ramen με κοτόπουλο|recipe/4135/ramen-me-kotopoylo
Σούπα λαχανικών με σολομό|recipe/soypa-lachanikwn-me-solomo
Σούπα θαλασσινών με λαχανικά|recipe/4423/soypa-thalassinwn-me-laxanika
*Chili con tuna|recipe/6864/chili-con-tuna
*Σαλάτα με φακές και αυγά|recipe/2728/salata-me-fakes-kai-ayga
*Σαλάτα με τρίχρωμες φακές και παντζάρια|recipe/3469/salata-me-trichrwmes-fakes-kai-pantzaria
*Βελουτέ σούπα με φασόλια|recipe/5718/veloyte-soypa-me-fasolia
*Εύκολη σούπα βελουτέ λαχανικών με στικς αραβικής πίτας|recipe/9405/efkolh-soupa-veloute-lachanikwn-me-stiks-aravikhs-pitas
*Βελουτέ σούπα με μπρόκολο|recipe/5096/veloyte-soypa-me-mprokolo
*Εύκολη κοτόσουπα στη χύτρα ταχύτητας|recipe/7805/efkoli-kotosoupa-sth-chytra-tachythtas
*Κοτόσουπα με κοτόπουλο leftover|recipe/5483/kotosoypa-xwris-ryzi
*Εξωτική σούπα με κοτόπουλο|recipe/5986/exwtikh-soypa-me-kotopoylo
*Σαλάτα με αβοκάντο και φασόλια|recipe/salata-me-avokanto-kai-fasolia
*Ντοματόσουπα με φασόλια|recipe/ntomatosoypa-me-fasolia
*Σαλάτα με φασόλια και χόρτα|el/categories/salates/salata-me-fasolia-kai-chorta
Σαλάτα με μαυρομάτικα φασόλια|el/categories/salates-2/salata-me-mayromatika-fasolia
*Γλυκόξινη σαλάτα με φασόλια|el/categories/salates/glykoxinh-salata-me-fasolia
*Τραχανάς σούπα|recipe/7046/trahanas-soypa
*Σούπα λαχανικών βελουτέ|el/categories/soypes/soypa-lachanikwn-veloyte-2
Κολοκυθόσουπα με σελινόριζα και άγρια μανιτάρια|recipe/6268/kolokythosoypa-me-selinoriza-kai-agria-manitaria
Βελουτέ σούπα με κολοκυθάκια και ροκφόρ|recipe/2522/veloyte-soypa-me-kolokythakia-kai-rokfor
Τσίλι κον κάρνε|recipe/4242/tsili-kon-karne
*Γρήγορο τσίλι κον κάρνε|recipe/grhgoro-tsili-kon-karne
Παραδοσιακά φαλάφελ|recipe/6671/paradosiaka-falafel
*Σαλάτα με φακές, τόνο και ρύζι|recipe/1301/salata-me-fakes-tono-kai-ryzi
*Σαλάτα με ρεβίθια|recipe/4138/salata-me-revithia
*Φακοσαλάτα με τόνο|recipe/5716/fakosalata-me-tono
*Σαλάτα με φακές και κινόα|recipe/salata-me-fakes-kai-kinoa
*Σαλάτα Waldorf με ρεβίθια|recipe/salata-waldorf-me-revithia
*Φακόρυζο|el/categories/ospria/fakoryzo
Οσπριάδα σούπα|recipe/ospriada-soupa
Ρεβιθάδα|el/categories/ospria/revithada
Φακές σούπα|el/categories/soypes/fakes-soypa
Ρεβιθάδα στη χύτρα ταχύτητας|el/categories/ospria/revithada-sth-chytra-tachythtas
Vegan σούπα κόκκινης φακής|recipe/vegan-soypa-kokkinhs-fakhs
Φασολάδα με λουκάνικα|el/categories/ospria/fasolada-me-loykanika
Ρεβίθια στον φούρνο|el/categories/ospria/revithia-ston-foyrno
#eggs
*Wrap με ομελέτα και λαχανικά|recipe/9266/wrap-me-omeleta-kai-lachanika
*Sandwich με ομελέτα|recipe/4592/sandwich-me-omeleta
*Ομελέτα sandwich|el/categories/snak-santoyits/omeleta-santoyits
*Japanese omelette|recipe/5798/japanese-omelette
*Αυγά ποσέ σε πικάντικη σάλτσα ντομάτας|recipe/1185/ayga-pose-se-pikantikh-saltsa-ntomatas
*Scrambled eggs με κουρκουμά|el/categories/snak-santoyits/scrambled-eggs-me-koyrkoyma
*Αλμυρό σουφλέ στην κούπα|recipe/almyro-soyfle-sthn-koypa
*Αλμυρά pancakes|recipe/7237/almyra-pancakes
*Το πρωινό του Άκη|recipe/4847/to-prwino-toy-akh
*Αυγά με πατάτες και λουκάνικα|recipe/4030/ayga-me-patates-kai-loykanika
*Γρήγορα λουκάνικα με αυγά και πατάτες|recipe/grhgora-loukanika-me-avga-kai-patates
*Πατάτες νταρφίν με αυγά|recipe/4353/patates-ntarfin-me-ayga
*Καγιανάς με λουκάνικο|recipe/5016/kagianas-me-loykaniko
*High protein ομελέτα wrap|recipe/9793/high-protein-omeleta-wrap
*Μπρουσκέτες με αυγό, σπανάκι και πιπεριά Φλωρίνης|recipe/2872/mproysketes-me-aygo
*Αυγά scrambled με σολομό|recipe/1425/ayga-scrambled-me-solomo
*Αυγά benedict|recipe/3136/ayga-benedict
*Μεσογειακά αυγά Benedict|recipe/6762/mesogeiaka-eggs-benedict
*Eggs Benedict σε 30 λεπτά|el/categories/snak-santoyits/eggs-benedict-se-30-lepta
*Κρέπες|recipe/212/krepes
*Scrambled eggs με σπαράγγια|el/categories/snak-santoyits/scrambled-eggs-me-sparaggia
*Αλμυρά pancakes με σπανάκι|recipe/pancakes-me-spanaki
*Φρουτάλια με κολοκυθοκορφάδες και λουκάνικο|el/categories/snak-santoyits/froytalia-me-kolokythokorfades-kai-loykaniko
*Αβοκάντο τοστ με αυγά scrambled|recipe/4605/avokanto-tost-me-ayga-scrambled
*Αυγά με μπέικον, τσιπς πατάτας και κρέμα παρμεζάνας|recipe/avga-me-mpeikon-tsips-patatas-kai-krema-parmezanas
*Αβοκάντο τοστ|recipe/6030/avokanto-tost
*Ελληνικά scrambled eggs|recipe/3635/ellhnika-scrambled-eggs
*Αυγόφετες sandwich|recipe/5684/avgofetes-sandwich
*Pancakes πατάτας με αυγά και μπέικον|el/categories/ryzi-amp-patates/pancakes-me-patates
*Αυγόφετες|recipe/2234/aygofetes
*Shakshuka: αυγά σε σάλτσα ντομάτας|el/categories/snak-santoyits/shakshuka
*Shakshuka με ζυμαρικά|recipe/shakshuka-me-zymarika
*Τυλιχτή ομελέτα με τυρί και γαλοπούλα|recipe/tylichth-omeleta-me-tyri-kai-galopoyla
*Τιριτιτίμ: ομελέτα με κολοκυθάκια|recipe/tirititim-kolokythakia-omeleta
*Αφράτη ομελέτα|recipe/afrath-omeleta
*Wrap με ομελέτα|recipe/wrap-me-omeleta
*Ομελέτα φούρνου με τυριά|el/categories/snak-santoyits/omeleta-foyrnoy-me-tyria
Φριτάτα με πατάτες, μανιτάρια και κατσικίσιο τυρί|recipe/6780/frittata-me-patates-manitaria-kai-katsikisio-tyri
*Ιταλική ομελέτα με κολοκυθάκια και δυόσμο|el/categories/snak-santoyits/italikh-omeleta-me-kolokythakia-kai-dyosmo-frittata
*Καγιανάς (στραπατσάδα)|el/categories/snak-santoyits/kagiana-strapatsada
*Ομελέτα|recipe/2618/omeleta
*Ομελέτα με σπαράγγια|recipe/6384/omeleta-me-sparagia
#oven
Κριθαράκι με φακές και φέτα|recipe/kritharaki-me-fakes-kai-feta
Σουφλέ ζυμαρικών με λαχανικά και κασέρι|recipe/soufle-zymarikwn-me-lachanika-kai-kaseri
*Σολομός με λαχανικά στο air fryer και πλιγούρι|recipe/solomos-me-lachanika-sto-air-fryer-kai-pligouri
Μακαρονόπιτα|recipe/makaronopita
*Κοτόπουλο με κρούστα γιαουρτιού στο air fryer|recipe/kotopoulo-me-krousta-sto-air-fryer
Κοντοσούβλι κοτόπουλο στο air fryer|recipe/9060/kontosouvli-kotopoulo-sto-air-fryer
*Μπιφτέκια κοτόπουλου με γλυκοπατάτες στο air fryer|recipe/8963/mpiftekia-kotopouloy-me-glykopatates-sto-air-fryer
Σουβλάκια κοτόπουλου με πατάτες τηγανητές στο air fryer|recipe/souvlakia-kotopoulou-me-patates-thganhtes-sto-air-fryer
Chicken nuggets στο air fryer|recipe/8040/chicken-nuggets-air-fryer
*Σνίτσελ κοτόπουλο στο φούρνο χωρίς αυγό με μανιτάρια αλά κρεμ διαίτης|recipe/1870/snitsel-kotopoylo-sto-foyrno-chwris-aygo-me-manitaria-ala-krem-diaiths
*Κεφτεδάκια φούρνου|recipe/6524/keftedakia-foyrnoy
Μπιφτέκια γαλοπούλας με ψητά λαχανικά|recipe/3895/mpiftekia-galopoylas-me-psita-laxanika
Σουβλάκι κοτόπουλο|recipe/1506/soyvlaki-kotopoylo
*Σουβλάκια κοτομπέικον|recipe/souvlakia-kotompeikon
*Σουβλάκια κοτόπουλου lemon pepper|recipe/8436/souvlakia-kotopoulou-lemon-pepper
*Σουβλάκι κοτόπουλο με πιπεριές|recipe/4260/soyvlaki-kotopoylo-me-piperies
*Κοτόπουλο σουβλάκι με σάλτσα μπάρμπεκιου|el/categories/kotopoylo-galopoyla/kotopoylo-soyvlaki-me-saltsa-mparmpekioy
*Λαβράκι στη λαδόκολλα|recipe/4959/lavraki-sth-ladokolla
Λαβράκι στον φούρνο με σάλτσα λεμονιού|recipe/7052/lavraki-ston-foyrno-me-saltsa-lemonioy
Σουβλάκι χοιρινό με πιπεριές|recipe/2987/soyvlaki-choirino-me-piperies
*Γαρίδες σουβλάκι με λαδολέμονο|recipe/garides-soyvlaki-me-ladolemono
Μπιφτέκια με πατάτες στο air fryer|recipe/7526/mpiftekia-me-patates-sto-air-fryer
*Μοσχαρίσιες μπριζόλες με γλυκοπατάτες στο air fryer|recipe/8812/moscharisies-mprizoles-me-glukopatates-sto-air-fryer
*Τηγανητά καλαμαράκια στο air fryer|recipe/8359/thganhta-kalamarakia-sto-air-fryer
*Σουβλάκια κοτόπουλου με σάλτσα τεριγιάκι|el/categories/kotopoylo-galopoyla/soyvlakia-kotopoyloy-me-saltsa-terigiaki
*Σολομός με σπαράγγια στον φούρνο|recipe/7716/solomos-me-sparagia-ston-fourno
*Σαρδέλες μουσταρδάτες στον φούρνο|recipe/9850/sardeles-moustardates-ston-fourno
*Χοιρινές μπριζόλες με πατάτες σε 30 λεπτά|recipe/choirines-mprizoles-me-patates-se-30-lepta
*Ψητός σολομός με σαλάτα αβοκάντο|recipe/pshtos-solomos-me-salata-avokanto
*Καλαμάκια σολομού|recipe/9170/kalamakia-solomou
*Εύκολοι ντοματοκεφτέδες στο air fryer|recipe/8328/efkoloi-ntomatokeftedes-sto-air-fryer
Γύρος κοτόπουλο στο air fryer|recipe/8091/gyros-kotopoulo-sto-air-fryer
*Μπακαλιάρος ψητός με λαχανικά|recipe/mpakaliaros-pshtos-me-lachanika
*Σολομός στη λαδόκολλα|recipe/solomos-sth-ladokolla
*Σουβλάκια θαλασσινών|recipe/souvlakia-thalassinwn
*Σνίτσελ χοιρινό με πατάτες στο air fryer|recipe/8684/snitsel-choirino-me-patates-sto-air-fryer
Χοιρινές μπριζόλες ριγανάτες|recipe/choirines-mprizoles-riganates
Κοτόπουλο μπούτι με μέλι και σόγια|recipe/5987/kotopoylo-mpoyti-me-meli-kai-sogia
*Γαρίδες ριγανάτες στον φούρνο|recipe/4341/garides-riganates-ston-foyrno
*Κεφτεδάκια κοτόπουλου|recipe/9045/keftedakia-kotopoulou
*Τσιπούρα στο τρελό νερό|recipe/2650/tsipoyra-se-trelo-nero
Μπακαλιάρος πλακί|recipe/mpakaliaros-plaki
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
*Τονοσαλάτα με κινόα|recipe/tonosalata-me-kinoa
*Σαλάτα με κινόα|recipe/107
*Σαλάτα με κοτόπουλο και κινόα|recipe/2750/salata-me-kotopoylo-kai-kinoa
*Τονοσαλάτα με κουσκούς|recipe/10011/tonosalata-me-kouskous
*Σαλάτα με πλιγούρι και ρόδι|recipe/2451/salata-me-pligoyri-kai-rodi
*Superfood σαλάτα|recipe/4049/superfood-salata
*Σαλάτα με κοτόπουλο, κουσκούς και ρεβίθια|recipe/2731/salata-me-kotopoylo-koyskoys-kai-revithia
*Σαλάτα με τόνο|recipe/6125/tonosalata
*Τόνος με πράσινη σαλάτα|recipe/tonos-me-prasinh-salata
*Σαλάτα με πλιγούρι και φέτα|recipe/1490/salata-me-pligoyri-kai-feta
*Σαλάτα με noodles και dressing σόγια-λάιμ|recipe/6555/salata-me-noodles-kai-dressing-soya-lime
*Σαλάτα με κινόα και φασολάκια|recipe/salata-me-kinoa-kai-fasolakia
*Σαλάτα με μαυρομάτικα φασόλια και ρύζι|recipe/salata-me-mayromatika-fasolia-kai-ryzi
*Healthy ρυζοσαλάτα με λαχανικά και τόνο|recipe/5775/healthy-ryzosalata-me-lachanika-kai-tono
*Ρυζοσαλάτα με σουρίμι|recipe/9831/ryzosalata-me-sourimi
*Τοστ με κοτόπουλο, κρέμα παρμεζάνας και σος μουστάρδας|recipe/tost-me-kotopoulo-krema-parmezanas-kai-sos-moustardas
*Light burger|recipe/light-burger
*Σαλάτα με γαρίδες και ανανά|recipe/salata-me-garides-kai-anana
*Σαλάτα με σολομό και αβοκάντο|recipe/salata-me-solomo-kai-avokanto
*Burger|el/categories/kreas/burger
*Σαλάτα με noodles και κοτόπουλο|recipe/8145/salata-me-noodles-kai-kotopoulo
*Tacos με μοσχάρι fajitas|recipe/9233/tacos-me-moschari-fajitas
*Fajitas με μοσχάρι|el/categories/snak-santoyits/fajitas-me-moschari
*Fajitas|el/categories/snak-santoyits/fajitas
*Τάκος με κοτόπουλο|recipe/5479/takos-me-kotopoylo
*Sandwich με γαλοπούλα|el/categories/snak-santoyits/santoyits-me-galopoyla
*Μύδια po' boy|recipe/5831/mydia-po-boy
*Σαλάτα κοτόπουλο με BBQ σος|recipe/salata-kotopoylo-me-bbq-sws
*Philly steak sandwich|recipe/246/philly-steak-sandwich
*Steak sandwich|el/categories/snak-santoyits/steak-sandwich
*Chimichurri steak sandwich|recipe/3615/chimichurri-steak-sandwich
*Sandwich με μοσχαρίσιο παστράμι|el/categories/snak-santoyits/santoyits-me-moscharisio-pastrami
*Philly cheesesteak|el/categories/snak-santoyits/philly-cheesesteak
*Σαλάτα με εσπεριδοειδή και γαρίδες|recipe/5740/salata-me-esperidoeidh-kai-garides
*Εξωτική γαριδοσαλάτα|recipe/1410/exwtikh-garidosalata
*Κροκέτες με ζαμπόν και τυρί|el/categories/snak-santoyits/kroketes-me-zampon-kai-tyri
*Coronation sandwich με γιαούρτι|recipe/1652/coronation-sandwich-me-giaourti
*Chicken katsu sando|recipe/8921/chicken-katsu-sando
*Coronation sandwich με ψωμί ολικής άλεσης|el/categories/kotopoylo-galopoyla/coronation-santoyits
*Wrap με κοτόπουλο και ελληνική σαλάτα|recipe/3849/wrap-me-kotopoylo-kai-ellhnikh-salata
*Wrap με κοτόπουλο και σάλτσα γιαουρτιού|recipe/9257/wrap-me-kotopoulo-kai-saltsa-giaourtiou
*Wrap ολικής με κοτόπουλο|el/categories/snak/wrap-olikhs-me-kotopoylo
*Wrap με γλυκόξινο κοτόπουλο|recipe/7395/wrap-me-glikoxino-kotopoulo
*Wrap με κοτόπουλο Τίκα Μασάλα|recipe/7744/wrap-me-kotopoulo-tika-masala
*Wrap με fried chicken|recipe/5754/wrap-me-fried-chicken
*Ρολό τορτίγιας γεμιστό|el/categories/snak-santoyits/gemisto-rolo-tortigias
*Τάκος με γαρίδες|recipe/5413/takos-me-garides
*Σπιτικά τάκος με κιμά|el/categories/snak-santoyits/spitika-takos-me-kima
*Ρολάκια από φύλλα ρυζιού (rice paper rolls)|recipe/5238/rolakia-apo-fylla-ryzioy-rice-paper-rolls
*Χειμωνιάτικη σαλάτα με καπνιστό τόνο|recipe/7199/cheimwniatikh-salata-me-kapnisto-tono
*Σαλάτα νισουάζ με καπνιστό τόνο|recipe/8772/salata-nisouaz-me-kapnisto-tono
*Κλασική τονοσαλάτα|recipe/6685/klasikh-tonosalata
*Μεξικάνικη υγιεινή σαλάτα|recipe/mexikanikh-ygieinh-salata
*Μεξικάνικη σαλάτα|el/categories/salates/mexikanikh-salata
*Σαλάτα με κινόα και ρεβίθια|recipe/salata-me-kinoa-kai-revithia
*Η σαλάτα των πρωταθλητών|recipe/3213/h-salata-twn-prwtathlhtwn
*Σαλάτα με κοτόπουλο|recipe/salata-me-kotopoylo
*Τάκος με κοτόπουλο, αβοκάντο και sour cream|recipe/6339/tacos-me-kotopoylo-avocado-kai-sour-cream
*Κοτοσαλάτα με ψητό κοτόπουλο|recipe/kotosalata-me-pshto-kotopoulo
*Σαλάτα με κοτόπουλο και σος γιαουρτιού|recipe/salata-me-kotopoylo-kai-sos-giaoyrtioy
*Πικάντικη σαλάτα με κοτόπουλο που σας έχει περισσέψει|recipe/7464/pikantikh-salata-me-kotopoulo-pou-sas-echei-perissepsei
*Εύκολη πίτσα με αραβική πίτα|recipe/7359/eukolh-pitsa-me-aravikh-pita
*Light σκεπαστή με αραβική πίτα|recipe/7028/light-skepasti-me-araviki-pita
*Γρήγορο καλτσόνε|recipe/6278/grigora-kaltsone
Τυρόπιτα χωρίς φύλλο|recipe/5410/tyropita-chwris-fyllo
*Τοστ με ζαμπόν και τυρί|recipe/3014/tost-me-zampon-kai-tyri
*Τοστ με κατσικίσιο τυρί και ψητή τομάτα|el/categories/snak-santoyits/tost-me-katsikisio-tyri-kai-pshth-tomata
*Τοστ με αβοκάντο, τυρί και ζαμπόν|recipe/4324/tost-me-avokanto-tyri-kai-zampon
*Παιδικά τοστάκια|recipe/paidika-tostakia
*Τοστάκια αλά σούσι|el/categories/snak-santoyits/tostakia-ala-soysi
*Healthy σπιτικές τορτίγιες με τυρί κρέμα|recipe/healthy-spitikes-tortigies-me-tyri-krema
*Grilled Cheese Sandwich|recipe/3728/grilled-cheese-sandwich-1
*Healthy sandwich τόνου|recipe/4841/healthy-sandwich-tonoy
*Quesadillas χαμένος θησαυρός|el/categories/snak/quesadillas-chamenos-thisayros
*Ελληνικές quesadillas|el/categories/snak-santoyits/ellhnikes-quesadillas
*Quesadillas με κοτόπουλο|el/categories/snak-santoyits/quesadillas-me-kotopoylo
*Quesadillas ολικής με σολομό και αβοκάντο|el/categories/snak/quesadillas-olikhs-me-solomo-kai-avokanto
*Healthy burger με κοτόπουλο|el/categories/kotopoylo-galopoyla/healthy-burger-me-kotopoylo
*Chicken burger|recipe/6316/chicken-burger
*Burger με τραγανό κοτόπουλο και curry mayo|recipe/7563/burger-me-tragano-kotopoulo-kai-curry-mayo
*Spicy hot dogs|el/categories/snak-santoyits/spicy-hot-dogs
*Hot Dogs|el/categories/snak-santoyits/hot-dogs
Νηστίσιμη πατατοσαλάτα με γαρίδες|recipe/7433/nhstisimh-patatosalata-me-garides
*Γαριδοσαλάτα|recipe/9682/garidosalata
*Σαλάτα με γαρίδες και αβοκάντο|recipe/6353/salata-me-garides-kai-avokado
*Ανάμεικτη σαλάτα με σολομό|recipe/5151/anameikth-salata-me-solomo
*Καλοκαιρινή σαλάτα με σολομό|recipe/4839
*Wrap ολικής με σολομό και τυρί cottage|recipe/6303/wrap-olikhs-me-solomo-kai-tyri-cottage
*Τοστ με τόνο και ψητά λαχανικά|el/categories/snak-santoyits/tost-me-pshta-lachanika-kai-tono
*Μπρουσκέτες με σολομό|recipe/3011/mproysketes-me-solomo
*Σαλάτα με κους κους και κολοκυθάκι|el/categories/salates/salata-me-koys-koys-kai-kolokythaki-20636488-a32a-4fb6-98e1-57f46760956f
*Ανοιξιάτικη σαλάτα με κολοκυθάκια και τηγανητή φέτα|el/categories/salates/anoixiatikh-salata-me-kolokythakia-kai-thganhth-feta
*Caesar salad|el/categories/salates/caesar-salad
*Σαλάτα Caesar με κοτόπουλο πανέ|recipe/6615/salata-caesar-me-kotopoulo-pane
*Light Caesar salad|recipe/3245/light-caesar-salad
*Caesar club sandwich|recipe/7942/caesar-club-sandwich
*Σουβλάκι με γύρο μπακαλιάρου|recipe/soyvlaki-me-gyro-mpakaliaroy
*Μπαγκέτα με κοτόπουλο και ψητά λαχανικά|recipe/3010/mpagketa-me-kotopoylo-kai-pshta-lachanika
*Club sandwich|recipe/1653/club-sandwich
*Club sandwich με ομελέτα|recipe/6588/club-sandwich-me-omeleta
*Vegetarian club sandwich|recipe/vegetarian-club-sandwich
*Τοστ με κοτόπουλο και BBQ σύκο|el/categories/snak-santoyits/tost-kotopoylo
*Club sandwich με καπνιστό τόνο|el/categories/snak-santoyits/klamp-santoyits-me-kapnisto-tono
*Spicy chicken sandwich|recipe/4790/spicy-chicken-sandwich
*Burritos με κιμά κοτόπουλου|recipe/6005/burritos-me-kima-kotopoyloy
*Fajitas με κοτόπουλο|el/categories/kotopoylo-kai-galopoyla/fajitas-me-kotopoylo
*Burritos|recipe/5447/burritos
*Burritos με κοτόπουλο|recipe/6006/burritos-me-kotopoylo
*Τάκος με κιμά|el/categories/snak-santoyits/takos-me-kima
*Burritos με κοτόπουλο και αβοκάντο|recipe/3500/burritos-me-kotopoylo-kai-avokanto
*Τάκος με κοτόπουλο και αβοκάντο|recipe/6916/tacos-me-kotopoylo-kai-avocado
*Burritos με κοτόπουλο και σάλτσα πέστο|recipe/5845/burritos-me-kotopoylo-kai-saltsa-pesto
*Πίτσα στο τηγάνι|recipe/5871/pitsa-sto-thgani
*Πίτσα με μανιτάρια στο τηγάνι|el/categories/snak-santoyits/pizza-sto-thgani-me-manitaria
*Γρήγορη πίτσα με σολομό και αβοκάντο|recipe/3227/grhgorh-pitsa
*Γρήγορη πίτσα με μανιτάρια και λάδι τρούφας|recipe/grhgorh-pitsa-me-manitaria-kai-ladi-troufas
*Πρασοτυρόπιτα στο τηγάνι|recipe/6410/prasotiropita-sto-tigani
*Τραχανόπιτα στο τηγάνι σε 15 λεπτά|recipe/7789/trachanopita-sto-thgani-se-15-lepta
*Εύκολη μακαρονόπιτα στο τηγάνι|recipe/eukolh-makaronopita-sto-thgani
*Cheeseburger|recipe/5454/cheeseburger
*Double cheeseburgers|recipe/double-cheeseburgers
*Tacos burger|recipe/7814/tacos-burger
*Wrap με αβοκάντο και τυρί|recipe/4633/wrap-me-avokanto-kai-tyri
*Wrap με τονοσαλάτα|recipe/9726/wrap-me-tonosalata
*Quesadillas με λαχανικά|recipe/5854/quesadillas-me-lachanika
Γρήγορη σπανακόπιτα|el/categories/almyres-pites-tartes/grhgorh-spanakopita
Εύκολη πίτσα|recipe/3164/eykolh-pitsa
Ανάποδη πίτσα|recipe/anapodh-pitsa
*Πίτσα express|el/categories/snak-santoyits/pitsa-express
Τυρόπιτα|recipe/tyropita
Ζαμπονοτυρόπιτα|recipe/zamponotyropita
Τυρόπιτα με 4 τυριά|el/categories/almyres-pites-tartes/tyropita-me-4-tyria
Χωριάτικη στριφτή τυρόπιτα|el/categories/almyres-pites-tartes/chwriatikh-strifth-tyropita
*Mac 'n' cheese light|el/categories/zymarika/mac-n-cheese-light
#sweet
*Mug cakes|recipe/3563/mug-cakes
*Mug cake με 2 υλικά|recipe/8349/mug-cake-me-2-ylika
*Mug cake με 3 υλικά|recipe/5225/mug-cake-me-3-ylika
*Banoffee mug cake|recipe/6262/banoffee-mug-cake
*Υγρό κέικ σοκολάτας με καρύδα σε κούπα|el/categories/glyka/ygro-keik-sokolatas-me-karyda-se-koypa
*Soft cookies στον φούρνο μικροκυμάτων σε 2 λεπτά|recipe/8794/soft-cookies-ston-fourno-mikrokumatwn-se-2-lepta
*Μους πραλίνας σε 5 λεπτά|recipe/3076/moys-pralinas-se-5-lepta
*Μους λευκής σοκολάτας με τυρί κρέμα και φρούτα του δάσους|recipe/4383/moys-leykhs-sokolatas-me-tyri-krema-kai-froyta-toy-dasoys
*Ζεστή βρώμη με μπανάνα|el/categories/glyka/zesth-vrwmh-me-mpanana
*Υγιεινές τηγανίτες|recipe/1453/ygieines-thganites-2
*Pancakes healthy edition|el/categories/glyka/pancakes-healthy-edition
*Pancakes με μπανάνες|el/categories/snak-santoyits/pancakes-me-mpananes
*Light cookies με βρόμη, μπανάνα και σοκολάτα|recipe/light-cookies-me-vromh-mpanana-kai-sokolata
*Moelleux από παγωτό σοκολάτα|recipe/moelleux-apo-pagwto-sokolata
*Moelleux σοκολάτας με φιστικοβούτυρο|recipe/723/soyfle-moelleux-sokolatas
*Moelleux σοκολάτας|recipe/6051/moelleux-sokolatas
*Pancakes με γιαούρτι και φρούτα|recipe/3431/pancakes-me-giaoyrti-kai-froyta
*Pancakes|recipe/1441/pancakes
*Pancakes με κεράσια|recipe/895/pancakes-me-kerasia
*Pancakes στην τοστιέρα|recipe/7171/pancakes-sthn-tostiera
*Ατομικά τιραμισού χωρίς ζάχαρη|recipe/atomika-tiramisou-chwris-zacharh
*Light ατομικά cheesecakes|recipe/7620/light-atomika-cheesecakes
Εύκολη μους σοκολάτας|el/categories/glyka/eykolh-moys-sokolatas
Μους σοκολάτας με 1 υλικό|recipe/8009/mous-sokolatas-me-1-yliko
Μους μόκα|el/categories/glyka/moys-moka
*Mug cake μηλόπιτα|recipe/6254/mug-cake-mhlopita
Σοκολατένιο γλυκό ψυγείου|recipe/sokolatenio-gliko-psigiou
Γλυκό ψυγείου με μπισκότα σε 10′|recipe/4251/sokolatenio-glykisma-se-10
Γλυκό ψυγείου λάιμ|recipe/gluko-psigiou-lime-carlota-de-limon
Semifreddo τιραμισού|recipe/semifreddo-tiramisoy
Banoffee με σοκολάτα|recipe/695/banoffee-me-sokolata
Γλυκό ψυγείου με 5 υλικά|recipe/7249/glyko-psygeiou-me-5-ulika`) },
  { id: 'argiro', name: 'Αργυρώ Μπαρμπαρίγου', domain: 'argiro.gr', on: true, at: 3, recipes: list('www.argiro.gr', `
#batch
Κοκκινιστές μπριζόλες στην κατσαρόλα με κρασί|recipe/kokkinistes-mprizoles-stin-katsarola-krasi/
Κοτόπουλο με λαχανικά στην κατσαρόλα|recipe/mpoutia-kotopoulo-stin-katsarola-me-laxanika/
Μπακαλιάρος γιαχνί|recipe/mesogeiakos-mpakaliaros-giachni/
*Μπακαλιάρος με σπανάκι στην κατσαρόλα|recipe/mpakaliaros-me-spanaki-sti-katsarola/
Χοιρινό με δαμάσκηνα και βερίκοκα στην κατσαρόλα|recipe/xoirino-me-damaskina/
Χοιρινό φρικασέ|recipe/choirino-frikase/
Χταπόδι κρασάτο στην κατσαρόλα|recipe/chtapodi-krasato-stin-katsarola/
Σουπιές στιφάδο|recipe/soupies-stifado/
Κοτόπουλο cacciatore|recipe/kotopoulo-cacciatore/
Κοτόπουλο γιουβέτσι|recipe/kotopoulo-gioubetsi/
Μοσχάρι κατσαρόλας με λαχανικά και σάλτσα γιαουρτιού|recipe/mosxari-katsarolas-me-laxanika-kai-sos-giaourtiou/
Μοσχάρι μπουργκινιόν|recipe/moschari-bourgignon/
Μοσχάρι με πιπεριές και μπίρα|recipe/mosxari-me-piperies-kai-mpura/
Μπακαλιάρος λεμονάτος στην κατσαρόλα|recipe/mpakaliaros-lemonatos-stin-katsarola/
Φιλέτο μπακαλιάρου με πατάτες και μανιτάρια|recipe/fileto-mpakaliarou-me-patates-kai-manitaria/
Αρνάκι κοκκινιστό|recipe/arnaki-kokkinisto/
Σουπιές με σπανάκι|recipe/soupies-me-spanaki/
Μοσχάρι στη γάστρα|recipe/mosxari-sti-gastra/
Μοσχάρι με μαυροδάφνη|recipe/mosxari-krasato-maurodafni/
Κοτόπουλο κρασάτο κοκκινιστό|recipe/kotopoulo-krasato-kokkinisto/
Κοτόπουλο κοκκινιστό με χυλοπίτες|recipe/xoriatiko-kotopoulo-me-xulopitaki/
Κοτόπουλο με ρύζι στην κατσαρόλα|recipe/kotopoulo-me-ruzi-stin-katsarola/
Γιουβαρλάκια εύκολα|recipe/eykola-gioybarlakia/
Πατατάτο: μοσχάρι με πατάτες|recipe/kukladitiko-patatato/
Σούπα μοσχάρι με λαχανικά|recipe/moschari-soupa-lachanika/
Μοσχάρι με φασολάκια|recipe/fasolakia-me-moschari-kokkinisto/
Χοιρινό λεμονάτο με ρύζι|recipe/choirino-lemonato/
Μοσχάρι κοκκινιστό με μακαρόνια στον φούρνο|recipe/moschari-kokkinisto-me-makaronia-sto-fourno/
Χοιρινό κοκκινιστό της γιαγιάς|recipe/choirino-kokkinisto-tis-giagias/
#pasta
*Μακαρόνια με σαρδέλες|recipe/spaggeti-me-sardeles-kai-ntomatinia/
*Λιγκουίνι με γαρίδες|recipe/lingkouini-me-garides/
*Η ωραιότερη γαριδομακαρονάδα|recipe/i-oraioteri-garidomakaronada/
*Πουτανέσκα|recipe/puttanesca/
*Μακαρόνια με σολομό|recipe/makaronia-me-solomo/
*Λιγκουίνι λαχανικών|recipe/ligkouini-lachanikon-me-choumous/
*Έτοιμα νιόκι στον φούρνο|recipe/syntagi-gia-etoima-nioki-sto-fourno/
Κριθαρότο με μανιτάρια|recipe/kritharoto-agria-manitaria-kai-katsikisio-tyri/
*Κριθαράκι με λαχανικά|recipe/manestra-me-laxanika-kai-taxini/
*Κριθαράκι με μανιτάρια|recipe/kritharaki-me-kolokithakia-kai-manitaria/
*Κριθαράκι με όστρακα|recipe/kritharaki-me-laxanika-kai-ostraka/
*Χυλοπίτες με μανιτάρια|recipe/xulopites-me-manitaria-kai-rokfor/
*Χυλοπιτάκι με τυρί στο τηγάνι|recipe/chylopitaki-me-tyri-sto-tigani/
*Χυλοπίτες με σάλτσα ντομάτας|recipe/xilopites-me-saltsa-ntomatas/
Σουφλέ ζυμαρικών|recipe/soufle-zymarikon/
Καρμπονάρα φούρνου|recipe/karmponara-fournou/
*Ριγκατόνι με κιμά|recipe/rigkatoni-me-kima/
*Βίδες με κρέμα τυριού και σάλτσα ντομάτας|recipe/bides-me-krema-turiou-kai-saltsa-ntomatas/
*Πένες χωρίς γλουτένη alla Norma|recipe/penes-sisilianikes-alla-norma/
*Μακαρόνια με μελιτζάνα|recipe/makaronia-me-melitzana/
*Καλοκαιρινή μακαρονοσαλάτα|recipe/kalokairini-makaronosalata/
*Ταλιατέλες με μανιτάρια|recipe/taliateles-me-manitaria/
*Καρμπονάρα με μανιτάρια|recipe/karmponara-me-manitaria/
*Ταλιατέλες με ψαρονέφρι|recipe/taliateles-me-psaronefri-liasti-ntomata-kai-anthoturo/
*Μακαρόνια με λουκάνικα|recipe/taliateles-me-loukanika-manitaria-kai-ntomata/
*Καλαμαράκια με μακαρόνια|recipe/kalamarakia-me-makaronia/
Γιουβέτσι με θαλασσινά και κοφτό μακαρονάκι|recipe/giouvetsi-me-thalassina-kai-kofto-makaronaki/
*Vegan μακαρόνια με κιμά|recipe/vegan-makaronia-me-kima/
*Κοφτό μακαρονάκι με κιμά και γιαούρτι|recipe/kofto-makaronaki-me-kima-kai-giaourti/
*Ελληνική καρμπονάρα|recipe/elliniki-karmponara/
Καρμπονάρα σπαγγέτι με κεφτεδάκια|recipe/pikantiki-karmponara-me-keftedakia/
*Cacio e pepe|recipe/cacio-e-pepe/
*Μακαρονοσαλάτα με μαγιονέζα και γιαούρτι|recipe/makaronosalata-me-magioneza-kai-giaourti/
*Πένες με σάλτσα λαχανικών και φρέσκο τυρί|recipe/penes-me-saltsa-lachanikon-kai-fresko-tyri/
*Μακαρόνια με σάλτσα ροκφόρ|recipe/spaggeti-me-saltsa-krema-rokfor/
*Χοιρινό με λαχανικά και βίδες ζυμαρικά|recipe/xoirino-laxanika-kai-bides-zumarika/
*Μακαρόνια με μελάνι σουπιάς και σολομό|recipe/taliateles-me-melani-soupias-kai-solomo/
*Μακαρόνια με γλυκόξινη σάλτσα λαχανικών|recipe/makaronada-me-glukoxina-kalokairina-laxanika-krema-fetas-kai-botana/
*Μακαρονοσαλάτα με βαλσάμικο, ελιές|recipe/makaronosalata/
*Γιορτινή μακαρονοσαλάτα|recipe/giortini-makaronosalata/
*Φιλέτο ψαριού με πικάντικα μακαρόνια|recipe/fileto-psariou-me-pikantika-makaronia/
*Μακαρονοσαλάτα με γαρίδες|recipe/makaronosalata-me-garides/
*Πένες με λουκάνικο salsiccia και guanciale|recipe/penes-me-loukaniko-salsiccia/
*Πένες με λαχανικά|recipe/penes-me-lachanika-kai-krema-fetas/
*Μακαρονοσαλάτα με πένες εύκολη|recipe/makaronosalata-me-penes/
*Πάκερι με σπαράγγια, αγκινάρες σε σάλτσα παρμεζάνας|recipe/pakeri-me-sparangia-agkinares-se-saltsa-parmezanas/
*Παπαρδέλες με κόκκινη σάλτσα ντομάτας και ανθότυρο|recipe/papardeles-me-saltsa-ntomatas-kai-anthotiro/
*Μακαρόνια με μανιτάρια|recipe/papardeles-me-manitaria/
*Μακαρόνια πρωτεΐνης με τυρί cottage|recipe/makaronia-proteinis-me-tyri-cottage/
Μακαρονάκι με ψητά λαχανικά και κρέμα τυριού|recipe/makaronaki-me-psita-laxanika-kai-krema-turiou/
*Μακαρόνια με κρέμα γάλακτος|recipe/makaronia-me-krema-galaktos/
*Σάλτσα pomodoro με μακαρόνια|recipe/saltsa-pomodoro-me-makaronia/
*Σάλτσα για μακαρόνια με πιπεριές|recipe/saltsa-gia-makaronia-me-piperies/
*Μακαρόνια από κολοκύθι με μανούρι|recipe/makaronia-apo-kolokithi-me-manouri/
*Ζυμαρικά με ψαρονέφρι|recipe/psaronefri-me-zymarika/
*Χωριάτικη μακαρονάδα με λουκάνικο και λαχανικά|recipe/choriatiki-makaronada-me-loukaniko-kai-lachanika/
*Κοτόπουλο με ζυμαρικά|recipe/kotopoulo-me-zimarika/
*Μακαρόνια με σπανάκι|recipe/zymarika-me-spanaki/
*Πένες με τόνο|recipe/penes-me-tono/
*Ταλιατέλες με ραγού λουκάνικου στα γρήγορα|recipe/taliateles-me-loukanika-ragou-sta-grigora/
Τορτελίνια στον φούρνο|recipe/tortelinia-sto-fourno/
Πένες στον φούρνο|recipe/penes-sto-fourno/
*Μακαρόνια με θαλασσινά|recipe/makaronia-me-thalassina/
*Μακαρονάδα του ψαρά|recipe/kalokairini-thalassini-makaronada/
*Spaghetti alle vongole|recipe/makaronia-me-axibades-spaghetti-alle-vongole/
*Μακαρονάδα aglio e olio|recipe/makaronada-aglio-e-olio/
*Αραμπιάτα|recipe/arampiata/
*Σπαγγέτι παρμεζάνα με κρέμα ντομάτας|recipe/spangeti-parmezana-me-krema-ntomatas/
*Μακαρονάδα με καραμελωμένα κρεμμύδια και λάδι τσίλι|recipe/makaronada-me-karamelomena-kremmidia-ladi-tsili/
*Μακαρονοσαλάτα με τόνο|recipe/makaronosalata-me-tono/
*Τονοσαλάτα με μακαρόνια|recipe/tonosalata-me-makaronia-apo-tin-argyro/
*Μακαρονοσαλάτα με μανιτάρια|recipe/krya-makaronosalata/
*Μακαρόνια με μελιτζάνες και φέτα|recipe/kritikes-xulopites-me-melitzanes-kai-feta/
*Παστίτσιο στο τηγάνι|recipe/pastitsio-sto-tigani/
*Μακαρόνια με πέστο|recipe/makaronia-me-pesto/
*Μακαρόνια με πέστο και ντοματίνια|recipe/ligkouini-pesto-me-liastes-ntomates/
*Καρμπονάρα με κρέμα γάλακτος|recipe/karmponara-me-krema-galaktos/
*Μακαρονάδα με ντομάτα και τυρί σε ένα σκεύος|recipe/makaronada-me-ntomata-kai-tyri-se-ena-skevos/
*Μακαρόνια με κολοκυθάκια|recipe/makaronia-me-kolokythakia/
*Ιταλική μακαρονάδα με μανιτάρια|recipe/italiki-makaronada-me-manitaria/
*Μακαρόνια με ντοματίνια και ξινομυζήθρα|recipe/kalokairini-makaronada-me-ntomatinia-kai-xinomizithra/
*Γαριδομακαρονάδα με κατεψυγμένες γαρίδες|recipe/garidomakaronada-me-katepsygmenes-garides/
*Νηστίσιμη μακαρονάδα με λαχανικά|recipe/nistisimi-makaronada-me-saltsa-laxanikon/
*Mac and cheese|recipe/mac-cheese-makaroni-tyri/
Το παστίτσιο της τεμπέλας|recipe/pastitsio-soufle-tou-5leptou/
Μακαρόνια με κιμά κοτόπουλο|recipe/makaronia-me-kima-kotopoulo/
*Μακαρονάδα με τόνο|recipe/makaronada-me-tono/
*Μακαρόνια με τόνο και κόκκινη σάλτσα|recipe/makaronia-tono-kokkini-saltsa/
Μακαρόνια με κιμά σόγιας|recipe/makaronia-me-kima-sogias/
*Ταλιατέλες με κοτόπουλο|recipe/taliateles-me-kotopoulo-kai-pikantiki-krema-laxanikon/
*Στριφτάρια με κοτόπουλο|recipe/striftaria-me-kotopoulo/
Μακαρόνια με κιμά, μελιτζάνα και γιαούρτι|recipe/makaronada-me-kima-melitzana-kai-giaourti/
*Μακαρόνια με ρεβίθια και τόνο|recipe/makaronada-me-tono-kai-rebithia/
#wok
*Γαρίδες με γλασαρισμένα ντοματίνια και νουντλς|recipe/garides-me-glasarismena-ntomatinia-kai-nountls/
*Ριζότο με μανιτάρια|recipe/rizoto-manitarion/
*Κλασικό ριζότο με μανιτάρια|recipe/klasiko-rizoto-%C2%B5e-manitaria-kai-fresko-tyri-krema/
*Ριζότο με κοτόπουλο|recipe/rizoto-kotopoulo-kai-manitaria/
*Ριζότο με άγρια μανιτάρια και ανθόγαλο Κρήτης|recipe/rizoto-me-agria-manitaria-kai-anthogalo-kritis/
Πλιγούρι με λουκάνικο και λαχανικά στον φούρνο|recipe/pligouri-me-laxanika-kai-loukaniko/
*Πλιγούρι με μανιτάρια|recipe/pligouri-me-manitaria-kai-krasi/
*Πλιγούρι πιλάφι|recipe/pilafi-me-pligouri-xirous-karpous-kai-apoxiramena-frouta/
Πιλάφι κινόα με λαχανικά|recipe/vegan-pilafi-kinoa-me-lachanika/
*Τηγανητό ρύζι με αυγό|recipe/tiganito-ruzi-me-aygo/
*Ρύζι με θαλασσινά|recipe/pikantiko-pilafi-me-thalassina/
*Τραχανώτο με ξινό τραχανά|recipe/trachanoto-me-ksino-trachana/
*Νούντλς της Kόμπρας|recipe/noodles-tis-kompras/
*Ριζότο με θαλασσινά|recipe/rizoto-me-thalassina/
*Ριζότο γαρίδας με ντομάτα και κρεμώδη σάλτσα|recipe/rizoto-garidas-me-ntomata-kai-kremodi-saltsa/
*Σπανακόρυζο κοκκινιστό|recipe/spanakoryzo-kokkinisto/
*Γαριδοπίλαφο|recipe/garidopilafo-sto-tigani/
*Πιλάφι θαλασσινών|recipe/pilafi-thalassinon/
*Ρύζι με λαχανικά|recipe/pilafi-me-laxanika/
*Παέγια θαλασσινών|recipe/paella-ispaniki-thalassina/
*Τηγανητό κοτόπουλο|recipe/kotopoulo-tiganito-kentucky-fried-chicken/
*Μπιφτέκια κοτόπουλο με λεμόνι|recipe/mpiftekia-kotopoulo-argyrw/
*Κοτόπουλο με πιπεριές και γιαούρτι|recipe/kotopoulo-me-piperies-kai-giaourti/
*Χοιρινή τηγανιά με πιπεριές και μουστάρδα|recipe/eukoli-tigania/
*Κοτόπουλο με σάλτσα πιπεριού και κονιάκ|recipe/kotopoulo-me-saltsa-piperiou-kai-koniak/
*Χοιρινή μπριζόλα λαιμού στο τηγάνι|recipe/xoirini-brizola-laimou-sto-tigani/
*Μπριζολάκια χοιρινά με βαλσαμικό και καραμελωμένα κρεμμύδια|recipe/mprizolakia-me-balsamiko-xidi-kai-karamelomena-laxanika/
*Χοιρινά μπριζολάκια με παλαιωμένο τσίπουρο|recipe/choirina-mprizolakia-apo-tin-tasoula-koufopoulou/
*Κεφτέδες με ντομάτα στο τηγάνι|recipe/keftedes-me-ntomata-sto-tigani/
*Λαβράκι φιλέτο με ντοματίνια|recipe/lavraki-fileto/
*Λαβράκι σοτέ|recipe/lavraki-sote/
*Μοσχάρι φιλέτο πιπεράτο|recipe/moschari-fileto-piperato/
*Σουπιές τηγανητές ξιδάτες|recipe/soupies-tiganites-ksidates/
*Καλαμαράκια με σπανάκι|recipe/kalamarakia-me-spanaki/
Κοτομπουκιές|recipe/kotompoukies/
*Κροκέτες κοτόπουλου|recipe/kroketes-kotopoulou/
*Κοτόπουλο αλά κρεμ με ρύζι|recipe/kotopoulo-ala-krem-me-ruzi/
*Μοσχαρίσια φιλετάκια με μανιτάρια και κρεμώδη σάλτσα|recipe/filetakia-moscharisia-me-manitaria-kai-kremodi-saltsa/
*Μπριζολάκια με καλοκαιρινή ρυζοσαλάτα|recipe/mprizolakia-xoirina-i-mosxarisia-me-kalokairini-ruzosalata/
*Κροκέτες μπακαλιάρου|recipe/kroketes-mpakaliarou/
*Μπακαλιάρος με κουρκούτι|recipe/mpakaliaros-me-kourkouti/
*Μπακαλιάρος με κρούστα και σκορδαλιά αβοκάντο|recipe/bakaliaros-me-krousta-kai-skordalia-avokanto/
*Fish and chips|recipe/fish-and-chips-argyro/
*Ψαρονέφρι με σάλτσα portobello|recipe/psaronefri-me-zesti-saltsa-portobello/
*Ψαρονέφρι με μουστάρδα και γιαούρτι|recipe/psaronefri-me-moustarda-kai-giaourti/
*Γλασαρισμένο ψαρονέφρι με σαλάτα|recipe/glasarismeno-psaronefri-me-apisteuti-salata/
*Γαύρος με χόρτα|recipe/gavros-me-xorta/
*Σολομός με γλασαρισμένα λαχανικά και σάλτσα Prosecco|recipe/solomos-me-glasarismena-laxanika-kai-saltsa-prosecco/
*Γαρίδες jambalaya|recipe/garides-jambalaya/
*Γαρίδες πεταλούδα|recipe/garides-petalouda/
*Σπετσοφάι με πιπεριές και λουκάνικα|recipe/spetsofai/
*Σπετσοφάι πηλιορείτικο παραλλαγή|recipe/spetzofai-pilioreitiko-parallagi/
*Σουτζουκάκια γιαουρτλού|recipe/soutzoukakia-giaourtlou/
*Κεϊμά γιαουρτλού|recipe/keima-giaourtlou/
*Κεφτεδάκια ψαριού|recipe/keftedakia-psariou/
*Μαρίδα τηγανητή|recipe/marida-tiganiti/
*Γλώσσα μενιέρ|recipe/glossa-psari-glossa-menier/
*Μαριδάκι τηγανητό με γλυκά κρεμμύδια|recipe/maridaki-tiganito-me-glika-kremmidia/
*Ψάρι αχνιστό με σάλτσα λαδολέμονο|recipe/psari-axnisto-me-saltsa-ladolemono/
*Μύδια σαγανάκι|recipe/mydia-saganaki/
*Μύδια σαγανάκι με μουστάρδα|recipe/mydia-saganaki-me-moustarda/
*Ταϊλανδέζικο stir-fry με μοσχάρι|recipe/tailandeziko-stir-fry/
*Πανσέτα στο τηγάνι με μήλα|recipe/panseta/
*Πανσετάκια με γλυκοκαυτερή σάλτσα|recipe/pansetakia-me-glikokafteri-saltsa/
*Κοτόπουλο με σπανάκι, λιαστή ντομάτα και κριθαράκι|recipe/kotopoulo-spanaki-liasti-ntomata-kai-kritharaki/
*Κοτόπουλο με λιαστή ντομάτα και κρεμώδη σάλτσα|recipe/kotopoulo-me-liasti-ntomata-kai-kremodi-saltsa/
*Κοτόπουλο μιλανέζα|recipe/kotopoulo-milaneza/
*Κοτόπουλο πανέ|recipe/kotopoulo-pane/
*Φιλέτο με μανιτάρια, θυμάρι και μαυροδάφνη|recipe/fileto-me-manitaria-thumari-kai-maurodafni/
*Πικάντικο μοσχάρι με λαχανικά|recipe/pikantiko-mosxari-me-laxanika/
*Γαρίδες με κάρυ|recipe/garides-kary/
*Ρύζι με κάρυ, πιπεριές και γαρίδες|recipe/ruzi-me-kari-piperies-kai-garides/
*Καλαμαράκια με σάλτσα στην κατσαρόλα|recipe/kalamari-me-saltsa-stin-katsarola-apo-tin-argyro/
*Αρνίσια παϊδάκια|recipe/paidakia-arnisia/
*Πέρκα φιλέτο με ρεβυθόρυζο|recipe/aromatiko-pilafi-me-rebithia-kai-fileto-psariou/
*Φιλέτο ψαριού με σπανάκι και κριθαράκι|recipe/fileto-psariou-me-spanaki-kai-kritharaki/
*Γλώσσα με βελουτέ λαχανικών|recipe/glossa-me-veloute-laxanikon/
*Φιλέτο ψαριού με σως από ψητές πιπεριές|recipe/fileto-psariou-me-sos-apo-psites-piperies-kai-krema-galaktos/
*Ψαροκροκέτες|recipe/psarokroketes/
*Σολομός ψητός στο τηγάνι με μαριναρισμένα λαχανικά|recipe/solomos-psitos-sto-tigani-me-marinarismena-lachanika/
*Σολομός με πικάντικες φακές και φασολάκια|recipe/solomos-me-pikantikes-fakes-kai-fasolakia/
*Συκώτι μοσχαρίσιο λαδορίγανη|recipe/sykoti-moscharisio-ladorigani/
*Μοσχαρίσιο συκώτι γιαχνί|recipe/mosxarisio-sikoti-giaxni/
*Συκώτι αλά βενετσιάνα|recipe/sykoti-ala-venetsiana/
*Κοτόπουλο αλά κρεμ με μανιτάρια|recipe/kotopoulo-ala-krem-me-manitaria/
*Φασολάκια σαγανάκι με κρεμώδες τυρί και κουκουνάρι|recipe/fasolia-saganaki/
*Κεφτεδάκια με κιμά κοτόπουλο|recipe/keftedakia-me-kima-kotopoulo-kai-manestra/
*Ζουμερή χοιρινή τηγανιά|recipe/zoumeri-choirini-tigania/
*Rib eye στο τηγάνι|recipe/rib-eye-sto-tigani-me-saltsa-voutyrou/
*Σνίτσελ χοιρινό|recipe/snitsel-choirino/
*Συκώτι τηγανητό|recipe/sykoti-tiganito-apo-tin-argyro/
*Μύδια αχνιστά|recipe/mudia-axnista/
*Τηγανητά μύδια|recipe/tiganita-mydia/
*Κριθαρότο με κοτόπουλο|recipe/kritharoto-me-kotopoulo/
*Κριθαρότο με γαρίδες|recipe/kritharoto-me-garides/
*Ριζότο λαχανικών|recipe/kalokairino-rizoto/
*Κους κους|recipe/kous-kous-tis-arguros/
*Μπιφτέκια κοτόπουλο|recipe/mpiftekia-kotopoulo/
*Γλυκόξινο κοτόπουλο με ρύζι μπασμάτι|recipe/glukoxino-kotopoulo-me-ruzi-mpasmati/
*Noodles με κοτόπουλο και γλυκόξινη σάλτσα|recipe/noodles-kotopoulo-kai-glykoksini-saltsa/
*Κοτόπουλο με μέλι και βαλσάμικο|recipe/marinarismeno-glukoxino-kotopoulo/
*Σαγανάκι θαλασσινών|recipe/saganaki-thalassinon/
*Φιλέτο κοτόπουλο με μουστάρδα και μανιτάρια|recipe/fileto-kotopoulo-me-moustarda-kai-manitaria/
*Κοτόπουλο Cordon Bleu στο τηγάνι|recipe/kotopoulo-cordon-bleu-sto-tigani/
*Κοτόπουλο με κάρυ|recipe/kotopoulo-me-karu/
*Κοτόπουλο με κάρυ και γιαούρτι|recipe/kotopoulo-me-laxanika-kai-karu/
*Κοτόπουλο με σοτέ λαχανικά|recipe/kotopoulo-me-sote-lachanika/
*Φιλέτο κοτόπουλο με πέστο βασιλικού|recipe/fileto-stithos-kotopoulo-me-pesto-vasilikou/
*Σολομός στο τηγάνι με λαχανικά|recipe/solomos-sto-tigani-me-laxanika/
*Σολομός φιλέτο στο τηγάνι|recipe/solomos-fileto-sto-tigani-marinada/
*Σολομός με κρέμα γάλακτος|recipe/solomos-me-kremodi-saltsa/
*Γαρίδες σαγανάκι με κατεψυγμένες γαρίδες|recipe/garides-saganaki-katepsygmenes/
*Νουντλς με γαρίδες|recipe/nountls-garides-noodles/
*Ρύζι στο τηγάνι|recipe/tiganito-ruzi/
*Fried rice με γαρίδες|recipe/fried-rice-me-garides/
*Τηγανητό ρύζι με κοτόπουλο και γαρίδες|recipe/tiganito-ruzi-me-kotopoulo-garides-kai-kalokairina-laxanika/
*Γαρίδες με ρύζι|recipe/garides-me-ryzi/
*Κινέζικο ρύζι με χοιρινό|recipe/kineziko-ruzi-sote/
*Γαρίδες τηγανητές|recipe/garides-tiganites/
Ριζότο με γαρίδες|recipe/rizoto-me-garides/
#legumes
*Τραχανάς με φέτα|recipe/lefkos-trachanas-me-feta/
*Τραχανάς σούπα με ντομάτα|recipe/traxanas-soupa-ntomata/
*Κρεμώδη τορτελίνια σούπα με λαχανικά|recipe/kremodis-tortelinia-soupa-me-laxanika/
Κολοκυθοκεφτέδες φούρνου|recipe/kolokythokeftedes-fournou/
*Φακές στο τηγάνι με φρέσκο σολομό|recipe/fakes-sto-tigani-me-fresko-solomo-ntresingk-moustardas/
Κοτόσουπα με λαχανικά|recipe/kotosoupa-me-lachanika/
*Εύκολη σούπα με φιδέ|recipe/grigori-soupa-zumarikon/
*Σούπα λαχανικών|recipe/soupa-laxanikon-apo-thn-argyrw/
*Σούπα μανιταριών με τυρί κρέμα|recipe/soupa-manitarion-me-tiri-krema/
*Ρεβύθια με γλυκοπατάτα και πάστα κάρυ|recipe/revythia-me-glykopatata-kai-pasta-kary/
*Ρεβύθια με κάρυ|recipe/eukolo-karu-me-rebuthia-kai-ruzi/
*Κόκκινες φακές με σπανάκι|recipe/kokkines-fakes-me-spanaki/
*Σούπα τραχανά με μανιτάρια και μανούρι|recipe/soupa-trachana-me-manitaria-kai-manouri/
Σούπα λαχανικών βελουτέ|recipe/soupa-lachanikon-veloute/
*Σούπα μπρόκολο βελουτέ|recipe/mprokolo-beloute/
*Ρεβυθοκεφτέδες|recipe/rebuthokeftedes/
Φαλάφελ|recipe/falafel/
*Μαυρομάτικα σαλάτα με αγγούρι και φέτα|recipe/mavromatika-salata-me-angouri-kai-feta/
*Κόκκινες φακές με ρύζι και λαχανικά|recipe/kokkines-fakes-me-rizi-kai-laxanika/
Σούπα με κόκκινες φακές|recipe/soupa-me-kokkines-fakes/
Βελουτέ φακής με καπνιστό σκουμπρί|recipe/beloute-fakis-me-kapnisto-skoumpri-kai-kremmudia/
Ρεβίθια και φακές με μελιτζάνες στη γάστρα|recipe/rebuthia-kai-fakes-me-melitzanes-sti-gastra/
Φασολάδα άσπρη|recipe/fasolada-aspri-anoiksiatiki/
Ρεβίθια σούπα με ντομάτα|recipe/revythia-soupa-me-ntomata/
#eggs
*Πατάτες τηγανητές με αυγό και λουκάνικο|recipe/patates-tiganites-me-avgo-kai-loukaniko/
*Αυγά ποσέ|recipe/avga-pose/
*Αυγά μπένεντικτ|recipe/avga-benedict/
*Scrambled eggs|recipe/avga-skrampl-scrambled-eggs/
*Shakshuka|recipe/shakshuka/
*Αυγά με ντομάτα|recipe/auga-me-ntomata/
*Κρεμμυδοτηγανίτες με φέτα|recipe/kremmidotiganites-me-feta/
Πατάτες με αυγά στον φούρνο|recipe/patates-me-avga-ston-fourno/
*Σύγκλινο με αυγά|recipe/sygklino-me-avga/
*Κολοκυθοανθοί ομελέτα|recipe/kolokyuoanthoi-omeleta/
*Ψητά αυγά στον φούρνο μέσα σε αβοκάντο|recipe/psita-avga-ston-fourno-mesa-se-avokanto/
*Pancakes με βρώμη και μπανάνα|recipe/ygieines-tiganites-me-vromi-kai-mpanana/
*Κρέπες χωρίς αυγά|recipe/krepes-xoris-avga/
Κρέπες γεμιστές|recipe/krepes-gemistes/
*Φρουτάλια|recipe/froutalia-androy-argyro/
*Ισπανικά tapas|recipe/ispanika-tapas/
*Πρωινό με βρώμη και ταχίνι|recipe/ygieino-proino-vromi-tachini/
*Porridge|recipe/porridge-poritz/
*Υγιεινό πρωινό στο γραφείο|recipe/igieino-proino-sto-grafeio/
*Σπανάκι με αυγά|recipe/spanaki-me-avga/
*Ομελέτα με σπανάκι|recipe/omeleta-me-spanaki/
*Αυγά μάτια|recipe/avga-matia/
*Αλμυρές βάφλες|recipe/almyres-vafles/
*Pancakes|recipe/pancakes/
Κρέπες με σπανάκι|recipe/krepes-me-spanaki/
*Ομελέτα με μανιτάρια|recipe/omeleta-me-manitaria/
*Ομελέτα με λουκάνικα|recipe/omeleta-me-loukanika/
*Ομελέτα με μπρόκολο|recipe/omeleta-me-mprokolo/
*Καγιανάς|recipe/strapatsada-kagianas/
*Αυγοφέτες με ζαμπόν και τυρί|recipe/abgofetes-me-zampon-kai-turi/
*French toast με ζαμπόν και τυρί|recipe/french-toast-ham-and-cheese/
*Ομελέτα|recipe/omeleta/
Φριτάτα|recipe/fritata/
*Ομελέτα με πατάτες|recipe/omeleta-me-patates/
*Ομελέτα με σπαράγγια|recipe/omeleta-me-sparangia/
Ισπανική ομελέτα|recipe/ispaniki-omeleta/
Ομελέτα φούρνου με πατάτες|recipe/omeleta-fournou-me-patates/
Εύκολη ομελέτα φούρνου (ιταλική στράτα)|recipe/efkoli-omeleta-fournou/
Ομελέτα φούρνου με λαχανικά|recipe/omeleta-fournou-me-lachanika/
*Ομελέτα στο air fryer|recipe/omeleta-sto-air-fryer/
#oven
*Πιπεριές γεμιστές με κοτόπουλο στο air fryer|recipe/piperies-gemistes-me-kotopoulo-sto-air-fryer/
*Κεφτεδάκια στον φούρνο|recipe/keftedakia-sto-fourno/
*Μπιφτέκια μοσχαρίσια|recipe/mpiftekia-moscharisia/
*Κλασικά μπιφτέκια|recipe/klasika-mpiftekia-syntagi/
*Μπιφτέκια με πολλά λαχανικά|recipe/biftekia-me-kima-kai-polla-laxanika/
*Μπιφτέκια με βρώμη|recipe/mpiftekia-me-vromi/
*Σουβλάκι θαλασσινών|recipe/souvlaki-thalassinon/
Κοτόπουλο μπουγιουρντί|recipe/kotopoulo-mpougiournti/
*Μπιφτέκια κοτόπουλο γεμιστά|recipe/mpiftekia-kotopoulo-gemista/
*Πικάντικες σαρδέλες φούρνου|recipe/pikantikes-sardeles/
*Φιλέτο κοτόπουλο στον φούρνο ζουμερό|recipe/zoumero-fileto-kotopoulo-sto-fourno/
*Σολομός ψητός με λαχανικά και σάλτσα ταρτάρ|recipe/solomos-psitos-me-laxanika-kai-saltsa-tartar/
*Σολομός στη λαδόκολλα με πολύχρωμες φακές|recipe/solomos-sti-ladokolla-me-poluxromes-fakes/
*Σολομός με σάλτσα τυριού|recipe/solomos-me-saltsa-turiou/
*Γαρίδες στον φούρνο με βούτυρο γαρίδας|recipe/garides-sto-fourno-me-voutyro-garidas/
Σουτζουκάκια φούρνου|recipe/soutzoukakia-sto-fourno/
*Κεμπάπ γιαουρτλού με σάλτσα εζμέ|recipe/kebab-giaourtlou-me-saltsa-ezme/
*Καλαμαράκια στον φούρνο|recipe/kalamarakia-sto-fourno/
*Καλαμαράκια πανέ στον φούρνο|recipe/kalamarakia-pane-ston-fourno/
*Μπιφτέκια γαλοπούλας|recipe/mpiftekia-galopoulas/
*Συκώτι στον φούρνο|recipe/sykoti-sto-fourno/
*Γαρίδες ψητές|recipe/garides-psites/
Ψαρονέφρι γεμιστό|recipe/psaronefri-gemisto/
*Φιλέτο κοτόπουλο στο air fryer|recipe/fileto-kotopoulo-sto-air-fryer/
*Φιλέτο ψάρι στον φούρνο με λαχανικά|recipe/fileto-psariou-me-laxanika/
Σπιτικός γύρος|recipe/spitikos-guros/
Σνίτσελ κοτόπουλο στον φούρνο ή στο τηγάνι|recipe/snitsel-kotopoulo-sto-fourno-sto-tigani/
Κεφτεδάκια κοτόπουλο|recipe/keftedakia-kotopoulo/
Σολομός στον φούρνο με πατάτες|recipe/solomos-sto-fourno-patates/
Κοτόπουλο με γλυκοπατάτες στον φούρνο|recipe/kotopoulo-me-glikopatates-sto-fourno/
Παϊδάκια κοτόπουλο|recipe/paidakia-kotopoulo/
Ρολό με κιμά κοτόπουλο|recipe/rolo-kimas-kotopoulo/
Φτερούγες κοτόπουλο στον φούρνο|recipe/fterouges-kotopoulo-glukoksini-saltsa/
Κοτόπουλο με λαχανικά στον φούρνο|recipe/kotopoulo-me-lachanika-sto-fourno/
*Χοιρινά μπριζολάκια στο air fryer|recipe/xoirina-brizolakia-sto-air-fryer/
*Fish sticks: ψάρι στο air fryer|recipe/fish-sticks/
Χοιρινές μπριζόλες στον φούρνο με πατάτες|recipe/choirines-mprizoles-sto-fourno-patates/
Μπριζόλες με ρύζι στον φούρνο|recipe/brizoles-me-rizi-sto-fourno/
Μπριάμ στο air fryer|recipe/briam-sto-air-fryer/
Μπακαλιάρος στον φούρνο|recipe/mpakaliaros-sto-fourno/
#comfort
*Σαλάτα με πλιγούρι, κράνμπερι και ξηρούς καρπούς|recipe/pligouri-salata-me-kranmperi-frouta-kai-xirous-karpous/
*Μαϊντανοσαλάτα με πλιγούρι και μυρωδικά|recipe/maintanosalata-me-pligouri-kai-murodika/
*Σαλάτα με κινόα και superfoods|recipe/salata-kinoa-superfoods/
*Σαλάτα κινόα|recipe/salata-kinoa-pikantiki/
*Σαλάτα με κινόα και κοτόπουλο|recipe/salata-kinoa-kai-kotopoulo/
*Πράσινη σαλάτα με σταφύλια και κινόα|recipe/prasini-salata-me-stafylia-kai-kinoa/
*Σαλάτα φακές με κινόα|recipe/kinoa-me-fakes-avokanto-kai-chaloumi/
*Φακές σαλάτα με τόνο|recipe/fakes-salata-me-kinoa-kai-tono/
Buddha bowl|recipe/buddha-bowl-ygieino-mpol-energeias/
*Υγιεινή σαλάτα με φακές και κους κους|recipe/salata-fakes-kous-kous-rodi-kai-feta/
*Ρυζοσαλάτα με λαχανικά|recipe/ryzosalata-me-lachanika/
*Εύκολο τυλιχτό σουβλάκι|recipe/soublaki-allios/
*Αραβική πίτα με κοτόπουλο|recipe/fantastiko-soublaki-tulixto-kai-arabiki-pita/
*Σαλάτα με ρόκα και φιλετάκια μοσχαριού|recipe/salata-me-roka-kai-filetakia-mosxariou/
*Steak sandwich|recipe/steak-sandwich/
*Lobster roll style με γαρίδες|recipe/lobster-roll-style-me-garides/
*Κιμαδοπιτάκια στο τηγάνι|recipe/kimadopitakia-paketakia-tou-mpournova/
*Burger|recipe/burger/
*Sloppy joe burger με κιμά|recipe/sloppy-joes/
*Cheeseburger|recipe/cheeseburger/
*Σαλάτα νισουάζ με φρέσκο σολομό|recipe/salata-nisouaz-me-fresko-solomo/
*Σαλάτα με καπνιστό σολομό, αβοκάντο και αυγό|recipe/salata-solomo-avokanto-kai-avgo/
*Κοτοσαλάτα με γιαούρτι|recipe/kotosalata-giaourti-diaitis/
*Σαλάτα με γαρίδες και αβοκάντο|recipe/salata-me-garides-kai-abokanto/
*Γαριδοσαλάτα|recipe/garidosalata/
*Σαλάτα με κινόα και γαρίδες|recipe/salata-kinoa-kai-garides/
*Σαλάτα με πλιγούρι και γαρίδες|recipe/salata-me-pligouri-garides-kai-taxini/
*Hot dog|recipe/hot-dog/
*Τονοσαλάτα για σάντουιτς|recipe/santouits-me-tonosalata/
*Ζεστό σάντουιτς με αραβική πίτα και ό,τι περίσσεψε|recipe/zesto-santouits-me-araviki-pita-kai-oti-perissepse/
*Κρύα σάντουιτς|recipe/krya-santouits-syntages/
Τάκος με κιμά|recipe/mexicanika-tacos-me-kima-kai-laxanika/
*Τάκος|recipe/takos-tragana-gia-party/
Τορτίγια στο φούρνο|recipe/tortigia-sto-fourno/
*Μαύρες φακές σαλάτα|recipe/mavres-fakes-salata/
*Ρεβύθια ψητά με σαλάτα|recipe/revythia-psita-me-salata/
*Τονοσαλάτα|recipe/tonosalata/
*Πίτσα express|recipe/pitsa-express/
*Κοτοσαλάτα|recipe/kotosalata/
*Κοτοσαλάτα με τραγανά τσιπς γλυκιάς πάπρικας|recipe/kotosalata-me-tragana-tsips-glukias-paprikas/
*Πατατοκροκέτες με ζαμπόν|recipe/patatokroketes-me-zambon/
*Γουακαμόλε με γαρίδες|recipe/gouakamole-me-garides/
*Ρεβύθια σαλάτα|recipe/revythia-salata/
*Ταμπουλέ (Tabbouleh)|recipe/tampoule-tabbouleh/
*Σαλάτα με κους κους|recipe/salata-me-kous-kous/
Πατατοσαλάτα με αυγά|recipe/patatosalata-me-auga/
*Πατατοσαλάτα με τόνο|recipe/patatosalata-me-tono/
*Σαλάτα νισουάζ|recipe/salata-nisouaz-nicoise-me-fresko-psito-tono/
*Πίτα με λουκάνικο|recipe/pita-spetzofai/
*Vegan hot dog|recipe/vegan-hot-dog/
*Corn dog|recipe/party-corn-dog-tou-george-howard/
*Τυροκροκέτες|recipe/turokroketes/
*Τυροκεφτέδες με ανθότυρο|recipe/tyrokeftedes-me-anthotyro/
*Κεφτεδάκια λαχανικών|recipe/keftedakia-lachanikon/
*Ανοιχτό σάντουιτς|recipe/anoichto-santouits/
*Ανοιχτό σάντουιτς με ψητά λαχανικά|recipe/anoixto-santouits/
*Πίτσα τσιαπάτα με χαλούμι και χωριάτικο λουκάνικο|recipe/pitsa-tsiapata-me-xaloumi-kai-xoriatiko-loukaniko/
*Σάντουιτς με αβοκάντο|recipe/santouits-me-avokanto-kai-lachanika/
*Σαλάτα ψητών λαχανικών με μοτσαρέλα και σάλτσα βασιλικού|recipe/salata-psiton-laxanikon-me-motsarela-saltsa-basilikou/
*Submarines sandwich|recipe/submarines-sandwich/
*Μπαγκέτα με αγγούρι, λιαστή ντομάτα και ελιά|recipe/mpagketa-me-aggouri-liasti-ntomata-kai-elia/
*Τεμπέλικα τυροπιτάκια|recipe/turopitakia/
*Μαυρομάτικα φασόλια σαλάτα|recipe/mavromatika-fasolia-salata/
*Φακές σαλάτα|recipe/fakes-salata/
*Σαλάτα με κόκκινα φρούτα και κατσικίσιο τυρί|recipe/salata-kokkina-frouta/
*Σαλάτα με φρέσκα σύκα|recipe/salata-me-freska-sika-katsikisio-tiri-kai-karidia/
*Φθινοπωρινή σαλάτα με σταφύλια|recipe/salata-me-stafylia/
*Μπρουσκέτα χωριάτικη|recipe/mprousketa-choriatiki/
*Burrata με ντοματίνια|recipe/burrata/
*Μπρουσκέτα με προσούτο|recipe/mprousketa-me-prosouto/
*Πίτσα σφολιάτας|recipe/pitsa-sfoliatas/
*Σαλάτα με μανιτάρια|recipe/zesti-salata-manitarion/
*Χωριάτικη σαλάτα σουβλάκι|recipe/xoriatiki-salata-soublaki/
*Καλοκαιρινή σαλάτα με κρίθινο παξιμάδι|recipe/kalokairini-salata-me-krithino-paximadi/
*Fajitas (φαχίτας) με κοτόπουλο|recipe/fajitas-me-kotopoulo/
*Σαλάτα ρυζιού με κοτόπουλο|recipe/salata-ruziou-me-kotopoulo/
*Σαλάτα με αυγό|recipe/salata-me-avgo/
*Tramezzini|recipe/tramezzini/
*Croque Madame|recipe/croque-madame/
*Σαλάτα με τόνο|recipe/salata-%C2%B5e-tono-apo-tin-argyro/
*Cobb salad|recipe/cobb-salad/
*Σαλάτα με ρύζι και κοτόπουλο|recipe/ruzosalata-me-kotopoulo/
*Μεσογειακή σαλάτα με ψητό κοτόπουλο|recipe/salata-mesogeiaki-me-zoumero-psito-kotopoulo/
*Αλμυρές τηγανίτες σαν πίτσα|recipe/tiganites-pitsa/
*Τυρόπιτα στο τηγάνι|recipe/tyropita-sto-tigani/
*Ρολάκια πίτσας με αραβικές πίτες|recipe/rolakia-pitsas-sto-tigani/
*Τηγανίτες με φέτα|recipe/zumaropites-me-feta/
Σκεπαστή πίτα με γύρο|recipe/skepasti-me-gyro/
*Chicken burger|recipe/zoumero-burger-kotopoulo-me-apistefti-saltsa/
*Μπέργκερ|recipe/mpergker/
*Club sandwich|recipe/club-sandwich/
*Croque monsieur|recipe/croque-monsieur/
*Μεξικάνικη τορτίγια με κοτόπουλο|recipe/mexikanikh-tortigia-me-kotopoulo/
*Τορτίγια με λαχανικά και τυρί κρέμα|recipe/tortigia-me-laxanika-kai-turi-krema/
*Burritos|recipe/burritos/
Κοτόπιτα|recipe/kotopita-tis-tempelas/
Καλτσόνε πίτσα|recipe/pitsa-kaltsone/
Εύκολη πίτσα για παιδιά|recipe/efkoli-pitsa-gia-paidia/
Οικογενειακή πίτσα|recipe/oikogeneiaki-pitsa/
Πίτσα πεπερόνι|recipe/pitsa-peperoni/
Πίτσα με μπέικον και αυγό|recipe/pitsa-me-mpeikon-kai-avgo/
Πίτα-πίτσα Μακεδονίας|recipe/pita-pitsa-makedonias/
Πίτσα με λουκάνικο|recipe/pitsa-pita-me-xoriatika-loukanika/
Πίτσα με σαλάμι και φέτα|recipe/pitsa-me-salami-kai-feta/
#sweet
*Αυγοφέτες με ψωμί του τοστ, σοκολάτα και μπανάνες|recipe/augofetes-gemistes-me-sokolata-kai-karamelomenes-mpananes/
*Εύκολα pancakes με ζύμη μπισκότου|recipe/eukola-pancakes/
*Lava cake|recipe/lava-cake/
*Γλυκό σε ποτήρι|recipe/gluko-sto-pi-kai-fi/
*Γιαουρτογλυκό με ανανά|recipe/epidorpio-me-giaourti-kai-anana/
*Δαμάσκηνα με γιαούρτι και καρύδια|recipe/damaskina-pose-me-giaourti-kai-karudia/
*Κρέμα βανίλια|recipe/krema-vanilia/
*Τηγανίτες μήλου|recipe/tiganites-milou-me-bouturomeno-meli/
*Τζαλέτια (τηγανίτες) Κέρκυρας|recipe/tzaletia-kerkyras/
*Λαλάγγια με ταχίνι και μέλι|recipe/tragana-lalagkia-me-taxini-kai-meli/
*Μηλόπιτα στο τηγάνι με καραμελωμένα μήλα|recipe/milopita-sto-tigani-me-karamelomena-mila/
*Τρουφάκια της τεμπέλας με βρώμη και ταχίνι|recipe/troufakia-energeias-me-vromi-kai-tachini/
*Χιονούλες με 3 υλικά|recipe/xionoules/
*Αυγοφέτες (french toast)|recipe/avgofetes-french-toast/
Τιραμισού χωρίς αυγά|recipe/light-tiramisou-xoris-auga/
*Κρέμα λεμονιού με 3 υλικά|recipe/krema-lemoni/
*Εύκολη κρέμα λεμονιού|recipe/eukoli-krema-lemoniou/
*Βάφλες με καραμέλα γάλακτος|recipe/bafles-me-sos-karamela-galaktos/
*Μουσταλευριά|recipe/moustalevria/
*Χαλβάς σιμιγδαλένιος χωρίς ζάχαρη|recipe/chalvas-choris-zachari/
*Χαλβάς σιμιγδαλένιος με σοκολάτα|recipe/xalvas-simigdalenios-me-sokolata/
*Χαλβάς σιμιγδαλένιος με πορτοκάλι|recipe/xalbas-simigdalenios-me-portokali/
Μους μόκα σοκολάτα|recipe/mous-moka-sokolata/
*Mug cake|recipe/mug-cake/
*Κρέμα σοκολάτας|recipe/krema-sokolatas/
*Μους αβοκάντο|recipe/mous-avokanto/
Μηλόπιτα|recipe/milopita/
Μπισκοτογλυκό ψυγείου|recipe/mpiskotogluko-psigeiou/
Γλυκό ψυγείου εύκολο με μπισκότα|recipe/glyko-psugeiou-eukolo-me-mpiskota/
Γρήγορο γλυκό ψυγείου|recipe/to-grigoro-gluko-tis-efis/
Τούρτα ψυγείου|recipe/tourta-psygeiou/
Μαρκίζ σοκολάτας με μπισκότα|recipe/markiz-sokolatas-me-mpiskota/
Cheesecake nutella|recipe/cheesecake-nutella/`) },
];

/* ---------- Προτεινόμενες πηγές ανά γλώσσα ---------- */
// host: η ακριβής διεύθυνση του site. Οι λίστες είναι στα sources-xx.js και κατεβαίνουν μόνο όταν χρειάζονται.
export const PLACES = {
  el: SOURCES.map(({ id, name, domain, recipes }) => ({ id, name, domain, cards: recipes.length > 0 })),
  en: [
    { id: 'recipetineats', name: 'RecipeTin Eats', domain: 'recipetineats.com', host: 'www.recipetineats.com' },
    { id: 'budgetbytes', name: 'Budget Bytes', domain: 'budgetbytes.com', host: 'www.budgetbytes.com' },
    { id: 'loveandlemons', name: 'Love and Lemons', domain: 'loveandlemons.com', host: 'www.loveandlemons.com' },
  ],
  fr: [
    { id: '750g', name: '750g', domain: '750g.com', host: 'www.750g.com' },
    { id: 'ptitchef', name: 'Ptitchef', domain: 'ptitchef.com', host: 'www.ptitchef.com' },
    { id: 'papilles', name: 'Papilles et Pupilles', domain: 'papillesetpupilles.fr', host: 'www.papillesetpupilles.fr' },
  ],
  de: [
    { id: 'lecker', name: 'Lecker', domain: 'lecker.de', host: 'www.lecker.de' },
    { id: 'einfachkochen', name: 'Einfach Kochen', domain: 'einfachkochen.de', host: 'www.einfachkochen.de' },
    { id: 'gutekueche', name: 'Gutekueche', domain: 'gutekueche.at', host: 'www.gutekueche.at' },
  ],
  es: [
    { id: 'directoalpaladar', name: 'Directo al Paladar', domain: 'directoalpaladar.com', host: 'www.directoalpaladar.com' },
    { id: 'rechupete', name: 'Recetas de rechupete', domain: 'recetasderechupete.com', host: 'www.recetasderechupete.com' },
    { id: 'recetasgratis', name: 'RecetasGratis', domain: 'recetasgratis.net', host: 'www.recetasgratis.net' },
  ],
  pt: [
    { id: 'pingodoce', name: 'Pingo Doce', domain: 'pingodoce.pt', host: 'www.pingodoce.pt' },
    { id: 'teleculinaria', name: 'TeleCulinária', domain: 'teleculinaria.pt', host: 'teleculinaria.pt' },
    { id: '24kitchen', name: '24Kitchen', domain: '24kitchen.pt', host: 'www.24kitchen.pt' },
  ],
  it: [
    { id: 'giallozafferano', name: 'GialloZafferano', domain: 'giallozafferano.it', host: 'ricette.giallozafferano.it' },
    { id: 'cucchiaio', name: 'Il Cucchiaio d’Argento', domain: 'cucchiaio.it', host: 'www.cucchiaio.it' },
    { id: 'benedetta', name: 'Fatto in casa da Benedetta', domain: 'fattoincasadabenedetta.it', host: 'www.fattoincasadabenedetta.it' },
  ],
};
const byDomain = Object.fromEntries(Object.entries(PLACES).flatMap(([lang, a]) => a.map(x => { x.cards ??= true; return [x.domain, { ...x, lang }]; })));
export const placeOf = domain => Object.hasOwn(byDomain, domain) ? byDomain[domain] : null;
const got = { el: Object.fromEntries(SOURCES.map(x => [x.domain, x.recipes])) };
export const readyList = domain => got[placeOf(domain)?.lang]?.[domain] || [];
// Ποιες γλώσσες λείπουν ακόμα για αυτές τις πηγές; Αν μια λίστα δεν κατέβει, δεν ξαναδοκιμάζεται μέχρι το επόμενο άνοιγμα.
const lacking = domains => [...new Set(domains.map(d => placeOf(d)?.lang))].filter(l => l && !got[l]);
export const pending = domains => lacking(domains).length > 0;
export const load = domains => Promise.all(lacking(domains).map(async l => {
  const text = await import(`./sources-${l}.js`).then(m => m.default).catch(() => ({}));
  got[l] = Object.fromEntries(PLACES[l].map(x => [x.domain, text[x.domain] ? list(x.host, text[x.domain]) : []]));
}));
