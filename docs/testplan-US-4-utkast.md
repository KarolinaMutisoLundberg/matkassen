❯ /testplan US-4

Searched for 1 pattern

Jag har läst US-4, bestallningar.ts, leverans.ts, betalning.ts, avisering.ts, avbokningsvägen i app.ts och kontraktet. Bryttiden står i US-1:3: söndag kl. 23.59 veckan före leveransveckan. Tider i testfallen är svensk tid med UTC inom parentes. Jag har inte ändrat några filer.

Testplan US-4: Avboka en beställning

Risker

S = sannolikhet, K = konsekvens, båda 1–3.

Id: R1
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: En avbokning
godtas efter bryttiden, mellan måndag 00.00 och 00.59
svensk vintertid (01.59 sommartid). Köket har redan
börjat packa enligt plocklistan, men kunden får
pengarna tillbaka. Kassen packas och levereras ändå,
eller så stämmer inte plocklistan längre.
S: 3
K: 3
Varför: Bryttiden räknas som måndag 00.00 UTC
(src/leverans.ts:40). Det är samma fel som i US-1:s
R1.
────────────────────────────────────────
Id: R2
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Två
avbokningar som kommer samtidigt ger två
återbetalningar. Matkassen betalar tillbaka dubbelt,
vilket bryter mot US-4:3.
S: 2
K: 3
Varför: Status kontrolleras före await aterbetala och
sätts först efteråt (src/bestallningar.ts:68–72).
Båda anropen hinner alltså förbi kontrollen. Ett
dubbelklick räcker.
────────────────────────────────────────
Id: R3
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Om
aviseringstjänsten fallerar kan hela servern krascha,
så att ingen kund kan beställa eller avboka.
S: 2
K: 3
Varför: void this.aviserare.skicka(...) saknar catch
(src/bestallningar.ts:73). Ett avvisat promise som
ingen hanterar avslutar Node-processen. Simulatorn
fallerar aldrig, så felet syns inte i testerna idag.
────────────────────────────────────────
Id: R4
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Betaltjänsten
svarar inte vid återbetalningen. Kunden får ett fel
som inte står i kontraktet. Om pengarna ändå gick
tillbaka står beställningen kvar som BETALD, och ett
nytt försök ger en dubbel återbetalning.
S: 2
K: 2
Varför: Kontraktet har inget 502-svar för DELETE, och
aterbetala skickar ingen idempotensnyckel.
────────────────────────────────────────
Id: R5
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Bryttiden
räknas fel kring vecka 53, årsskiftet eller
sommartid. Kunden kan avboka fel dygn.
S: 2
K: 2
Varför: Veckan räknas fram med egen ISO-logik, och 2026
har en vecka 53.
────────────────────────────────────────
Id: R6
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Vem som
helst kan avboka vilken beställning som helst om hen
vet id:t. Id:na är löpnummer som b-5001 och b-5002,
så de går att gissa. Kunden får ingen kasse och vet
inte varför.
S: 3
K: 3
Varför: DELETE kontrollerar inte vem som anropar, och
systemet har ingen inloggning.
────────────────────────────────────────
Id: R7
Kategori: Data
Risk: vad går fel, för vem, hur märks det: En avbokad
beställning ligger kvar på plocklistan, eller så
försvinner en betald beställning från den. Köket
packar fel.
S: 1
K: 3
Varför: Plocklistan filtrerar på BETALD, vilket är
enkelt, men den är den viktigaste konsekvensen av en
avbokning.
────────────────────────────────────────
Id: R8
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Avbokningen
ger kunden rätt att använda VALKOMMEN20 igen.
Rabatten används två gånger.
S: 2
K: 1
Varför: Bara beställningar med status BETALD räknas som
tidigare beställningar. Se US-2 fråga 3.
────────────────────────────────────────
Id: R9
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Fel belopp
återbetalas, till exempel utan frakt, bara en del av
beloppet eller med fel referens. Kunden får för lite
eller för mycket tillbaka.
S: 1
K: 3
Varför: aterbetala tar bara emot en referens, så
beloppet bestäms av betaltjänsten.
────────────────────────────────────────
Id: R10
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Det sparas
inte när beställningen avbokades eller när
återbetalningen gjordes. Kundtjänsten kan inte svara
på frågor om det.
S: 2
K: 1
Varför: Bestallning har bara fältet skapad. Kravet
säger inget om det här.
────────────────────────────────────────
Id: R11
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Kunden får
inget meddelande, eller ett meddelande utan belopp,
och vet inte om pengarna kommer tillbaka.
S: 2
K: 2
Varför: Meddelandet skickas en gång utan nytt försök,
och texten innehåller bara id:t.
────────────────────────────────────────
Id: R12
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Kunden
avbokar en andra gång och får ett otydligt svar. Hen
tror att det blir en ny återbetalning eller att något
gick fel.
S: 2
K: 1
Varför: Kravet säger bara att ingen ny återbetalning
görs, inte vad kunden ska få för svar.

