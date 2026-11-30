❯ /testplan US-1

Listed 1 directory, ran 1 shell command

Jag har läst US-1, bestallningar.ts, leverans.ts, betalning.ts, avisering.ts, beställningsvägen i app.ts och kontraktet. Datum i testfallen gäller svensk tid. I november är det UTC+1 och i juli UTC+2.

Risker

S = sannolikhet, K = konsekvens, båda 1–3.

Id: R1
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Bryttiden
räknas i fel tidszon. Kunder kan beställa efter
söndag 23.59, köket får beställningar efter att
plocklistan är gjord och kassar saknas på tisdagen.
S: 3
K: 3
Varför: Koden lägger bryttiden på måndag 00.00 UTC
(src/leverans.ts:41). Det är måndag 01.00 svensk
vintertid och 02.00 sommartid. Det upptäckte jag när
jag läste koden.
────────────────────────────────────────
Id: R2
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Fel vid
årsskiftet och vecka 53. En vecka som inte finns, som
2027-W53, godtas och blir en annan vecka. Kassen
levereras fel vecka.
S: 2
K: 3
Varför: Veckoräkning vid årsskiftet är en vanlig
felkälla. 2026 har 53 veckor men 2027 har det inte.
────────────────────────────────────────
Id: R3
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Betaltjänsten
hänger utan att svara. Kunden väntar utan svar och
försöker igen, och kan då dras två gånger.
S: 2
K: 3
Varför: Anropet till betaltjänsten har ingen tidsgräns,
och kravet säger inte vad "svarar inte" betyder i
tid.
────────────────────────────────────────
Id: R4
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Betaltjänsten
drar pengarna men svaret når aldrig fram. Kunden är
debiterad men har ingen beställning.
S: 2
K: 3
Varför: Nätverksfel kan uppstå efter att betaltjänsten
har dragit pengarna. Kravet säger bara att ingen
beställning skapas.
────────────────────────────────────────
Id: R5
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Aviseringstjänsten
fallerar. Kunden får inget meddelande, och ett
avvisat anrop som ingen fångar kan krascha hela
servern. Då försvinner allt som ligger i minnet.
S: 2
K: 3
Varför: Meddelandet skickas med void utan catch
(src/bestallningar.ts:65). I Node avslutas processen
av ett sådant avvisat löfte.
────────────────────────────────────────
Id: R6
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Två
beställningar som skickas samtidigt, till exempel
efter ett dubbelklick, ger två debiteringar. Båda kan
också få VALKOMMEN20, eftersom den betalda
beställningen räknas innan betalningen är klar.
S: 2
K: 2
Varför: Kontrollen och sparandet sker på var sin sida
om ett asynkront anrop till betaltjänsten.
────────────────────────────────────────
Id: R7
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Antalet
tolkas fel ("2", 1.5, null), så att beställningen
godtas eller kunden debiteras för fel antal.
S: 2
K: 2
Varför: Antalet kommer in som JSON och omvandlas med
Number.
────────────────────────────────────────
Id: R8
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Beställningar
på veckor som redan har passerat eller ligger långt
fram godtas. Köket kan inte planera för dem.
S: 2
K: 2
Varför: Kravet säger "en vecka som går att beställa
till" men inte vilka veckor det är.
────────────────────────────────────────
Id: R9
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Vem som
helst kan beställa i någon annans namn genom att ange
ett annat kundnummer, och den kunden debiteras.
S: 3
K: 3
Varför: Det finns ingen inloggning och kundnumren går i
följd.
────────────────────────────────────────
Id: R10
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Klienten
skickar med ett eget pris och lyckas påverka beloppet
som dras.
S: 1
K: 3
Varför: Kontraktet har inget prisfält i indata, men det
måste kontrolleras att beloppet alltid räknas på
servern.
────────────────────────────────────────
Id: R11
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Beställningar
kan läsas av andra via GET /bestallningar/{id},
eftersom numren går i följd.
S: 3
K: 2
Varför: Det finns ingen inloggning. Beställningen visar
vecka, belopp och kundnummer.
────────────────────────────────────────
Id: R12
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Meddelandet
säger "tisdag vecka 49" men inget datum, så kunden
vet inte vilken dag kassen kommer.
S: 2
K: 2
Varför: Kravet säger "leveransdagen", och många kunder
vet inte vilket datum en viss vecka har.
────────────────────────────────────────
Id: R13
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: En
beställning nekas med fel felkod när flera saker är
fel samtidigt. Kunden rättar fel sak.
S: 2
K: 1
Varför: Kravet anger ingen ordning mellan felen.
────────────────────────────────────────
Id: R14
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Ett fel i
beställningsflödet upptäcks inte, eftersom det saknas
test av det.
S: 3
K: 2
Varför: Det enda enhetstestet för beställningar
(tests/enhet/bestallningar.test.ts) anropar bara sin
egen mock och testar ingen produktionskod.

