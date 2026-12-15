# Teststrategi för Matkassen

## Verksamhetens information

Följande information kommer från verksamhetens
åtta punkter i föreläsning D3-F1.

V:n i riskmatrisen hänvisar till respektive punkt
nedan. V:? innebär att information från
verksamheten saknas eller behöver förtydligas.

1. Bryttiden gäller svensk tid, både sommar- och
   vintertid. Plocklistan skapas måndag kl. 00.00.
   Beställningar som inte finns på listan packas inte.

2. Postnummer med mellanslag ska godtas och sparas
   utan mellanslag, exempelvis 114 55 som 11455.

3. Det finns kunder med ett enda namn, dubbelnamn
   och efternamn i flera delar.

4. Priserna inkluderar moms. Momsen beräknas som
   beloppet multiplicerat med 12/112.

5. Den vanligaste beställningen är två Snabbkassar.
   Den kostar exakt 800 kr och ska ha fri frakt.

6. Allergiuppgifter är känsliga hälsouppgifter.
   De får inte förekomma i loggar, testdata eller
   meddelanden till fel person.

7. Betaltjänsten tillhandahålls av en extern
   leverantör och kan svara långsamt eller inte alls.
   Kunden får aldrig debiteras två gånger för
   samma beställning.

8. Söndag kväll är veckans belastningstopp.
   Ungefär en tredjedel av veckans beställningar
   kommer under de sista två timmarna före bryttiden.

### Valda risker för testdesign

Efter genomförd riskanalys och prioritering har 17 risker
valts ut för fortsatt testdesign. Urvalet bygger på
riskvärde, verksamhetens behov, säkerhet, ekonomiska
konsekvenser och påverkan på kunden.

| Risk-ID  | Risk                                                   | Riskvärde |
| -------- | ------------------------------------------------------ | --------: |
| US-1 R1  | Bryttiden beräknas i fel tidszon.                      |         9 |
| US-1 R2  | Giltig leveransvecka 53 avvisas.                       |         6 |
| US-1 R3  | Betaltjänsten svarar inte.                             |         6 |
| US-1 R9  | Obehöriga kan beställa i någon annans namn.            |         9 |
| US-1 R14 | Enhetstestet testar sin egen mock.                     |         6 |
| US-2 R1  | Frakt tas ut vid exakt 800 kr.                         |         6 |
| US-2 R2  | Momsen beräknas fel.                                   |         9 |
| US-2 R9  | Klienten kan manipulera priser och rabatter.           |         3 |
| US-2 R13 | Debiterat belopp avviker från kvittot.                 |         3 |
| US-3 R6  | Kunder utanför leveransområdet godtas.                 |         6 |
| US-3 R8  | Kunduppgifter försvinner vid omstart.                  |         9 |
| US-3 R9  | Obehöriga kan läsa känsliga personuppgifter.           |         9 |
| US-3 R10 | Registrerade e-postadresser avslöjas.                  |         6 |
| US-4 R1  | Avbokningar godtas efter bryttiden.                    |         9 |
| US-4 R3  | Aviseringstjänsten kan få servern att sluta svara.     |         6 |
| US-4 R5  | Bryttiden beräknas fel vid särskilda kalenderperioder. |         4 |
| US-4 R7  | Plocklistan innehåller felaktiga beställningar.        |         3 |

## Risker

### US-1 - Lägga en beställning

| Id  | Risk |   S |   K | Värde | Källa |
| --- | ---- | --: | --: | ----: | ----- |

| R1 | Bryttiden beräknas i fel tidszon. Kunden kan beställa efter bryttiden och betala för en kasse som inte packas. | 3 | 3 | 9 | US-1:3, V:1, V:8 |

| R2 | En giltig leveransvecka 53 kan avvisas. Då kan Matkassen förlora beställningar för den veckan. | 2 | 3 | 6 | US-1:1 |

| R3 | Betaltjänsten svarar inte. Kunden blir väntande och riskerar dubbeldebitering vid ett nytt beställningsförsök. | 2 |3 | 6 | US-1:4, V:7|

| R4 | Kunden kan debiteras trots att betalsvaret går förlorat och ingen beställning skapas. | 2 | 3 | 6 | US-1:4, V:7 |

| R5 | Om aviseringstjänsten fallerar kan kunden bli utan leveransmeddelande och servern kan sluta svara. | 2 | 3 | 6 | US-1:1 |

| R6 | Kunden debiteras två gånger för samma beställning. | 2 | 2 | 4 | US-1:1, V:7 |

| R7 | Felaktigt antal godtas, vilket kan leda till att kunden debiteras för fel antal kassar. | 2 | 2 | 4 | US-1:2 |

| R8 | Beställningar till passerade veckor eller veckor för långt fram i tiden godtas, vilket försvårar kökets planering. | 2 |2 | 4 | US-1:1, US-1:3, V:1, V:? |

| R9 | Vem som helst kan beställa i någon annans namn genom att ange ett annat kundnummer, och den kunden debiteras. | 3 | 3 | 9 | US-1, V:? |

| R10 | Klienten kan skicka med ett eget pris och därigenom påverka beloppet som debiteras. | 1 |3 | 3 | US-1:1, US-2 |

| R11 | Obehöriga kan läsa andra kunders beställningsuppgifter. | 2 | 3 | 6 | US-1:? |

| R14 | Fel i beställningsflödet riskerar att inte upptäckas eftersom enhetstestet endast testar sin egen mock och inte produktionskoden.| 3 | 2 | 6 | US-1 |

