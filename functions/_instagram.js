/*
 * Instagram (@paladines_junia), pour l'onglet « Instagram » de /equipe.
 * Clé : secret INSTAGRAM_TOKEN dans Cloudflare (utilisateur système « paladines-bot » du portefeuille
 * Meta « Paladines », sans expiration). Elle ne quitte jamais le serveur.
 * Les visuels de la semaine sont décrits dans /instagram/lot.json :
 *   { "semaine": "2026-W51", "items": [ { "id": "w51-1", "type": "story", "post" ou "carousel" (avec "images": [...]),
 *     "image": "/instagram/2026-W51/1.jpg", "legende": "…", "quand": "2026-12-15" } ] }
 * Images en JPEG (Instagram refuse le PNG), servies par le site. L'avis de l'équipe sur chaque visuel
 * est gardé dans le KV sous « insta:<id> » : { statut: "publie" | "changer" | "erreur", note, media, date }.
 */
import { envoyerEquipe } from "./_notifs.js";

const COMPTE = "17841480112398400";
const GRAPH = "https://graph.facebook.com/v23.0/";

async function graph(env, chemin, params, post) {
  const corps = new URLSearchParams(params || {});
  corps.set("access_token", env.INSTAGRAM_TOKEN);
  const rep = post ? await fetch(GRAPH + chemin, { method: "POST", body: corps }) : await fetch(GRAPH + chemin + "?" + corps);
  const d = await rep.json().catch(() => ({}));
  if (!rep.ok || d.error) throw new Error((d.error && d.error.message) || "Erreur " + rep.status);
  return d;
}

export function compte(env) {
  return graph(env, COMPTE, { fields: "username,followers_count,media_count" });
}

export async function derniersPosts(env) {
  return (await graph(env, COMPTE + "/media", { fields: "caption,media_type,timestamp,like_count,comments_count,permalink", limit: "6" })).data || [];
}

// Publie tout de suite un visuel du lot ; renvoie l'identifiant Instagram de la publication
export async function publierVisuel(env, item, origine) {
  let c;
  if (item.type === "carousel") {
    // Une image après l'autre (dans l'ordre), puis le carrousel qui les réunit
    const enfants = [];
    for (const img of item.images) enfants.push((await graph(env, COMPTE + "/media", { image_url: new URL(img, origine).href, is_carousel_item: "true" }, true)).id);
    c = await graph(env, COMPTE + "/media", { media_type: "CAROUSEL", children: enfants.join(","), caption: item.legende || "" }, true);
  } else {
    const p = { image_url: new URL(item.image, origine).href };
    if (item.type === "story") p.media_type = "STORIES";
    else p.caption = item.legende || "";
    c = await graph(env, COMPTE + "/media", p, true);
  }
  // Instagram met quelques secondes à récupérer l'image : réessayer tant qu'elle n'est pas prête
  for (let i = 0; ; i++) {
    try {
      return (await graph(env, COMPTE + "/media_publish", { creation_id: c.id }, true)).id;
    } catch (e) {
      if (i === 4) throw e;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

/* Nouveau lot en ligne (sa « semaine » a changé) : prévenir l'équipe une seule fois.
 * Appelé quand l'appli s'ouvre (api/corrections.js) ; la tâche hebdomadaire ouvre cette adresse après chaque lot. */
export async function prevenirNouveauLot(env, url) {
  const lot = await lireLot(env, url);
  if (!lot.semaine || !lot.items.length || (await env.SIGNALEMENTS.get("insta:prevenu")) === lot.semaine) return;
  await env.SIGNALEMENTS.put("insta:prevenu", lot.semaine);
  await envoyerEquipe(env.SIGNALEMENTS, lot.items.length + " visuels Instagram à valider.", "/equipe?onglet=instagram");
}

/* Même chose pour les changements d'horaires trouvés chaque semaine (data/horaires-a-valider.json). */
export async function prevenirHoraires(env, url) {
  const r = await env.ASSETS.fetch(new URL("/data/horaires-a-valider.json", url));
  const j = r.ok ? await r.json() : null;
  if (!j || !j.changements.length || (await env.SIGNALEMENTS.get("insta:prevenu-horaires")) === j.date) return;
  await env.SIGNALEMENTS.put("insta:prevenu-horaires", j.date);
  await envoyerEquipe(env.SIGNALEMENTS, j.changements.length + (j.changements.length > 1 ? " changements de lieux à valider." : " changement de lieu à valider."), "/equipe?onglet=lieux");
}

export async function lireLot(env, url) {
  try {
    const r = await env.ASSETS.fetch(new URL("/instagram/lot.json", url));
    const lot = r.ok ? await r.json() : null; // sans fichier, le site renvoie sa page d'accueil : pas du JSON
    if (lot && Array.isArray(lot.items)) return lot;
  } catch (e) {
    /* pas de lot cette semaine */
  }
  return { semaine: "", items: [] };
}