Indata med gränser

- Antal: 0 avvisas, 1 och 3 godtas, 4 avvisas. Dessutom −1, 1.5, "2" och fältet utelämnat.
- Bryttid för 2026-W49: söndag 2026-11-29 23.58 godtas och 23.59 är OSÄKER. Måndag 2026-11-30 00.00 och 00.30 avvisas.
- Bryttid för 2026-W27 (sommartid): söndag 2026-06-28 23.58 godtas och måndag 2026-06-29 01.30 avvisas.
- Veckonummer: W00, W01, W52, W53 (finns 2026 men inte 2027) och W54.
- Hur långt fram: innevarande vecka, nästa vecka, vecka 3 och 4 framåt, flera år framåt.
- Svarstid från betaltjänsten: svar direkt, svar efter tidsgränsen (okänd, OSÄKER), inget svar alls.

Testfall

Standarddata om inget annat anges: en registrerad kund k-1001 utan tidigare beställningar, kasse vego, antal 1, vecka 2026-W49, klocka onsdag 2026-11-25 12.00. Betaltjänsten och aviseringstjänsten är attrapper som svarar.

Id: T1
Risk: –
Indata: Standarddata
Förväntat resultat: 201 och status BETALD.
Betaltjänsten debiteras en gång, och kunden får ett
meddelande med leveransdagen tisdag 1 december 2026
────────────────────────────────────────
Id: T2
Risk: R7
Indata: Antal 3
Förväntat resultat: 201 och status BETALD
────────────────────────────────────────
Id: T3
Risk: R7
Indata: Antal 0
Förväntat resultat: 400 OGILTIGT_ANTAL. Ingen
debitering och ingen beställning
────────────────────────────────────────
Id: T4
Risk: R7
Indata: Antal 4
Förväntat resultat: 400 OGILTIGT_ANTAL. Ingen
debitering och ingen beställning
────────────────────────────────────────
Id: T5
Risk: R7
Indata: Antal −1
Förväntat resultat: 400 OGILTIGT_ANTAL
────────────────────────────────────────
Id: T6
Risk: R7
Indata: Antal 1.5
Förväntat resultat: 400 OGILTIGT_ANTAL, eftersom
kontraktet anger heltal
────────────────────────────────────────
Id: T7
Risk: R7
Indata: Antal "2" som sträng
Förväntat resultat: OSÄKER: godtas den som 2 eller
avvisas den?
────────────────────────────────────────
Id: T8
Risk: R7
Indata: Antal utelämnat
Förväntat resultat: 400 OGILTIGT_ANTAL (antal är
obligatoriskt i kontraktet)
────────────────────────────────────────
Id: T9
Risk: R1
Indata: Klocka söndag 2026-11-29 23.58
Förväntat resultat: 201 och status BETALD
────────────────────────────────────────
Id: T10
Risk: R1
Indata: Klocka söndag 2026-11-29 23.59.30
Förväntat resultat: OSÄKER: har bryttiden passerat
under minuten 23.59?
────────────────────────────────────────
Id: T11
Risk: R1
Indata: Klocka måndag 2026-11-30 00.00
Förväntat resultat: 409 BRYTTID_PASSERAD. Ingen
debitering
────────────────────────────────────────
Id: T12
Risk: R1
Indata: Klocka måndag 2026-11-30 00.30
Förväntat resultat: 409 BRYTTID_PASSERAD. Ingen
debitering
────────────────────────────────────────
Id: T13
Risk: R1
Indata: Vecka 2026-W27, klocka måndag 2026-06-29 01.30
(sommartid)
Förväntat resultat: 409 BRYTTID_PASSERAD
────────────────────────────────────────
Id: T14
Risk: R8
Indata: Vecka 2026-W48, alltså innevarande vecka
Förväntat resultat: 409 BRYTTID_PASSERAD
────────────────────────────────────────
Id: T15
Risk: R8
Indata: Vecka 2026-W40, som har passerat
Förväntat resultat: 409 BRYTTID_PASSERAD
────────────────────────────────────────
Id: T16
Risk: R8
Indata: Vecka 2030-W10
Förväntat resultat: OSÄKER: hur långt fram går det att
beställa?
────────────────────────────────────────
Id: T17
Risk: R2
Indata: Vecka 2026-W53, klocka söndag 2026-12-27 23.00
Förväntat resultat: 201. Leveransdagen är tisdag 29
december 2026
────────────────────────────────────────
Id: T18
Risk: R2
Indata: Vecka 2027-W01, klocka söndag 2027-01-03 23.58
Förväntat resultat: 201. Leveransdagen är tisdag 5
januari 2027
────────────────────────────────────────
Id: T19
Risk: R2
Indata: Vecka 2027-W53, som inte finns
Förväntat resultat: 400 OGILTIG_VECKA enligt kontraktet
────────────────────────────────────────
Id: T20
Risk: R2
Indata: Veckorna 2026-W00 och 2026-W54
Förväntat resultat: 400 OGILTIG_VECKA
────────────────────────────────────────
Id: T21
Risk: –
Indata: Kundnummer k-9999, som inte finns
Förväntat resultat: 404 KUND_SAKNAS. Ingen debitering
────────────────────────────────────────
Id: T22
Risk: R3, R4
Indata: Betaltjänsten svarar med fel
Förväntat resultat: 502 BETALTJANST_SVARAR_INTE. Ingen
beställning finns, plocklistan för W49 är oförändrad
och inget meddelande skickas
────────────────────────────────────────
Id: T23
Risk: R3
Indata: Betaltjänsten svarar aldrig
Förväntat resultat: OSÄKER: efter hur lång tid ska
kunden få BETALTJANST_SVARAR_INTE? Ingen beställning
ska finnas
────────────────────────────────────────
Id: T24
Risk: R4
Indata: Betaltjänsten debiterar men svaret går
förlorat, och kunden försöker igen
Förväntat resultat: OSÄKER: kunden ska inte bli dragen
två gånger. Hur ska det hanteras?
────────────────────────────────────────
Id: T25
Risk: R5
Indata: Aviseringstjänsten avvisar anropet
Förväntat resultat: OSÄKER: ska beställningen ändå
gälla? Servern ska i alla fall fortsätta svara på
nästa anrop
────────────────────────────────────────
Id: T26
Risk: R6
Indata: Två likadana beställningar skickas samtidigt
Förväntat resultat: OSÄKER: får en kund ha flera
beställningar samma vecka, och över 3 kassar
sammanlagt?
────────────────────────────────────────
Id: T27
Risk: R6
Indata: Två samtidiga beställningar med VALKOMMEN20
från en ny kund
Förväntat resultat: Högst en av dem får rabatten (US-2
AK3)
────────────────────────────────────────
Id: T28
Risk: R9
Indata: Beställning med en annan kunds kundnummer, utan
inloggning
Förväntat resultat: OSÄKER: vilket svar ska ges? Den
andra kunden ska inte debiteras
────────────────────────────────────────
Id: T29
Risk: R10
Indata: Standarddata plus "attBetalaOre": 100 i anropet
Förväntat resultat: 201. Beloppet som debiteras är 54
900 + 5 900 = 60 800 öre (US-2: 549 kr + 59 kr
frakt). Fältet ignoreras
────────────────────────────────────────
Id: T30
Risk: R11
Indata: GET /bestallningar/b-5001 från någon annan än
kunden
Förväntat resultat: OSÄKER: ska det nekas?
────────────────────────────────────────
Id: T31
Risk: R13
Indata: Antal 4 och klocka efter bryttiden
Förväntat resultat: OSÄKER: OGILTIGT_ANTAL eller
BRYTTID_PASSERAD? Ingen debitering i något fall
────────────────────────────────────────
Id: T32
Risk: –
Indata: Kassen lyx, som inte finns
Förväntat resultat: 400 OKAND_KASSE enligt kontraktet
────────────────────────────────────────
Id: T33
Risk: R12
Indata: Standarddata och läs meddelandet
Förväntat resultat: OSÄKER: räcker "tisdag vecka 49",
eller måste datumet 1 december stå med?