#### Uppföljning av R1 efter incidenten 2026-11-09

Riskbedömningen i tabellen ovan (S 3, K 3, värde 9) är den
ursprungliga bedömningen, gjord före incidenten och rättningen.
Den står kvar oförändrad. Hela utredningen finns i
`docs/incident.md`.

**Status:** Risken har realiserats. Felet är återskapat, rättat
och verifierat i utvecklingsmiljön, och regressionstester har
lagts till.

**Så realiserades risken.** Natten till måndag 9 november 2026
skapades plocklistan för vecka 46 kl. 00.00 svensk tid, men
ordertjänsten räknade bryttiden som måndag 00.00 UTC, alltså 01.00
svensk tid. Under timmen däremellan godkändes, betalades och
bekräftades sju beställningar som inte kom med på plocklistan:
13 matkassar för totalt 7 916 kr. Det är just den följd som R1
beskriver. Incidenten bekräftar att den identifierade risken var relevant och att den beskrivna konsekvensen kunde uppstå.

**Varför testerna inte fångade felet.** Testfallen TF-1:1.2,
TF-1:1.3 och TF-1:1.5 var designade men inte automatiserade. Det
enda befintliga testet av bryttiden (`tests/enhet/leverans.test.ts`)
prövade fredagen före och onsdagen i leveransveckan, långt från
gränsen. Därför kunde ett fel på en timme inte upptäckas.

**Återskapande.** Testet `tests/integration/bryttid-incident.test.ts`
spelar upp kunden k-2764:s beställning (`req-f83605`) med en
injicerad klocka satt till `2026-11-08T23:11:09Z`, alltså 00.11.09
svensk tid. Före rättningen var båda testfallen röda. Beställningen
godkändes med 201 i stället för 409, och vecka 46 erbjöds
fortfarande som valbar leveransvecka.

**Rättning.** `bryttid()` i `src/leverans.ts` räknar nu måndag
00.00 i tidszonen `Europe/Stockholm`, med hänsyn till sommar- och
vintertid. Bryttiden blir då söndag 23.00 UTC vintertid och
söndag 22.00 UTC sommartid. Beställning, avbokning och listan över
valbara leveransveckor använder samma funktion.

**Regressionstester som nu täcker risken:**

| Testfil                                      | Nivå        | Kontrollerar                                                                                   | Motsvarar                                 |
| -------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `tests/integration/bryttid-incident.test.ts` | integration | Beställning kl. 00.11 svensk tid avvisas med 409 `BRYTTID_PASSERAD` och ingen debitering sker. | TF-1:1.3 (annan tidpunkt efter bryttiden) |
| `tests/integration/bryttid-incident.test.ts` | integration | Vecka 46 erbjuds inte längre kl. 00.11 svensk tid.                                             | Nytt, ej i testfallstabellen              |
| `tests/enhet/bryttid-tidszon.test.ts`        | enhet       | Bryttiden för vecka 46 är `2026-11-08T23:00:00Z` (vintertid).                                  | TF-1:1.3 på enhetsnivå                    |
| `tests/enhet/bryttid-tidszon.test.ts`        | enhet       | Bryttiden för vecka 26 är `2026-06-21T22:00:00Z` (sommartid).                                  | TF-1:1.5 på enhetsnivå                    |
| `tests/enhet/bryttid-tidszon.test.ts`        | enhet       | Beställning går igenom söndag 23.59.59 men inte måndag 00.00.00 svensk tid.                    | TF-1:1.2 och TF-1:1.3 på enhetsnivå       |

Efter rättningen var resultatet: incidenttesterna 2 av 2 gröna,
enhets- och integrationstester 392 av 392 gröna, e2e-tester 3 av 3
gröna, och typecheck och lint utan fel.

**Kvar att göra för R1:**

- Integrationstesterna TF-1:1.2, TF-1:1.3 och TF-1:1.5 med exakt
  de tidpunkter som testfallstabellen anger är fortfarande inte
  automatiserade.
- Verksamheten behöver bekräfta hur "söndag kl. 23.59" ska tolkas.
  Rättningen godtar beställningar till och med 23.59.59 svensk tid,
  med midnatt som exklusiv gräns.
- Det är inte utrett om version 2.14.1 ändrade plocklistejobbets
  schema och därmed utlöste felet.
- Ordertjänsten och plocklistejobbet bör utgå från samma bryttid.
  Det kan inte kontrolleras i det här repot, eftersom
  plocklistejobbets schemaläggning inte finns här.

### US-2 - Pris, rabatt och frakt

| Id  | Risk |   S |   K | Värde | Källa |
| --- | ---- | --: | --: | ----: | ----- |

| R1 | Frakt tas ut när summan efter rabatt är exakt 800 kr, vilket leder till att kunden betalar 59 kr för mycket. | 3 | 2 | 6 | US-2:5, V:5 |

| R2 | Momsen beräknas fel, vilket leder till att kvittot visar för hög moms och bokföringen får felaktigt underlag. | 3 | 3 | 9 | US-2:6, V:4 |

| R6 | Felaktiga priser eller rabattprocentsatser används, vilket leder till att kunden debiteras fel belopp. | 2 | 3 | 6 | US-2:1, US-2:2, V:? |

| R9 | Klienten kan skicka egna priser eller rabattprocentsatser och därigenom påverka beloppet som debiteras. | 1 | 3 | 3 | US-2:1, US-2:2 |

