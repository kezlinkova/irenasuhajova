# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Web irenasuhajova.cz (verze 2)

Jednostránkový web pro **Irenu Šuhajovou**, koučku osobního rozvoje (ICF), Praha + online. Zadavatelka je **Veronika** (web designérka a SEO specialistka). Komunikuj s ní česky, stručně a v odrážkách.

Web je **hotový a ladí se**. Fáze stavby z původního zadání (`dokonceni-webu.md`, `oprava-faze-1.md`) jsou uzavřené. Když Veronika takové zadání vloží znovu, nespouštěj ho doslova, přepsalo by pozdější rozhodnutí. Nejdřív se zeptej.

## Podklady (čti podle potřeby)
- `02-design-smer.md`: barvy, písma, layout sekcí a schválené výjimky. Nejdůležitější.
- `03-texty.md` + `03b-reference-cele.md`: texty. Pozor na záměrné odchylky níž.
- `04-fotky.md`, `05-technika.md`, `07-chybi-od-ireny.md`: fotky, technika a co chybí od Ireny.
- `reference/`: screenshoty inspirací (styl terezahribova.cz: fotka + text, hodně vzduchu).

## Jak web funguje
- Čisté HTML/CSS/vanilla JS, bez frameworku, bez buildu a bez testů. `web/` je kořen hostingu (Apache), nic jiného se nenahrává.
- `web/index.html` obsahuje celou stránku. Sekce mají id `s-cim-pomaham`, `jak-koucuji`, `spoluprace`, `cenik`, `reference`, `o-mne`, `firmy`, `faq`, `kontakt`.
- V `<head>` je JSON-LD (Person, ProfessionalService, Service s cenami, FAQPage). Při změně ceníku nebo FAQ ho uprav taky.
- `web/css/style.css` (ne `styles.css`):
  - Design tokeny jsou v `:root` (barvy, `--kontejner`, `--nav-vyska` 80px, `--r-foto` 24px, `--r-karta` 16px).
  - Písma Lora + Ysabeau jsou self-hosted ve `web/fonts/`.
  - Sekce jsou v souboru v pořadí stránky a začínají komentářem `/* ---------- N. Název ---------- */`.
  - Oddělovače v řádkových seznamech (patička, kontakt) dělá `::before` s `clip-path`, který skryje oddělovač na začátku zalomeného řádku.
- `web/js/script.js`:
  - Obsluhuje menu a animaci `.odhal` (IntersectionObserver, ohled na `prefers-reduced-motion`).
  - Formulář odesílá přes Formspree (fetch, honeypot `_gotcha`). `?typ=firma` nebo `data-typ="firma"` předvybere firemní zájem.
  - Cookie lišta + GA4 Consent Mode v2: gtag se načte až po souhlasu, souhlas je uložený v localStorage pod klíčem `cookie-souhlas`.
  - Placeholdery `FORMSPREE_ID` a `GA4_ID` jsou nahoře v souboru.
- Podstránky `zasady-ochrany-osobnich-udaju.html` a `404.html` používají absolutní cesty (`/css/…`, `/#kontakt`).
- `.htaccess` dělá čisté URL bez `.html` a cache. CSP je zatím jen Report-Only, takže žádné inline skripty ani styly.
- CSS a JS se načítají s `?v=1`. Před nasazením větší změny číslo zvyš.
- Česká typografie: `&nbsp;` po jednopísmenných předložkách a spojkách, mezi číslem a jednotkou a před pomlčkou. „e-mail“ dávej do `<span class="nezalomit">`.

