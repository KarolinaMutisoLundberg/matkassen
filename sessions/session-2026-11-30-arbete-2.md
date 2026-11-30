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
