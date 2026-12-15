# Incidentrapport – Beställningar efter bryttid

**Incidentdatum:** 2026-11-09  
**Utredningsdatum:** 2026-12-15  
**System:** Matkassen  
**Berörda krav:** US-1, US-4  
**Relaterad risk:** R1 – Felaktig bryttid på grund av tidszon  
**Status:** Felet återskapat, rättat och verifierat i utvecklingsmiljön.

## 1. Vad hände?

Sju kunder kontaktade kundtjänst efter att ha betalat för matkassar som köket inte hade packat. Beställningarna hade godkänts, betalningarna genomförts och bekräftelser skickats, trots att plocklistan för leveransvecka 46 redan hade skapats.

### Tidslinje

Samtliga tider anges i svensk tid (Europe/Stockholm, UTC+1 vid incidenttillfället).

| Datum och tid                     | Händelse                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| 8 november 23.41                  | Version 2.14.1 driftsätts med ändringsbeskrivningen ”Snabbare utskrift av plocklistan”.          |
| 8 november 23.52–9 november 00.06 | Betaltjänsten har periodvis fördröjda svar.                                                      |
| 9 november 00.00.00,120           | Plocklistejobbet startar.                                                                        |
| 9 november 00.00.00,480           | Plocklistan för vecka 46 skapas med 44 beställningar.                                            |
| 9 november 00.00.00,900           | Plocklistan skickas till köket.                                                                  |
| 9 november 00.03–00.57            | Ytterligare sju beställningar till vecka 46 godkänns, betalas och bekräftas.                     |
| 9 november 01.00                  | Ordertjänstens bryttid infaller.                                                                 |
| 9 november 01.04                  | Den första registrerade beställningen efter ordertjänstens bryttid avvisas med BRYTTID_PASSERAD. |

Ingen av de enskilda tjänsterna rapporterade något fel i de sju godkända beställningarna. Felet uppstod i samspelet mellan ordertjänstens bryttid och tidpunkten då plocklistan skapades.

## 2. Vilka drabbades?

Sju kunder gjorde beställningar till vecka 46 efter att plocklistan hade skapats.

| Kund-id    | Beställnings-id     | Tid   |       Belopp |
| ---------- | ------------------- | ----- | -----------: |
| k-2118     | b-7458              | 00.03 |     2 097 kr |
| k-2764     | b-7460              | 00.11 |       459 kr |
| k-2033     | b-7462              | 00.19 |       608 kr |
| k-2907     | b-7463              | 00.27 |     1 098 kr |
| k-2450     | b-7464              | 00.38 |     2 097 kr |
| k-2281     | b-7466              | 00.46 |     1 098 kr |
| k-2615     | b-7467              | 00.57 |       459 kr |
| **Totalt** | **7 beställningar** |       | **7 916 kr** |

Beställningarna omfattade totalt 13 matkassar:

- 6 Familjekassar
- 5 Vegokassar
- 2 Snabbkassar

Loggarna visar att betalningarna genomfördes och att beställningarna bekräftades. Beställningarna skapades dock efter att plocklistan hade skickats till köket.

Inga ytterligare drabbade kunder identifierades i de tillgängliga loggarna.

## 3. Vilka alternativa förklaringar undersöktes?

### Hypotes 1 – Problem med betaltjänsten

Betaltjänsten hade fördröjda svar under delar av natten. Detta undersöktes som en möjlig orsak till att beställningarna saknades.

Sex av de sju drabbade kundernas betalningar genomfördes vid första försöket. Samtliga sju beställningar sparades och bekräftades.

För kunden k-2764 visar loggarna följande händelser med korrelations-id `req-f83605`:

| Svensk tid   | Händelse                       |
| ------------ | ------------------------------ |
| 00.11.09,011 | debitering_begard – 45 900 öre |
| 00.11.09,524 | debitering_klar – bet-30599    |
| 00.11.09,527 | bestallning_skapad – b-7460    |
| 00.11.09,530 | API-svar med status 201        |
| 00.11.11,012 | meddelande_skickat             |

Betalningsproblemen bedöms därför inte vara förklaringen till de saknade beställningarna.

### Hypotes 2 – Den nya versionen ändrade ordertjänstens bryttid

Version 2.14.1 driftsattes strax innan plocklistan skapades.

I `incident/order.jsonl`, raderna 96–97, framgår att version 2.14.0 stoppades och version 2.14.1 startades.

Bryttidskontroller före och efter driftsättningen visar samma bryttid:

| Loggrad | Version | Bryttid enligt loggen    |
| ------- | ------- | ------------------------ |
| 2       | 2.14.0  | 2026-11-09T00:00:00.000Z |
| 125     | 2.14.1  | 2026-11-09T00:00:00.000Z |
| 157     | 2.14.1  | 2026-11-09T00:00:00.000Z |

Ordertjänstens bryttid var alltså densamma före och efter driftsättningen.

Det går däremot inte att utesluta att den nya versionen ändrade plocklistejobbets schema. Loggarna innehåller endast en körning av plocklistejobbet och det saknas äldre loggar samt en jämförelse mellan versionerna.

Driftsättningen kan därför ha varit en utlösande faktor, även om den inte ändrade ordertjänstens bryttid.

### Hypotes 3 – Felaktig tidszon för bryttiden

Plocklistan skapades vid midnatt svensk tid, medan ordertjänsten använde midnatt UTC.

I `incident/order.jsonl` framgår följande:

