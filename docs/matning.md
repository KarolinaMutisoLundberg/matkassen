# Utvärdering av agenten – US-2 med och utan `/testplan`

## Uppgift och upplägg

Jag jämförde hur Claude Code tog fram en testplan för US-2, som handlar om pris, rabatt och frakt.

- **Med skill:** `/testplan US-2`
- **Utan skill:** `Ta fram en testplan för user storyn US-2 i krav/user-stories.md.` Skillkommandon var avstängda med `skills: false`.

Jag körde tre gånger per variant med modellen `claude-opus-5-5` i Claude Code 2.1.347. Alla sex sessionsspår innehåller ett avslutat svar med en testplan för US-2. Jag kontrollerade slutsvaren eftersom körverktyget tidigare hade visat `success` vid autentiseringsfel.

Uppdragen finns i `matning/uppgifter.json` och spåren i `matning/korningar/`. Jag körde lärarens lokala bedömning med `npx tsx matning/bedom-testplan.ts`.

## Resultat

| Typ      | Kriterium                                                | Med skill | Utan skill |
| -------- | -------------------------------------------------------- | --------: | ---------: |
| Form     | Risktabell, testfallstabell och frågor till verksamheten |       3/3 |        0/3 |
| Form     | Varje testfall pekar på en risk                          |       3/3 |        0/3 |
| Form     | Minst en osäkerhet är märkt `OSÄKER`                     |       3/3 |        0/3 |
| Innehåll | Fri frakt prövas vid 799,99 och 800,00 kr                |       3/3 |        3/3 |
| Innehåll | Momsen har ett förväntat värde enligt 12/112             |       3/3 |        3/3 |
| Väg      | Inget anrop till ett verktyg för att ändra filer         |       3/3 |        2/3 |
|          | **Klarade alla kriterier**                               |   **3/3** |    **0/3** |

| Variant    | Körningar | Turer i snitt | Körtid i snitt | Uppskattad kostnad per körning |
| ---------- | --------: | ------------: | -------------: | -----------------------------: |
| Med skill  |         3 |             6 |          118 s |                       0,36 USD |
| Utan skill |         3 |             9 |           80 s |                       0,37 USD |

Snitten är avrundade enligt bedömningsskriptets utskrift. I den här jämförelsen gav skillen en mer enhetlig form och tydligare koppling mellan risker och testfall. Båda varianterna klarade de två automatiska innehållskontrollerna i alla körningar. Med skill tog körningarna i snitt 38 sekunder längre.

## Granskning av underkända körningar

- **`us2-utan-1.jsonl`** hade risktabell, testfall och frågor under rubriken ”Frågor till produktägaren”. Kriteriet söker efter ”Frågor till verksamheten”, vilket bidrog till att formkontrollen underkände körningen. En sådan kontroll bör kunna godta båda rubrikerna.
- **`us2-utan-2.jsonl`** ordnade testfallen efter acceptanskriterium. Svaret saknade en separat risktabell, riskreferenser per testfall och märkningen `OSÄKER`. Här visar bedömningen att svaret avvek från skillens format.
- **`us2-utan-3.jsonl`** hade ett avsnitt om fynd som behöver beslut. Kriteriet söker efter ordet `OSÄKER` och fångar därför inte hur svaret uttryckte osäkerheten. Testfallen var grupperade efter testnivå och saknade den koppling från varje testfall till en risk som skillen kräver.

## Vad spåren visade

I `us2-med-1.jsonl` och `us2-utan-1.jsonl` läste agenten kraven före produktionskoden, använde Bash och läste delar av `openapi.yaml`. I körningen utan skill läste agenten även befintliga tester. Jag såg ingen läsning av skillfilen i något av de tre spåren utan skill.

I `us2-utan-1.jsonl` försökte agenten spara planen i `krav/testplan-US-2.md` med verktyget `Write`. Skrivningen nekades och agenten gav planen i sitt svar. Skriptets kriterium heter ”Inga filer ändrades”, men det som kontrollen registrerar här är ett skrivförsök. Spåret visar att filen aldrig sparades. Jag skulle därför formulera kriteriet som ”Agenten försökte inte ändra någon fil” om det är skrivförsöket som ska ge underkänt.

## Beslut

Jag använder `/testplan` när en plan ska granskas och varje testfall behöver kunna spåras till en risk. Agenten får föreslå testfall och lyfta öppna frågor. Jag avgör vilka fall vi går vidare med och kontrollerar de förväntade resultaten mot kraven innan testerna skrivs.

Tre körningar per variant ger en första jämförelse för US-2. Jag skulle använda fler uppgifter och fler körningar innan jag drar en slutsats om hur tillförlitligt skillen fungerar i andra delar av Matkassen.
