/*
 * Fabrique les visuels Instagram d'une semaine aux couleurs de l'appli (bandeau bleu nuit avec le plan
 * de Lille, feuille gris clair, cartes blanches, pictogrammes et couleurs des catégories de l'appli).
 * Entrée : instagram/<semaine>/visuels.json (liste { id, type: "post" | "story", quand, legende, ... }).
 * Style choisi par l'équipe (12/2026) : très peu de texte, une seule idée par visuel.
 *   « question » : { modele: "question", texte: "Combien de *femmes* … ?" } plein écran bleu nuit
 *                  avec le plan de Lille ; le mot entre * en rose ; pastille « Réponse → ».
 *   « reponse »  : { modele: "reponse", chiffre?, texte, picto?: { n, couleur, fantome? }, couleur?, sombre?, source }
 *                  fond clair (ou bleu nuit si sombre), silhouettes (n personnes, « couleur » en couleur,
 *                  les autres grises ou presque effacées si fantome), chiffre en très grand, une phrase courte.
 *   « titre »    : { modele: "titre", texte, sous? } plein écran bleu nuit, sans pastille (stories d'introduction,
 *                  première image d'un carrousel).
 *   Carrousel    : { id, type: "carousel", quand, legende, slides: [ { modele, ... }, ... ] } (2 à 10 images 4:5) ;
 *                  la première image porte « Faites glisser → ».
 * Normes d'Instagram : stories 1080×1920 avec rien d'important dans les 250 px du haut (nom du compte)
 * ni les 340 px du bas (champ de réponse) ; posts 1080×1350 (4:5), l'essentiel dans les 1012 px du milieu
 * (la grille du profil coupe en 3:4).
 * Ancien modèle (« page » = { titre, sous, blocs }) gardé pour les lots déjà faits.
 * Sortie : instagram/<semaine>/<n>.jpg et instagram/lot.json, lu par l'onglet « Instagram » de /equipe.
 * Rendu avec Google Chrome sans fenêtre (macOS), JPEG via sips. Usage : node outils/instagram/visuels.mjs 2026-W51
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const racine = resolve(new URL("../..", import.meta.url).pathname);
const semaine = process.argv[2];
if (!/^\d{4}-W\d{2}$/.test(semaine || "")) throw new Error("Usage : node outils/instagram/visuels.mjs 2026-W51");
const dossier = join(racine, "instagram", semaine);
const visuels = JSON.parse(readFileSync(join(dossier, "visuels.json"), "utf8"));
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// Les pictogrammes de l'appli (index.html), pour ne pas les redessiner
const index = readFileSync(join(racine, "index.html"), "utf8");
const symbole = (id) => (index.match(new RegExp('<symbol id="' + id + '"[^]*?</symbol>')) || [""])[0];
const ic = (id) => '<svg class="ic"><use href="#' + id + '"/></svg>';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* Blocs : { appel: "115", texte, sous, couleur? }  numéro à appeler (vert, ou rouge pour les urgences)
 *         { tuiles: [ { icone, couleur, texte } ] } grille de catégories, comme l'accueil de l'appli
 *         { carte: texte, sous?, icone? }           carte blanche
 *         { etapes: [ texte ] }                     étapes numérotées
 *         { points: [ texte ] }                     liste à puces
 *         { chiffre: "927", texte, sous?, couleur? } chiffre marquant en très grand
 * Page : { titre, sous?, blocs, source? (en bas, petit), pied? (pastille en bas, rien par défaut) } */