Det här såg jag när jag läste koden. Jag har inte rättat något.

- T11 och T12 bör misslyckas, eftersom koden släpper igenom beställningar fram till måndag 00.00 UTC. T13 bör också misslyckas: på sommartid går bryttiden ut först måndag 02.00. Bägge följer av R1.
- T19: koden godtar troligen 2027-W53 och räknar om den till 2028-W01.
- R5: om aviseringstjänsten avvisar anropet kan servern avslutas.
- Utanför US-1: frakten är gratis först när summan är över 800 kr (src/pris.ts:47). Enligt US-2 AK5 ska den vara gratis vid 800 kr eller mer.

Frågor till verksamheten

1. Gäller bryttiden söndag 23.59 svensk tid? Har den passerat redan under minuten 23.59, eller först 00.00? (T10–T13)
2. Hur många veckor framåt ska det gå att beställa? Ska alla veckor i /leveransveckor gå att beställa, och bara de? (T16)
3. Hur länge ska vi vänta på betaltjänsten innan kunden får BETALTJANST_SVARAR_INTE? (T23)
4. Hur ska vi undvika att en kund dras två gånger om betaltjänsten drar pengarna men svaret aldrig kommer fram? (T24)
5. Ska beställningen gälla om meddelandet inte går att skicka? Ska vi försöka igen? (T25)
6. Får en kund lägga flera beställningar till samma vecka? Gäller gränsen på 3 kassar per beställning eller per kund och vecka? (T26)
7. Ska det krävas inloggning för att beställa, och för att läsa en beställning? (T28, T30)
8. Räcker "tisdag vecka 49" som leveransdag i meddelandet, eller ska datumet stå med? (T33)
9. Vilken felkod ska komma först när flera saker är fel samtidigt? (T31)
10. Ska antal som skickas som text, till exempel "2", godtas? (T7)

