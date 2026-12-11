/*
 * Notifications (Web Push), communes à api/alertes.js, api/corrections.js et equipe.js.
 *
 * Dans l'espace KV « SIGNALEMENTS » :
 *   « abo:<empreinte> » : l'adresse technique donnée par le téléphone, ses clés, les sujets choisis et la
 *                         langue. Ni nom, ni numéro, ni position. Effacée quand la personne coupe tout,
 *                         quand le téléphone ne répond plus, ou après 180 jours sans ouvrir l'appli.
 *   « notif:cles »      : la paire de clés du site (créée toute seule), jamais envoyée.
 *   « notif:etat »      : envois en cours, derniers messages, dernière météo vérifiée.
 *
 * Le texte des notifications est fixe et neutre : il se lit sur un écran verrouillé, peut-être par un
 * agresseur. Le détail écrit par l'équipe ne s'affiche que dans l'appli.
 */
const METEO = "https://api.open-meteo.com/v1/forecast?latitude=50.63&longitude=3.06&daily=temperature_2m_min,temperature_2m_max&timezone=Europe%2FParis&forecast_days=2";
const PAR_LOT = 25; // Cloudflare gratuit : 50 envois et 10 ms de calcul au plus par appel
export const DUREE_ABO = 60 * 60 * 24 * 180;
export const SUJETS = ["meteo", "hebergement", "lieux"];
export const LANGUES = ["fr", "en", "ar", "es", "it", "ro", "uk", "fa", "ps", "ti"];

const TEXTES = {
  gel: {
    fr: "Grand froid cette nuit. Ouvrez l'appli pour les infos.",
    en: "Very cold tonight. Open the app for information.",
    ar: "برد شديد الليلة. افتحي التطبيق لمعرفة المزيد.",
    es: "Mucho frío esta noche. Abra la aplicación para más información.",
    it: "Molto freddo stanotte. Apra l'app per informazioni.",
    ro: "Ger puternic la noapte. Deschideți aplicația pentru informații.",
    uk: "Сьогодні вночі сильний мороз. Відкрийте застосунок, щоб дізнатися більше.",
    fa: "امشب هوا بسیار سرد است. برای معلومات، اپ را باز کنید.",
    ps: "نن شپه ډېره سړه ده. د معلوماتو لپاره اپ خلاص کړئ.",
    ti: "ሎሚ ለይቲ ብርቱዕ ቁሪ ኣሎ። ንሓበሬታ ነቲ ኣፕ ክፈትዮ።"
  },
  chaleur: {
    fr: "Forte chaleur demain. Ouvrez l'appli pour les infos.",
    en: "Very hot tomorrow. Open the app for information.",
    ar: "حر شديد غدًا. افتحي التطبيق لمعرفة المزيد.",
    es: "Mucho calor mañana. Abra la aplicación para más información.",
    it: "Molto caldo domani. Apra l'app per informazioni.",
    ro: "Caniculă mâine. Deschideți aplicația pentru informații.",
    uk: "Завтра сильна спека. Відкрийте застосунок, щоб дізнатися більше.",
    fa: "فردا هوا بسیار گرم است. برای معلومات، اپ را باز کنید.",
    ps: "سبا ډېره ګرمي ده. د معلوماتو لپاره اپ خلاص کړئ.",
    ti: "ጽባሕ ብርቱዕ ሙቐት ኣሎ። ንሓበሬታ ነቲ ኣፕ ክፈትዮ።"
  },
  info: {
    fr: "Nouvelle information. Ouvrez l'appli pour la lire.",
    en: "New information. Open the app to read it.",
    ar: "معلومة جديدة. افتحي التطبيق لقراءتها.",
    es: "Nueva información. Abra la aplicación para leerla.",
    it: "Nuova informazione. Apra l'app per leggerla.",
    ro: "Informație nouă. Deschideți aplicația pentru a o citi.",
    uk: "Нова інформація. Відкрийте застосунок, щоб прочитати.",
    fa: "معلومات جدید. برای خواندن، اپ را باز کنید.",
    ps: "نوي معلومات. د لوستلو لپاره اپ خلاص کړئ.",
    ti: "ሓድሽ ሓበሬታ። ንምንባብ ነቲ ኣፕ ክፈትዮ።"
  }
};

