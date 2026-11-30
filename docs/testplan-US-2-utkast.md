❯ /testplan US-2

Searched for 3 patterns, listed 1 directory, ran 1 shell command

Jag har läst US-2, pris.ts, rabattkoder.ts, bestallningar.ts, app.ts, public/app.js och kontraktet. Nu skriver jag planen.

Testplan US-2: Pris, rabatt och frakt

Jag har inte ändrat några filer. Förväntade resultat kommer ur kravet, inte ur koden. Kravet säger att priserna är inklusive 12 % moms, så momsen är 12/112 av beloppet att betala. Tider anges i svensk tid med UTC inom parentes. Där koden ger ett annat resultat än kravet står det i riskens motivering. Det är alltså kända avvikelser, inte förväntade resultat.

Risker

S = sannolikhet, K = konsekvens, båda 1–3.

Id: R1
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Frakten blir
inte fri när summan efter rabatt är exakt 800 kr. En
kund med två snabbkassar betalar 59 kr för mycket och
ser det på kvittot.
S: 3
K: 2
Varför: Koden använder > i stället för >=
(src/pris.ts:47), så 80000 öre ger frakt.
────────────────────────────────────────
Id: R2
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Momsen
räknas som 12 % av beloppet i stället för 12/112.
Kvittot visar för hög moms och bokföringen får fel
underlag.
S: 3
K: 3
Varför: src/pris.ts:54 räknar belopp × 12/100. För 459
kr blir det 55,08 kr i stället för 49,18 kr.
────────────────────────────────────────
Id: R3
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: En utgången
rabattkod godtas för länge eftersom sista dagen
räknas i UTC. Matkassen ger rabatt efter att koden
har gått ut.
S: 3
K: 1
Varför: src/rabattkoder.ts:33 slutar dagen 23:59:59Z.
Det är 00.59 svensk vintertid och 01.59 sommartid
dagen efter.
────────────────────────────────────────
Id: R4
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Rabatten
dras efter frakten, eller så bedöms den fria frakten
på delsumman före rabatt. Kunden får fri frakt fast
hen inte ska ha det, eller tvärtom.
S: 1
K: 2
Varför: Ordningen är lätt att vända på, men kravet
säger tydligt att rabatten räknas före frakten.
────────────────────────────────────────
Id: R5
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Avrundning
eller flyttal ger en öres skillnad mellan kvittots
rader. Att betala blir då inte delsumma − rabatt +
frakt.
S: 1
K: 2
Varför: Med dagens priser och procentsatser kan bara
momsen få decimaler. Ett pris eller en procentsats
som ändras kan ge nya fall.
────────────────────────────────────────
Id: R6
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Priser eller
procentsatser i koden stämmer inte med kraven. Kunden
får fel pris.
S: 2
K: 3
Varför: Priserna står i kraven, men kodernas
procentsatser gör det inte. Bara namnen antyder 20,
10 och 15 %.
────────────────────────────────────────
Id: R7
Kategori: Data
Risk: vad går fel, för vem, hur märks det: VALKOMMEN20
bedöms fel när kunden har en avbokad beställning
eller en betalning som misslyckats. Kunden får
rabatten fel eller nekas den fel.
S: 2
K: 2
Varför: Koden räknar bara beställningar med status
BETALD. Kravet säger inte om en avbokad beställning
räknas som "tidigare betald".
────────────────────────────────────────
Id: R8
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Två
beställningar som skickas samtidigt med VALKOMMEN20
får båda rabatten. Matkassen förlorar intäkter.
S: 2
K: 1
Varför: Kontrollen görs före await debitera, så båda
beställningarna kan passera innan någon av dem är
sparad.
────────────────────────────────────────
Id: R9
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Klienten
skickar med egna belopp eller en egen procentsats och
servern använder dem. Kunden kan välja sitt eget
pris.
S: 1
K: 3
Varför: API:et bygger NyBestallning från bestämda fält,
så risken är låg, men konsekvensen är stor.
────────────────────────────────────────
Id: R10
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Samma person
skapar nya konton med nya e-postadresser och använder
VALKOMMEN20 flera gånger.
S: 2
K: 1
Varför: Varje ny e-postadress blir en ny kund. Det är
oklart om verksamheten vill stoppa det.
────────────────────────────────────────
Id: R11
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Flera
rabattkoder i samma anrop, till exempel en lista
eller en kommaseparerad sträng, ger dubbel rabatt.
S: 1
K: 2
Varför: Kravet tillåter högst en kod. Fältet är en
sträng, men en JSON-lista görs om med String().
────────────────────────────────────────
Id: R12
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Kunden ser
inte vad beställningen kostar innan hen betalar,
vilket var syftet med storyn. Beloppen visas först på
kvittot efter att pengarna är dragna.
S: 3
K: 2
Varför: Det finns ingen endpoint för att se priset i
förväg, och webbsidan visar beloppen först när
beställningen är betald. Inget acceptanskriterium
täcker det.
────────────────────────────────────────
Id: R13
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Beloppet som
dras hos betaltjänsten skiljer sig från beloppet att
betala på kvittot. Kunden kan inte stämma av sin
betalning.
S: 1
K: 3
Varför: Det är samma variabel i koden idag, men det
behöver bevakas om koden ändras.
────────────────────────────────────────
Id: R14
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Kvittot
saknar en rad eller visar fel belopp jämfört med det
som sparats. Kunden kan inte kontrollera vad hen har
betalat.
S: 1
K: 2
Varför: Svaret på POST och svaret på GET ska båda
innehålla alla fem beloppen.
────────────────────────────────────────
Id: R15
Kategori: Data
Risk: vad går fel, för vem, hur märks det: En kod
skriven med små bokstäver eller med mellanslag, som
host10 eller valkommen20, godtas eller avvisas på ett
oväntat sätt.
S: 2
K: 1
Varför: Koden normaliserar strängen. Kravet säger inget
om det.
────────────────────────────────────────
Id: R16
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Ett ogiltigt
antal ger en delsumma i stället för ett fel.
Beställningen får då fel belopp.
S: 1
K: 2
Varför: Kravet hänvisar till US-1:s gräns på 1–3
kassar.

