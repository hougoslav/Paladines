// Relit les pages officielles des lieux (champ « sources » de data/lieux.js) et sort, pour chaque lieu
// à regarder, les horaires de l'appli et les lignes d'horaires trouvées sur ses pages.
// Gratuit, sans clé. Rien n'est changé dans l'appli : la tâche de chaque semaine lit la sortie, juge,
// et écrit data/horaires-a-valider.json, que l'équipe valide dans /equipe (onglet « Lieux »).
//
// Utilisation (Node 18 ou plus) : node outils/horaires.mjs [nombre] > sortie.json
//   Sort les lieux dont une page a changé depuis la dernière lecture, puis [nombre] lieux jamais
//   comparés (30 par défaut), les besoins vitaux d'abord.
// outils/horaires-vus.json garde les lignes déjà lues de chaque page : à enregistrer avec le reste.

import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const NOMBRE = Number(process.argv[2] || 30);
const VUS = new URL("./horaires-vus.json", import.meta.url);
const ORDRE = ["dormir", "manger", "hygiene", "sante", "ecoute", "accueil"];
const IGNORES = /(^|\.)google\.|\.pdf($|\?)/i;

const bac = { window: {} };
vm.runInNewContext(await readFile(new URL("../data/lieux.js", import.meta.url), "utf8"), bac);
const lieux = bac.window.PALADINES_DATA.lieux.filter((l) => !l.adresseMasquee && l.horaires !== "24/7");
const vus = JSON.parse(await readFile(VUS, "utf8").catch(() => "{}"));

// Les corrections de l'équipe et des structures passent avant data/lieux.js
const { corrections } = await (await fetch("https://paladines.pages.dev/api/corrections")).json();
for (const l of lieux) {
  const c = (corrections || {})[l.id];
  if (!c) continue;
  if ("horaires" in c) l.horaires = c.horaires;
  if ("tel" in c) l.tel = c.tel;
  l.corrigeParEquipe = true;
}

const ENTITES = { nbsp: " ", amp: "&", agrave: "à", eacute: "é", egrave: "è", ecirc: "ê", ccedil: "ç", rsquo: "’", ndash: "–", quot: '"', lt: "<", gt: ">" };
function lignesHoraires(html) {
  const lignes = html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(p|div|li|tr|br|h\d|section|article|dt|dd|table|ul|ol|header|footer)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
    .replace(/&(\w+);/g, (m, n) => ENTITES[n] || " ")
    .split("\n").map((x) => x.replace(/\s+/g, " ").trim());
  const utile = /\b\d{1,2}\s?h\b|\b\d{1,2}\s?[h:]\s?\d{2}\b|\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s?\b|fermée?s?(?![a-zà-ÿ])|fermeture|congés/i;
  const bruit = /^--|^\d{1,2}:\d{2}$|à cet instant|fermeture de la (fenêtre|modale)/i; // couleurs Wix, durées de vidéos, « Ouvert à cet instant » qui change à chaque lecture
  return [...new Set(lignes.filter((x) => utile.test(x) && !bruit.test(x)).map((x) => x.slice(0, 300)))].slice(0, 40);
}

const pages = new Map();
async function lire(url) {
  try {
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; verification-horaires/1.0)" }, signal: AbortSignal.timeout(15000) });
    if (!r.ok || !/html/.test(r.headers.get("content-type") || "")) return null;
    return lignesHoraires((await r.text()).slice(0, 600000));
  } catch {
    return null;
  }
}
// Un site à la fois pour chaque file, avec une pause : rester poli
const parSite = {};
for (const url of new Set(lieux.flatMap((l) => l.sources || []))) {
  if (!/^https?:/.test(url) || IGNORES.test(url.replace(/^https?:\/\//, "").split("/")[0]) || IGNORES.test(url)) continue;
  (parSite[new URL(url).host] ||= []).push(url);
}
await Promise.all(Object.values(parSite).map(async (urls) => {
  for (const u of urls) {
    const debut = Date.now();
    // La course évite qu'un site qui ne finit jamais de répondre bloque tout (vu le 14/12/2026)
    pages.set(u, await Promise.race([lire(u), new Promise((ok) => setTimeout(ok, 20000, null))]));
    if (process.env.SUIVI) console.error(Date.now() - debut, pages.size, u.slice(0, 90));
    await new Promise((ok) => setTimeout(ok, 400));
  }
}));

const rang = (l) => (ORDRE.indexOf(l.cat) + 1 || 9);
const sortie = [];
let nouveaux = 0;
for (const l of lieux.sort((a, b) => rang(a) - rang(b))) {
  const lues = (l.sources || []).filter((u) => pages.get(u) && pages.get(u).length);
  if (!lues.length) continue;
  const change = lues.some((u) => vus[u] && vus[u].join("\n") !== pages.get(u).join("\n"));
  const jamais = !(vus._compares || []).includes(l.id);
  if (!change && !(jamais && nouveaux < NOMBRE)) continue;
  if (jamais) nouveaux++;
  vus._compares = [...new Set([...(vus._compares || []), l.id])];
  sortie.push({
    id: l.id, nom: l.nom, cat: l.cat, raison: change ? "page changée" : "jamais comparé",
    horaires: l.horaires || null, horairesTexte: l.horairesTexte, tel: l.tel, corrigeParEquipe: l.corrigeParEquipe,
    pages: lues.map((u) => ({ url: u, lignes: pages.get(u), avant: vus[u] && vus[u].join("\n") !== pages.get(u).join("\n") ? vus[u] : undefined })),
  });
}
// Après la boucle : une page partagée par plusieurs lieux doit être vue comme changée pour chacun
const retenus = new Set(vus._compares);
for (const l of lieux) if (retenus.has(l.id)) for (const u of l.sources || []) if (pages.get(u) && pages.get(u).length) vus[u] = pages.get(u);
await writeFile(VUS, JSON.stringify(vus, null, 1) + "\n");
const muettes = [...pages].filter(([, x]) => !x).length;
console.error(pages.size + " pages, " + muettes + " illisibles, " + sortie.length + " lieux à regarder");
process.stdout.write(JSON.stringify(sortie, null, 1) + "\n", () => process.exit(0));
