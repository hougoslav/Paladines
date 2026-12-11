/*
 * Espace partenaires (Cloudflare Pages Functions : /partenaire?c=<code>).
 *
 * L'équipe crée sur /equipe (onglet « Lieux ») un accès pour une structure : un code secret de
 * 32 caractères, gardé dans KV sous « partenaire:<code> » = { nom, lieux: [ids], cree }.
 * Avec ce lien, la structure met à jour SES lieux seulement : fermeture pour quelques jours,
 * horaires, téléphone, message sur la fiche, places libres du jour. C'est enregistré comme une
 * correction de l'équipe (« correction:<id> », voir api/corrections.js), avec le nom de la structure.
 * Le formulaire est dessiné par js/equipe.js, comme sur /equipe.
 */
import { debut, lireCorrection, reponse, texte, esc, icone } from "./equipe.js";

async function lireAcces(request, env) {
  const code = new URL(request.url).searchParams.get("c") || "";
  if (!env.SIGNALEMENTS || !/^[a-f0-9]{32}$/.test(code)) return null;
  try {
    const a = JSON.parse(await env.SIGNALEMENTS.get("partenaire:" + code));
    return a && Array.isArray(a.lieux) ? { code: code, ...a } : null;
  } catch (e) {
    return null;
  }
}

export async function onRequestGet({ request, env }) {
  const acces = await lireAcces(request, env);
  if (!acces) {
    return reponse(debut("Lien inconnu", "", icone("i-drapeau"), "", true) +
      '<main class="feuille feuille--etroite"><p class="carte">Ce lien ne marche pas ou plus. Demandez un nouveau lien à l\'équipe Paladines.</p></main></body></html>', 404, "text/html; charset=utf-8");
  }
  const corrections = {};
  await Promise.all(acces.lieux.map(async (id) => {
    try {
      const v = JSON.parse(await env.SIGNALEMENTS.get("correction:" + id));
      if (v) corrections[id] = v;
    } catch (e) {
      /* pas de correction */
    }
  }));
  const donnees = JSON.stringify({ corrections: corrections, ajouts: [], ok: new URL(request.url).searchParams.get("ok") || "", partenaire: { nom: acces.nom, lieux: acces.lieux } }).replace(/</g, "\\u003c");
  return reponse(
    debut(acces.nom, "Vos lieux dans Paladines", icone("i-carte"), "", true) +
    '<main class="feuille feuille--etroite">' +
    '<p class="discret">Mettez à jour vos lieux vous-même : fermeture pour quelques jours, horaires, téléphone, un court message, ' +
    "et les places libres aujourd'hui. Les téléphones des femmes reçoivent les changements en quelques minutes. Gardez ce lien pour vous : il donne accès à vos lieux seulement.</p>" +
    '<script type="application/json" id="donnees-lieux">' + donnees + "</script>" +
    '<div id="lieux-equipe"><p class="discret">Chargement des lieux…</p></div>' +
    '<script src="/data/lieux.js"></script><script src="/js/i18n.js"></script><script src="/js/equipe.js"></script>' +
    "</main></body></html>",
    200, "text/html; charset=utf-8"
  );
}

export async function onRequestPost({ request, env }) {
  const origine = request.headers.get("origin");
  if (origine && origine !== new URL(request.url).origin) return texte("Interdit", 403);
  const acces = await lireAcces(request, env);
  if (!acces) return texte("Lien inconnu", 404);
  const f = await request.formData();
  if (f.get("action") !== "corriger" || acces.lieux.indexOf(f.get("id")) === -1) return texte("Ce lieu ne fait pas partie de votre accès.", 403);
  const res = lireCorrection(f);
  if (res.erreur) return texte(res.erreur + " Revenez en arrière pour corriger.", 400);
  if (res.supprimer) await env.SIGNALEMENTS.delete(res.cle);
  else await env.SIGNALEMENTS.put(res.cle, JSON.stringify({ ...res.valeur, par: acces.nom }));
  return new Response(null, {
    status: 303,
    headers: { Location: "/partenaire?c=" + acces.code + "&ok=" + encodeURIComponent(res.id) + "#lieu-" + encodeURIComponent(res.id), "Cache-Control": "no-store" }
  });
}