Testfall

Betaltjänsten och aviseringstjänsten byts ut mot dubbletter som spelar in anropen. Klockan skickas in. Beställningarna gäller vecka 2026-W49 med leverans tisdag 1 december och bryttid söndag 29 november kl. 23.59, om inget annat sägs.

Gränsvärden:

- Tid i förhållande till bryttiden: 23:58:59, 23:59:30 och 00:00:00.
- Bryttid i vintertid (+1), i sommartid (+2) och dagen då sommartiden börjar.
- Vecka 2026-W53 och 2027-W01.
- Status BETALD eller AVBOKAD.
- Antal avbokningsanrop: 1, 2, och 2 samtidigt.

Id: T1
Risk: R7, R9, R11
Indata: Betald beställning, avbokas 2026-11-25 kl.
12.00 (11:00Z)
Förväntat resultat: Status AVBOKAD. En återbetalning
med beställningens betalningsreferens. Ett meddelande
till kunden. GET visar AVBOKAD. Beställningen finns
inte på plocklistan för 2026-W49.
────────────────────────────────────────
Id: T2
Risk: R1
Indata: Avbokas 2026-11-29 kl. 23:58:59 (22:58:59Z)
Förväntat resultat: Godtas som i T1.
────────────────────────────────────────
Id: T3
Risk: R1
Indata: Avbokas 2026-11-29 kl. 23:59:30 (22:59:30Z)
Förväntat resultat: OSÄKER: se fråga 1.
────────────────────────────────────────
Id: T4
Risk: R1
Indata: Avbokas 2026-11-30 kl. 00:00:00
(2026-11-29T23:00:00Z)
Förväntat resultat: Felet BRYTTID_PASSERAD (409).
Status BETALD, ingen återbetalning, inget meddelande.
Koden godtar avbokningen idag.
────────────────────────────────────────
Id: T5
Risk: R1
Indata: Avbokas 2026-11-30 kl. 00:59:59 (23:59:59Z)
Förväntat resultat: Som T4. Koden godtar avbokningen
idag.
────────────────────────────────────────
Id: T6
Risk: R1
Indata: Avbokas tisdag 2026-12-01 kl. 10.00, efter
leveransen
Förväntat resultat: Som T4.
────────────────────────────────────────
Id: T7
Risk: R5
Indata: Vecka 2027-W13 (sommartiden börjar söndag 28
mars). Avbokas 2027-03-28 kl. 23:58 (21:58Z) och
2027-03-29 kl. 00:30 (2027-03-28T22:30Z)
Förväntat resultat: Första avbokningen godtas. Den
andra får felet BRYTTID_PASSERAD.
────────────────────────────────────────
Id: T8
Risk: R5
Indata: Vecka 2026-W53 (leverans 29 december). Avbokas
2026-12-27 kl. 23:58 (22:58Z) och 2026-12-28 kl.
00:00 (2026-12-27T23:00Z)
Förväntat resultat: Första avbokningen godtas. Den
andra får felet BRYTTID_PASSERAD.
────────────────────────────────────────
Id: T9
Risk: R5
Indata: Vecka 2027-W01 (leverans 5 januari). Avbokas
2027-01-03 kl. 23:58 (22:58Z)
Förväntat resultat: Godtas.
────────────────────────────────────────
Id: T10
Risk: R12
Indata: Avbokning två gånger i följd före bryttiden
Förväntat resultat: Exakt en återbetalning. Status
AVBOKAD. OSÄKER: vilket svar det andra anropet ska få
och om ett nytt meddelande ska skickas, se fråga 2.
────────────────────────────────────────
Id: T11
Risk: R12
Indata: En avbokad beställning avbokas igen efter
bryttiden
Förväntat resultat: Ingen ny återbetalning. OSÄKER: om
svaret ska vara BRYTTID_PASSERAD eller beställningen
med status AVBOKAD, se fråga 2.
────────────────────────────────────────
Id: T12
Risk: R2
Indata: Två avbokningar av samma beställning samtidigt,
och betaltjänsten svarar efter 50 ms
Förväntat resultat: Exakt en återbetalning. Status
AVBOKAD.
────────────────────────────────────────
Id: T13
Risk: R4
Indata: Betaltjänsten kastar ett fel vid
återbetalningen
Förväntat resultat: Status förblir BETALD och inget
meddelande skickas. OSÄKER: felkod och HTTP-status,
se fråga 3.
────────────────────────────────────────
Id: T14
Risk: R4
Indata: Betaltjänsten tar emot återbetalningen men
svarar inte, och kunden avbokar igen
Förväntat resultat: Den totala återbetalningen är högst
det betalda beloppet. OSÄKER: se fråga 3.
────────────────────────────────────────
Id: T15
Risk: R3, R11
Indata: Aviseringstjänsten kastar ett fel
Förväntat resultat: Avbokningen gäller: status AVBOKAD
och återbetalningen är gjord. Servern svarar på nästa
anrop. OSÄKER: om meddelandet ska skickas igen, se
fråga 5.
────────────────────────────────────────
Id: T16
Risk: R6
Indata: Kund B avbokar kund A:s beställning b-5001
Förväntat resultat: Avbokningen avvisas: kund A:s
beställning är fortfarande BETALD och ingen
återbetalning görs. OSÄKER: hur kunden identifieras
och vilken felkod det blir, se fråga 4.
────────────────────────────────────────
Id: T17
Risk: –
Indata: Avbokning av b-9999, som inte finns
Förväntat resultat: Felet BESTALLNING_SAKNAS (404),
enligt kontraktet.
────────────────────────────────────────
Id: T18
Risk: R9
Indata: Snabb × 1 med VALKOMMEN20 (betalt 37900 öre
enligt US-2), avbokas före bryttiden
Förväntat resultat: 37900 öre återbetalas, alltså hela
beloppet inklusive frakt. OSÄKER: se fråga 6.
────────────────────────────────────────
Id: T19
Risk: R8
Indata: Kundens enda beställning, gjord med
VALKOMMEN20, avbokas. Kunden lägger sedan en ny
beställning med VALKOMMEN20
Förväntat resultat: OSÄKER: se fråga 7.
────────────────────────────────────────
Id: T20
Risk: R7
Indata: Två betalda beställningar i 2026-W49, den ena
avbokas
Förväntat resultat: Plocklistan för 2026-W49 innehåller
bara den som inte avbokades.

