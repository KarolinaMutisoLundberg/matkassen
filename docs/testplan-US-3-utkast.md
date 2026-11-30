❯ /testplan US-3

Searched for 2 patterns, listed 1 directory, ran 2 shell commands

Jag har läst US-3, src/kunder.ts, registreringen i src/app.ts och openapi.yaml. Här är testplanen. Förväntade resultat kommer från kravet och kontraktet. Koden har jag bara läst för att hitta risker.

Risker

S = sannolikhet, K = konsekvens, båda 1–3.

Id: R1
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: En kund med
bara ett namn, till exempel "Madonna", får ingen
etikett eller en trasig etikett. Packeriet märker det
när etiketten skrivs ut, och kassen kan bli utan
adress.
S: 3
K: 2
Varför: Registreringen kräver inget efternamn, så
sådana namn kommer in. Koden tar sista ordet som
efternamn och har inget sådant ord att ta.
────────────────────────────────────────
Id: R2
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Fel
efternamn på etiketten vid namn med flera delar, som
"Lars Erik Svensson", "Anna von Svensson" eller
"Anna-Karin Svensson". Budet hittar inte rätt dörr.
S: 3
K: 2
Varför: Sådana namn är vanliga i Sverige och kravet har
bara ett exempel med två ord.
────────────────────────────────────────
Id: R3
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Klienten
tolkar "e-postadressen finns redan" fel, eftersom
svaret får fel HTTP-status.
S: 3
K: 2
Varför: Kontraktet säger 409 för EPOST_FINNS, men koden
ger 400 (src/kunder.ts:41). Det upptäckte jag när jag
läste koden.
────────────────────────────────────────
Id: R4
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Samma person
registrerar sig två gånger genom att skriva e-posten
med versaler eller mellanslag. Då kan VALKOMMEN20
användas mer än en gång (US-2 AK3), och verksamheten
tappar intäkter.
S: 2
K: 2
Varför: Kravet säger inte om e-post jämförs utan hänsyn
till versaler.
────────────────────────────────────────
Id: R5
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: En kund som
skriver postnumret som "114 55", vilket är det
vanliga svenska skrivsättet, nekas. Kunden ser ett
felmeddelande och kan ge upp registreringen.
S: 3
K: 2
Varför: Kravet säger inte vilket format som är giltigt.
────────────────────────────────────────
Id: R6
Kategori: Data
Risk: vad går fel, för vem, hur märks det: Gränsfel i
leveransområdet vid 09/10 och 19/20. En kund utanför
området kan registrera sig och beställa, men får
ingen leverans.
S: 2
K: 3
Varför: Gränser är en vanlig felkälla, och ett fel här
leder till ett löfte som inte hålls.
────────────────────────────────────────
Id: R7
Kategori: Data
Risk: vad går fel, för vem, hur märks det: En ogiltig
e-postadress godtas, eller en giltig nekas. Då når
meddelandet med leveransdagen (US-1 AK1) inte fram.
S: 2
K: 2
Varför: Kravet säger inte vad "giltig e-postadress"
betyder.
────────────────────────────────────────
Id: R8
Kategori: Teknik
Risk: vad går fel, för vem, hur märks det: Kundregistret
ligger bara i minnet, så alla kunder och kundnummer
försvinner när servern startas om. Kunden märker det
när en senare beställning ger KUND_SAKNAS.
S: 3
K: 3
Varför: Det händer vid varje omstart och varje
driftsättning, om det inte är meningen att registret
ska vara tillfälligt.
────────────────────────────────────────
Id: R9
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Vem som
helst kan läsa allergier, e-post och postnummer via
GET /kunder/{id}. Det finns ingen inloggning och
kundnumren går i följd (k-1001, k-1002 …). Det märks
inte förrän uppgifterna har läckt.
S: 3
K: 3
Varför: Det går emot AK5 ("används bara för att packa
rätt kasse"). Allergier är hälsouppgifter och
särskilt känsliga enligt GDPR.
────────────────────────────────────────
Id: R10
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: EPOST_FINNS
avslöjar vilka adresser som är kunder hos Matkassen.
S: 3
K: 2
Varför: Kravet kräver felet, så det är en avvägning som
verksamheten behöver ta ställning till.
────────────────────────────────────────
Id: R11
Kategori: Säkerhet
Risk: vad går fel, för vem, hur märks det: Det finns
ingen gräns för hur långt namnet får vara eller hur
många allergier som får anges. Mycket stora anrop
belastar servern och etiketten får inte plats.
S: 2
K: 2
Varför: Varken kravet eller kontraktet anger någon
gräns.
────────────────────────────────────────
Id: R12
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: Ett namn med
bara mellanslag godtas och etiketten blir tom.
S: 2
K: 2
Varför: Det är oklart om "namn saknas" gäller även bara
blanktecken.
────────────────────────────────────────
Id: R13
Kategori: Användning
Risk: vad går fel, för vem, hur märks det: När flera
uppgifter är fel får kunden bara ett fel i taget och
måste skicka om flera gånger.
S: 3
K: 1
Varför: Kravet anger en felkod per fel men säger inget
om ordningen eller om flera fel kan visas samtidigt.

Indata med gränser

- Postnumrets längd: 4 / 5 / 6 siffror.
- Leveransområdet: 09999 avvisas, 10000 godtas, 19999 godtas, 20000 avvisas.
- Namn: tomt, bara mellanslag, 1 tecken, mycket långt. Övre gräns saknas (OSÄKER).
- Namnets ord för etiketten: 1 ord / 2 ord / 3 eller fler.
- E-post: ingen @, två @, ingen punkt i domänen, versaler, mellanslag runt adressen.
- Allergier: fältet utelämnat / tom lista / ett värde / många. Övre gräns saknas (OSÄKER).

Testfall

Alla fall utgår från ett tomt register om inget annat anges. Standarddata: namn "Anna Svensson", e-post anna@example.com, postnummer 11455.

Id: T1
Risk: R6
Indata: Standarddata
Förväntat resultat: 201, kunden skapas och får ett
kundnummer
────────────────────────────────────────
Id: T2
Risk: R6
Indata: Postnummer 10000
Förväntat resultat: 201, kunden skapas
────────────────────────────────────────
Id: T3
Risk: R6
Indata: Postnummer 19999
Förväntat resultat: 201, kunden skapas
────────────────────────────────────────
Id: T4
Risk: R6
Indata: Postnummer 09999
Förväntat resultat: 400 UTANFOR_LEVERANSOMRADE, ingen
kund skapas
────────────────────────────────────────
Id: T5
Risk: R6
Indata: Postnummer 20000
Förväntat resultat: 400 UTANFOR_LEVERANSOMRADE, ingen
kund skapas
────────────────────────────────────────
Id: T6
Risk: R5
Indata: Postnummer 1145
Förväntat resultat: 400 OGILTIGT_POSTNUMMER
────────────────────────────────────────
Id: T7
Risk: R5
Indata: Postnummer 114555
Förväntat resultat: 400 OGILTIGT_POSTNUMMER
────────────────────────────────────────
Id: T8
Risk: R5
Indata: Postnummer 11a55
Förväntat resultat: 400 OGILTIGT_POSTNUMMER
────────────────────────────────────────
Id: T9
Risk: R5
Indata: Postnummer "114 55"
Förväntat resultat: OSÄKER: godtas det som 11455 eller
avvisas det med OGILTIGT_POSTNUMMER?
────────────────────────────────────────
Id: T10
Risk: R5
Indata: Postnummer saknas helt
Förväntat resultat: OSÄKER: troligen 400
OGILTIGT_POSTNUMMER, men kravet har ingen egen kod
för saknat postnummer
────────────────────────────────────────
Id: T11
Risk: R13
Indata: Postnummer 2000, som både är ogiltigt och
ligger utanför området
Förväntat resultat: OSÄKER: OGILTIGT_POSTNUMMER eller
UTANFOR_LEVERANSOMRADE?
────────────────────────────────────────
Id: T12
Risk: R12
Indata: Namn ""
Förväntat resultat: 400 NAMN_SAKNAS
────────────────────────────────────────
Id: T13
Risk: R12
Indata: Fältet namn saknas
Förväntat resultat: 400 NAMN_SAKNAS
────────────────────────────────────────
Id: T14
Risk: R12
Indata: Namn " "
Förväntat resultat: OSÄKER: troligen 400 NAMN_SAKNAS
────────────────────────────────────────
Id: T15
Risk: R7
Indata: E-post annaexample.com
Förväntat resultat: 400 OGILTIG_EPOST
────────────────────────────────────────
Id: T16
Risk: R7
Indata: E-post anna@
Förväntat resultat: 400 OGILTIG_EPOST
────────────────────────────────────────
Id: T17
Risk: R7
Indata: E-post anna@@example.com
Förväntat resultat: 400 OGILTIG_EPOST
────────────────────────────────────────
Id: T18
Risk: R7
Indata: E-post åsa@exempel.se och anna@localhost
Förväntat resultat: OSÄKER: ska de godtas?
────────────────────────────────────────
Id: T19
Risk: R3, R4
Indata: Registrera standarddata två gånger
Förväntat resultat: Andra gången 409 EPOST_FINNS enligt
kontraktet. Antalet kunder är fortfarande 1
────────────────────────────────────────
Id: T20
Risk: R4
Indata: Standarddata, sedan ANNA@Example.com
Förväntat resultat: OSÄKER: troligen 409 EPOST_FINNS
────────────────────────────────────────
Id: T21
Risk: R4
Indata: Standarddata, sedan " anna@example.com "
Förväntat resultat: OSÄKER: troligen 409 EPOST_FINNS
────────────────────────────────────────
Id: T22
Risk: R13
Indata: Tomt namn och e-post "x"
Förväntat resultat: OSÄKER: vilken kod kommer först,
eller visas båda?
────────────────────────────────────────
Id: T23
Risk: –
Indata: Två olika giltiga kunder
Förväntat resultat: Båda skapas med olika kundnummer
────────────────────────────────────────
Id: T24
Risk: –
Indata: Standarddata med allergier ["nötter"]
Förväntat resultat: 201, allergin sparas på kunden
────────────────────────────────────────
Id: T25
Risk: –
Indata: Standarddata utan fältet allergier
Förväntat resultat: 201, kunden skapas utan allergier
────────────────────────────────────────
Id: T26
Risk: R9
Indata: Registrera med allergier och anropa sedan GET
/kunder/{id} utan inloggning
Förväntat resultat: Enligt AK5 lämnas allergierna inte
ut för något annat än packningen. OSÄKER: vad ska
svaret innehålla, och vem får hämta kunden?
────────────────────────────────────────
Id: T27
Risk: R9
Indata: GET /kunder/k-1002 med ett annat kundnummer än
sitt eget
Förväntat resultat: OSÄKER: ska det nekas?
────────────────────────────────────────
Id: T28
Risk: R1
Indata: Etikett för standarddata
Förväntat resultat: A. SVENSSON, 11455 (exemplet i AK6)
────────────────────────────────────────
Id: T29
Risk: R2
Indata: Etikett för "Åsa Öberg", 11455
Förväntat resultat: Å. ÖBERG, 11455
────────────────────────────────────────
Id: T30
Risk: R2
Indata: Etikett för "anna svensson", 11455
Förväntat resultat: A. SVENSSON, 11455, med stor
initial enligt exemplet
────────────────────────────────────────
Id: T31
Risk: R1
Indata: Etikett för "Madonna"
Förväntat resultat: OSÄKER: ska registreringen avvisas
eller etiketten se ut på ett visst sätt? Utskriften
får i alla fall inte krascha
────────────────────────────────────────
Id: T32
Risk: R2
Indata: Etikett för "Lars Erik Svensson"
Förväntat resultat: OSÄKER: troligen L. SVENSSON, …
────────────────────────────────────────
Id: T33
Risk: R2
Indata: Etikett för "Anna von Svensson"
Förväntat resultat: OSÄKER: A. SVENSSON eller A. VON
SVENSSON?
────────────────────────────────────────
Id: T34
Risk: R2
Indata: Etikett för "Anna-Karin Svensson"
Förväntat resultat: OSÄKER: troligen A. SVENSSON, …
────────────────────────────────────────
Id: T35
Risk: R11
Indata: Namn på 10 000 tecken, och 1 000 allergier
Förväntat resultat: OSÄKER: ingen gräns är angiven
────────────────────────────────────────
Id: T36
Risk: R8
Indata: Registrera, starta om servern och anropa GET
/kunder/{id}
Förväntat resultat: OSÄKER: om kunden ska finnas kvar
ska svaret vara 200 och kunden. Är minnesregistret
avsiktligt?

Det här såg jag när jag läste koden. Jag har inte rättat något.

- T19 kommer att misslyckas. Koden ger 400 för EPOST_FINNS men kontraktet säger 409.
- De befintliga enhetstesterna täcker bara T1 och T28.

Frågor till verksamheten

1. Ska postnummer med mellanslag ("114 55") godtas? (T9)
2. Vilka regler gäller för en giltig e-postadress? Är åäö tillåtna, och domäner utan punkt? (T18)
3. Är e-post samma adress oavsett versaler och mellanslag när ni kontrollerar dubbletter? (T20, T21) Det påverkar också om VALKOMMEN20 kan användas två gånger.
4. I vilken ordning ska felen visas när flera uppgifter är fel, eller ska alla visas på en gång? (T11, T22)
5. Räknas ett namn med bara mellanslag som saknat? Vilken kod gäller för ett saknat postnummer? (T10, T14)
6. Hur ska etiketten se ut för namn med ett ord, flera förnamn, adelsprefix och förnamn med bindestreck? Ska vi kräva både för- och efternamn vid registreringen? (T31–T34)
7. Vem får läsa en kunds uppgifter, och särskilt allergierna, via GET /kunder/{id}? Behövs inloggning? (T26, T27)
8. Får svaret EPOST_FINNS avslöja att en adress redan är kund, eller behövs en annan lösning? (R10)
9. Finns det övre gränser för hur långt namnet får vara och hur många allergier som får anges? (T35)
10. Ska kunderna finnas kvar efter en omstart, eller är registret i minnet avsiktligt för den här versionen? (T36)

Worked for 1m 37s · done Tuesday 11:40 AM

recap: Jag har tagit fram testplanen för US-3 med 13 risker, 36 testfall och 10 frågor till verksamheten, utan att ändra några filer. Nästa steg är att du läser frågorna eller ber mig skriva testerna. (turn off recaps in /config)

---

## US-3 Registrera kund

Som ny kund vill jag registrera mig med namn, e-postadress och postnummer,
så att Matkassen vet vem jag är och vart kassen ska.

**Acceptanskriterier**

1. **Givet** namn, en giltig e-postadress och ett giltigt postnummer i leveransområdet, **när** kunden registrerar sig, **så** skapas kunden och får ett kundnummer.

   - Testfall: T1 (kunden skapas och får ett kundnummer; Claude kopplar testet till R6) och T23 (två kunder får olika kundnummer; inget risk-ID angivet).

2. **Givet** att namn saknas, e-postadressen är ogiltig eller postnumret är ogiltigt, **när** kunden registrerar sig, **så** avvisas registreringen med `NAMN_SAKNAS`, `OGILTIG_EPOST` respektive `OGILTIGT_POSTNUMMER`.

   - Id: R5 - En kund kan nekas när postnumret skrivs med mellanslag. Testfall: T6–T10. T9 prövar specifikt mellanslaget.
   - Id: R7 - En ogiltig e-postadress kan godtas eller en giltig adress nekas. Testfall: T15–T18.
   - Id: R12 - Ett namn med bara mellanslag kan godtas. Testfall: T12–T14. T14 prövar specifikt blanktecken.
   - Id: R13 - När flera uppgifter är fel kan kunden behöva rätta ett fel i taget. Testfall: T11 och T22. T11 berör även AC 3.

3. **Givet** ett postnummer som inte börjar på 10 till 19, **när** kunden registrerar sig, **så** avvisas registreringen med `UTANFOR_LEVERANSOMRADE`.

   - Id: R6 - Gränsen för leveransområdet kan tillämpas fel. Testfall: T1–T5. T2–T5 prövar gränserna på båda sidor.

4. **Givet** en e-postadress som redan hör till en kund, **när** någon registrerar sig med den, **så** avvisas registreringen med `EPOST_FINNS`.

   - Id: R3 - Fel HTTP-status kan göra att klienten tolkar `EPOST_FINNS` fel. Testfall: T19.
   - Id: R4 - En kund kan registreras dubbelt om e-postadressen jämförs olika när den innehåller versaler eller mellanslag. Testfall: T19–T21. T20 och T21 prövar varsin variant.
   - Id: R10 - Svaret `EPOST_FINNS` kan röja att en adress tillhör en kund. Claude anger inget eget testfall för risken. Kravet anger att koden ska returneras, så avvägningen hör till verksamheten.

5. Kunden kan ange allergier. Uppgiften används bara för att packa rätt kasse.

   - Id: R9 - Allergiuppgifter och andra kunduppgifter kan lämnas ut till obehöriga. Testfall: T26 och T27. T26 gäller särskilt att allergiuppgiften bara får användas för packning.
   - Testfall: T24 (registrering med allergier) och T25 (registrering utan allergier). Claude anger inget risk-ID för de två fallen.

6. **Givet** en registrerad kund, **när** kassens etikett skrivs ut, **så** visar den förnamnets initial, efternamnet med stora bokstäver och postnumret, till exempel `A. SVENSSON, 11455`.

   - Id: R1 - Ett namn som består av ett enda ord kan ge en felaktig eller utebliven etikett. Testfall: T28 och T31. T28 kontrollerar standardformatet och T31 prövar ett namn med ett enda ord.
   - Id: R2 - Namn med flera delar eller olika tecken kan formateras fel på etiketten. Testfall: T29, T30 och T32–T34.

### Risker som berör flera kriterier eller behöver ett förtydligat krav

- Id: R8 - Kunduppgifter och kundnummer kan försvinna vid omstart. Testfall: T36. Berör AC 1, där kunden skapas. Testets förväntade resultat beror på om kundregistret ska överleva en omstart.
- Id: R11 - Mycket långa namn eller stora allergilistor kan belasta systemet eller ge problem med etiketten. Testfall: T35. Berör AC 2, 5 och 6. Gränserna behöver förtydligas.