Baked for 1m 11s · done 12:33 PM
✔ Update installed · Restart to update
─────────────

---

---

## US-1 Lägga en beställning

Som kund vill jag beställa en till tre matkassar till en leveransvecka,
så att jag får maten hemlevererad på tisdagen den veckan.

**Acceptanskriterier**

1. **Givet** en registrerad kund, **när** kunden beställer 1, 2 eller 3 kassar till en vecka som går att beställa till, **så** skapas en betald beställning och kunden får ett meddelande med leveransdagen.

   Id: R2 - En ogiltig leveransvecka kan godtas och ge leverans till fel vecka.  
   Id: R5 - Om aviseringstjänsten fallerar kan kunden bli utan leveransmeddelande och servern kan sluta svara.  
   Id: R8 - Beställningar till passerade veckor eller veckor långt fram i tiden kan godtas. Passerade veckor berör även AC 3.  
   Id: R12 - Leveransmeddelandet kan ange veckonummer och veckodag men sakna datum, så att kunden blir osäker på leveransdagen.

2. **Givet** en beställning på färre än 1 eller fler än 3 kassar, **när** den skickas in, **så** avvisas den med felet `OGILTIGT_ANTAL`.

   Id: R7 - Felaktiga värden för antal kan godtas eller leda till debitering för fel antal. Giltiga antal hör även till AC 1.