Testfall

Alla belopp är i öre. Beloppen anges i ordningen delsumma / rabatt / frakt / att betala / moms. När inget annat sägs är kunden ny och beställningen görs före bryttid.

Gränsvärden:

- Antal: 0, 1, 3, 4.
- Summa efter rabatt för fri frakt: 79999, 80000, 80001.
- HOST10:s sista stund: 2026-12-31 23:59:59 och 2027-01-01 00:00.
- SOMMAR15:s sista stund: 2026-08-31 23:59:59 och 2026-09-01 00:00.
- Antal tidigare betalda beställningar för VALKOMMEN20: 0 och 1.

Id: T1
Risk: R6, R2
Indata: Snabb × 1, ingen kod
Förväntat resultat: 40000 / 0 / 5900 / 45900 / 4918
────────────────────────────────────────
Id: T2
Risk: R6, R2
Indata: Vego × 1, ingen kod
Förväntat resultat: 54900 / 0 / 5900 / 60800 / 6514
────────────────────────────────────────
Id: T3
Risk: R6, R2
Indata: Familj × 1, ingen kod
Förväntat resultat: 69900 / 0 / 5900 / 75800 / 8121
────────────────────────────────────────
Id: T4
Risk: R6, R16
Indata: Familj × 3 (övre gräns för antal)
Förväntat resultat: 209700 / 0 / 0 / 209700 / 22468
────────────────────────────────────────
Id: T5
Risk: R1
Indata: Snabb × 2, ingen kod (summan är exakt 800 kr)
Förväntat resultat: 80000 / 0 / 0 / 80000 / 8571
────────────────────────────────────────
Id: T6
Risk: R1
Indata: Enhetstest av frakten för summa efter rabatt
79999, 80000 och 80001
Förväntat resultat: 5900, 0 och 0
────────────────────────────────────────
Id: T7
Risk: R4, R6
Indata: Snabb × 2, HOST10, 2026-11-25
Förväntat resultat: 80000 / 8000 / 5900 / 77900 / 8346.
Rabatten räknas först, så summan hamnar under 800 kr.
OSÄKER: förutsätter att HOST10 ger 10 %.
────────────────────────────────────────
Id: T8
Risk: R4, R6
Indata: Vego × 2, VALKOMMEN20, ny kund
Förväntat resultat: 109800 / 21960 / 0 / 87840 / 9411.
OSÄKER: förutsätter 20 %.
────────────────────────────────────────
Id: T9
Risk: R4, R6
Indata: Familj × 1, VALKOMMEN20, ny kund
Förväntat resultat: 69900 / 13980 / 5900 / 61820 / 6624. OSÄKER: förutsätter 20 %.
────────────────────────────────────────
Id: T10
Risk: R5
Indata: Alla nio kombinationer av kasse och antal 1–3,
var och en utan kod, med HOST10 och med VALKOMMEN20
Förväntat resultat: Alla belopp är heltal. Att betala =
delsumma − rabatt + frakt. Moms = att betala ×
12/112, avrundat till närmaste öre.
────────────────────────────────────────
Id: T11
Risk: R16
Indata: Vego med antal 0, 4, 1,5 och "två"
Förväntat resultat: Felet OGILTIGT_ANTAL. Ingen
debitering och ingen beställning.
────────────────────────────────────────
Id: T12
Risk: R7
Indata: VALKOMMEN20, kunden har 1 tidigare betald
beställning
Förväntat resultat: Felet RABATTKOD_BARA_FORSTA. Ingen
debitering och ingen beställning.
────────────────────────────────────────
Id: T13
Risk: R7
Indata: VALKOMMEN20, kundens enda tidigare beställning
är avbokad
Förväntat resultat: OSÄKER: se fråga 3.
────────────────────────────────────────
Id: T14
Risk: R7
Indata: VALKOMMEN20, kundens tidigare försök fick felet
BETALTJANST_SVARAR_INTE
Förväntat resultat: Koden godtas och 20 % dras,
eftersom ingen betald beställning finns.
────────────────────────────────────────
Id: T15
Risk: R3
Indata: HOST10 2026-12-31 kl. 23:59:59 (22:59:59Z)
Förväntat resultat: Koden godtas och 10 % dras.
────────────────────────────────────────
Id: T16
Risk: R3
Indata: HOST10 2027-01-01 kl. 00:00:00
(2026-12-31T23:00:00Z)
Förväntat resultat: Felet RABATTKOD_UTGANGEN. OSÄKER:
tidszonen, se fråga 2.
────────────────────────────────────────
Id: T17
Risk: R3
Indata: SOMMAR15 2026-08-31 kl. 23:59:59 (21:59:59Z),
och 2026-09-01 kl. 00:00 (2026-08-31T22:00:00Z)
Förväntat resultat: Första tidpunkten: koden godtas med
15 %. Andra tidpunkten: felet RABATTKOD_UTGANGEN.
────────────────────────────────────────
Id: T18
Risk: R3
Indata: SOMMAR15 2026-11-25
Förväntat resultat: Felet RABATTKOD_UTGANGEN
────────────────────────────────────────
Id: T19
Risk: R3
Indata: HOST10 2026-12-27, beställning till vecka
2027-W01 med leverans 5 januari 2027
Förväntat resultat: OSÄKER: se fråga 4.
────────────────────────────────────────
Id: T20
Risk: R11
Indata: Rabattkod som listan ["HOST10","VALKOMMEN20"]
och som strängen "HOST10,VALKOMMEN20"
Förväntat resultat: Beställningen avvisas och ingen
debitering görs. OSÄKER: vilken felkod det ska bli,
se fråga 5.
────────────────────────────────────────
Id: T21
Risk: R9
Indata: Snabb × 1 med de extra fälten attBetalaOre: 1,
rabattOre: 40000 och rabattProcent: 100
Förväntat resultat: Fälten ignoreras. Beloppen blir
desamma som i T1 och betaltjänsten debiteras 45900.
────────────────────────────────────────
Id: T22
Risk: R8
Indata: Två samtidiga beställningar med VALKOMMEN20
från samma nya kund
Förväntat resultat: Exakt en beställning får rabatten.
Den andra får felet RABATTKOD_BARA_FORSTA, eller så
räknas den utan rabatt (se fråga 6).
────────────────────────────────────────
Id: T23
Risk: R13
Indata: T5 och T8 med en betaltjänst som spelar in
anropen
Förväntat resultat: Det debiterade beloppet är 80000
respektive 87840, alltså lika med att betala på
kvittot.
────────────────────────────────────────
Id: T24
Risk: R14
Indata: T1, därefter GET /bestallningar/{id}
Förväntat resultat: Både POST-svaret och GET-svaret
innehåller delsumma, rabatt (0), frakt, att betala
och moms med samma värden som i T1.
────────────────────────────────────────
Id: T25
Risk: R15
Indata: Koderna host10 och HOST10
Förväntat resultat: OSÄKER: se fråga 7.
────────────────────────────────────────
Id: T26
Risk: R12
Indata: Kunden väljer snabb × 1 men har inte betalat än
Förväntat resultat: Kunden ser att beställningen kostar
459 kr innan pengarna dras. OSÄKER: inget
acceptanskriterium kräver det, se fråga 1.

