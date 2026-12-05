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

// Numéro de « partie » de chaque enquête. Le bouton Reset de l'Admin le fait avancer :
// les carnets des élèves de l'ancienne partie s'effacent alors à leur prochaine visite.
function partie_(enquete) {
  return PropertiesService.getScriptProperties().getProperty('PARTIE_' + (enquete || 'aucune')) || '1';
}

function enqueteDeLigne_(json) {
  try { return JSON.parse(json).enquete || ''; } catch (err) { return ''; }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = feuille_();

    // Actions de l'Admin (mot de passe obligatoire)
    if (d.action) {
      if (d.mdp !== MOT_DE_PASSE) return sortie_({ ok: false, erreur: 'mot de passe' });
      const n = sh.getLastRow();
      const lignes = n > 1 ? sh.getRange(2, 1, n - 1, 9).getValues() : [];
      if (d.action === 'reset') {
        // Efface toutes les réponses de cette enquête et commence une nouvelle partie
        for (let i = lignes.length - 1; i >= 0; i--) {
          const enq = enqueteDeLigne_(lignes[i][8]);
          if (!d.enquete || enq === d.enquete) sh.deleteRow(i + 2);
        }
        const props = PropertiesService.getScriptProperties();
        props.setProperty('PARTIE_' + (d.enquete || 'aucune'), String(Number(partie_(d.enquete)) + 1));
        return sortie_({ ok: true });
      }
      if (d.action === 'supprimer' && d.id) {
        for (let i = lignes.length - 1; i >= 0; i--) {
          if (String(lignes[i][0]) === String(d.id)) sh.deleteRow(i + 2);
        }
        return sortie_({ ok: true });
      }
      return sortie_({ ok: false });
    }

    // Les élèves envoient leur dossier ici (une ligne par élève, mise à jour à chaque changement).
    if (!d.id) return sortie_({ ok: false });
    if (d.partie && String(d.partie) !== partie_(d.enquete)) return sortie_({ ok: false, erreur: 'ancienne partie' });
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

function doGet(e) {
  const p = e.parameter || {};
  // Les pages des élèves demandent le numéro de partie (pas besoin de mot de passe)
  if (p.partie) return sortie_({ partie: partie_(p.enquete) });
  // La page Admin lit tous les dossiers, seulement avec le bon mot de passe.
  if (p.mdp !== MOT_DE_PASSE) return sortie_({ erreur: 'mot de passe' });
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
