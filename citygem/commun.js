// Fonctions et données partagées par les 3 mini-projets.
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem('cg-' + cle)) ?? structuredClone(defaut); } catch { return structuredClone(defaut); } };
const garder = (cle, v) => { try { localStorage.setItem('cg-' + cle, JSON.stringify(v)); } catch {} };
const jour = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const veille = d => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() - 1); return x.toLocaleDateString('sv-SE'); };
const nb = (n, d = 1) => n.toLocaleString('fr-FR', { maximumFractionDigits: d });
const csv = (nom, lignes) => {
  // Une cellule qui commence par = + - @ serait lue comme une formule par le tableur.
  const cel = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + lignes.map(l => l.map(cel).join(';')).join('\r\n')], { type: 'text/csv' }));
  a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
const copier = async (texte, bouton) => {
  const avant = bouton.textContent;
  try { await navigator.clipboard.writeText(texte); bouton.textContent = 'Copié'; } catch { bouton.textContent = 'Copie impossible'; }
  setTimeout(() => bouton.textContent = avant, 1500);
};
const EAPA = [
  { nom: 'Claire M.', secteur: 'Vincennes', diplome: 'Licence STAPS APA-S', verifie: true },
  { nom: 'Karim B.', secteur: 'Vincennes', diplome: 'Master STAPS APA-S', verifie: true },
  { nom: 'Sophie L.', secteur: 'Montreuil', diplome: 'Licence STAPS APA-S', verifie: true },
  { nom: 'Thomas R.', secteur: 'Vincennes', diplome: 'Licence STAPS APA-S', verifie: false }
];
const s = (date, parcours, eapa, remplacant, bancs, wc, inscrits, presents, sms) => ({ date, heure: '10:00', parcours, eapa, remplacant, bancs, wc, inscrits, presents, sms });
const CYCLES = {
  automne: { nom: 'Automne 2026 (terminé)', secteur: 'Vincennes', seances: [
    s('2026-11-17', 'Centre-ville et château', 'Claire M.', 'Karim B.', true, true, 12, 10, true),
    s('2026-11-24', 'Lac Daumesnil', 'Claire M.', 'Karim B.', true, true, 12, 11, true),
    s('2026-12-01', 'Parc floral', 'Karim B.', 'Claire M.', true, true, 12, 10, true),
    s('2026-12-08', 'Lac des Minimes', 'Claire M.', 'Karim B.', true, true, 12, 11, true),
    s('2026-12-15', 'Bois de Vincennes', 'Claire M.', 'Karim B.', true, true, 12, 11, true)] },
  hiver: { nom: 'Janvier 2027 (à préparer)', secteur: 'Vincennes', seances: [
    s('2027-01-05', 'Centre-ville et château', 'Claire M.', 'Karim B.', true, true, 12, null, false),
    s('2027-01-12', 'Lac Daumesnil', 'Claire M.', '', true, true, 11, null, false),
    s('2027-01-19', 'Parc floral', 'Thomas R.', 'Karim B.', true, true, 12, null, false),
    s('2027-01-26', 'Lac des Minimes', 'Karim B.', 'Claire M.', true, false, 9, null, false),
    s('2027-02-02', 'Bois de Vincennes', '', '', false, false, 7, null, false)] }
};
const presence = seances => {
  const f = seances.filter(x => x.presents !== null && x.inscrits > 0), p = f.reduce((a, x) => a + x.presents, 0), i = f.reduce((a, x) => a + x.inscrits, 0);
  return { faites: f.length, total: p, inscrits: i, moyenne: f.length ? p / f.length : 0, inscritsMoyen: f.length ? i / f.length : 0, taux: i ? 100 * p / i : 0 };
};
