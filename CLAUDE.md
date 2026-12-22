# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Web irenasuhajova.cz (verze 2)

Jednostránkový web pro **Irenu Šuhajovou**, koučku osobního rozvoje (ICF), Praha + online. Zadavatelka je **Veronika** (web designérka a SEO specialistka). Komunikuj s ní česky, stručně a v odrážkách.

Web je **hotový a ladí se**. Fáze stavby z původního zadání (`dokonceni-webu.md`, `oprava-faze-1.md`) jsou uzavřené a `README.md` je historický (pořád v něm stojí „začni fází 1“).

Vložené zadání může být starší než pozdější rozhodnutí. Když je v rozporu s tímto souborem, nejdřív se zeptej. Stalo se to 11. 12.: zadání chtělo v Kontaktu fotku, Veronika logo.

## Podklady (čti podle potřeby, nejsou v gitu)
- `02-design-smer.md`: barvy, písma, layout sekcí a schválené výjimky. Nejdůležitější.
- `03-texty.md` + `03b-reference-cele.md`: texty. Pozor na záměrné odchylky níž.
- `04-fotky.md`, `05-technika.md`, `07-chybi-od-ireny.md`: fotky, technika a co chybí od Ireny.
- `reference/`: screenshoty inspirací (styl terezahribova.cz: fotka + text, hodně vzduchu).

## Jak web funguje
- Čisté HTML/CSS/vanilla JS, bez frameworku a bez buildu. Kontrolní skripty jsou v `nastroje/` (viz Postup). `web/` je kořen hostingu, nic jiného se nenahrává.
- Hosting je **Webkitty** (Apache, ne Vercel), takže pravidla platí přes `web/.htaccess`.
- Git: veřejné repo https://github.com/kezlinkova/irenasuhajova, větev `main`.
  - `.gitignore` povoluje jen `web/`, `nastroje/` (bez `node_modules`), `CLAUDE.md`, `.gitignore` a `.gitattributes`.
  - Podklady, poznámky k Ireně, zálohy, screenshoty a reference se nenahrávají, protože repo je veřejné.
  - Commituj a pushuj jen na pokyn Veroniky.
- `web/index.html` obsahuje celou stránku. Sekce mají id `s-cim-pomaham`, `jak-koucuji`, `spoluprace`, `cenik`, `reference`, `o-mne`, `firmy`, `faq`, `kontakt`.
- V `<head>` je JSON-LD (Person, ProfessionalService, Service s cenami, FAQPage). Při změně ceníku nebo FAQ ho uprav taky.
- `404.html` a `zasady-ochrany-osobnich-udaju.html` mají **vlastní kopii hlavičky, menu, cookie lišty a patičky** s absolutními cestami (`/css/…`, `/#kontakt`). Změnu loga, menu nebo patičky proto udělej ve všech 3 souborech.
- `web/css/style.css` (ne `styles.css`):
  - Na `--nav-vyska` závisí i `scroll-padding-top` (posun kotev), výška hera a stránka 404. Výšku měň jen přes tuto proměnnou a u loga v menu uprav i `sizes` ve všech 3 HTML.
  - Design tokeny jsou v `:root` (barvy, `--kontejner`, `--nav-vyska` 80px, od 980 px 96px, `--r-foto` 24px, `--r-karta` 16px).
  - Písma Lora + Ysabeau jsou self-hosted ve `web/fonts/`.
  - Sekce jsou v souboru v pořadí stránky a začínají komentářem `/* ---------- N. Název ---------- */`.
  - Oddělovače v řádkových seznamech v patičce dělá `::before` s `clip-path`, který skryje oddělovač na začátku zalomeného řádku.
