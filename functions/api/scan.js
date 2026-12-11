/*
 * Compteur de scans par affiche (Cloudflare Pages Functions : /api/scan).
 *
 * Quand l'appli s'ouvre depuis un QR code d'affiche (lien avec « nom » ou « pres », voir affiche.html),
 * elle appelle une fois POST /api/scan avec le nom de l'affiche. On ajoute 1 à « scan:AAAA-MM:<nom> »
 * dans l'espace KV SIGNALEMENTS : rien sur la personne. Les chiffres sont montrés sur /equipe.
 */
export async function onRequestPost({ request, env }) {
  const bloque = /(?:^|;\s*)paladines_sans_visite=1(?:;|$)/.test(request.headers.get("cookie") || "");
  let nom = "";
  try {
    nom = String((await request.json()).affiche || "");
  } catch (e) {
    /* corps illisible : affiche sans nom */
  }
  // Nom choisi par l'équipe sur l'affiche : on le garde court et sans caractères de contrôle
  nom = nom.replace(/[\u0000-\u001f:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "Affiche sans nom";
  if (env.SIGNALEMENTS && !bloque) {
    const cle = "scan:" + moisParis(new Date()) + ":" + nom;
    try {
      const n = parseInt(await env.SIGNALEMENTS.get(cle), 10) || 0;
      await env.SIGNALEMENTS.put(cle, String(n + 1), { expirationTtl: 400 * 86400 });
    } catch (e) {
      /* limite d'écriture atteinte : scan non compté */
    }
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

function moisParis(d) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit" }).formatToParts(d);
  return p.find((x) => x.type === "year").value + "-" + p.find((x) => x.type === "month").value;
}