/* ---------- Clés du site ---------- */
export async function clesDuSite(kv) {
  const deja = await kv.get("notif:cles");
  if (deja) return JSON.parse(deja);
  const paire = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const cles = { pub: b64(await crypto.subtle.exportKey("raw", paire.publicKey)), priv: await crypto.subtle.exportKey("jwk", paire.privateKey) };
  await kv.put("notif:cles", JSON.stringify(cles));
  return cles;
}

// Seulement les services de notification des navigateurs : le serveur n'appelle jamais une autre adresse
export function adressePermise(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.port && !u.username && /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(u.hostname);
  } catch (e) {
    return false;
  }
}

/* ---------- Envoi ---------- */
export async function lireEtat(kv) {
  return JSON.parse((await kv.get("notif:etat")) || '{"file":[],"messages":[]}');
}

// Nouveau message : le premier lot part tout de suite, la suite quand des téléphones ouvrent l'appli (avancer)
export async function publier(kv, sujet, modele, detail, id) {
  const etat = await lireEtat(kv);
  const m = { id: id || crypto.randomUUID(), sujet: sujet, modele: modele, detail: detail || "", date: new Date().toISOString() };
  etat.messages = [m].concat(etat.messages).slice(0, 10);
  etat.file.push({ m: m });
  await envoyerLot(kv, etat);
}