- Rad 121: Plocklistejobbet startar enligt schemat `måndag 00:00 Europe/Stockholm`.
- Rad 122: Plocklistan skapas kl. 00.00.00,480 svensk tid.
- Rad 125: Ordertjänsten godkänner en beställning efter att plocklistan skapats, eftersom bryttiden anges som måndag 00.00 UTC.
- Rad 157: En beställning avvisas efter att ordertjänstens bryttid passerats.

Denna hypotes förklarar varför samtliga sju beställningar kunde godkännas trots att plocklistan redan hade skapats. Hypotesen bedömdes som den mest sannolika och valdes för verifiering genom test.

## 4. Grundorsak och verifiering

### Grundorsak

Funktionen `bryttid()` i `src/leverans.ts` returnerade måndag kl. 00.00 UTC i stället för måndag kl. 00.00 svensk tid.

Det innebar att ordertjänsten fortsatte att godkänna beställningar under en timme efter att plocklistan skapats vid vintertid. Vid sommartid skulle motsvarande glapp vara två timmar.

Koden i utvecklingsmiljön överensstämmer med den bryttid som framgår av produktionsloggarna. Den exakta produktionskoden har dock inte kunnat kontrolleras.

### Återskapande av felet

En ny integrationstestfil skapades:

`tests/integration/bryttid-incident.test.ts`

Testet återskapar beställningen från kunden k-2764 genom att använda en injicerad klocka med samma tidpunkt som i incidenten:

`2026-11-08T23:11:09Z`

Det motsvarar måndag 9 november kl. 00.11.09 svensk tid.

Testerna kontrollerar att:

- Beställningen avvisas med HTTP-status 409 och felkoden `BRYTTID_PASSERAD`.
- Betaltjänsten inte anropas för debitering.
- Vecka 46 inte längre erbjuds som valbar leveransvecka.

### Resultat före rättning

Båda integrationstesterna fallerade.

Beställningen godkändes med status 201 i stället för 409, och vecka 46 fanns fortfarande bland de valbara leveransveckorna.

Felet kunde därmed återskapas i utvecklingsmiljön.

### Korrigerande åtgärd

Funktionen `bryttid()` ändrades i `src/leverans.ts` så att bryttiden beräknas utifrån tidszonen `Europe/Stockholm`, med hänsyn till vinter- och sommartid.

En ny enhetstestfil skapades:

`tests/enhet/bryttid-tidszon.test.ts`

Den innehåller tester för vintertid, sommartid och tidsgränsen före bryttiden.

### Resultat efter rättning

| Kontroll                                | Resultat         |
| --------------------------------------- | ---------------- |
| Incidenttesterna                        | 2 av 2 gröna     |
| Samtliga enhets- och integrationstester | 392 av 392 gröna |
| E2E-tester                              | 3 av 3 gröna     |
| Typecheck                               | Godkänd          |
| Lint                                    | Godkänd          |

Rättningen verifierades även genom kontroll av följande tidpunkter:

- Söndag kl. 23.59.30 svensk tid: beställning tillåts.
- Måndag kl. 00.00 svensk tid: bryttiden har passerats.
- Vintertid: bryttiden motsvarar söndag kl. 23.00 UTC.
- Sommartid: bryttiden motsvarar söndag kl. 22.00 UTC.

Inga kvarvarande ändringar i befintliga testfiler identifierades.

## 5. Åtgärder och förebyggande arbete

### Begränsa skadan

Föreslagna åtgärder för de drabbade kunderna:

- Undersöka om köket kan packa de saknade matkassarna.
- Kontakta kunderna och informera om incidenten.
- Erbjuda återbetalning eller en alternativ leverans om beställningarna inte kan levereras.

Verksamheten behöver besluta vilka åtgärder som ska genomföras. Inga kundåtgärder har genomförts inom ramen för denna utredning.

### Genomförda korrigerande åtgärder

- Bryttiden har rättats i utvecklingsmiljön.
- Incidenten har återskapats med integrationstester som fallerade före rättningen och passerade efter.
- Enhetstester för vintertid, sommartid och tidsgräns har lagts till.
- Befintliga tester och kvalitetskontroller har körts med godkänt resultat.

### Förebyggande åtgärder

- Behålla de nya testerna som regressionstester.
- Uppdatera risk R1 i teststrategin med information om incidenten och de nya testerna.
- Förtydliga kraven i US-1 och US-4 så att tidszon och exakt bryttid framgår.
- Säkerställa att ordertjänsten och plocklistejobbet utgår från samma bryttid.
- Införa en kontroll som förhindrar att nya beställningar godkänns efter att plocklistan har skapats.
- Överväga övervakning som larmar om betalda beställningar saknas på plocklistan.

### Förtydligande av krav

Det befintliga kravet anger söndag kl. 23.59 men specificerar inte tidszon eller om hela den sista minuten ingår.

Rättningen utgår från att beställningar tillåts fram till måndag kl. 00.00 svensk tid, med midnatt som exklusiv gräns.

Denna tolkning behöver bekräftas av verksamheten innan kravtexten ändras.

### Slutsats

Risken för felaktig bryttid var redan identifierad som R1 i teststrategin. De tidigare testerna fångade dock inte felet eftersom de inte prövade relevanta tidpunkter nära bryttiden.

Incidenten visar vikten av att testa gränsvärden, tidszoner och samspelet mellan tjänster. Den visar också varför en sannolik förklaring behöver verifieras genom ett test som fallerar före rättningen och passerar efter.

Grundorsaken har verifierats i utvecklingsmiljön. Den nya versionens eventuella betydelse som utlösande faktor är fortfarande inte fastställd.