Frågor till verksamheten

1. R12, T26: Storyn lovar att kunden ser priset innan hen betalar, men inget acceptanskriterium kräver det, och idag visas beloppen först på kvittot. Ska det finnas en prisförhandsvisning före betalningen?
2. R3, T16: Ska "till och med 31 december" gälla svensk tid, så att koden går ut vid midnatt i Sverige?
3. R7, T13: Räknas en avbokad och återbetald beställning som en "tidigare betald beställning" för VALKOMMEN20?
4. T19: Ska en rabattkod gälla på beställningsdagen eller på leveransdagen?
5. R11, T20: Vilken felkod ska ett anrop med mer än en rabattkod få? Kontraktet har ingen egen kod för det. Ska det bli OKAND_RABATTKOD?
6. R8, T22: När två första beställningar skickas samtidigt med VALKOMMEN20, ska den andra avvisas eller läggas utan rabatt?
7. R15, T25: Ska koderna godtas oavsett stora och små bokstäver och med mellanslag runt?
8. R6, T7–T9: Vilken procentsats ger varje kod? Kraven anger den inte, och testfallen förutsätter 20, 10 och 15 % utifrån kodernas namn.
9. R10: Är det godtagbart att en person får VALKOMMEN20 igen genom att registrera sig med en ny e-postadress?
10. R2, R5: Har frakten också 12 % moms? Ska ett belopp som hamnar exakt på ett halvt öre avrundas uppåt? Med dagens priser kan det inte hända, men det kan bli aktuellt om priserna ändras.

