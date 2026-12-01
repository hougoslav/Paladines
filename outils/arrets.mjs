// Fabrique data/arrets.js : les arrêts de métro, de tram et de bus autour des lieux (OpenStreetMap),
// avec les lignes qui s'y arrêtent. L'appli montre les arrêts proches d'un lieu et un calque « Arrêts »
// sur la carte ; le guidage à pied mène jusqu'à l'arrêt.
//
// Utilisation (Node 18 ou plus), depuis le dossier du projet :
//   node outils/arrets.mjs lignes.opl   (extrait osmium, voir .github/workflows/chemins.yml, chaque mois)
//   node outils/arrets.mjs              (sans fichier : demande les lignes à l'API Overpass)
//
// Format : window.PALADINES_ARRETS = { date, a: [[lat, lng, nom, lignes], …] }
//   lignes : « M1 M2 TR TT L1 32 » (M = métro, T = tram, le reste = bus), triées.

import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { lireOpl } from "./opl.mjs";

const MODES = ["bus", "tram", "subway", "light_rail"];
const r5 = (x) => Math.round(x * 1e5) / 1e5;

async function lire() {
  if (process.argv[2]) return lireOpl(await readFile(process.argv[2], "utf8"));
  const [o, s, e, n] = execFileSync("node", [new URL("./chemins.mjs", import.meta.url).pathname, "--zone"]).toString().trim().split(",").map(Number);
  const q = `[out:json][timeout:180];rel["type"="route"]["route"~"^(${MODES.join("|")})$"](${s},${o},${n},${e})->.r;.r out body;node(r.r);out body;`;
  const r = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "User-Agent": "paladines-outils" } });
  if (!r.ok) throw new Error("Overpass : " + r.status);
  return r.json();
}

const osm = await lire();
const noeuds = new Map();
for (const el of osm.elements) if (el.type === "node") noeuds.set(el.id, el);

// Un arrêt = un nœud quai ou arrêt membre d'une ligne ; on garde son nom et les lignes qui y passent
const arrets = new Map();
for (const rel of osm.elements) {
  const g = rel.tags || {};
  if (rel.type !== "relation" || g.type !== "route" || !MODES.includes(g.route) || !g.ref) continue;
  // Métro : « M1 », « M2 » ; tram (lignes R et T du Mongy) : « TR », « TT » ; bus : son numéro
  const ref = g.route === "subway" ? "M" + g.ref.replace(/^M/i, "") : g.route === "tram" || g.route === "light_rail" ? "T" + g.ref : g.ref;
  for (const m of rel.members || []) {
    if (m.type !== "node" || !/^(platform|stop)/.test(m.role || "")) continue;
    const nd = noeuds.get(m.ref);
    if (!nd || typeof nd.lat !== "number") continue;
    const nom = (nd.tags && nd.tags.name) || g.to || "";
    if (!nom) continue;
    const a = arrets.get(m.ref) || { lat: nd.lat, lng: nd.lon, nom: nom, lignes: new Set() };
    a.lignes.add(ref);
    arrets.set(m.ref, a);
  }
}

// Les quais d'un même arrêt (même nom, à moins de 250 m) n'en font qu'un
const dist = (a, b) => Math.hypot((a.lat - b.lat) * 111320, (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180));
const groupes = [];
for (const a of arrets.values()) {
  const g = groupes.find((x) => x.nom.toLowerCase() === a.nom.toLowerCase() && dist(x, a) < 250);
  if (g) { g.pts.push(a); a.lignes.forEach((l) => g.lignes.add(l)); g.lat = g.pts.reduce((s, p) => s + p.lat, 0) / g.pts.length; g.lng = g.pts.reduce((s, p) => s + p.lng, 0) / g.pts.length; }
  else groupes.push({ nom: a.nom, lat: a.lat, lng: a.lng, lignes: new Set(a.lignes), pts: [a] });
}
const ordre = (l) => (/^M\d/.test(l) ? "0" : /^T[A-Z]+$/.test(l) ? "1" : "2") + l.padStart(4, "0");
const a = groupes
  .map((g) => [r5(g.lat), r5(g.lng), g.nom, [...g.lignes].sort((x, y) => ordre(x).localeCompare(ordre(y))).join(" ")])
  .sort((x, y) => x[0] - y[0]);

await writeFile(
  new URL("../data/arrets.js", import.meta.url),
  "/*\n * Arrêts de métro, de tram et de bus, avec leurs lignes (OpenStreetMap).\n" +
    " * Fichier généré par outils/arrets.mjs (chaque mois, .github/workflows/chemins.yml).\n */\n" +
    "window.PALADINES_ARRETS = " + JSON.stringify({ date: new Date().toISOString().slice(0, 10), a }) + ";\n"
);
console.log(a.length, "arrêts,", a.filter((x) => /\bM/.test(x[3])).length, "avec le métro");