3. **Givet** att bryttiden för leveransveckan har passerat, **när** kunden beställer, **så** avvisas beställningen med felet `BRYTTID_PASSERAD`. Bryttiden är söndag kl. 23.59 veckan före leveransveckan.

   Id: R1 - Bryttiden räknas i fel tidszon, så att beställningar kan godtas efter söndag kl. 23.59 svensk tid.

4. **Givet** att betaltjänsten inte svarar, **när** kunden beställer, **så** skapas ingen beställning och kunden får felet `BETALTJANST_SVARAR_INTE`.

   Id: R3 - Betaltjänsten kan lämna kunden väntande utan svar. Om kunden försöker igen finns risk för dubbeldebitering.  
   Id: R4 - Kunden kan debiteras trots att betalsvaret går förlorat och ingen beställning skapas.

5. **Givet** en kund som inte finns, **när** en beställning skickas in för den kunden, **så** avvisas den med felet `KUND_SAKNAS`.

   Direkt kontroll av kriteriet: T21. Claude angav inget risk-ID för det testfallet.

### Risker utan ett eget acceptanskriterium i US-1

Id: R6 - Samtidiga beställningar kan ge dubbeldebitering eller göra att förstarabatten används två gånger. Rabattdelen hör till US-2:3.  
Id: R9 - En beställning kan knytas till fel kund och leda till att den kunden debiteras.  
Id: R10 - Uppgifter från klienten kan påverka beloppet som dras. Risken hör till prisberäkningen i US-2.  
Id: R11 - Beställningsuppgifter kan visas för någon som saknar behörighet. Risken gäller läsning av beställningar.  
Id: R13 - När flera villkor är fel samtidigt kan kunden få en felkod som leder till att fel uppgift rättas. Berör flera kriterier, exempelvis AC 2 och AC 3.  
Id: R14 - Ett fel i beställningsflödet kan missas om testet bara kontrollerar en attrapp. Risken gäller testningen av flödet som helhet.

| Risk-ID | Risk i korthet                                                              | Testfall          |
| ------- | --------------------------------------------------------------------------- | ----------------- |
| **R1**  | Bryttiden räknas i fel tidszon                                              | **T9–T13**        |
| **R2**  | Leveransveckan hanteras fel vid årsskiftet eller vecka 53                   | **T17–T20**       |
| **R3**  | Betaltjänsten svarar inte                                                   | **T22, T23**      |
| **R4**  | Kunden debiteras men betalsvaret går förlorat                               | **T22, T24**      |
| **R5**  | Aviseringstjänsten fallerar                                                 | **T25**           |
| **R6**  | Samtidiga beställningar ger dubbeldebitering eller dubbel rabatt            | **T26, T27**      |
| **R7**  | Antalet kassar tolkas fel                                                   | **T2–T8**         |
| **R8**  | Beställningar godtas för passerade veckor eller veckor långt fram           | **T14–T16**       |
| **R9**  | En beställning kan belasta fel kund                                         | **T28**           |
| **R10** | Klientens uppgifter kan påverka priset                                      | **T29**           |
| **R11** | Beställningsuppgifter kan visas för obehöriga                               | **T30**           |
| **R12** | Leveransmeddelandet saknar datum                                            | **T33**           |
| **R13** | Oklart vilken felkod som ska visas när flera villkor faller                 | **T31**           |
| **R14** | Fel i beställningsflödet kan missas när testet bara kontrollerar en attrapp | **Inget angivet** |
