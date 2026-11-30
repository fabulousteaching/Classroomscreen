/*
  Zugangsdaten für den Login mit Google (Firebase).
  Diese Werte sind nicht geheim: Sie stehen in jeder Firebase-Webseite offen im Quelltext.
  Geschützt werden die Daten durch die Firestore-Regeln (Datei firestore.rules).

  Solange hier null steht, läuft die Tafel ohne Login und speichert nur im Browser.
  So trägst du deine Werte ein (aus Firebase → Projekteinstellungen → Deine Apps → Web-App):

  window.FIREBASE_CONFIG = {
    apiKey: '…',
    authDomain: '….firebaseapp.com',
    projectId: '…',
    storageBucket: '….appspot.com',
    messagingSenderId: '…',
    appId: '…'
  };
*/
window.FIREBASE_CONFIG = null;
