// Compare nos lieux avec Soliguide (association Solinum) et écrit data/soliguide-ecarts.json :
// les lieux dont les horaires, le téléphone ou la fermeture diffèrent. La page de l'équipe
// (/equipe, onglet « Lieux ») les montre avec la case « Différent sur Soliguide », à appeler pour trancher.
// Rien n'est changé dans l'appli : c'est une liste de lieux à vérifier.
//
// Utilisation (Node 18 ou plus), depuis le dossier du projet :
//   SOLIGUIDE_TOKEN=<clé> node outils/soliguide.mjs
// La clé se demande à Solinum (soliguide.fr, rubrique API / partenaires). GitHub lance l'outil
// chaque lundi (.github/workflows/soliguide.yml) si le secret SOLIGUIDE_TOKEN existe.
//
// shortcut: noms de champs de l'API (newhours, position, entity.phones, tempInfos) écrits sans la doc
// (apidocs injoignable le 11/12/2026) ; les vérifier sur la première réponse reçue avec la clé.
// Sans clé : « FORBIDDEN_API_USER ».

import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const API = "https://api.soliguide.fr/new-search";
const CLE = process.env.SOLIGUIDE_TOKEN;
if (!CLE) {
  console.log("Pas de SOLIGUIDE_TOKEN : rien à comparer.");
  process.exit(0);
}

const bac = { window: {} };
vm.runInNewContext(await readFile(new URL("../data/lieux.js", import.meta.url), "utf8"), bac);
vm.runInNewContext(await readFile(new URL("../data/coordonnees.js", import.meta.url), "utf8"), bac);
const { lieux } = bac.window.PALADINES_DATA;
const coords = bac.window.PALADINES_COORDS || {};

// 1. Tous les lieux Soliguide des villes de la métropole couvertes par l'appli
const VILLES = ["lille", "roubaix", "tourcoing", "lomme", "hellemmes", "villeneuve-d-ascq"];
const soli = [];
for (const ville of VILLES) {
  for (let page = 1; page < 20; page++) {
    const r = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: CLE.includes(" ") ? CLE : "JWT " + CLE },
      body: JSON.stringify({ location: { geoType: "ville", geoValue: ville }, options: { limit: 100, page: page } }),
    });
    if (!r.ok) throw new Error("Soliguide " + ville + " : " + r.status + " " + (await r.text()).slice(0, 200));
    const j = await r.json();
    const places = j.places || [];
    soli.push(...places);
    if (places.length < 100) break;
    await new Promise((ok) => setTimeout(ok, 500)); // rester poli avec le service
  }
}
console.log(soli.length + " lieux Soliguide lus");

// 2. Rapprocher chaque lieu de l'appli d'un lieu Soliguide : même téléphone, ou nom proche à moins de 150 m
const chiffres = (t) => String(t || "").replace(/\D/g, "").replace(/^33/, "0").slice(-10);
const mots = (s) => new Set(String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter((m) => m.length > 2));
const proches = (a, b) => { const x = mots(a), y = mots(b); let n = 0; x.forEach((m) => { if (y.has(m)) n++; }); return n / Math.max(1, Math.min(x.size, y.size)); };
const metres = (a, b) => { const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(h)); };
const telsSoli = (p) => ((p.entity && p.entity.phones) || []).map((x) => chiffres(x.phoneNumber || x)).filter(Boolean);
const posSoli = (p) => { const c = p.position && p.position.location && p.position.location.coordinates; return c ? [c[1], c[0]] : null; };

// 3. Horaires : Soliguide { monday: { open, timeslot: [{ start: 930, end: 1200 }] } } → le format de l'appli
const JOURS = { lun: "monday", mar: "tuesday", mer: "wednesday", jeu: "thursday", ven: "friday", sam: "saturday", dim: "sunday" };
const hhmm = (n) => String(Math.floor(n / 100)).padStart(2, "0") + ":" + String(n % 100).padStart(2, "0");
function horairesSoli(p) {
  const h = p.newhours;
  if (!h) return null;
  const sortie = {};
  for (const [j, en] of Object.entries(JOURS)) {
    const d = h[en];
    if (d && d.open && (d.timeslot || []).length) sortie[j] = d.timeslot.map((s) => [hhmm(+s.start), hhmm(+s.end)]);
  }
  return Object.keys(sortie).length ? sortie : null;
}
const texteH = (h) => (h === "24/7" ? "24 h/24" : !h ? "inconnus" : Object.keys(JOURS).map((j) => j + " " + (h[j] ? h[j].map((p) => p.join("-")).join(", ") : "fermé")).join(" · "));

const ecarts = [];
for (const l of lieux) {
  const pos = coords[l.id] || (typeof l.lat === "number" ? [l.lat, l.lng] : null);
  const tel = chiffres(l.tel);
  const p = soli.find((s) => tel && telsSoli(s).includes(tel)) ||
    soli.find((s) => pos && posSoli(s) && metres(pos, posSoli(s)) < 150 && proches(l.nom, s.name) >= 0.5);
  if (!p) continue;
  const diffs = [];
  const hs = horairesSoli(p);
  if (hs && l.horaires !== "24/7" && JSON.stringify(hs) !== JSON.stringify(l.horaires || null)) diffs.push("Horaires : ici " + texteH(l.horaires) + " ; Soliguide " + texteH(hs));
  const ts = telsSoli(p);
  if (ts.length && tel && !ts.includes(tel)) diffs.push("Téléphone : ici " + l.tel + " ; Soliguide " + ts.join(", "));
  const fermeture = p.tempInfos && p.tempInfos.closure;
  if (fermeture && fermeture.actif) diffs.push("Soliguide le dit fermé" + (fermeture.dateFin ? " jusqu'au " + String(fermeture.dateFin).slice(0, 10) : ""));
  if (diffs.length) ecarts.push({ id: l.id, soliguide: p.seo_url ? "https://soliguide.fr/fr/fiche/" + p.seo_url : "", diffs: diffs });
}

await writeFile(new URL("../data/soliguide-ecarts.json", import.meta.url),
  JSON.stringify({ date: new Date().toISOString().slice(0, 10), lus: soli.length, ecarts: ecarts }, null, 1) + "\n");
console.log(ecarts.length + " lieux à vérifier");
