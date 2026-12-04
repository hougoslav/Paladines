/*
 * Notifications : s'inscrire, changer ses choix ou tout couper (Cloudflare Pages Functions : /api/alertes).
 *
 * GET  : la clé publique du site, demandée par le téléphone pour s'inscrire.
 * POST : { abo: { endpoint, keys: { p256dh, auth } }, sujets: [...], langue }. Aucun sujet : tout est effacé.
 * Ce qui est gardé, et pourquoi : voir functions/_notifs.js.
 */
import { SUJETS, LANGUES, DUREE_ABO, clesDuSite, adressePermise } from "../_notifs.js";

export async function onRequestGet({ env }) {
  if (!env.SIGNALEMENTS) return new Response("Notifications non configurées", { status: 503 });
  return new Response(JSON.stringify({ cle: (await clesDuSite(env.SIGNALEMENTS)).pub }), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.SIGNALEMENTS) return new Response("Notifications non configurées", { status: 503 });
  let d;
  try {
    d = await request.json();
  } catch (e) {
    return new Response("Requête invalide", { status: 400 });
  }
  const a = d && d.abo;
  const k = (a && a.keys) || {};
  if (!a || typeof a.endpoint !== "string" || a.endpoint.length > 700 || !adressePermise(a.endpoint) ||
    !/^[\w-]{87}$/.test(k.p256dh) || !/^[\w-]{22}$/.test(k.auth) || !Array.isArray(d.sujets)) return new Response("Requête invalide", { status: 400 });
  const empreinte = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(a.endpoint)));
  const cle = "abo:" + Array.from(empreinte.slice(0, 16), (x) => x.toString(16).padStart(2, "0")).join("");
  const sujets = SUJETS.filter((s) => d.sujets.indexOf(s) !== -1);
  if (!sujets.length) await env.SIGNALEMENTS.delete(cle);
  else {
    await env.SIGNALEMENTS.put(cle, "1", {
      expirationTtl: DUREE_ABO,
      metadata: { u: a.endpoint, p: k.p256dh, a: k.auth, s: sujets, l: LANGUES.indexOf(d.langue) !== -1 ? d.langue : "fr" }
    });
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