## Rozhodnutí, která mají přednost před podklady (10.–11. 12. 2026)
- Logo (11. 12. 2026): v menu je znak bez textu (`logo-znak-*.webp`), logo se jménem (`logo-jmeno-*.webp`) je jen v Kontaktu nad seznamem kontaktů. Patička je bez loga. Zdroje jsou `obrazky/logo 2.svg` a `Logo 1.svg` (uvnitř PNG na bílé, bílá je převedená na průhlednost). Staré `logo-nav-*.webp` web už nepoužívá. Navigace má 80 px.
- Ve Firmách jsou 3 loga: Form Factory, YMCA a Díky, že můžem (zesvětlené jako YMCA).
- `--zelena-svetla` (#E4F3E6) se používá jen pro CTA box „Patříte mezi lidi…“ a pozadí sekce Firmy. Tlačítko ve Firmách je žluté. Logo YMCA je zesvětlené, aby bylo stejně šedé jako Form Factory.
- **Hero** (11. 12.): H1 = nadtitulek „Koučka osobního rozvoje v Praze a online“ + claim „Když víte, že takhle už ne, ale nevíte, jak dál“ (bez tečky, zelený tah pod „jak dál“). Perex: „Pomáhám lidem poznat sami sebe a žít naplněnější život.“ Starý claim „Všechny odpovědi máte v sobě“ už nikde není (title, description, OG ani JSON-LD ho neobsahovaly).
- Zarovnání nadpisů: nadpis nad obsahem přes celou šířku je na střed, nadpis v levém sloupci dvousloupcové sekce je vlevo.
- **Jak koučuji** je bez fotky.
  - Vlevo je úvod a citát „Lidé na spolupráci…“ (`.citat-linka`), vpravo 3 přínosy s fajfkou ve žlutém kolečku.
  - Na desktopu jsou sloupce svisle vycentrované.
  - Texty jsou záměrně upravené proti `03-texty.md`: „Ke každému přistupuji…“, „Lidé…“ místo „Klientky…“ a věta o 10+ letech v korporátu je vypuštěná.
- **Jak spolupráce probíhá**: DOČASNĚ jsou na stránce 3 verze ke srovnání v tomto pořadí: časová osa (`#spoluprace`, kam vede menu; CSS blok „(timeline)“), varianta A s ikonkami v kolečku (`#spoluprace-a`, `.kroky--kolecka`) a varianta B bez ikonek (`#spoluprace-b`, `.kroky--bez-ikon`). Verze s ikonkami ve čtverečku je smazaná (11. 12.). Po výběru nechat jednu, s id `spoluprace`, a smazat zbytek i s CSS. Popis verze s kartami:
  - Kroky jsou karty ve stylu ivafilipi.cz (přání Ireny), časová osa je zrušená. Od 1100 px jsou 4 vedle sebe, mezi 600 a 1100 px 2×2, na mobilu pod sebou.
  - Karty jsou bílé, mají tenký rámeček, `--r-karta` a stejnou výšku. Nahoře vlevo je velké číslo 01–04 (Lora, `--zluta`), vpravo ikonka 44 px na `--slunce`. Obojí má `aria-hidden`.
  - Pod kartami je odkaz „Podívejte se na ceník →“.
- **Ceník** má u každého balíčku řádek „online nebo osobně v Praze“. Na desktopu je prostřední karta o 12 px vyšší nahoře i dole a má jemnější stín.
- **Reference**:
  - Nadtitulek „Reference“, H2 „Co říkají klienti“.
  - Hlavní citace je zkrácená („Spolupráce jednoznačně předčila…“) a má velkou žlutou uvozovku.
  - 4 citace jsou v bílých kartách.
  - Jeden textový odkaz „Přečíst všechny reference ↓“ (`<details>`) rozbalí plné texty z `03b`.
- **FAQ** má nadtitulek „Otázky a odpovědi“. **Formulář** má nad tlačítkem větu „Ozvu se vám co nejdříve…“. **Kontakt** (levý sloupec, 11. 12.): logo se jménem (`.kontakt__logo`, 200 px, od 640 px 240 px; Veronika chce logo, ne fotku), pod ním jeden svislý seznam `.kontakt__seznam`. V něm jsou e-mail, telefon, Instagram, LinkedIn a „Osobně Praha, online odkudkoliv“ (bez odkazu), každý řádek má lineární ikonku 20 px. Mezi řádky je mezera 14 px a oddělovače nejsou.
- V odstavcích je tučně asi 20 vybraných frází (Ysabeau 600), hero je bez tučného.

## Tvrdá pravidla
- Používej jen barvy a 2 písma z `02-design-smer.md`.
- Žádný text ve žluté. Ozdobné prvky ve žluté jsou v pořádku a mají `aria-hidden`. Kontrast textu musí být aspoň 4,5 : 1.
- Texty neměň a fakta nevymýšlej bez pokynu Veroniky. Vyká se („vy/vám“ s malým písmenem).
- Na webu nesmí být viditelné TODO ani placeholder. Co chybí, na webu není.
- Žádné emoji, stock fotky, slider ani tmavé plochy.

## Postup při změnách
- Před změnou zálohuj dotčené soubory do `zalohy/RRRR-MM-DD-pred-<co>/`.
- Lokální server se nespouští, stránku otevírej přes `file:///E:/AI_LAB/01-projects/3_suhajova/v2/web/index.html`. Python i Node (Playwright, `channel: 'chrome'`) jsou k dispozici.
- Kontrolní skripty jsou v `nastroje/` (Playwright je nainstalovaný v `nastroje/node_modules`). Spouštěj je z kořene projektu:
  - `SEKCE=1 node nastroje/screenshoty.mjs <složka> index 360,390,768,1440,2560`: screenshoty sekcí i celé stránky, vypíše přetečení a chyby konzole. Bez `SEKCE=1` jen celou stránku. Bez složky ukládá rovnou do `screenshoty/`, proto raději pište složku ve scratchpadu a vybrané soubory zkopírujte.
  - `node nastroje/test-funkci.mjs <složka>`: cookie lišta, FAQ, reference, formulář (Formspree je podvržený), kotvy, H1 a JSON-LD. Hláška o chybě 500 je záměrná, jde o test chybového stavu formuláře.
  - Sekce číslují screenshoty od hera (s00), takže Spolupráce je `s03-spoluprace-*`.
- Ověřuj screenshoty na 360, 390, 768, 1440 a 2560 px:
  - Vodorovné přetečení musí být 0 a v konzoli nesmí být chyby.
  - Před screenshotem vynuť viditelnost `.odhal` (`opacity:1; transform:none; transition:none`), načti obrázky jako eager a skryj cookie lištu i sticky navigaci.
  - Ukládej do `screenshoty/` jako `s0N-<id-sekce>-<šířka>.png` a `index-full-<šířka>.png`.

## Před spuštěním doplnit
Formspree ID a GA4 ID (`web/js/script.js` + `action` formuláře), datum účinnosti v zásadách (zakomentovaný odstavec) a případně nové fotky od Ireny (`07-chybi-od-ireny.md`). Fotky `detail-voda-*` a `detail-vrba-*` jsou z webu smazané (záloha v `zalohy/2026-12-11-pred-spoluprace-karty/obrazky/`).