| R12 | Kunden får inte information om beställningens totala pris innan betalningen genomförs. | 3 | 2 | 6 | US-2, V:? |

| R13 | Beloppet som debiteras skiljer sig från beloppet på kvittot, vilket gör att kunden inte kan kontrollera sin betalning. | 1 | 3 | 3 | US-2 |

### US-3 - Registrera kund

| Id  | Risk |   S |   K | Värde | Källa |
| --- | ---- | --: | --: | ----: | ----- |

| R1 | Kunder med endast ett namn får en felaktig eller utebliven etikett, vilket kan leda till leveransproblem. | 3 | 2 | 6 | US-3:6, V:3, V:? |

| R2 | Namn med flera delar formateras fel på etiketten, vilket kan göra att budet inte hittar rätt mottagare. | 3 | 2 | 6 | US-3:6, V:3, V:? |

| R3 | Felaktig HTTP-status returneras när e-postadressen redan finns, vilket kan leda till att klienten hanterar felet felaktigt. | 3 | 2 | 6 | US-3:4, API-kontraktet |

| R4 | Samma e-postadress kan registreras flera gånger genom användning av versaler eller mellanslag, vilket kan leda till att förstarabatten används flera gånger. | 2 | 2 | 4 | US-3:4, US-2:3, V:? |

| R5 | Giltiga postnummer med mellanslag avvisas, vilket kan leda till att kunden ger upp registreringen. | 3 | 2 | 6 | US-3:2, V:2 |

| R6 | Gränserna för leveransområdet hanteras felaktigt, vilket kan leda till att kunder utanför området registreras och beställer utan att kunna få leverans. | 2 | 3 | 6 | US-3:1, US-3:3 |

| R7 | Ogiltiga e-postadresser godtas eller giltiga adresser avvisas, vilket kan förhindra registrering eller leveransmeddelanden. | 2 | 2 | 4 | US-3:2, US-1:1, V:? |

| R8 | Kunduppgifter och kundnummer försvinner när servern startas om, vilket leder till att befintliga kunder inte längre kan lägga beställningar. | 3 | 3 | 9 | US-3:1, V:? |

| R9 | Obehöriga kan läsa andra kunders personuppgifter och känsliga allergiuppgifter. | 3 | 3 | 9 | US-3:5, V:6, V:? |

| R10 | Felmeddelandet EPOST_FINNS avslöjar för obehöriga vilka e-postadresser som tillhör registrerade kunder. | 3 | 2 | 6 | US-3:4, V:? |

### US-4 - Avboka en beställning

| Id  | Risk |   S |   K | Värde | Källa |
| --- | ---- | --: | --: | ----: | ----- |

| R1 | Avbokningar godtas efter bryttiden eftersom tiden beräknas i fel tidszon, vilket kan leda till att kunden får pengarna tillbaka trots att kassen packas och levereras. | 3 | 3 | 9 | US-4:2, US-1:3, V:1 |

| R2 | Samtidiga avbokningar av samma beställning kan leda till att kunden får dubbel återbetalning. | 2 | 3 | 6 | US-4:3 |

| R3 | Om aviseringstjänsten fallerar kan hela servern sluta svara, vilket förhindrar kunder från att beställa eller avboka. | 2 | 3 | 6 | /testplan US-4 |

| R4 | Betaltjänsten svarar inte vid återbetalningen och beställningen står kvar som betald trots att pengarna återbetalats, vilket kan leda till dubbel återbetalning vid ett nytt försök. | 2 | 2 | 4 | US-4:1, US-4:3, V:7, V:? |

| R5 | Bryttiden beräknas fel vid vecka 53, årsskiftet eller övergång till sommartid, vilket kan leda till att avbokningar godtas eller avvisas vid fel tidpunkt. | 2 | 2 | 4 | US-4:2, US-1:3, V:1 |

| R6 | Obehöriga kan avboka andra kunders beställningar, vilket leder till att kunder blir utan sina beställda matkassar. | 3 | 3 | 9 | US-4, V:? |

| R7 | Avbokade beställningar ligger kvar på plocklistan eller betalda beställningar försvinner från den, vilket leder till att köket packar fel. | 1 | 3 | 3 | US-4:1, V:1 |

| R9 | Fel belopp återbetalas, vilket leder till att kunden får för lite eller för mycket pengar tillbaka. | 1 | 3 | 3 | US-4:1, V:? |

### Testfall

Risk-ID anges enligt formatet R[US]:[risknummer].
Testfalls-ID anges enligt formatet TF-[US]:[risknummer].[testfallsnummer].

| Id  | Risk | Nivå | Indata | Förväntat resultat |
| --- | ---- | ---- | ------ | ------------------ |

| TF-1:1.2 | R1:1 | integration | Beställ en kasse söndag 2026-11-29 kl. 23.59.30 svensk tid till vecka 49. | 201. Beställningen skapas med status BETALD. |

| TF-1:1.3 | R1:1 | integration | Beställ en kasse måndag 2026-11-30 kl. 00.00 svensk tid till vecka 49. | 409 BRYTTID_PASSERAD. Ingen beställning skapas och ingen debitering sker. |

| TF-1:1.5 | R1:1 | integration | Beställ en kasse måndag 2026-06-29 kl. 01.30 svensk sommartid till vecka 27. | 409 BRYTTID_PASSERAD. Ingen beställning skapas och ingen debitering sker. |

