# Teststrategi för Matkassen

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

| TF-1:1.1 | R1:1 | | Beställ en kasse söndag 2026-11-29 kl. 23.58 svensk tid till vecka 49. | 201. Beställningen skapas med status BETALD. |

| TF-1:1.2 | R1:1 | | Beställ en kasse söndag 2026-11-29 kl. 23.59.30 svensk tid till vecka 49. | 201. Beställningen skapas med status BETALD. |

| TF-1:1.3 | R1:1 | | Beställ en kasse måndag 2026-11-30 kl. 00.00 svensk tid till vecka 49. | 409 BRYTTID_PASSERAD. Ingen beställning skapas och ingen debitering sker. |

| TF-1:1.4 | R1:1 | | Beställ en kasse måndag 2026-11-30 kl. 00.30 svensk vintertid till vecka 49. | 409 BRYTTID_PASSERAD. Ingen beställning skapas och ingen debitering sker. |

| TF-1:1.5 | R1:1 | | Beställ en kasse måndag 2026-06-29 kl. 01.30 svensk sommartid till vecka 27. | 409 BRYTTID_PASSERAD. Ingen beställning skapas och ingen debitering sker. |

| TF-1:2.1 | R1:2 | | Beställ till vecka 2026-W53 söndag 2026-12-27 kl. 23.00 svensk tid. | 201. Leveransdagen är tisdag 29 december 2026. |

| TF-1:2.2 | R1:2 | | Beställ till vecka 2027-W01 söndag 2027-01-03 kl. 23.58 svensk tid. | 201. Leveransdagen är tisdag 5 januari 2027. |

| TF-1:2.3 | R1:2 | | Beställ till vecka 2027-W53. | 400 OGILTIG_VECKA. |

| TF-1:2.4 | R1:2 | | Beställ till vecka 2026-W00. | 400 OGILTIG_VECKA. |

| TF-1:2.5 | R1:2 | | Beställ till vecka 2026-W54. | 400 OGILTIG_VECKA. |

### Det vi inte testar, och varför

<!-- Ange risk-ID, riskvärde och varför du väljer bort testet. -->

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

Hur många veckor framåt får kunden beställa? Svar saknas. (US-1 Risk 8 )

Ska kunden vara inloggad och endast kunna lägga beställningar för sitt eget kundnummer samt läsa sina egna betällnignar? Svar saknas. (US-1 Risk 9, US-1 Risk 11)

Ska leveransmeddelandet innehålla ett exakt datum? (US-1 Risk 12)

Ska kunden få information om samtliga fel samtidigt, eller ska felen visas i en bestämd prioritetsordning? Svar saknas. (US-1 Risk 13)
