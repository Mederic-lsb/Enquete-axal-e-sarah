// Script Google pour recevoir les réponses de l'enquête.

const MOT_DE_PASSE = '1418';
const FEUILLE = 'Reponses';

// Fonctionne dans une Google Sheet (Extensions > Apps Script)
// ou seul sur script.google.com : la Google Sheet « Enquêtes – réponses »
// est alors créée automatiquement dans votre Google Drive.
function classeur_() {
  const actif = SpreadsheetApp.getActiveSpreadsheet();
  if (actif) return actif;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('Enquêtes – réponses');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

// Lancez cette fonction une fois (bouton Exécuter) pour créer la Google Sheet et voir son lien.
function installer() {
  const ss = classeur_();
  feuille_();
  Logger.log('Google Sheet des réponses : ' + ss.getUrl());
}

function feuille_() {
  const ss = classeur_();
  let sh = ss.getSheetByName(FEUILLE);
  if (!sh) {
    sh = ss.insertSheet(FEUILLE);
    sh.appendRow(['id', 'nom', 'equipe', 'accusation remise', 'coupable', 'complice', 'justification', 'mise a jour', 'donnees']);
  }
  return sh;
}

// Les élèves envoient leur dossier ici (une ligne par élève, mise à jour à chaque changement).
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.id) return sortie_({ ok: false });
    const sh = feuille_();
    const ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(r => String(r[0]));
    const acc = d.acc || {};
    const ligne = [
      String(d.id), String(d.nom || ''), String(d.equipe || ''), d.remis ? 'oui' : 'non',
      String(acc.coupable || ''), String(acc.complice || ''), String(acc.justif || ''),
      new Date(), JSON.stringify(d)
    ];
    const i = ids.indexOf(String(d.id));
    if (i > 0) sh.getRange(i + 1, 1, 1, ligne.length).setValues([ligne]);
    else sh.appendRow(ligne);
    return sortie_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// La page Admin lit tous les dossiers ici, seulement avec le bon mot de passe.
function doGet(e) {
  if (!e.parameter || e.parameter.mdp !== MOT_DE_PASSE) return sortie_({ erreur: 'mot de passe' });
  const sh = feuille_();
  const n = sh.getLastRow();
  if (n < 2) return sortie_([]);
  const rows = sh.getRange(2, 9, n - 1, 1).getValues();
  const out = [];
  rows.forEach(r => { try { out.push(JSON.parse(r[0])); } catch (err) {} });
  return sortie_(out);
}

function sortie_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