| TF-1:2.1 | R1:2 | integration | Beställ till vecka 2026-W53 söndag 2026-12-27 kl. 23.00 svensk tid. | 201. Leveransdagen är tisdag 29 december 2026. |

| TF-1:2.3 | R1:2 | integration | Beställ till vecka 2027-W53. | 400 OGILTIG_VECKA. |

| TF-1:2.4 | R1:2 | integration | Beställ till vecka 2026-W00. | 400 OGILTIG_VECKA. |

| TF-1:2.5 | R1:2 | integration | Beställ till vecka 2026-W54. | 400 OGILTIG_VECKA. |

| TF-1:3.1 | R1:3 | integration | Betaltjänsten svarar med fel. | 502 BETALTJANST_SVARAR_INTE. Ingen beställning skapas, plocklistan är oförändrad och inget meddelande skickas. |

| TF-1:3.2 | R1:3 | integration | Betaltjänsten svarar aldrig. | 502 BETALTJANST_SVARAR_INTE. Ingen beställning skapas. OSÄKER: efter hur lång väntetid ska felet returneras? |

| TF-1:9.1 | R1:9 | integration | Beställ med en annan kunds kundnummer utan inloggning. | Beställningen avvisas. Ingen beställning skapas och ingen debitering sker. OSÄKER: vilken felkod ska returneras? |

| TF-1:9.2 | R1:9 | integration | Inloggad kund beställer med en annan kunds kundnummer. | Beställningen avvisas. Ingen beställning skapas och ingen debitering sker. OSÄKER: vilken felkod ska returneras? |

| TF-1:14.1 | R1:14 | integration | Registrerad kund beställer en Vegokasse till en giltig leveransvecka före bryttiden. Den riktiga beställningslogiken körs. | 201. Beställningen skapas med status BETALD, betaltjänsten anropas en gång och kunden får ett meddelande om leveransdagen. |

| TF-2:1.1 | R2:1 | enhet | Beställ två Snabbkassar utan rabattkod. | Delsumma 800 kr, frakt 0 kr, att betala 800 kr. |

| TF-2:1.2 | R2:1 | enhet | Summa efter rabatt: 799,99 kr, 800 kr respektive 800,01 kr. | Frakt: 59 kr, 0 kr respektive 0 kr. |

| TF-2:2.1 | R2:2 | enhet | Beställ en Snabbkasse utan rabattkod. Totalt inklusive frakt 459 kr. | Moms 49,18 kr. |

| TF-2:2.2 | R2:2 | enhet | Beställ två Snabbkassar utan rabattkod. Totalt 800 kr, fri frakt. | Moms 85,71 kr. |

| TF-2:2.3 | R2:2 | enhet | Beställ två Snabbkassar med 10 % rabatt. Totalt efter rabatt och inklusive frakt 779 kr. | Moms 83,46 kr. |

| TF-2:9.1 | R2:9 | integration | Beställ en Snabbkasse utan rabattkod och skicka med de extra fälten attBetalaOre: 1, rabattOre: 40000 och rabattProcent: 100. | De manipulerade fälten ignoreras. Delsumma 400 kr, rabatt 0 kr, frakt 59 kr. Kunden debiteras 459 kr. |

| TF-2:13.1 | R2:13 | itegration | Beställ två Snabbkassar utan rabatt respektive två Vegokassar med 20 % rabatt. Betaltjänsten registrerar anropen. | Debiterat belopp är 800 kr respektive 878,40 kr och överensstämmer med beloppet att betala på respektive kvitto. |

| TF-3:6.1 | R3:6 | integration | Registrera en kund med giltigt namn och e-postadress samt postnummer 10000 respektive 19999. | 201. Kunden skapas och får ett kundnummer i båda fallen. |

| TF-3:6.2 | R3:6 | integration | Registrera en kund med giltigt namn och e-postadress samt postnummer 09999 respektive 20000. | 400 UTANFOR_LEVERANSOMRADE. Ingen kund skapas i något av fallen. |

| TF-3:8.1 | R3:8 | integration | Registrera en kund med namn, e-postadress, postnummer och allergiuppgifter. Spara kundnumret, starta om servern och hämta kunden med samma kundnummer. | 200. Kunden finns kvar med samma kundnummer och oförändrade registrerade uppgifter. OSÄKER: ska kundregistret bevaras vid omstart? |

| TF-3:9.1 | R3:9 | integration | Registrera en kund med allergiuppgifter. Anropa GET /kunder/{id} utan inloggning. | Inga kunduppgifter lämnas ut. OSÄKER: vilken felkod ska returneras? |

| TF-3:9.2 | R3:9 | integration | Inloggad kund försöker hämta en annan kunds uppgifter via GET /kunder/{id}. | Åtkomst nekas och inga kunduppgifter lämnas ut. OSÄKER: vilken felkod ska returneras? |

| TF-3:9.3 | R3:9 | integration | Registrera en kund med syntetiska allergiuppgifter och kontrollera systemets loggar. | Inga allergiuppgifter förekommer i loggarna. |

| TF-3:10.1 | R3:10 | integration | Försök utan inloggning registrera en redan registrerad respektive en oregistrerad e-postadress med i övrigt giltiga uppgifter. Jämför svaren. | OSÄKER: enligt säkerhetsbehovet ska svaren inte avslöja om e-postadressen redan finns i kundregistret. Detta står i konflikt med US-3:4, som kräver EPOST_FINNS. |

