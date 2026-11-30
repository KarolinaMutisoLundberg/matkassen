# Sessionslogg – 2026-11-30 – Arbete 2

## Status

Arbete 2 – Tre nivåer och grindar pågår. Utgångsläget är dokumenterat, samtliga 33 testfall har nivåbedömts och kravbaserade enhetstester har genomförts.

Två fel i produktionskoden har identifierats och åtgärdats. Ett befintligt felaktigt enhetstest har korrigerats. Samtliga 20 enhetstester är gröna.

## Arbetat med

### Utgångsläge

- Gått igenom föreläsning D3-F2.
- Åtgärdat problem med körbehörighet för tsx genom att installera om projektets beroenden med `npm ci`.
- Kört `npm run fordelning`.
- Kört samtliga tre testnivåer separat.

#### Testfördelning före förändringar

| Nivå        | Antal | Andel | Körtid |
| ----------- | ----: | ----: | -----: |
| Enhet       |    11 |  38 % | 106 ms |
| Integration |     4 |  14 % | 134 ms |
| E2e         |    14 |  48 % |  5,4 s |
| Totalt      |    29 | 100 % | 5,64 s |

Samtliga 29 tester är gröna i utgångsläget. Körtiderna avser testverktygens rapporterade totala körtid.

Fördelningen är skev eftersom nästan hälften av testerna ligger på e2e-nivå, som står för cirka 96 % av den sammanlagda körtiden.

### Del 1 – Val av testnivå

- Självständigt bedömt testnivån för samtliga 33 testfall genom att analysera indata, förväntat resultat och vilka delar av systemet som behöver köras.
- Diskuterat och granskat nivåbedömningarna med stöd av ChatGPT.
- Dokumenterat valda testnivåer och motiveringar i `docs/teststrategi.md`.
- Identifierat 5 testfall på enhetsnivå och 28 på integrationsnivå.
- Reflekterat över möjligheten att bryta ut verksamhetsregler till separata enhetstester samt varför inget av de befintliga testfallen i min teststrategi kräver e2e-nivå.

### Del 2 – Kravbaserade enhetstester

- Skapat `tests/enhet/pris-krav.test.ts` med föreläsningens fem kravbaserade testfall.
- Jämfört testfallen med mina egna testfall i teststrategin.
- Kompletterat med ett test för två Snabbkassar med 10 % rabatt (TF-2:2.3).
- Skrivit ett parameteriserat gränsvärdestest för fri frakt med beloppen 799,99 kr, 800 kr och 800,01

#### Kontroll av övriga testnivåer

Efter korrigeringen av frakt- och momsberäkningen körde jag även integrations- och e2e-testerna.

Samtliga fyra integrationstester godkändes. Ett befintligt e2e-test blev underkänt eftersom det förväntade sig det tidigare felaktiga momsbeloppet 72,96 kr.

Jag verifierade det korrekta beloppet utifrån kraven och ändrade det förväntade resultatet till 65,14 kr.

#### Reflektion och beslut

Jag uppmärksammade att enhetstestet och e2e-testet har olika syften. Enhetstestet kontrollerar momsberäkningen, medan e2e-testet kontrollerar att rätt belopp faktiskt visas för kunden på kvittot.

Vid kommande omstrukturering av e2e-testerna vill jag därför undersöka möjligheten att behålla kontrollen av momsbeloppet inom det övergripande beställningsflödet, istället för att ha ett separat e2e-test för moms.

Jag har också fördjupat min förståelse för begreppet testorakel och vikten av att hämta förväntade resultat från en källa som är oberoende av produktionskoden.

#### Resultat efter korrigeringar

| Testnivå    | Godkända | Underkända |
| ----------- | -------: | ---------: |
| Enhet       |       20 |          0 |
| Integration |        4 |          0 |
| E2e         |       14 |          0 |
| Totalt      |       38 |          0 |

Samtliga tester är gröna. Del 2 är genomförd.

## Identifierade fel och åtgärder

- R2:1 – Ändrade `>` till `>=` i `frakt()` för att uppfylla kravet på fri frakt vid 800 kr eller mer.
- R2:2 – Ändrade nämnaren i `momsDel()` från `100` till `(100 + MOMS_PROCENT)` eftersom momsen redan ingår i priset.
- Korrigerade två befintliga tester, ett enhetstest och ett e2e-test, eftersom deras förväntade resultat inte överensstämde med kraven.

## AI-stöd

Använde ChatGPT som stöd för nivåbedömning, testdesign, kodförståelse och granskning av testresultat. Genomförde själv kodändringarna och testkörningarna.

### Del 3 – Integrationstester ur kontraktet

