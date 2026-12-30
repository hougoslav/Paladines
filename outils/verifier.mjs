/*
 * Vérifications rapides, sans navigateur : node outils/verifier.mjs
 * - chaque lieu a sa fiche en codes (data/fiches.js) et chaque code est traduit dans les 9 langues ;
 * - les jours fériés, le statut des lieux sur dossier et l'ordre des listes sont justes.
 * La logique est lue dans js/app.js (elle n'est pas recopiée ici).
 */
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const lire = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const window = {};
for (const f of ["data/lieux.js", "data/fiches.js", "js/i18n.js"]) new Function("window", lire(f))(window);
const { PALADINES_DATA: D, PALADINES_FICHES: F, PALADINES_I18N: TR } = window;

const app = lire("js/app.js");
const morceau = (nom) => {
  const m = app.match(new RegExp("^  function " + nom + "\\([\\s\\S]*?^  }$", "m"));
  assert.ok(m, "fonction introuvable : " + nom);
  return m[0];
};
const noms = ["codes", "surDossier", "publicPrecis", "enMinutes", "plages", "estFerie", "plagesDu", "jourPlus", "statutOuvert", "statut", "rangAcces"];
const f = new Function("CODES", `
  const JOURS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"], FERME_BIENTOT_MIN = 60;
  const t = (k) => k === "jours" ? {} : k, formatHeure = (h) => h, fermeEnCeMoment = () => false;
  ${noms.map(morceau).join("\n")}
  return { estFerie, statut, rangAcces };`)(F);

// Fiches et traductions
for (const l of D.lieux.filter((x) => !x.hommes)) assert.ok(F[l.id], "pas de fiche en codes : " + l.id);
const cles = new Set();
Object.values(F).forEach((x) => ["pu_", "ac_", "se_"].forEach((p, i) => x[i].split(" ").filter(Boolean).forEach((c) => cles.add(p === "pu_" && /^j/.test(c) ? "pu_jeunes" : p + c))));
for (const [langue, dico] of Object.entries(TR)) {
  if (langue === "facile") continue; // retombe sur le français
  for (const c of [...cles, "pu_min", "ferie"]) assert.ok(dico[c], langue + " : " + c + " manque");
}

// Jours fériés (Pâques : 5 avril 2026, 28 mars 2027, 16 avril 2028)
const jour = (s) => f.estFerie(new Date(s + "T12:00:00"));
for (const d of ["2026-04-06", "2026-05-14", "2026-05-25", "2026-12-25", "2027-01-01", "2027-03-29", "2027-05-06", "2027-05-17", "2028-04-17"]) assert.ok(jour(d), d + " est férié");
for (const d of ["2026-04-05", "2026-12-31", "2027-01-02", "2027-03-28"]) assert.ok(!jour(d), d + " n'est pas férié");

const lieu = (id) => D.lieux.find((l) => l.id === id);
const s = (id, d) => f.statut(lieu(id), new Date(d));
assert.equal(s("l26", "2027-01-01T10:00:00").texte, "ferie"); // horaires habituels, jour de l'an
assert.equal(s("l26", "2026-12-30T10:00:00").ouvert, true);
assert.equal(s("l02", "2027-01-01T22:30:00").ouvert, true); // halte de nuit : tous les soirs
assert.equal(s("l36", "2027-01-01T03:00:00").ouvert, true); // 24 h/24
assert.equal(s("l135", "2026-12-30T22:30:00").ouvert, null); // un lit, mais sur orientation
assert.deepEqual(["l02", "l03", "l05"].map((id) => f.rangAcces({ l: lieu(id), s: s(id, "2026-12-30T22:30:00") })), [0, 1, 4]);
const ouverts = D.lieux.filter((l) => !l.hommes && f.statut(l, new Date("2027-01-01T12:15:00")).ouvert === true).map((l) => l.id);
console.log("Tout est bon. Ouverts le 1er janvier 2027 à 12 h 15 : " + ouverts.join(", "));