| TF-4:1.1 | R4:1 | | Avboka en betald beställning till vecka 49 söndag 2026-11-29 kl. 23.59.30 svensk tid. | Avbokningen godtas. Status AVBOKAD. En återbetalning genomförs. |

| TF-4:1.2 | R4:1 | integration | Avboka en betald beställning till vecka 49 måndag 2026-11-30 kl. 00.00 svensk tid. | 409 BRYTTID_PASSERAD. Status förblir BETALD. Ingen återbetalning och inget avbokningsmeddelande. |

| TF-4:1.3 | R4:1 | integration | Avboka en betald beställning till vecka 49 måndag 2026-11-30 kl. 00.59.59 svensk vintertid. | 409 BRYTTID_PASSERAD. Status förblir BETALD. Ingen återbetalning och inget avbokningsmeddelande. |

| TF-4:3.1 | R4:3 | | Avboka en betald beställning före bryttiden. Simulera att aviseringstjänsten kastar ett fel. Gör därefter ett nytt giltigt anrop till servern. | Status AVBOKAD. Återbetalningen genomförs exakt en gång. Servern svarar på efterföljande anrop. |

| TF-4:5.1 | R4:5 | | Avboka en betald beställning till 2027-W13 söndag 2027-03-28 kl. 23.58 respektive måndag 2027-03-29 kl. 00.30 svensk sommartid. | Före bryttiden: status AVBOKAD och återbetalning genomförs. Efter bryttiden: 409 BRYTTID_PASSERAD, status BETALD och ingen återbetalning. |

| TF-4:5.2 | R4:5 | | Avboka en betald beställning till 2026-W53 söndag 2026-12-27 kl. 23.58 respektive måndag 2026-12-28 kl. 00.00 svensk vintertid. | Före bryttiden: status AVBOKAD och återbetalning genomförs. Efter bryttiden: 409 BRYTTID_PASSERAD, status BETALD och ingen återbetalning. |

| TF-4:7.1 | R4:7 | | Skapa två betalda beställningar till 2026-W49. Avboka den ena före bryttiden och hämta plocklistan för leveransveckan. | Plocklistan innehåller endast den beställning som fortfarande har status BETALD. Den avbokade beställningen finns inte med. |

## Motivering av valda testnivåer

Jag har bedömt samtliga 33 testfall utifrån principen att välja den lägsta testnivå där felet kan upptäckas och det förväntade resultatet verifieras.

Enhetstest har valts där en beräkning eller regel kan kontrolleras direkt i en funktion. Integrationstest har valts där det förväntade resultatet kräver kontroll av API-svar, förändringar i systemets tillstånd eller samverkan mellan flera delar av systemet.

### US-1 – Beställning

| Testfall  | Nivå        | Skäl                                                                                                                    |
| --------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| TF-1:1.2  | Integration | Kontrollerar att API:et godtar beställningen före bryttiden.                                                            |
| TF-1:1.3  | Integration | Kontrollerar att beställningen avvisas vid passerad bryttid och att ingen debitering sker.                              |
| TF-1:1.5  | Integration | Kontrollerar att beställningen avvisas korrekt efter bryttiden vid svensk sommartid.                                    |
| TF-1:2.1  | Integration | Kontrollerar att API:et godtar en giltig vecka 53 och returnerar rätt leveransdatum.                                    |
| TF-1:2.3  | Integration | Kontrollerar att API:et avvisar vecka 53 under ett år som saknar vecka 53.                                              |
| TF-1:2.4  | Integration | Kontrollerar att API:et avvisar veckonummer under giltigt intervall.                                                    |
| TF-1:2.5  | Integration | Kontrollerar att API:et avvisar veckonummer över giltigt intervall.                                                     |
| TF-1:3.1  | Integration | Kontrollerar att beställningshantering, plocklista och avisering hanteras korrekt när betaltjänsten returnerar ett fel. |
| TF-1:3.2  | Integration | Kontrollerar att uteblivet svar från betaltjänsten hanteras korrekt och att ingen beställning skapas.                   |
| TF-1:9.1  | Integration | Kontrollerar att obehöriga beställningar avvisas utan att beställning eller debitering genomförs.                       |
| TF-1:9.2  | Integration | Kontrollerar att en inloggad kund inte kan beställa med en annan kunds kundnummer.                                      |
| TF-1:14.1 | Integration | Kontrollerar att beställningslogik, betalning och avisering samverkar korrekt vid en giltig beställning.                |

### US-2 – Prisberäkning

| Testfall  | Nivå        | Skäl                                                                                                   |
| --------- | ----------- | ------------------------------------------------------------------------------------------------------ |
| TF-2:1.1  | Enhet       | Kontrollerar pris- och fraktberäkningen direkt utan att en beställning behöver skapas.                 |
| TF-2:1.2  | Enhet       | Kontrollerar fraktberäkningen precis under, på och över gränsvärdet för fri frakt.                     |
| TF-2:2.1  | Enhet       | Kontrollerar momsberäkningen när frakt ingår.                                                          |
| TF-2:2.2  | Enhet       | Kontrollerar momsberäkningen vid fri frakt.                                                            |
| TF-2:2.3  | Enhet       | Kontrollerar momsberäkningen när rabatt har dragits av och frakt lagts till.                           |
| TF-2:9.1  | Integration | Kontrollerar att API:et ignorerar manipulerade prisuppgifter och att servern själv beräknar rätt pris. |
| TF-2:13.1 | Integration | Kontrollerar att beloppet som skickas till betaltjänsten överensstämmer med beloppet på kvittot.       |