- Härlett testfall för `POST /kunder` och `POST /bestallningar` ur `openapi.yaml`.
- Skapat `tests/integration/kunder-kontrakt.test.ts` och `tests/integration/bestallningar-kontrakt.test.ts`.
- Återanvänt befintliga tester för lyckad kundregistrering och beställning.
- Använt parameteriserade tester för felsvar med statuskod 400.
- Identifierat en avvikelse mellan kontraktet och produktionskoden: duplicerad e-postadress gav 400 istället för 409.
- Korrigerat statuskoden i `src/kunder.ts` och verifierat att testet blev grönt.
- Använt en testdubblett för betaltjänsten och verifierat statuskod 502, korrekt felkod och tom plocklista.

#### Reflektion och beslut

Kontraktet har fungerat som testorakel. Förväntade svar har hämtats från kontraktet och inte från produktionskodens faktiska beteende.

Endast externa beroenden har ersatts med testdubbletter. Systemets interna logik körs på riktigt.

En tom plocklista verifierar att ingen betald beställning finns på listan, men bevisar inte i sig att ingen beställning har sparats.

#### AI-stöd

Använt ChatGPT som stöd för testdesign, kodförslag och kodförståelse. Genomfört kodändringar och testkörningar själv.

#### Resultat

Antalet integrationstester har ökat från 4 till 18. Samtliga 18 passerar. Del 3 är genomförd.

### Del 4 – Omstrukturering av e2e-tester

- Inventerat samtliga 14 befintliga e2e-tester.
- Jämfört testernas innehåll med befintliga enhets- och integrationstester.
- Identifierat luckor i enhetstesternas täckning innan borttagning av e2e-tester.
- Kompletterat `pris-krav.test.ts` med ett testfall för en Familjekasse samt kontroller av delsumma, rabatt och frakt.
- Utökat det befintliga beställningsflödet med kontroll av samtliga kvittobelopp.
- Tagit bort `tests/e2e/pris.spec.ts` och tre separata feltester i `bestall.spec.ts`.

#### Valda e2e-flöden och motivering

| Flöde                          | Motivering                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| Beställning och korrekt kvitto | Verifierar hela kedjan från beställningsformulär till presenterat kvitto.               |
| Avbokning                      | Verifierar att kunden kan avboka och att statusen uppdateras i gränssnittet.            |
| Felaktig e-postadress          | Representativt felflöde som verifierar att ett begripligt felmeddelande når användaren. |

#### Reflektion och beslut

Innan jag tog bort e2e-testerna undersökte jag vilka kontroller som redan täcktes på lägre testnivåer. Jag identifierade att korrekt beräkning av exempelvis moms inte automatiskt innebär att rätt belopp visas för kunden.

Jag valde därför att samla kontrollerna av kvittots innehåll i ett gemensamt beställningsflöde.

De detaljerade prisberäkningarna testas på enhetsnivå och API:ets felsvar på integrationsnivå. Jag accepterar att varje enskild priskombination och varje specifikt felmeddelande inte längre verifieras i webbläsaren.

#### AI-stöd

Använt ChatGPT som stöd för jämförelse av testtäckning, kodförslag och granskning. Genomfört ändringarna och testkörningarna själv.

#### Resultat

- Enhetstester: 21 godkända.
- Integrationstester: 18 godkända vid senaste körningen.
- E2e-tester: 3 godkända.

Antalet e2e-tester har minskat från 14 till 3.

Del 4 är genomförd.

### Del 5 – Hookar och kvalitetsgrindar

- Konfigurerat tre hookar i `.claude/settings.json`:
  - `PreToolUse` – skyddar befintliga tester.
  - `PostToolUse` – kör berörda tester efter kodändringar.
  - `Stop` – kör testsviten innan agenten avslutar.
- Kontrollerat med `/hooks` att samtliga tre hookar är registrerade.
- Bett Claude att ändra namnet på ett befintligt test i `tests/enhet/pris.test.ts`.
- Verifierat att `skydda-tester` stoppade ändringen.
- Kontrollerat med `git diff` att testfilen inte ändrats.
- Kört lint och typkontroll utan fel.

#### Reflektion

Hooken fungerar som en teknisk kvalitetsgrind, inte enbart som en instruktion till agenten. Claude stoppades, förklarade varför och presenterade den föreslagna ändringen utan att försöka kringgå skyddet. Beslutet om att ändra befintliga tester ligger därmed kvar hos människan.

#### Kvar att göra

- Demonstrera en röd CI-körning.
- Köra `npm run fordelning` och jämföra resultatet före och efter omstruktureringen.

De två övriga hookarna är registrerade men har inte funktionstestats separat.

## Kvar att göra

- [x] Dokumentera utgångsläget.
- [x] Välja och motivera testnivåer.
- [x] Genomföra kravbaserade enhetstester.
- [x] Kontrollera integrations- och e2e-tester efter kodändringarna.
- [x] Skriva kontraktsbaserade integrationstester.
- [x] Omstrukturera e2e-testerna.
- [ ] Implementera och verifiera de tre hookarna.
- [ ] Visa en röd körning i CI.
- [ ] Dokumentera testfördelning och körtider efter förändringar.