Frågor till verksamheten

1. T3: Bryttiden är "söndag kl. 23.59". Gäller den till och med 23:59:59, eller tar den slut när klockan slår 23:59?
2. T10, T11: Vilket svar ska kunden få när en beställning som redan är avbokad avbokas igen: beställningen med status AVBOKAD, eller ett fel? Gäller samma svar efter bryttiden? Ska kunden få ett nytt meddelande?
3. T13, T14: Vad ska hända om betaltjänsten inte svarar vid återbetalningen? Kontraktet har ingen felkod för DELETE, så kontraktet behöver ändras först. Får kunden försöka igen, och hur undviker vi dubbel återbetalning?
4. R6, T16: Vem får avboka en beställning, och hur ska systemet veta att det är kunden själv? Vilken felkod ska ett obehörigt försök få?
5. R11, T15: Ska meddelandet skickas igen om aviseringen misslyckas? Ska meddelandet innehålla det återbetalda beloppet?
6. T18: Ska hela beloppet återbetalas, inklusive frakt? Ska det gå att avboka bara en del av beställningen, till exempel 1 av 3 kassar?
7. R8, T19: Får en kund använda VALKOMMEN20 igen efter att ha avbokat sin första beställning? Det är samma fråga som US-2 fråga 3.
8. R10: Ska det sparas och visas när beställningen avbokades och när återbetalningen gjordes?

Tre avvikelser och svagheter hittade jag när jag läste koden. De två första bör rättas innan testerna skrivs:

- Bryttiden räknas i UTC (R1): avbokningar godtas upp till en timme efter bryttiden, två timmar i sommartid. T4 och T5 kommer att fallera.
- Samtidiga avbokningar (R2): två anrop samtidigt, till exempel ett dubbelklick, kan ge dubbel återbetalning. T12 kan fallera.
- Aviseringen (R3): ett fel från aviseringstjänsten kan krascha servern. Det syns först mot en riktig tjänst, eftersom simulatorn aldrig fallerar.

Cooked for 1m 30s · done 5:29 PM

───────────────────────────────────────────────────────────
❯
────────────────

| Acceptanskriterium                                    | Risk                                                                                                                                           | Testförslag |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| **AC 1 – Avbokning före bryttiden och återbetalning** | **R4** – När betaltjänsten inte svarar kan beställningen stå kvar som betald trots att pengarna återbetalats. Berör även AC 3 vid nytt försök. | T13, T14    |
| **AC 1**                                              | **R7** – En avbokad beställning kan ligga kvar på plocklistan, eller en betald beställning kan försvinna från den.                             | T1, T20     |
| **AC 1**                                              | **R9** – Fel belopp kan återbetalas.                                                                                                           | T1, T18     |
| **AC 2 – Avbokning efter bryttiden avvisas**          | **R1** – Fel tidszon kan göra att sena avbokningar godtas.                                                                                     | T2–T6       |
| **AC 2**                                              | **R5** – Bryttiden kan räknas fel vid sommartid, vecka 53 eller årsskiftet.                                                                    | T7–T9       |
| **AC 3 – En ny avbokning ger ingen ny återbetalning** | **R2** – Två samtidiga avbokningar kan ge dubbel återbetalning.                                                                                | T12         |
| **AC 3**                                              | **R12** – Vid en ny avbokning kan svaret vara otydligt för kunden.                                                                             | T10, T11    |