### US-3 – Kundregistrering och kunduppgifter

| Testfall  | Nivå        | Skäl                                                                                                                    |
| --------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| TF-3:6.1  | Integration | Kontrollerar att API:et godtar giltiga postnummer och skapar kunden.                                                    |
| TF-3:6.2  | Integration | Kontrollerar att API:et avvisar postnummer utanför leveransområdet och att ingen kund skapas.                           |
| TF-3:8.1  | Integration | Kontrollerar att kunduppgifterna finns kvar efter omstart av servern.                                                   |
| TF-3:9.1  | Integration | Kontrollerar att API:et nekar obehörig åtkomst till kunduppgifter.                                                      |
| TF-3:9.2  | Integration | Kontrollerar att en inloggad kund inte kan hämta en annan kunds uppgifter.                                              |
| TF-3:9.3  | Integration | Kontrollerar att registrering av kunduppgifter inte leder till att känsliga allergiuppgifter hamnar i systemets loggar. |
| TF-3:10.1 | Integration | Kontrollerar om API:ets svar avslöjar vilka e-postadresser som finns i kundregistret.                                   |

### US-4 – Avbokning

| Testfall | Nivå        | Skäl                                                                                                                   |
| -------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| TF-4:1.1 | Integration | Kontrollerar att avbokning, statusändring och återbetalning samverkar korrekt.                                         |
| TF-4:1.2 | Integration | Kontrollerar att avbokning efter bryttiden avvisas utan statusändring, återbetalning eller avisering.                  |
| TF-4:1.3 | Integration | Kontrollerar att avbokning efter bryttiden vid svensk vintertid avvisas utan statusändring eller återbetalning.        |
| TF-4:3.1 | Integration | Kontrollerar att avbokning och återbetalning fungerar trots fel i aviseringstjänsten och att servern fortsätter svara. |
| TF-4:5.1 | Integration | Kontrollerar att bryttiden vid svensk sommartid får rätt konsekvenser för avbokning och återbetalning.                 |
| TF-4:5.2 | Integration | Kontrollerar att avbokning och återbetalning hanteras korrekt vid vecka 53 och årsskifte.                              |
| TF-4:7.1 | Integration | Kontrollerar att avbokningen påverkar plocklistans innehåll korrekt.                                                   |

### Sammanställning av valda testnivåer

| User story | Enhet | Integration | E2e | Totalt |
| ---------- | ----: | ----------: | --: | -----: |
| US-1       |     0 |          12 |   0 |     12 |
| US-2       |     5 |           2 |   0 |      7 |
| US-3       |     0 |           7 |   0 |      7 |
| US-4       |     0 |           7 |   0 |      7 |
| Totalt     |     5 |          28 |   0 |     33 |

### Reflektion över nivåfördelningen

Inget av de befintliga testfallen har bedömts kräva e2e-nivå, eftersom de förväntade resultaten kan kontrolleras utan att använda webbläsaren.

Flera testfall innehåller verksamhetsregler som i sig skulle kunna testas på enhetsnivå, exempelvis bryttidsberäkning, veckovalidering och postnummervalidering. Eftersom de befintliga testfallen även kontrollerar API-svar eller konsekvenser i andra delar av systemet har integration valts för dessa.

Vid implementeringen kan själva verksamhetsreglerna brytas ut och testas separat på enhetsnivå. Integrationstesterna kan då fokusera på samverkan mellan systemets delar och API-kontraktet.

Fördelningen ovan avser de framtagna testfallen, inte den slutliga implementerade testsviten. E2e-flöden väljs separat i ett senare moment av arbete 2.

Tidigare identifierade oklarheter i verksamhetskraven kvarstår även efter nivåbedömningen.

### Det vi inte testar, och varför

<!-- Ange risk-ID, riskvärde och varför du väljer bort testet. -->

### Avgränsning av testdesignen

Utöver de individuellt motiverade bortvalen nedan
har testdesignen avgränsats till 17 risker för att
hålla arbetets omfattning hanterbar inom ramen
för kursuppgiften.

Övriga risker finns kvar i riskmatrisen med sina
riskvärden och källreferenser. De är fortfarande
relevanta för verksamheten och kan ligga till
grund för fortsatt testdesign.

### US-1 - Lägga en beställning

| Id  | Risk                                    | Riskvärde | Skäl till bortval                                                                                                  |
| --- | --------------------------------------- | --------: | ------------------------------------------------------------------------------------------------------------------ |
| R12 | Leveransmeddelandet saknar exakt datum. |         4 | Kunden får mindre tydlig information, men det påverkar inte i sig genomförandet av beställningen eller leveransen. |

| R13 | Kunden får en missvisande felkod när flera uppgifter är fel samtidigt. | 2 | Försämrar användarupplevelsen men förhindrar inte kunden från att genomföra beställningen efter att uppgifterna rättats. |

### US-2 - Pris, rabatt och frakt

| Id  | Risk | Riskvärde | Skäl till bortval |
| --- | ---- | --------: | ----------------- |

| R3 | Utgången rabattkod godtas på grund av felaktig tidszon. | 3 | Hög sannolikhet men begränsad ekonomisk konsekvens. |

| R4 | Rabatt och frakt beräknas i fel ordning. | 2 | Låg sannolikhet och begränsad ekonomisk konsekvens per beställning. |