async function envoyerLot(kv, etat) {
  const e = etat.file[0];
  const cles = await clesDuSite(kv);
  const signer = await crypto.subtle.importKey("jwk", cles.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const jetons = {};
  const jeton = (origine) => jetons[origine] || (jetons[origine] = jwt(signer, origine));
  const p = await kv.list({ prefix: "abo:", limit: PAR_LOT, cursor: e.suite });
  await Promise.all(p.keys.filter((k) => k.metadata && k.metadata.s.indexOf(e.m.sujet) !== -1).map(async (k) => {
    const a = k.metadata;
    const l = TEXTES[e.m.modele][a.l] ? a.l : "fr";
    try {
      const rep = await fetch(a.u, {
        method: "POST",
        headers: {
          Authorization: "vapid t=" + (await jeton(new URL(a.u).origin)) + ", k=" + cles.pub,
          "Content-Encoding": "aes128gcm",
          "Content-Type": "application/octet-stream",
          // Sans réseau : le message attend et arrive au retour de la connexion (12 h pour la météo, 3 jours sinon)
          TTL: e.m.sujet === "meteo" ? "43200" : "259200",
          Urgency: e.m.sujet === "meteo" ? "high" : "normal"
        },
        body: await chiffrer(JSON.stringify({ id: e.m.id, modele: e.m.modele, texte: TEXTES[e.m.modele][l], detail: e.m.detail, langue: l, date: e.m.date }), a.p, a.a)
      });
      if (rep.status === 404 || rep.status === 410) await kv.delete(k.name); // le téléphone n'existe plus
    } catch (err) {
      /* ce téléphone n'a pas pu être joint : les autres continuent */
    }
  }));
  if (p.list_complete) etat.file.shift();
  else e.suite = p.cursor;
  await kv.put("notif:etat", JSON.stringify(etat));
}

/* Appelé quand un téléphone ouvre l'appli (api/corrections.js) : continue un envoi en cours, ou vérifie la
 * météo de Lille une fois par après-midi. shortcut: sans visite l'après-midi, pas d'alerte météo ce jour-là ;
 * passer à une tâche programmée si l'appli est peu ouverte. */
export async function avancer(kv, maintenant) {
  const etat = await lireEtat(kv);
  if (etat.file.length) return envoyerLot(kv, etat);
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(maintenant);
  const v = (t) => p.find((x) => x.type === t).value;
  const jour = v("year") + "-" + v("month") + "-" + v("day");
  const h = Number(v("hour"));
  if (h < 14 || h > 20 || etat.vu === jour) return;
  etat.vu = jour;
  await kv.put("notif:etat", JSON.stringify(etat));
  const rep = await fetch(METEO);
  if (!rep.ok) return;
  const d = (await rep.json()).daily;
  const modele = d.temperature_2m_min[1] <= 0 ? "gel" : d.temperature_2m_max[1] >= 32 ? "chaleur" : null;
  // Une vague de froid dure : pas plus d'une alerte tous les trois jours
  const derniere = etat.messages.find((m) => m.sujet === "meteo");
  if (modele && !(derniere && maintenant - new Date(derniere.date) < 3 * 864e5 - 36e5)) await publier(kv, "meteo", modele, "", "meteo-" + jour);
}

/* Notification aux téléphones de l'équipe (« equipe-abo: », inscrits depuis /equipe → Instagram) :
 * quelques téléphones, envoyés tout de suite. Le message n'apparaît pas dans les alertes de l'appli (sw.js). */
export async function envoyerEquipe(kv, texte, url) {
  const p = await kv.list({ prefix: "equipe-abo:" });
  if (!p.keys.length) return;
  const cles = await clesDuSite(kv);
  const signer = await crypto.subtle.importKey("jwk", cles.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const m = JSON.stringify({ id: "equipe-" + Date.now(), equipe: true, texte: texte, url: url, date: new Date().toISOString() });
  await Promise.all(p.keys.map(async (k) => {
    const a = k.metadata;
    try {
      const rep = await fetch(a.u, {
        method: "POST",
        headers: {
          Authorization: "vapid t=" + (await jwt(signer, new URL(a.u).origin)) + ", k=" + cles.pub,
          "Content-Encoding": "aes128gcm",
          "Content-Type": "application/octet-stream",
          TTL: "259200",
          Urgency: "normal"
        },
        body: await chiffrer(m, a.p, a.a)
      });
      if (rep.status === 404 || rep.status === 410) await kv.delete(k.name);
    } catch (err) {
      /* ce téléphone n'a pas pu être joint */
    }
  }));
}

/* ---------- Normes du Web Push : signature (VAPID, RFC 8292) et chiffrement (RFC 8291) ---------- */
async function jwt(cle, origine) {
  const t = b64(texte(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." +
    b64(texte(JSON.stringify({ aud: origine, exp: Math.floor(Date.now() / 1000) + 43200, sub: "https://paladines.pages.dev" })));
  return t + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, cle, texte(t)));
}

export async function chiffrer(message, p256dh, auth) {
  const telephone = octets(p256dh);
  const paire = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", paire.publicKey));
  const cleTel = await crypto.subtle.importKey("raw", telephone, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const secret = await crypto.subtle.deriveBits({ name: "ECDH", public: cleTel }, paire.privateKey, 256);
  const ikm = await hkdf(octets(auth), secret, joindre(texte("WebPush: info\0"), telephone, pub), 32);
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const cle = await crypto.subtle.importKey("raw", await hkdf(sel, ikm, texte("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(sel, ikm, texte("Content-Encoding: nonce\0"), 12);
  const corps = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, cle, joindre(texte(message), new Uint8Array([2])));
  return joindre(sel, new Uint8Array([0, 0, 16, 0, 65]), pub, new Uint8Array(corps));
}

async function hkdf(sel, ikm, info, taille) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sel, info: info }, k, taille * 8));
}

function texte(s) {
  return new TextEncoder().encode(s);
}

function joindre(...parts) {
  const r = new Uint8Array(parts.reduce((n, x) => n + x.length, 0));
  let i = 0;
  parts.forEach((x) => { r.set(x, i); i += x.length; });
  return r;
}

function b64(b) {
  return btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function octets(s) {
  return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
}
