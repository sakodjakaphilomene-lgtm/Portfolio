// Rappels J-1 : à coller dans Google Sheets, menu Extensions > Apps Script.
// Feuille "Séances", ligne 1 = titres :
// A Date | B Heure | C Parcours | D Intervenant | E Inscrits | F Rappel
const COORDINATION = 'adresse@exemple.fr'; // à remplacer

function rappelsVeille() {
  const feuille = SpreadsheetApp.getActive().getSheetByName('Séances');
  const zone = Session.getScriptTimeZone();
  const jour = d => Utilities.formatDate(d, zone, 'yyyy-MM-dd');
  const demain = new Date();
  demain.setDate(demain.getDate() + 1);

  feuille.getDataRange().getDisplayValues().slice(1).forEach((l, i) => {
    const date = feuille.getRange(i + 2, 1).getValue();
    if (!(date instanceof Date) || jour(date) !== jour(demain) || l[5]) return;
    const sms = `Bonjour, votre balade CityGem a lieu demain à ${l[1]}. ` +
      `Parcours : ${l[2]}. Si vous ne pouvez pas venir, répondez NON.`;
    MailApp.sendEmail(COORDINATION, `SMS à envoyer aujourd'hui : ${l[2]}`,
      `Intervenant : ${l[3]}\nInscrits : ${l[4]}\n\n${sms}`);
    feuille.getRange(i + 2, 6).setValue('Préparé');
  });
}

// À lancer une seule fois : le rappel tourne ensuite chaque matin vers 9 h.
function installer() {
  ScriptApp.newTrigger('rappelsVeille').timeBased().everyDays(1).atHour(9).create();
}