| R5 | Avrundningsfel i beloppen på kvittot. | 2 | Låg sannolikhet och bedöms vara mindre kritiskt än övriga ekonomiska risker. |

| R7 | Förstarabatt ges eller nekas på felaktiga grunder. | 4 | Begränsad ekonomisk konsekvens. Felet bedöms kunna åtgärdas i efterhand. |

| R8 | Samtidiga beställningar får båda förstarabatt. | 2 | Den ekonomiska förlusten bedöms vara begränsad. |

| R10 | Kunden använder förstarabatten genom flera kundkonton. | 2 | Bedöms vara relativt ovanligt och medföra begränsad ekonomisk förlust. |

| R11 | Flera rabattkoder godtas i samma beställning. | 2 | Låg sannolikhet och begränsad ekonomisk konsekvens. |

| R14 | Kvittot saknar uppgifter eller visar felaktiga uppgifter. | 2 | Felet bedöms kunna upptäckas och åtgärdas i efterhand. |

| R15 | Kunden nekas en giltig rabatt. | 2 | Begränsad konsekvens som bedöms kunna hanteras av kundtjänsten. |

| R16 | Ogiltigt antal kassar godtas vid prisberäkningen. | 2 | Låg sannolikhet. Felet bedöms kunna upptäckas och åtgärdas. |

### US-3 - Registrera kund

| Id  | Risk | Riskvärde | Skäl till bortval |
| --- | ---- | --------: | ----------------- |

| R11 | Mycket långa namn eller stora mängder allergiuppgifter godtas. | 4 | Risken bedöms vara mindre kritisk än de identifierade riskerna för säkerhet, registrering och leverans. |

| R12 | Namn som endast består av mellanslag godtas. | 4 | Felet bedöms vara synligt och möjligt att upptäcka och åtgärda. |

| R13 | Kunden får information om ett fel i taget. | 3 | Försämrar användarupplevelsen men förhindrar inte kunden från att slutföra registreringen. |

### US-4 - Avboka en beställning

| Id  | Risk | Riskvärde | Skäl till bortval |
| --- | ---- | --------: | ----------------- |

| R8 | Förstarabatten kan användas igen efter avbokning. | 2 | Sannolikheten bedöms vara låg och den ekonomiska förlusten begränsad. |

| R10 | Tidpunkten för avbokning och återbetalning sparas inte. | 2 | Försvårar kundtjänstens arbete men påverkar inte genomförandet av avbokningen eller återbetalningen. |

| R11 | Kunden får bristande information om avbokning och återbetalning. | 4 | Påverkar kundens upplevelse och trygghet, men innebär inte i sig att avbokningen eller återbetalningen genomförs felaktigt. |

| R12 | Kunden får ett otydligt svar vid upprepad avbokning. | 2 | Skapar osäkerhet hos kunden men innebär inte i sig att ytterligare en återbetalning genomförs. |

### Frågor till verksamheten

<!-- Skriv frågan och svaret. Om du väntar på svar, skriv det. -->

### US-1 – Lägga en beställning

- Gäller bryttiden svensk tid även under sommartid?
  Risk: R1:1.
  Svar: Ja. Plocklistan skapas måndag kl. 00.00
  svensk tid. (V:1)

- Hur många veckor framåt får kunden beställa?
  Risk: R1:8.
  Svar saknas.

- Hur länge ska systemet vänta på svar från
  betaltjänsten innan ett fel returneras?
  Risk: R1:3.
  Svar saknas.

- Får kunden debiteras två gånger för samma
  beställning?
  Risk: R1:3, R1:4, R1:6.
  Svar: Nej. (V:7)

- Ska kunden vara inloggad och endast kunna
  beställa för sitt eget kundnummer och läsa
  sina egna beställningar?
  Risk: R1:9, R1:11.
  Svar saknas.

- Ska leveransmeddelandet innehålla ett exakt datum?
  Risk: R1:12.
  Svar saknas.

- Ska kunden få information om samtliga fel
  samtidigt eller i en bestämd prioritetsordning?
  Risk: R1:13, R3:13.
  Svar saknas.

### US-2 – Pris, rabatt och frakt

- Hur ska momsen beräknas?
  Risk: R2:2.
  Svar: Priserna inkluderar moms. Momsen beräknas
  genom att multiplicera beloppet med 12/112. (V:4)

- Ska två Snabbkassar för exakt 800 kr ha fri frakt?
  Risk: R2:1.
  Svar: Ja. Det är dessutom den vanligaste
  beställningen. (V:5)

- Vilka rabattprocentsatser gäller för rabattkoderna?
  Risk: R2:6.
  Svar saknas.

- Får kunden använda förstarabatten igen efter
  att den första beställningen avbokats?
  Risk: R2:7, R4:8.
  Svar saknas.

- Ska kunden kunna se det totala priset innan
  betalningen genomförs?
  Risk: R2:12.
  Svar saknas.

### US-3 – Registrera kund

- Ska postnummer med mellanslag godtas?
  Risk: R3:5.
  Svar: Ja. Exempelvis ska 114 55 godtas och
  sparas som 11455. (V:2)

- Måste kunden ha både förnamn och efternamn?
  Risk: R3:1, R3:2.
  Svar: Verksamheten uppger att det finns kunder
  med ett enda namn, dubbelnamn och efternamn
  i flera delar. (V:3)

- Hur ska etiketten formateras för dessa namn?
  Risk: R3:1, R3:2.
  Svar saknas.