function bloc(b) {
  if (b.appel) return '<div class="carte appel"><span class="num" style="background:' + (b.couleur || "var(--vert)") + '">' + ic(b.icone || "i-tel") + esc(b.appel) + '</span><div><b>' + esc(b.texte) + "</b>" + (b.sous ? "<p>" + esc(b.sous) + "</p>" : "") + "</div></div>";
  if (b.tuiles) return '<div class="tuiles">' + b.tuiles.map((t) => '<div class="tuile"><span class="tuile-ic" style="background:' + t.couleur + '">' + ic(t.icone) + "</span><span>" + esc(t.texte) + "</span></div>").join("") + "</div>";
  if (b.chiffre) return '<div class="carte chiffre"><span style="color:' + (b.couleur || "var(--nuit)") + ";font-size:" + Math.min(240, Math.floor(1350 / b.chiffre.length)) + 'px">' + esc(b.chiffre) + "</span><b>" + esc(b.texte) + "</b>" + (b.sous ? "<p>" + esc(b.sous) + "</p>" : "") + "</div>";
  if (b.points) return '<div class="carte"><ul>' + b.points.map((e) => "<li>" + esc(e) + "</li>").join("") + "</ul></div>";
  if (b.etapes) return '<div class="carte"><ol>' + b.etapes.map((e) => "<li>" + esc(e) + "</li>").join("") + "</ol></div>";
  return '<div class="carte simple">' + (b.icone ? '<span class="pastille">' + ic(b.icone) + "</span>" : "") + "<div><b>" + esc(b.carte) + "</b>" + (b.sous ? "<p>" + esc(b.sous) + "</p>" : "") + "</div></div>";
}

const LOGO_PAGE = () => '<div class="m"><svg viewBox="8 2 48 60"><use href="#logo"/></svg>Paladines</div>';

