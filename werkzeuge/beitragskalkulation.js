// Werkzeug 1: Beitragskalkulation (PKV, vereinfacht nach dem Äquivalenzprinzip)
// ACHTUNG: Musterdaten, nur zur Demonstration. Keine echten Rechnungsgrundlagen.
const input = typeof query === 'string' ? JSON.parse(query) : query;
const alter = Math.round(Number(input.eintrittsalter));
const tarif = String(input.tarif || 'AMB').toUpperCase();
let zins = input.rechnungszins === undefined || input.rechnungszins === null ? 0.03 : Number(input.rechnungszins);
if (zins > 1) zins = zins / 100; // 3 -> 0.03

if (!(alter >= 0 && alter <= 99)) return 'Fehler: Eintrittsalter muss zwischen 0 und 99 liegen.';
if (zins > 0.035) return 'Fehler: Der Rechnungszins darf in der PKV höchstens 3,5 % betragen (§ 4 KVAV).';

// Musterdaten: Grundkopfschaden (Euro pro Jahr, Alter 40) je Tarif
const tarife = {
  AMB: { name: 'Ambulant (Demo)', grundkopfschaden: 1400 },
  STA: { name: 'Stationär (Demo)', grundkopfschaden: 900 },
  ZAHN: { name: 'Zahn (Demo)', grundkopfschaden: 450 },
};
if (!tarife[tarif]) return 'Fehler: Unbekannter Tarif. Erlaubt: AMB, STA, ZAHN.';

const endalter = 100;
// Musterdaten: Profil (Kopfschaden im Alter x geteilt durch Kopfschaden im Alter 40)
const profil = (x) => Math.exp(0.028 * (x - 40));
// Musterdaten: Sterbewahrscheinlichkeit q(x) (Gompertz-Form, nicht die BaFin-Tafel)
const q = (x) => Math.min(1, 0.00005 * Math.exp(0.09 * x));
// Musterdaten: Stornowahrscheinlichkeit w(x), fällt bis Alter 60 auf 0
const w = (x) => (x < 60 ? Math.max(0, 0.06 * (60 - x) / 40) : 0);

const v = 1 / (1 + zins);
let l = 1, barwertLeistung = 0, barwertRente = 0;
for (let k = 0; alter + k < endalter; k++) {
  const x = alter + k;
  const kopfschaden = tarife[tarif].grundkopfschaden * profil(x);
  barwertLeistung += l * Math.pow(v, k) * kopfschaden;
  barwertRente += l * Math.pow(v, k);
  l = l * (1 - q(x) - w(x)); // Verbleibende Versicherte im nächsten Jahr
  if (l <= 0) break;
}

const sicherheitszuschlag = 0.05; // mindestens 5 % (§ 7 KVAV)
const kostenanteil = 0.15;       // Musterwert für Abschluss- und Verwaltungskosten
const nettoJahr = barwertLeistung / barwertRente;
const nettoMonat = nettoJahr / 12;
const mitSicherheit = nettoMonat * (1 + sicherheitszuschlag);
const brutto = mitSicherheit / (1 - kostenanteil);
const gesetzlich = alter >= 21 && alter <= 60 ? brutto * 0.10 : 0; // § 149 VAG
const zahlbeitrag = brutto + gesetzlich;
const r = (n) => Math.round(n * 100) / 100;

return JSON.stringify({
  hinweis: 'Demo mit Musterdaten. Nicht für echte Kalkulation verwenden.',
  tarif: tarife[tarif].name,
  eintrittsalter: alter,
  rechnungszins_prozent: r(zins * 100),
  kopfschaden_im_eintrittsalter_euro_jahr: r(tarife[tarif].grundkopfschaden * profil(alter)),
  nettobeitrag_monat: r(nettoMonat),
  sicherheitszuschlag_5_prozent: r(mitSicherheit - nettoMonat),
  kostenzuschlag: r(brutto - mitSicherheit),
  gesetzlicher_zuschlag_10_prozent: r(gesetzlich),
  monatsbeitrag_gesamt: r(zahlbeitrag),
  formel: 'Nettobeitrag = Barwert der Kopfschäden / Barwert der Beitragszahlungen (Äquivalenzprinzip)',
});