- `web/js/script.js`:
  - Obsluhuje menu a animaci `.odhal` (IntersectionObserver, ohled na `prefers-reduced-motion`).
  - Formulář odesílá přes Formspree (fetch, honeypot `_gotcha`). `?typ=firma` nebo `data-typ="firma"` předvybere firemní zájem.
  - Cookie lišta + Consent Mode v2: GTM se načte až po souhlasu, souhlas je uložený v localStorage pod klíčem `cookie-souhlas`.
  - Měření jde přes Google Tag Manager `GTM-5FPHPZ69` (`GTM_ID` nahoře v souboru), uvnitř je GA4 `G-MJS6J094VV`. Formspree ID (`xjyraezv`) je jen v `action` formuláře. Odvolání souhlasu videa zase odstraní.
- CSS a JS se načítají s `?v=6` (zvýšeno 21. 12., web je od tohoto dne spuštěný). Hosting má CDN cache: adresu s novým číslem neotevírej na živém webu dřív, než jsou soubory nahrané, jinak se pod ní uloží stará verze. Před nasazením další větší změny číslo zvyš.
- Česká typografie: `&nbsp;` po jednopísmenných předložkách a spojkách, mezi číslem a jednotkou, před pomlčkou a v datech (`11.&nbsp;12.&nbsp;2026`). „e-mail“ dávej do `<span class="nezalomit">`.

## Technické požadavky (z Veroničiných instrukcí pro agenta)
- `.htaccess`:
  - Přesměrování www → bez www, `/index(.html)` → `/`, lomítko na konci → bez lomítka, `.html` → čistá adresa, plus interní překlad čistých adres na `.html`.
  - Pořadí pravidel drž, jinak vzniká smyčka a chyba 500.
  - Přesměrování http → https řeší hosting, do `.htaccess` nepatří.
- Bezpečnostní hlavičky v `.htaccess`:
  - Patří tam X-Frame-Options, X-Content-Type-Options, HSTS, Referrer-Policy a Permissions-Policy.
  - CSP je zatím jen Report-Only, takže žádné inline skripty ani styly. Před přepnutím na ostrou CSP zkontroluj konzoli na všech stránkách.
- `ErrorDocument 404 /404.html`, stránka 404 má `noindex`.
- Každá nová stránka potřebuje:
  - title, description, canonical na `https://irenasuhajova.cz/…` a Open Graph;
  - favicon SVG a záznam v `sitemap.xml` (při změně stránky aktualizuj `lastmod`).
  - Pokud jde o hlavní obsah, patří i do `llms.txt`. `robots.txt` odkazuje na sitemapu.
- Obrázky mimo první obrazovku mají `loading="lazy"`, hero ne (má `fetchpriority="high"`). Každý obrázek má `alt`, ozdobné mají `alt=""`.
- V patičce musí zůstat povinné údaje: jméno, sídlo, IČO a zápis v živnostenském rejstříku.

## Rozhodnutí, která mají přednost před podklady (10.–14. 12. 2026)

`02-design-smer.md` je místy zastaralý (karty v části 5, pozadí Ceníku a Kontaktu, výška menu). Při rozporu platí tento soubor.
- **Logo:**
  - V menu je od 22. 12. nové vodorovné logo (`logo-menu-400/800.webp`, zdroj `logo web 3.png`, záloha v `zalohy/2026-12-22-pred-logo-menu/`). V Kontaktu zůstává logo se jménem (`logo-jmeno-*.webp`). Výška loga v menu je pořád `--nav-vyska` − 8 px; původně měla od 980 px 88 px v navigaci 96 px, na mobilu 72 px v navigaci 80 px. Patička je bez loga.
  - Odkazy v menu mají 1.125rem.
  - Zdroje jsou `obrazky/logo 2.svg` a `Logo 1.svg` (uvnitř PNG na bílé, bílá je převedená na průhlednost).