Mitt antagande: Om kunden har ett enda namn
skrivs hela namnet med stora bokstäver.
Om efternamnet består av flera delar ska
samtliga delar visas med stora bokstäver.
Antagandet för ett enda namn genomfördes i
`src/kunder.ts` efter att den syntetiska testdatan
visat att etikettfunktionen annars kraschade.

- Vilka regler gäller för giltiga e-postadresser?
  Risk: R3:7.
  Svar saknas.

- Ska e-postadresser med versaler eller mellanslag
  behandlas som samma adress vid dubblettkontroll?
  Risk: R3:4.
  Svar saknas.

- Ska kunduppgifter och kundnummer bevaras
  när servern startas om?
  Risk: R3:8.
  Svar saknas.

- Vem får läsa kunduppgifter och vilka krav
  gäller för inloggning och behörighet?
  Risk: R3:9.
  Svar saknas.

- Får allergiuppgifter förekomma i loggar,
  testdata eller meddelanden till fel person?
  Risk: R3:9.
  Svar: Nej. Allergiuppgifter är känsliga
  hälsouppgifter. (V:6)

- Ska felkoden EPOST_FINNS behållas trots att
  den avslöjar vilka e-postadresser som redan
  finns i kundregistret?
  Risk: R3:10.
  Svar saknas. Säkerhetsbehovet står i konflikt
  med acceptanskriterium US-3:4.

### US-4 – Avboka en beställning

- Gäller bryttiden till och med kl. 23.59.59?
  Risk: R4:1, R1:1.
  Tolkning: Ja, eftersom plocklistan skapas
  måndag kl. 00.00 svensk tid. (V:1)
  Tolkningen behöver bekräftas.

- Vilket svar ska kunden få vid upprepad
  avbokning, före respektive efter bryttiden?
  Risk: R4:12.
  Svar saknas.

- Vad ska hända om betaltjänsten inte svarar
  vid återbetalningen? Hur förhindras dubbel
  återbetalning och vilken felkod ska returneras?
  Risk: R4:2, R4:4.
  Svar saknas.

- Vem får avboka en beställning och hur ska
  behörigheten kontrolleras?
  Risk: R4:6.
  Svar saknas.

- Ska avbokningen gälla även om aviseringen
  misslyckas?
  Risk: R4:3.
  Svar saknas.

- Ska systemet försöka skicka meddelandet igen
  om aviseringen misslyckas?
  Risk: R4:3, R4:11.
  Svar saknas.

- Ska meddelandet innehålla det återbetalda beloppet?
  Risk: R4:11.
  Svar saknas.

- Ska hela beloppet inklusive frakt återbetalas?
  Ska det gå att avboka delar av beställningen?
  Risk: R4:9.
  Svar saknas.

- Ska tidpunkten för avbokning och återbetalning
  sparas och visas?
  Risk: R4:10.
  Svar saknas.

## Fel upptäckta med syntetisk testdata

### US-3 – Postnummer med mellanslag

- Risk: R3:5.
- Seed: 42.
- Rad i testdatan: 12.
- Indata: 183 12.
- Faktiskt resultat: OGILTIGT_POSTNUMMER.
- Krav som bryts: US-3:1 och V:2.
- Orsak: Postnumret valideras innan mellanslagen
  tas bort i src/kunder.ts.
- Rättning: Postnumret normaliseras med
  replaceAll(' ', '') före valideringen.

- Verifiering: Efter rättningen passerar samtliga
  tre testfall med postnummer med mellanslag
  (rad 12, 120 och 228).
  Testresultat: 323 godkända och 3 misslyckade
  av totalt 326 tester.
  De återstående felen gäller kunder med ett
  enda namn.

### US-3 – Etikett för kund med ett enda namn

- Risk: R3:1.
- Seed: 42.
- Rader i testdatan: 24, 132 och 240.
- Indata: kunder med ett enda namn.
- Faktiskt resultat: `etikett()` kraschade när den
  försökte göra `toUpperCase()` på ett efternamn
  som inte fanns.
- Kravläge: US-3:6 beskriver bara formatet för en
  kund med för- och efternamn. Verksamhetsinformationen
  V:3 säger att kunder med ett enda namn förekommer.
- Beslut: Det dokumenterade antagandet används:
  hela namnet skrivs med stora bokstäver, exempelvis
  `GUN, 19499`.
- Rättning: `etikett()` hanterar en tom lista av
  efternamnsdelar innan den vanliga etiketten byggs.

## Mutationstest – överlevande mutant

Mutationstestet av `src/pris.ts` gav 79,69 procent före de nya testerna och 98,44 procent efteråt. Av 64 mutanter dödades 63.

Följande mutant lämnades överlevande:

```diff
- if (procent < 0 || procent > 100) {
+ if (procent < 0 || procent >= 100) {
```

Mutanten ändrar om exakt 100 procent rabatt godtas eller avvisas. Kraven anger inte om 100 procent rabatt ska vara tillåtet, och de dokumenterade rabattkoderna ger endast 10, 15 eller 20 procent. Testet som krävde att 100 procent skulle godtas togs därför bort, eftersom det låste produktionskodens nuvarande beteende utan stöd i ett beslutat krav.

Efter rättningen av etikettfunktionen kunde mutationstestet köras med projektets ordinarie konfiguration. Slutresultatet bekräftades till 98,44 procent: 63 dödade mutanter, en överlevande mutant och inga mutanter utan täckning. Rapporten finns i `reports/mutation/mutation.html`.