Tre avvikelser hittade jag när jag läste koden:

- Frakt vid exakt 800 kr (R1): koden tar ut frakt fast kravet säger 0 kr. T5 kommer att fallera.
- Moms (R2): koden räknar 12 % av beloppet i stället för 12/112. T1–T5 kommer att fallera på moms.

───────────────────────────────────────────────────────────
❯

| Acceptanskriterium                     | Risk                                                                                         | Testförslag   |
| -------------------------------------- | -------------------------------------------------------------------------------------------- | ------------- |
| **AC 1 – Pris och antal kassar**       | **R6** – Fel pris eller fel rabattprocent. Rabattprocenten berör även AC 2.                  | T1–T4, T7–T9  |
| **AC 1 – Pris och antal kassar**       | **R16** – Ogiltigt antal kan ge en delsumma. Själva antalsgränsen hör till US-1:2.           | T4, T11       |
| **AC 2 – Rabatt före frakt**           | **R4** – Rabatten och frakten beräknas i fel ordning. Berör även AC 5.                       | T7–T9         |
| **AC 2 – Högst en rabattkod**          | **R11** – Flera rabattkoder kan ge dubbel rabatt.                                            | T20           |
| **AC 2 – Rabattkod**                   | **R15** – Små bokstäver eller mellanslag i koden hanteras på ett oväntat sätt.               | T25           |
| **AC 3 – VALKOMMEN20**                 | **R7** – Tidigare avbokade eller misslyckade köp kan påverka rätten till rabatt på fel sätt. | T12–T14       |
| **AC 3 – VALKOMMEN20**                 | **R8** – Samtidiga beställningar kan båda få förstarabatten.                                 | T22           |
| **AC 3 – VALKOMMEN20**                 | **R10** – Samma person kan få förstarabatt via flera konton.                                 | Inget angivet |
| **AC 4 – Tidsbegränsade rabattkoder**  | **R3** – En rabattkod kan godtas efter att den har gått ut.                                  | T15–T19       |
| **AC 5 – Fri frakt från 800 kr**       | **R1** – Frakt tas ut när summan efter rabatt är exakt 800 kr.                               | T5, T6        |
| **AC 6 – Moms**                        | **R2** – Momsen som visas på kvittot räknas för högt.                                        | T1–T3         |
| **AC 6 – Avrundning och kvittobelopp** | **R5** – Avrundning kan göra att kvittots belopp inte går ihop. Berör även totalsumman.      | T10           |
