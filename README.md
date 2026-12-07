# KI-Agent für Aktuariat in der privaten Krankenversicherung (Demo)

Ein KI-Agent in **n8n** mit **Google Gemini** (kostenlos). Man stellt im Chat eine Frage, der Agent rechnet mit eigenen Werkzeugen und erklärt das Ergebnis.

> Hinweis: Alle Zahlen sind **Musterdaten**. Das Projekt ist eine Demo für mein Portfolio und keine echte Kalkulation.

## Was der Agent kann

1. **Beitragskalkulation**: Monatsbeitrag für einen Tarif (ambulant, stationär, Zahn) und ein Eintrittsalter.
   - Äquivalenzprinzip: Barwert der Kopfschäden geteilt durch Barwert der Beitragszahlungen
   - Ausscheideordnung mit Sterbe- und Stornowahrscheinlichkeiten
   - Rechnungszins höchstens 3,5 % (§ 4 KVAV), Sicherheitszuschlag 5 % (§ 7 KVAV)
   - Gesetzlicher Zuschlag 10 % vom 21. bis 60. Lebensjahr (§ 149 VAG)
2. **Beitragsanpassung prüfen**: auslösender Faktor nach § 155 VAG (10 %, laut AVB ab 5 %).
3. **Fragen zur Regulatorik** beantworten (VAG, KVAV, VVG, BaFin).

## Aufbau

```
Chat  →  Aktuar-Agent  ←  Gemini (Sprachmodell)
                      ←  Gedächtnis (letzte 10 Nachrichten)
                      ←  Werkzeug: Beitragskalkulation (JavaScript)
                      ←  Werkzeug: Beitragsanpassung prüfen (JavaScript)
```

Wichtig: Gemini rechnet **nicht selbst**. Die Zahlen kommen immer aus dem JavaScript-Code. So sind die Ergebnisse nachprüfbar.

## Installation (Schritt für Schritt)

1. n8n öffnen. Oben rechts auf **…** klicken, dann **Import from File**.
2. Die Datei `KI-Agent-Aktuariat-PKV.json` wählen.
3. Auf den Knoten **Gemini** doppelklicken. Bei *Credential* deinen Gemini-API-Schlüssel auswählen (den gleichen wie beim Lead-Workflow).
4. Bei *Model* ein Gemini-Modell aus der Liste wählen, z. B. `gemini-2.5-flash`.
5. Speichern. Unten auf **Open chat** klicken und eine Frage stellen.

## Beispielfragen

- *Was kostet der Tarif AMB für eine 35-jährige Person?*
- *Vergleiche den Beitrag für Eintrittsalter 25, 40 und 55 im Tarif STA.*
- *Was passiert mit dem Beitrag bei einem Rechnungszins von 2,5 % statt 3 %?*
- *Kalkuliert waren 2 Mio. Euro Leistungen, gebraucht wurden 2,3 Mio. Muss der Beitrag angepasst werden?*
- *Was ist der gesetzliche Zuschlag und warum gibt es ihn?*

## Beispielergebnis (Tarif AMB, Rechnungszins 3 %)

| Eintrittsalter | Nettobeitrag | Gesamtbeitrag pro Monat |
|---|---|---|
| 20 | 111,07 € | 137,20 € |
| 30 | 147,53 € | 200,47 € |
| 40 | 187,64 € | 254,97 € |
| 50 | 230,80 € | 313,62 € |

(Mit 20 gibt es noch keinen gesetzlichen Zuschlag, darum ist der Sprung bis 30 größer.)

## Ideen für die nächste Version

- Echte Sterbetafel der BaFin (PKV-Sterbetafel) statt Musterwerte
- Kopfschäden aus Google Sheets laden
- Alterungsrückstellung berechnen und als Diagramm zeigen
- RAG: Gesetzestexte (VAG, KVAV) als Wissensdatenbank anbinden

## Technik

n8n · Google Gemini · LangChain AI Agent · JavaScript
