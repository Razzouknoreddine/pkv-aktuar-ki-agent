// Werkzeug 2: Prüfung Beitragsanpassung (auslösender Faktor)
const input = typeof query === 'string' ? JSON.parse(query) : query;
const kalk = Number(input.kalkulierte_leistungen);
const erf = Number(input.erforderliche_leistungen);
const schwelleAvb = input.schwelle_avb_prozent ? Number(input.schwelle_avb_prozent) / 100 : 0.05;
if (!(kalk > 0) || !(erf >= 0)) return 'Fehler: Bitte zwei positive Zahlen angeben (kalkulierte und erforderliche Leistungen).';

const faktor = erf / kalk;
const abweichung = Math.abs(faktor - 1);
let ergebnis;
if (abweichung > 0.10) {
  ergebnis = 'Abweichung über 10 %: Der Versicherer MUSS alle Beiträge des Tarifs überprüfen (§ 155 Abs. 3 VAG). Bei nicht nur vorübergehender Abweichung werden die Beiträge mit Zustimmung des Treuhänders angepasst (§ 203 Abs. 2 VVG).';
} else if (abweichung > schwelleAvb) {
  ergebnis = 'Abweichung über ' + Math.round(schwelleAvb * 100) + ' %: Wenn die Versicherungsbedingungen (AVB) diesen niedrigeren Schwellenwert vorsehen, KANN der Versicherer die Beiträge überprüfen und anpassen.';
} else {
  ergebnis = 'Abweichung unter dem Schwellenwert: Keine Beitragsanpassung ausgelöst.';
}
return JSON.stringify({
  ausloesender_faktor: Math.round(faktor * 10000) / 10000,
  abweichung_prozent: Math.round(abweichung * 10000) / 100,
  ergebnis,
  hinweis: 'Für die Sterbewahrscheinlichkeiten gilt ein eigener auslösender Faktor von 5 % (§ 155 Abs. 4 VAG).',
});
