# KI-Agent für Aktuariat in der privaten Krankenversicherung (Demo)

Ein KI-Agent in **n8n** mit **Google Gemini** (kostenlos). Man stellt im Chat eine Frage, der Agent rechnet mit Werkzeugen und erklärt das Ergebnis.

> Hinweis: Alle Zahlen sind **Musterdaten**. Das Projekt ist eine Demo für mein Portfolio und keine echte Kalkulation.

## Neu in Version 2: Der Agent nutzt eine echte Python-Kalkulation

In Version 2 rechnet der Agent nicht mehr mit kleinen JavaScript-Formeln, sondern ruft über eine **Web-API** mein getestetes Python-Paket
[**pkv-beitragskalkulation**](https://github.com/Razzouknoreddine/pkv-beitragskalkulation) auf
(Äquivalenzprinzip, Kommutationswerte, Alterungsrückstellung, Beitragsanpassung, mit Tests und CI).

```mermaid
flowchart LR
    U["Nutzer:in<br/>(Chat)"] --> A["n8n AI Agent<br/>Gemini + Gedächtnis"]
    A -- "HTTP-Werkzeuge" --> API["Web-API (FastAPI)<br/>auf Render.com"]
    API --> P["Python-Paket<br/>pkv-beitragskalkulation"]
    P --> API --> A --> U
```

**Live-API:** <https://pkv-beitragskalkulation.onrender.com> (interaktive Doku unter [`/docs`](https://pkv-beitragskalkulation.onrender.com/docs);
kostenloser Server, die erste Anfrage kann bis zu einer Minute dauern)

| Werkzeug im Agenten | API-Aufruf | Was es liefert |
|---|---|---|
| `praemie_berechnen` | `GET /praemie?eintrittsalter=30` | Netto- und Bruttoprämie (Jahr und Monat) |
| `alterungsrueckstellung_berechnen` | `GET /alterungsrueckstellung?eintrittsalter=30` | Rückstellung je erreichtem Alter |
| `beitragsanpassung_pruefen` | `GET /beitragsanpassung?beobachtet=2450,2520,2610&rechnungsmaessig=2400&eintrittsalter=30&erreichtes_alter=50` | auslösender Faktor, Anpassung ja/nein, neue Prämie im Bestand |
| `praemientabelle` | `GET /tabelle?von=20&bis=60&schritt=10` | Prämien für mehrere Eintrittsalter |

Beispiel: *„Wie hoch ist der Monatsbeitrag bei Eintrittsalter 30?"* → Agent ruft `praemie_berechnen` auf →
*„Die Bruttoprämie beträgt 375,88 € im Monat (Nettoprämie 3.410,06 € im Jahr)."*

### Installation Version 2

1. In n8n: **…** → **Import from File** → `workflow/KI-Agent-Aktuariat-PKV-v2.json` wählen.
2. Auf den Knoten **Gemini** doppelklicken, deinen Gemini-API-Schlüssel auswählen und als Modell z. B. `gemini-3.5-flash` wählen.
   Die Datei enthält **keine** Zugangsdaten.
3. Speichern, unten auf **Open chat** klicken und eine Frage stellen.

Die Systemanweisung für Version 2 steht in [`docs/systemanweisung-v2.txt`](docs/systemanweisung-v2.txt).

---

## Version 1: Werkzeuge in JavaScript

Die erste Version (Ordner `werkzeuge/`) rechnet mit zwei Code-Werkzeugen direkt in n8n.

### Was der Agent kann

1. **Beitragskalkulation**: Monatsbeitrag für einen Tarif (ambulant, stationär, Zahn) und ein Eintrittsalter.
   - Äquivalenzprinzip: Barwert der Kopfschäden geteilt durch Barwert der Beitragszahlungen
   - Ausscheideordnung mit Sterbe- und Stornowahrscheinlichkeiten
   - Rechnungszins höchstens 3,5 % (§ 4 KVAV), Sicherheitszuschlag 5 % (§ 7 KVAV)
   - Gesetzlicher Zuschlag 10 % vom 21. bis 60. Lebensjahr (§ 149 VAG)
2. **Beitragsanpassung prüfen**: auslösender Faktor nach § 155 VAG (10 %, laut AVB ab 5 %).
3. **Fragen zur Regulatorik** beantworten (VAG, KVAV, VVG, BaFin).

### Aufbau

```
Chat  →  Aktuar-Agent  ←  Gemini (Sprachmodell)
                      ←  Gedächtnis (letzte 10 Nachrichten)
                      ←  Werkzeug: Beitragskalkulation (JavaScript)
                      ←  Werkzeug: Beitragsanpassung prüfen (JavaScript)
```

Wichtig: Gemini rechnet **nicht selbst**. Die Zahlen kommen immer aus dem JavaScript-Code. So sind die Ergebnisse nachprüfbar.

### Installation Version 1

1. n8n öffnen. Oben rechts auf **…** klicken, dann **Import from File**.
2. Die Datei `workflow/KI-Agent-Aktuariat-PKV.json` wählen.
3. Auf den Knoten **Gemini** doppelklicken. Bei *Credential* deinen Gemini-API-Schlüssel auswählen (den gleichen wie beim Lead-Workflow).
4. Bei *Model* ein Gemini-Modell aus der Liste wählen, z. B. `gemini-3.5-flash`.
5. Speichern. Unten auf **Open chat** klicken und eine Frage stellen.

### Beispielfragen

- *Was kostet der Tarif AMB für eine 35-jährige Person?*
- *Vergleiche den Beitrag für Eintrittsalter 25, 40 und 55 im Tarif STA.*
- *Was passiert mit dem Beitrag bei einem Rechnungszins von 2,5 % statt 3 %?*
- *Kalkuliert waren 2 Mio. Euro Leistungen, gebraucht wurden 2,3 Mio. Muss der Beitrag angepasst werden?*
- *Was ist der gesetzliche Zuschlag und warum gibt es ihn?*

### Beispielergebnis (Tarif AMB, Rechnungszins 3 %)

| Eintrittsalter | Nettobeitrag | Gesamtbeitrag pro Monat |
|---|---|---|
| 20 | 111,07 € | 137,20 € |
| 30 | 147,53 € | 200,47 € |
| 40 | 187,64 € | 254,97 € |
| 50 | 230,80 € | 313,62 € |

(Mit 20 gibt es noch keinen gesetzlichen Zuschlag, darum ist der Sprung bis 30 größer.)

## Ideen für die nächste Version

- ~~Kalkulation in Python mit Tests auslagern~~ (erledigt in Version 2)
- Echte Sterbetafel der BaFin (PKV-Sterbetafel) statt Musterwerte
- Kopfschäden aus Google Sheets laden
- RAG: Gesetzestexte (VAG, KVAV) als Wissensdatenbank anbinden

## Technik

n8n · Google Gemini · LangChain AI Agent · JavaScript · Python · FastAPI · Render.com