- **Barvy:** `--zelena-svetla` (#E4F3E6) se používá jen pro CTA box „Patříte mezi lidi…“ a pozadí sekcí Ceník a Firmy. `--slunce` má jen sekce Jak koučuji a karta formuláře.
- **Zarovnání nadpisů:** nadpis nad obsahem přes celou šířku je na střed, nadpis v levém sloupci dvousloupcové sekce je vlevo.
- **Tučné písmo:** v odstavcích je tučně asi 20 vybraných frází (Ysabeau 600), hero je bez tučného.
- **Hero:**
  - H1 = nadtitulek „Koučka osobního rozvoje v Praze a online“ + claim „Když víte, že takhle už ne, ale nevíte, jak dál“ (bez tečky, zelený tah pod „jak dál“).
  - Perex: „Pomáhám lidem poznat sami sebe a žít naplněnější život.“
  - Pod perexem jsou 2 tlačítka podle cílovek (14. 12.): žluté „Individuální koučink →“ (`#cenik`) a obrysové „Pro firmy a organizace →“ (`#firmy`). „Domluvit úvodní hovor zdarma“ je jen v menu.
  - Pod tlačítky je „Spolupracovala jsem s:“ a 3 loga (`.hero__loga-seznam`, výška 26–36 px, šedá s opacity .7, barva na hover). Stejná loga jsou i ve Firmách (`.loga`), změnu dělej na obou místech. Na mobilu je fotka v heru čtvercová, aby hero nebylo moc dlouhé.
  - Pruh „ICF / 10+ let / hovor zdarma“ je přesunutý do O mně.
- **Jak koučuji:**
  - Bez fotky. Vlevo je úvod a citát „Lidé na spolupráci…“ (`.citat-linka`), vpravo 3 přínosy s fajfkou ve žlutém kolečku. Na desktopu jsou sloupce svisle vycentrované.
  - Texty jsou záměrně upravené proti `03-texty.md`: „Ke každému přistupuji…“, „Lidé…“ místo „Klientky…“ a věta o 10+ letech v korporátu je vypuštěná.
- **Jak spolupráce probíhá** je časová osa (`.osa`, CSS blok „(timeline)“). Varianty s kartami (A, B) Irena 11. 12. zamítla a jsou smazané, zůstaly v zálohách.
  - Od 900 px jsou 4 kroky vodorovně s linkou přes kolečka, pod 900 px je svislá osa (kolečka na prvním řádku H3).
  - Pod osou je odkaz „Podívejte se na ceník →“.
- **Ceník** má pozadí `--zelena-svetla` a u každého balíčku řádek „online nebo osobně v Praze“. Na desktopu je prostřední karta o 12 px vyšší nahoře i dole a má jemnější stín.
- **Reference:**
  - Nadtitulek „Reference“, H2 „Co říkají klienti“.
  - Hlavní citace je zkrácená („Spolupráce jednoznačně předčila…“) a má velkou žlutou uvozovku.
  - 4 citace jsou v bílých kartách, jména v kartách jsou menší než citace.
  - Jeden textový odkaz „Přečíst všechny reference ↓“ (`<details>`) rozbalí plné texty z `03b`.
- **O mně:** za odstavcem o korporátu je řádek faktů `.fakta` (tučně, žluté svislé oddělovače): „Akreditovaná koučka ICF“, „10+ let v korporátu“, „Úvodní hovor zdarma“.
- **Firmy:**
  - H2 „Spolupráce s firmami a organizacemi“ (i v JSON-LD a `llms.txt`). Úvodní odstavec je doslova od Ireny: „Pro firmy a jiné organizace realizuji individuální nebo týmový koučink…“.
  - 3 loga (Form Factory, YMCA, Díky, že můžem). YMCA a Díky, že můžem jsou zesvětlená na stejnou šeď jako Form Factory. Tlačítko je žluté.
- **Ohlasy z workshopů** (21. 12., blok `.ohlasy` ve Firmách): videa na výšku, 3 citace v kartách a rozbalovací plné texty.
  - Svolení ke zveřejnění jmen a videí Veronika potvrdila 21. 12. V textech jsou opravené jen překlepy a čárky.
  - Náhledy videí jsou uložené na webu (`video-*-600.webp`), YouTube se načte až po souhlasu.
  - Přes `file://` hlásí YouTube chybu 153, přehrávání zkoušej jen přes http(s).
- **FAQ** má nadtitulek „Otázky a odpovědi“.
- **Kontakt** má pozadí papíru (ne `--slunce`), aby logo nezanikalo. Karta formuláře má pozadí `--slunce` (14. 12.), pole jsou bílá. Levý sloupec:
  - Logo se jménem (`.kontakt__logo`, 200 px, od 640 px 240 px). Veronika chce logo, ne fotku.
  - Pod ním je jeden svislý seznam `.kontakt__seznam`: e-mail, telefon, Instagram, LinkedIn a „Osobně Praha, online odkudkoliv“ (bez odkazu).
  - Každý řádek má lineární ikonku 20 px, mezi řádky je 14 px, bez oddělovačů.
- **Formulář** má nad tlačítkem větu „Ozvu se vám co nejdříve…“.

## Tvrdá pravidla
- Používej jen barvy a 2 písma z `02-design-smer.md`.
- Žádný text ve žluté. Ozdobné prvky ve žluté jsou v pořádku a mají `aria-hidden`. Kontrast textu musí být aspoň 4,5 : 1.
- Texty neměň a fakta nevymýšlej bez pokynu Veroniky. Vyká se („vy/vám“ s malým písmenem).
- Na webu nesmí být viditelné TODO ani placeholder. Co chybí, na webu není.
- Žádné emoji, stock fotky, slider ani tmavé plochy.

## Postup při změnách
- Před změnou zálohuj dotčené soubory do `zalohy/RRRR-MM-DD-pred-<co>/`.
- Lokální server se nespouští, stránku otevírej přes `file:///E:/AI_LAB/01-projects/3_suhajova/v2/web/index.html`. Python (s Pillow) i Node jsou k dispozici.
- Kontrolní skripty spouštěj z kořene projektu (Playwright je v `nastroje/node_modules`, používá `channel: 'chrome'`):
  - `SEKCE=1 node nastroje/screenshoty.mjs <složka> index 360,390,768,1440,2560`:
    - Udělá screenshoty sekcí i celé stránky a vypíše vodorovné přetečení a chyby konzole.
    - Sám vynutí viditelnost `.odhal`, načte obrázky a zruší sticky navigaci.
    - Místo `index` jde zadat i `404` nebo `zasady-ochrany-osobnich-udaju`. Bez `SEKCE=1` dělá jen celou stránku.
    - Soubory pojmenovává podle `id` sekce. Sekce bez `id` dostane chybný název (rozcestník byl `s01-paticka`), proto má každá sekce mít `id`.
    - Bez složky ukládá rovnou do `screenshoty/`, proto raději piš do scratchpadu a vybrané soubory zkopíruj.
  - `node nastroje/test-funkci.mjs <složka>`:
    - Zkouší cookie lištu, FAQ, reference, formulář (Formspree je podvržený), kotvy, H1 a JSON-LD.
    - Hláška o chybě 500 je záměrná, jde o test chybového stavu formuláře.
- Každá změna musí projít na 360, 390, 768, 1440 a 2560 px: přetečení 0 a žádné chyby v konzoli.
- Screenshoty ukládej do `screenshoty/` jako `sNN-<id-sekce>-<šířka>.png` a `index-full-<šířka>.png`. Čísla jdou podle pořadí sekcí od hera (s00) a posunou se, když sekce přibude nebo zmizí.

## Před spuštěním doplnit
- Video `R44NbLJoDBQ` (Firemní workshop 1) je na webu, ale po spuštění hlásí chybu, dokud Irena na YouTube nepovolí vkládání. Veronika to 21. 12. takto chtěla.
- Případně nové fotky od Ireny (`07-chybi-od-ireny.md`).