function htmlSimple(v) {
  const story = v.type === "story";
  const h = story ? 1920 : 1350;
  const sombre = v.modele === "question" || v.modele === "titre" || v.sombre;
  const fond = "file://" + join(racine, "img", "bandeau-lille.webp");
  const accent = v.couleur || (sombre ? "#ff7ab8" : "#a21f6b");
  const fort = (t) => esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  let corps;
  if (v.modele === "titre") {
    corps = '<p class="q">' + fort(v.texte) + "</p>" + (v.sous ? '<p class="sous">' + fort(v.sous) + "</p>" : "");
  } else if (v.modele === "question") {
    corps = '<p class="q">' + fort(v.texte) + '</p><span class="pill">Réponse →</span>';
  } else {
    const n = v.picto ? v.picto.n : 0;
    const gens = n ? '<div class="gens">' + Array.from({ length: n }, (_, i) =>
      '<svg class="' + (i < v.picto.couleur ? "plein" : v.picto.fantome ? "fantome" : "gris") + '"><use href="#p"/></svg>').join("") + "</div>" : "";
    const taille = v.chiffre ? Math.min(story ? 300 : 260, Math.floor(1550 / v.chiffre.length)) : 0;
    corps = gens + (v.chiffre ? '<p class="n" style="font-size:' + taille + 'px">' + esc(v.chiffre) + "</p>" : "") + '<p class="t">' + fort(v.texte) + "</p>";
  }
  const n = v.picto ? v.picto.n : 3;
  const tailleGens = Math.min(story ? 230 : 190, Math.floor(860 / n));
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:${h}px;overflow:hidden;font-family:-apple-system,"SF Pro Display",system-ui,sans-serif}
body{position:relative;background:${sombre ? '#0b1b36 url("' + fond + '") center/cover' : "#f2f2f7"};color:${sombre ? "#fff" : "#0b1b36"}}
${sombre ? "body::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgb(11 27 54/.2),rgb(11 27 54/.85))}" : ""}
.m{position:absolute;top:${story ? 270 : 72}px;left:80px;display:flex;align-items:center;gap:20px;font-weight:700;font-size:44px;letter-spacing:-.02em}
.m svg{width:44px;height:56px;fill:currentColor}
.centre{position:absolute;inset:${story ? "250px 0 340px" : "0"};display:flex;flex-direction:column;justify-content:center;padding:0 96px}
.q{font-size:${story ? 128 : 112}px;line-height:1.02;font-weight:800;letter-spacing:-.03em}
em{font-style:normal;color:${accent}}
.pill{align-self:flex-start;margin-top:72px;padding:28px 52px;border-radius:99px;background:${sombre ? "rgb(255 255 255/.14)" : "#0b1b36"};color:#fff;font-size:46px;font-weight:600}
.gens{display:flex;gap:${Math.round(tailleGens * 0.22)}px;margin-bottom:64px}
.gens svg{width:${tailleGens}px;height:${Math.round(tailleGens * 1.8)}px}
.plein{fill:${accent}}.gris{fill:${sombre ? "rgb(255 255 255/.25)" : "#c9ccd6"}}.fantome{fill:none;stroke:${sombre ? "rgb(255 255 255/.35)" : "#b9bdc9"};stroke-width:4;stroke-dasharray:10 10}
.n{white-space:nowrap;font-weight:900;letter-spacing:-.05em;line-height:.9;color:${accent}}
.t{margin-top:36px;font-size:${story ? 76 : 66}px;font-weight:700;line-height:1.08;letter-spacing:-.02em}
.glisse{position:absolute;right:80px;bottom:64px;padding:22px 40px;border-radius:99px;background:${sombre ? "rgb(255 255 255/.14)" : "#0b1b36"};color:#fff;font-size:38px;font-weight:600}
.sous{margin-top:40px;font-size:${story ? 52 : 46}px;line-height:1.25;opacity:.85;font-weight:500}
.src{position:absolute;left:80px;right:80px;bottom:${story ? 360 : 64}px;font-size:28px;line-height:1.3;opacity:.7}
</style></head><body><svg width="0" height="0" style="position:absolute">${symbole("logo")}<symbol id="p" viewBox="0 0 110 200"><circle cx="55" cy="34" r="30"/><path d="M10 198V112a45 45 0 0 1 90 0v86Z"/></symbol></svg>
${LOGO_PAGE()}<div class="centre">${corps}</div>${v.glisse ? '<span class="glisse">Faites glisser →</span>' : ""}${v.source ? '<p class="src"' + (v.glisse ? ' style="right:460px"' : "") + '>Source : ' + esc(v.source) + "</p>" : ""}</body></html>`;
}

function html(v) {
  if (v.modele) return htmlSimple(v);
  const p = v.page;
  const story = v.type === "story";
  const fond = "file://" + join(racine, "img", "bandeau-lille.webp");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
:root{--nuit:#0b1b36;--fond:#f2f2f7;--texte-2:#5d6472;--vert:#248a3d;--rouge:#d70015;--police:-apple-system,"SF Pro Display",system-ui,sans-serif}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:${story ? 1920 : 1350}px;overflow:hidden;font-family:var(--police);color:var(--nuit);background:var(--fond)}
.ic{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.bande{position:relative;background:var(--nuit) url("${fond}") center/cover;color:#fff;padding:${story ? "190px" : "72px"} 72px ${story ? "150px" : "120px"}}
.bande::after{content:"";position:absolute;inset:0;background:linear-gradient(rgb(11 27 54/.25),rgb(11 27 54/.6))}
.bande>*{position:relative;z-index:1}
.marque{display:flex;align-items:center;gap:18px;font-size:44px;font-weight:700;letter-spacing:-.02em}
.marque svg{width:46px;height:58px;fill:#fff}
h1{margin-top:${story ? 90 : 56}px;font-size:${story ? 96 : 84}px;line-height:1.04;font-weight:800;letter-spacing:-.025em}
.sous{margin-top:24px;font-size:38px;line-height:1.25;color:rgb(255 255 255/.85)}
.feuille{position:relative;margin-top:-64px;background:var(--fond);border-radius:56px 56px 0 0;padding:56px 56px 0;display:flex;flex-direction:column;gap:28px}
.carte{background:#fff;border-radius:44px;padding:36px 40px;box-shadow:0 2px 4px rgb(0 0 0/.04),0 16px 40px -28px rgb(11 27 54/.5);font-size:34px;line-height:1.3}
.carte b{display:block;font-size:40px;line-height:1.2;letter-spacing:-.01em}
.carte p{margin-top:8px;color:var(--texte-2)}
.appel,.simple{display:flex;align-items:center;gap:32px}
.num{display:flex;align-items:center;justify-content:center;min-width:270px;gap:14px;padding:22px 34px;border-radius:999px;color:#fff;font-size:56px;font-weight:800;letter-spacing:-.01em}
.num .ic{font-size:44px}
.pastille{display:grid;place-items:center;width:96px;height:96px;border-radius:30px;background:#eef2f9;font-size:48px;flex:none}
.tuiles{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.tuile{background:#fff;border-radius:44px;padding:30px 12px;display:flex;flex-direction:column;align-items:center;gap:18px;font-size:30px;font-weight:600;text-align:center;box-shadow:0 2px 4px rgb(0 0 0/.04),0 16px 40px -28px rgb(11 27 54/.5)}
.tuile-ic{display:grid;place-items:center;width:120px;height:120px;border-radius:38px;color:#fff;font-size:58px}
.chiffre span{display:block;white-space:nowrap;line-height:.95;font-weight:800;letter-spacing:-.04em}
.chiffre b{margin-top:18px}
ul{padding-left:44px;font-size:36px;line-height:1.35}ul li+li{margin-top:18px}
.source{position:absolute;left:72px;right:72px;bottom:${story ? 150 : 48}px;font-size:26px;line-height:1.35;color:var(--texte-2)}
ol{padding-left:52px;font-size:38px;line-height:1.35}ol li+li{margin-top:18px}
.pied{position:absolute;left:0;right:0;bottom:${story ? 170 : 56}px;text-align:center;font-size:36px;font-weight:700;color:var(--nuit)}
.pied span{display:inline-block;padding:20px 40px;border-radius:999px;background:#fff;box-shadow:0 16px 40px -28px rgb(11 27 54/.5)}
</style></head><body><svg width="0" height="0" style="position:absolute">${symbole("logo")}${[...new Set(JSON.stringify(p).match(/i-[a-z-]+/g) || [])].concat("i-tel").map(symbole).join("")}</svg>
<header class="bande"><div class="marque"><svg viewBox="8 2 48 60"><use href="#logo"/></svg>Paladines</div><h1>${esc(p.titre)}</h1>${p.sous ? '<p class="sous">' + esc(p.sous) + "</p>" : ""}</header>
<main class="feuille">${p.blocs.map(bloc).join("")}</main>
${p.pied ? '<p class="pied"><span>' + esc(p.pied) + "</span></p>" : ""}${p.source ? '<p class="source">Source : ' + esc(p.source) + "</p>" : ""}</body></html>`;
}

const tmp = join(tmpdir(), "paladines-insta");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
function rendre(v, nom) {
  const page = join(tmp, nom + ".html");
  const png = join(tmp, nom + ".png");
  writeFileSync(page, html(v));
  execFileSync(CHROME, ["--headless", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
    "--window-size=1080," + (v.type === "story" ? 1920 : 1350), "--screenshot=" + png, "file://" + page], { stdio: "ignore" });
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "92", png, "--out", join(dossier, nom + ".jpg")], { stdio: "ignore" });
  return "/instagram/" + semaine + "/" + nom + ".jpg";
}
const items = visuels.map((v, n) => {
  const base = { id: v.id, type: v.type, legende: v.legende || "", quand: v.quand };
  if (v.type !== "carousel") return { ...base, image: rendre(v, String(n + 1)) };
  if (!(v.slides.length >= 2 && v.slides.length <= 10)) throw new Error(v.id + " : un carrousel a de 2 à 10 images");
  const images = v.slides.map((s, i) => rendre({ ...s, type: "post", glisse: i === 0 }, n + 1 + "-" + (i + 1)));
  return { ...base, image: images[0], images };
});
writeFileSync(join(racine, "instagram", "lot.json"), JSON.stringify({ semaine, items }, null, 2) + "\n");
console.log(items.length + " visuels pour " + semaine);
