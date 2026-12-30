/*
 * Paladines : l'appli (v31, refaite de zéro).
 * Pas de framework : des écrans rendus en HTML selon l'ancre de l'URL (#cat-dormir, #lieu-l12…).
 * Les ancres restent neutres (#cat-ecoute plutôt que #violences) : rien de sensible dans l'historique.
 *
 *   1. Réglages et état
 *   2. Logique : horaires, positions, corrections de l'équipe, avis, fond de carte, guidage à pied,
 *      signalements (reprise telle quelle de la version précédente, éprouvée)
 *   3. Écrans : accueil, listes, fiche d'un lieu, urgences, infos, réglages…
 *   4. Carte : plein écran (onglet Carte) ou à côté des listes sur ordinateur
 *   5. Actions, routeur, démarrage
 */
(function () {
  "use strict";

  /* =====================================================================
   * 1. Réglages et état
   * ===================================================================== */
  const D = window.PALADINES_DATA;
  D.lieux = D.lieux.filter((l) => !l.hommes); // lieux réservés aux hommes : gardés dans les données, jamais montrés
  const CODES = window.PALADINES_FICHES || {};
  const TR = window.PALADINES_I18N;
  const LANGUES = ["fr", "facile", "en", "ar", "es", "it", "ro", "uk", "fa", "ps", "ti"];
  const DROITE_A_GAUCHE = ["ar", "fa", "ps"]; // arabe, dari, pachto
  const JOURS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"]; // index = Date#getDay()
  const SEMAINE = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
  const FERME_BIENTOT_MIN = 30;
  const CRITERES = ["femmes", "enfants", "animaux", "inconditionnel", "sansRdv", "gratuit", "pmr"];
  // Chiffres latins partout (numéros, heures, distances) : les mêmes que sur les affiches et les téléphones
  const LOCALES = { fr: "fr-FR", facile: "fr-FR", en: "en-GB", ar: "ar-u-nu-latn", es: "es-ES", it: "it-IT", ro: "ro-RO", uk: "uk-UA", fa: "fa-AF-u-nu-latn", ps: "ps-AF-u-nu-latn", ti: "ti-ER" };
  const VOIX = { fr: "fr-FR", facile: "fr-FR", en: "en-GB", ar: "ar-SA", es: "es-ES", it: "it-IT", ro: "ro-RO", uk: "uk-UA", fa: "fa-IR", ps: "ps-AF", ti: "ti-ER" };
  // Écran d'ordinateur : menu en haut, carte à côté des listes
  const BUREAU = window.matchMedia ? window.matchMedia("(min-width: 1024px)") : { matches: false };

  /* Stockage local (peut être indisponible : navigation privée…) */
  const stock = {
    lire(cle, defaut) {
      try {
        const v = localStorage.getItem("paladines." + cle);
        return v === null ? defaut : JSON.parse(v);
      } catch (e) {
        return defaut;
      }
    },
    ecrire(cle, valeur) {
      try {
        localStorage.setItem("paladines." + cle, JSON.stringify(valeur));
      } catch (e) {
        /* stockage indisponible : l'appli marche quand même */
      }
    },
    toutEffacer() {
      try {
        Object.keys(localStorage)
          .filter((k) => k.indexOf("paladines.") === 0)
          .forEach((k) => localStorage.removeItem(k));
      } catch (e) {
        /* rien à effacer */
      }
    }
  };

  // Les réponses de « Aidez-moi à trouver » (vueTrouver), jamais gardées sur le téléphone
  const trouverVide = () => ({ phrase: "", perdu: false, urgence: null, besoin: null, enfants: null, quartier: null, proche: null });

  const etat = {
    langue: stock.lire("langue", null) || langueDuTelephone(),
    favoris: stock.lire("favoris", []),
    trouver: trouverVide(),
    filtres: new Set(),
    filtresOuverts: false,
    position: null, // { lat, lng, source: "gps" | "qr", nom }
    triDistance: true, // « Près de moi » : du plus proche au plus loin quand la position est connue
    positionMessage: null,
    gpsDemande: false,
    navInterne: false,
    installation: null,
    recherche: "",
    focusRecherche: false,
    meteo: null,
    // Carte
    carte: null,
    coucheLieux: null,
    coucheEq: null,
    marqueurMoi: null,
    carteCadree: false,
    // La catégorie montrée sur la carte : null = pas encore choisie (menu « Que cherchez-vous ? », aucun repère,
    // pour une carte fluide), une grande catégorie (famille), « toutes », ou « aucune » (seulement toilettes, eau…)
    avisInstaller: false,
    carteCat: null,
    carteOuvert: false,
    carteFemmes: false,
    carteTexte: "",
    carteEq: { t: false, e: false, s: false, a: false },
    calquesOuverts: false,
    sourcesOuvertes: false, // d'où viennent les fonds de carte (bouton i)
    ficheCarte: null, // lieu ou équipement touché sur la carte
    fondEnErreur: false,
    msgPartielVu: false,
    panneau: null, // ordinateur : les lieux de la liste, montrés sur la carte à côté
    panneauCle: "",
    guide: null,
    momentPause: false,
    momentIndex: 0 // la carte « En ce moment » en cours, gardée quand l'accueil se redessine
  };

  /* =====================================================================
   * 2. Logique (reprise de la version précédente)
   * ===================================================================== */
  function langueDuTelephone() {
    const prefs = navigator.languages || [navigator.language || "fr"];
    for (let i = 0; i < prefs.length; i++) {
      const pref = String(prefs[i]).toLowerCase();
      const code = /^prs/.test(pref) ? "fa" : pref.slice(0, 2); // « prs » : dari
      if (LANGUES.indexOf(code) !== -1) return code;
    }
    return "fr";
  }

  /* ---------- Outils ---------- */
  // « Français facile » : du français en phrases courtes, avec un affichage allégé (classe « allege » sur body)
  const allege = () => etat.langue === "facile";
  const langHtml = (l) => (l === "facile" ? "fr" : l);

  function t(cle, vars) {
    const dico = TR[etat.langue] || TR.fr;
    let txt = dico[cle] !== undefined ? dico[cle] : TR.fr[cle] !== undefined ? TR.fr[cle] : cle;
    if (vars && typeof txt === "string") {
      txt = txt.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    }
    return txt;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  function icone(id, cls) {
    return '<svg class="ic ' + (cls || "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"></use></svg>';
  }

  function categorie(id) {
    return D.categories.find((c) => c.id === id);
  }

  // Un lieu a une catégorie principale (cat) et peut servir à d'autres besoins (autresCats)
  function dansCat(l, id) {
    return l.cat === id || (l.autresCats || []).indexOf(id) !== -1;
  }

  function lieu(id) {
    return D.lieux.find((l) => l.id === id);
  }

  // Les grandes catégories de l'accueil (comme Soliguide) : chacune regroupe un ou plusieurs besoins
  function famille(id) {
    return D.familles.find((f) => f.id === id);
  }

  // Chaque grande catégorie a sa couleur : pictogramme de l'accueil, des listes, de la carte et repère
  function couleurCat(catId) {
    const f = D.familles.find((x) => x.cats.indexOf(catId) !== -1);
    return f && f.couleur ? f.couleur : "";
  }

  function styleCouleur(c) {
    return c ? ' style="--cat:' + c + '"' : "";
  }

  function dansFamille(l, f) {
    return f.cats.some((c) => dansCat(l, c));
  }

  /* Recherche dans les lieux : nom, structure, services, conditions, adresse et nom du besoin.
   * Le mot cherché reste en mémoire, jamais dans l'adresse de la page (discrétion). */
  function sansAccents(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae");
  }

  function texteRecherche(l) {
    if (!l._texte) {
      const cats = [l.cat].concat(l.autresCats || []);
      l._texte = sansAccents([l.nom, l.structure, l.adresseMasquee ? "" : l.adresse, (l.services || []).join(" "), l.conditions]
        .concat(cats.map((c) => (TR.fr["cat_" + c] || "") + " " + (TR.fr["catd_" + c] || ""))).join(" "));
    }
    const cats = [l.cat].concat(l.autresCats || []);
    return l._texte + " " + sansAccents(cats.map((c) => t("cat_" + c) + " " + t("catd_" + c)).join(" "));
  }

  /* ---------- Qui peut venir, comment, et ce qu'on y trouve (codes de data/fiches.js, traduits) ---------- */
  function codes(l, i) {
    const f = CODES[l.id];
    return f && f[i] ? f[i].split(" ") : [];
  }

  function nomPublic(c) {
    const age = /^j(\d*)-(\d+)$/.exec(c);
    if (!age) return t("pu_" + c);
    return age[1] ? t("pu_jeunes", { a: age[1], b: age[2] }) : t("pu_min");
  }

  // On n'y entre pas en se présentant : il faut être envoyée, ou avoir fait un dossier
  function surDossier(l) {
    return l.entree === "orientation" || codes(l, 1).some((c) => c === "ori" || c === "dos");
  }

  // Réservé à un public précis, que l'appli ne peut pas reconnaître (étudiantes, personnes âgées, addictions…)
  function publicPrecis(l) {
    return codes(l, 0).some((c) => /^(dro|pro|lgb|sen|han|etu|ele|exi|j\d*-\d+)$/.test(c));
  }

  // Les mots d'une phrase qui ne disent pas le besoin (« je cherche une douche » → « douche »)
  const MOTS_VIDES = new Set("je ai suis veux voudrais voudrai cherche chercher besoin faut il me moi un une des de du la le les pour ou avec et au aux en dans mon ma mes trouver lieu lieux endroit est ici svp stp need want looking for where the an to my me can ce soir aujourd hui maintenant demain vite proche pres tonight now today near nearby tout suite".split(" "));

  // Mots courants qui ne sont écrits tels quels dans aucune fiche
  const SYNONYMES = { wc: "toilette", chiotte: "toilette", bouffe: "repas", bouffer: "repas", docteur: "medecin", toubib: "medecin", fringue: "vetement", habit: "vetement", chargeur: "recharger", batterie: "recharger" };

  function motsRecherche(q) {
    return sansAccents(q).split(/[^\p{L}\p{N}]+/u).map((m) => SYNONYMES[m] || SYNONYMES[m.replace(/s$/, "")] || m).join(" ").split(/[^\p{L}\p{N}]+/u).filter((m) => (m.length > 2 || /\d/.test(m)) && !MOTS_VIDES.has(m))
      .map((m) => (m.length > 3 ? m.replace(/[sx]$/, "") : m));
  }

  // Les lieux qui ont tous les mots ; sinon ceux qui en ont le plus (une faute ou un mot inconnu ne vide pas la liste)
  function chercher(q) {
    const mots = motsRecherche(q);
    const notes = D.lieux.map((l) => {
      const txt = texteRecherche(l);
      return { l: l, n: mots.filter((m) => txt.indexOf(m) !== -1).length };
    });
    const max = Math.max.apply(null, notes.map((x) => x.n));
    if (mots.length && max) return notes.filter((x) => x.n === max).map((x) => x.l);
    // « j'ai faim », « I'm hungry » : les mots de l'assistant (vueTrouver) donnent le besoin
    const besoin = comprendre(q).besoin;
    return besoin ? D.lieux.filter((l) => dansCat(l, besoin)) : [];
  }

  // 0 : les mots sont dans le nom ou la catégorie principale du lieu ; 1 : ailleurs (services, conditions)
  function pertinence(l, mots) {
    const tete = sansAccents([l.nom, t("cat_" + l.cat), t("catd_" + l.cat), TR.fr["cat_" + l.cat], TR.fr["catd_" + l.cat]].join(" "));
    return mots.every((m) => tete.indexOf(m) !== -1) ? 0 : 1;
  }

  function hote(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (e) {
      return url;
    }
  }

  function telLien(num) {
    return "tel:" + String(num).replace(/[^\d+]/g, "");
  }

  function formatDate(iso) {
    return dateEcrite(new Date(iso + "T12:00:00"), { day: "numeric", month: "long", year: "numeric" });
  }

  // Les téléphones n'écrivent pas bien les dates en pachto ni en tigrinya : les mois sont alors dans js/i18n.js
  function dateEcrite(d, format) {
    const mois = (TR[etat.langue] || {}).mois;
    if (mois) return (format.weekday ? t("jours")[JOURS[d.getDay()]] + (etat.langue === "ps" ? "، " : "፡ ") : "") + d.getDate() + " " + mois[d.getMonth()] + (format.year ? " " + d.getFullYear() : "");
    try {
      return new Intl.DateTimeFormat(LOCALES[etat.langue], format).format(d);
    } catch (e) {
      return "";
    }
  }

  /* ---------- Horaires ---------- */
  function enMinutes(hm) {
    const p = hm.split(":");
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function formatHeure(hm) {
    const p = hm.split(":");
    const h = String(Number(p[0]));
    // Espaces insécables : « 20 h 30 » ne se coupe jamais en fin de ligne
    if (etat.langue === "fr" || allege()) return p[1] === "00" ? h + "\u00a0h" : h + "\u00a0h\u00a0" + p[1];
    return h + ":" + p[1];
  }

  function plages(l, jour) {
    if (!l.horaires || l.horaires === "24/7") return [];
    return l.horaires[jour] || [];
  }

  function statutOuvert(fin, reste) {
    const bientot = reste <= FERME_BIENTOT_MIN;
    return {
      ouvert: true,
      classe: bientot ? "bientot" : "ouvert",
      texte: (bientot ? t("fermeBientot") : t("ouvert")) + " · " + t("fermeA", { h: formatHeure(fin) })
    };
  }

  /* Statut à un instant donné. Gère les plages qui passent minuit (ex. 19:00 → 08:00). */
  function statut(l, maintenant) {
    if (fermeEnCeMoment(l)) {
      return { ouvert: false, classe: "ferme", texte: t("fermeTemp") + (l.fermeTemp.jusqu ? " · " + t("jusquau", { date: formatDate(l.fermeTemp.jusqu) }) : "") };
    }
    // Un lit jour et nuit, mais on n'y entre que si un service social y envoie
    if (l.horaires === "24/7" && surDossier(l)) return { ouvert: null, classe: "inconnu", texte: t("entree_orientation") };
    if (l.horaires === "24/7") return { ouvert: true, classe: "ouvert", texte: t("h24") };
    if (!l.horaires) return { ouvert: null, classe: "inconnu", texte: t(l.entree ? "entree_" + l.entree : "horairesInconnus") }; // sans heures d'ouverture : comment on y accède

    const jour = maintenant.getDay();
    const m = maintenant.getHours() * 60 + maintenant.getMinutes();

    for (const p of plagesDu(l, jourPlus(maintenant, -1))) {
      const d = enMinutes(p[0]);
      const f = enMinutes(p[1]);
      if (f <= d && m < f) return statutOuvert(p[1], f - m);
    }
    if (!l.feries && estFerie(maintenant)) return { ouvert: null, classe: "inconnu", texte: t("ferie") };
    for (const p of plagesDu(l, maintenant)) {
      const d = enMinutes(p[0]);
      const f = enMinutes(p[1]);
      if (f > d && m >= d && m < f) return statutOuvert(p[1], f - m);
      if (f <= d && m >= d) return statutOuvert(p[1], 1440 - m + f);
    }

    // Fermé : chercher la prochaine ouverture (jusqu'au même jour la semaine suivante)
    for (let i = 0; i <= 7; i++) {
      const cle = JOURS[(jour + i) % 7];
      const debuts = plagesDu(l, jourPlus(maintenant, i))
        .map((p) => p[0])
        .filter((d) => i > 0 || enMinutes(d) > m)
        .sort((a, b) => enMinutes(a) - enMinutes(b));
      if (debuts.length) {
        const h = formatHeure(debuts[0]);
        let quand;
        if (i === 0) quand = t("ouvreA", { h: h });
        else if (i === 1) quand = t("ouvreJour", { jour: t("demain"), h: h });
        else quand = t("ouvreJour", { jour: t("jours")[cle], h: h });
        return { ouvert: false, classe: "ferme", texte: t("ferme") + " · " + quand };
      }
    }
    return { ouvert: false, classe: "ferme", texte: t("fermeToute") };
  }

  /* ---------- Position et distances ---------- */
  function lirePositionQR() {
    const p = new URLSearchParams(location.search);
    const pres = p.get("pres");
    if (!pres) return;
    const c = pres.split(",").map(Number);
    if (c.length === 2 && isFinite(c[0]) && isFinite(c[1]) && Math.abs(c[0]) <= 90 && Math.abs(c[1]) <= 180) {
      etat.position = { lat: c[0], lng: c[1], source: "qr", nom: (p.get("nom") || "").slice(0, 80) };
    }
  }

  // Ouverte depuis une affiche : compter un scan pour cette affiche (son nom seulement), une fois par ouverture
  function compterScan() {
    const p = new URLSearchParams(location.search);
    if ((!p.get("pres") && !p.get("nom")) || !/^https?:$/.test(location.protocol)) return;
    const cle = "scan:" + location.search;
    try {
      if (sessionStorage.getItem(cle)) return;
      sessionStorage.setItem(cle, "1");
    } catch (e) {
      /* navigation privée : compté quand même */
    }
    fetch("/api/scan", { method: "POST", cache: "no-store", referrerPolicy: "no-referrer", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ affiche: p.get("nom") || "" }) })
      .catch(() => { /* pas compté, ce n'est pas grave */ });
  }

  function distanceM(a, b) {
    const R = 6371000;
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLng = (b.lng - a.lng) * rad;
    const h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin(dLng / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function formatDistance(m) {
    const nf = new Intl.NumberFormat(LOCALES[etat.langue], { maximumFractionDigits: 1 });
    const txt = m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + " m" : nf.format(m / 1000) + " km";
    // 4,5 km/h, et +25 % car on ne marche jamais en ligne droite
    const min = Math.max(1, Math.round((m * 1.25) / 75));
    return txt + " · " + t("aPied", { min: min });
  }

  // Le GPS du navigateur ne marche que sur un site en https (ou en local)
  function gpsPossible() {
    return !!navigator.geolocation && (window.isSecureContext !== false || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  }

  function demanderPosition() {
    etat.gpsDemande = true;
    if (!gpsPossible()) {
      etat.positionMessage = navigator.geolocation ? "gpsHttps" : "gpsIndispo";
      rafraichir();
      return;
    }
    etat.positionMessage = "positionEnCours";
    rafraichir();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        definirPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude, source: "gps" }, true);
      },
      (err) => {
        etat.positionMessage = etat.position && etat.position.source !== "gps" ? "gpsGarde" : err && err.code === 1 ? "gpsRefuse" : "gpsIndispo";
        rafraichir();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 }
    );
  }

  function definirPosition(pos, centrer) {
    etat.position = pos;
    etat.positionMessage = null;
    etat.triDistance = true;
    rafraichir();
    majMarqueurs();
    majMoiSurCarte(centrer);
    majMsgCarte();
  }

  /* ---------- Position des lieux ----------
   * 1. data/coordonnees.js (généré par outils/geocoder.mjs) ;
   * 2. sinon, l'appli cherche l'adresse dans la Base Adresse Nationale (service public, gratuit)
   *    et garde le résultat sur le téléphone. Seules les adresses des lieux sont envoyées,
   *    jamais la position de la personne.
   */
  const GEOCODEURS = [
    "https://data.geopf.fr/geocodage/search?limit=1&q=",
    "https://api-adresse.data.gouv.fr/search/?limit=1&q="
  ];


  function appliquerCoordonnees() {
    const connues = window.PALADINES_COORDS || {};
    const cache = stock.lire("geo", {});
    D.lieux.forEach((l) => {
      if (l.adresseMasquee || !adresseGeo(l) || typeof l.lat === "number") return;
      const enCache = cache[l.id] && cache[l.id].adresse === adresseGeo(l) ? cache[l.id].c : null;
      const c = connues[l.id] || enCache;
      if (c) {
        l.lat = c[0];
        l.lng = c[1];
      }
    });
  }

  function adresseGeo(l) {
    return l.adresseGeo || l.adresse;
  }

  function geocoder(adresse, i) {
    if (i >= GEOCODEURS.length) return Promise.resolve(null);
    return fetch(GEOCODEURS[i] + encodeURIComponent(adresse), { referrerPolicy: "no-referrer" })
      .then((rep) => (rep.ok ? rep.json() : Promise.reject(rep.status)))
      .then((json) => {
        const f = json.features && json.features[0];
        if (!f || f.properties.score < 0.45 || String(f.properties.postcode || "").indexOf("59") !== 0) return null;
        return [Math.round(f.geometry.coordinates[1] * 1e5) / 1e5, Math.round(f.geometry.coordinates[0] * 1e5) / 1e5];
      })
      .catch(() => geocoder(adresse, i + 1));
  }

  function geocoderManquants() {
    if (!window.fetch || navigator.onLine === false) return;
    const manquants = D.lieux.filter((l) => !l.adresseMasquee && adresseGeo(l) && typeof l.lat !== "number");
    if (!manquants.length) return;
    const cache = stock.lire("geo", {});
    let trouves = 0;
    // Une adresse après l'autre : le service limite le nombre d'appels par seconde
    manquants.reduce((suite, l) => suite.then(() => geocoder(adresseGeo(l), 0).then((c) => {
      if (!c) return;
      l.lat = c[0];
      l.lng = c[1];
      cache[l.id] = { adresse: adresseGeo(l), c: c };
      trouves++;
    })), Promise.resolve()).then(() => {
      if (!trouves) return;
      stock.ecrire("geo", cache);
      const v = vueCourante().vue;
      if (["accueil", "cat", "proche", "favoris", "lieu"].indexOf(v) !== -1) rafraichir();
      majMarqueurs();
    });
  }

  /* ---------- Corrections de l'équipe (onglet « Lieux » de /equipe, via /api/corrections) ----------
   * Fermeture temporaire, horaires, téléphone, message sur la fiche, lieux ajoutés. Gardées sur
   * le téléphone pour marcher sans internet ; les infos d'origine sont gardées pour pouvoir revenir. */
  const ORIGINES = {};


  function appliquerCorrections(donnees) {
    if (!donnees || typeof donnees !== "object") return;
    // Revenir aux infos d'origine, puis appliquer les corrections reçues
    Object.keys(ORIGINES).forEach((id) => {
      const l = lieu(id);
      if (l) Object.assign(l, ORIGINES[id]);
    });
    D.lieux = D.lieux.filter((l) => !l.ajoutEquipe);
    (donnees.ajouts || []).forEach((a) => {
      if (a && /^n[a-z0-9]{8}$/.test(a.id) && categorie(a.cat) && !lieu(a.id)) D.lieux.push(Object.assign({ services: [], criteres: {}, langues: [], sources: [], autresCats: [] }, a));
    });
    const corr = donnees.corrections || {};
    Object.keys(corr).forEach((id) => {
      const l = lieu(id);
      const c = corr[id];
      if (!l || !c) return;
      if (!ORIGINES[id]) ORIGINES[id] = { horaires: l.horaires, tel: l.tel, fermeTemp: l.fermeTemp, noteEquipe: l.noteEquipe, places: l.places };
      if ("horaires" in c) l.horaires = c.horaires;
      if ("tel" in c) l.tel = c.tel;
      l.noteEquipe = c.note || "";
      l.fermeTemp = c.ferme || null;
      l.places = c.places || null;
    });
  }

  // Places libres données par la structure : valables le jour même seulement (heure de Paris)
  function placesDuJour(l) {
    return l.places && l.places.jour === new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
  }

  function chargerCorrections() {
    appliquerCorrections(stock.lire("corrections", null));
    if (!window.fetch || navigator.onLine === false || location.protocol === "file:") return;
    fetch("/api/corrections")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j || JSON.stringify(j) === JSON.stringify(stock.lire("corrections", null))) return;
        stock.ecrire("corrections", j);
        appliquerCorrections(j);
        geocoderManquants();
        const v = vueCourante().vue;
        if (["accueil", "cat", "proche", "favoris", "lieu", "pourvous"].indexOf(v) !== -1) rafraichir();
        majMarqueurs();
      })
      .catch(() => { /* hors ligne : on garde les corrections déjà reçues */ });
  }

  // Fermé temporairement : jusqu'à la date donnée (incluse), ou tant que l'équipe ne l'a pas rouvert
  function fermeEnCeMoment(l) {
    const f = l.fermeTemp;
    if (!f) return false;
    if (!f.jusqu) return true;
    const auj = new Date();
    const iso = auj.getFullYear() + "-" + String(auj.getMonth() + 1).padStart(2, "0") + "-" + String(auj.getDate()).padStart(2, "0");
    return iso <= f.jusqu;
  }

  const AVIS_JOURS = 30;

  function avisDonne(id) {
    const date = stock.lire("avis", {})[id];
    return date && Date.now() - date < AVIS_JOURS * 864e5;
  }

  function donnerAvis(id, avis) {
    const deja = stock.lire("avis", {});
    deja[id] = Date.now();
    stock.ecrire("avis", deja);
    stock.ecrire("avisAttente", stock.lire("avisAttente", []).concat([{ lieu: id, avis: avis }]).slice(-50));
    envoyerAvis();
  }

  let avisEnCours = false;

  async function envoyerAvis() {
    if (avisEnCours || navigator.onLine === false || !window.fetch) return;
    const liste = stock.lire("avisAttente", []);
    if (!liste.length) return;
    avisEnCours = true;
    const restent = [];
    for (const a of liste) {
      try {
        const r = await fetch("/api/avis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(a), referrerPolicy: "no-referrer" });
        if (r.status >= 500) restent.push(a);
      } catch (e) {
        restent.push(a);
      }
    }
    stock.ecrire("avisAttente", restent.concat(stock.lire("avisAttente", []).slice(liste.length)));
    avisEnCours = false;
  }

  /* ---------- Listes de lieux ---------- */
  function rangStatut(s) {
    return s.ouvert === true ? 0 : s.ouvert === null ? 1 : 2;
  }

  // 0 : ouvert à toutes ; 1 : ouvert à un public précis ; 2 et 3 : pareil, fermé ou horaires inconnus ; 4 : sur dossier
  function rangAcces(x) {
    if (surDossier(x.l)) return 4;
    return (x.s.ouvert === true ? 0 : 2) + (publicPrecis(x.l) ? 1 : 0);
  }

  function preparer(liste, forcerOuvert) {
    const maintenant = new Date();
    const ref = etat.triDistance ? etat.position : null;
    return liste
      .map((l) => ({ l: l, s: statut(l, maintenant), d: ref && aCoord(l) ? distanceM(ref, l) : null }))
      .filter((x) => {
        if ((forcerOuvert || etat.filtres.has("ouvert")) && x.s.ouvert !== true) return false;
        for (const f of etat.filtres) {
          if (f !== "ouvert" && !(x.l.criteres && x.l.criteres[f])) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // D'abord ce qui sert tout de suite (rangAcces) ; à rang égal, du plus proche au plus loin si la
        // position est connue. Le filtre « Ouvert maintenant » garde seulement les ouverts.
        const ra = rangAcces(a) - rangAcces(b);
        if (ra) return ra;
        if (ref) {
          const da = distanceTri(a);
          const db = distanceTri(b);
          if (da !== db) return da - db;
        }
        const r = rangStatut(a.s) - rangStatut(b.s);
        if (r) return r;
        return a.l.nom.localeCompare(b.l.nom, "fr");
      });
  }

  // Un numéro à appeler (115, équipe mobile) est joignable de partout : en tête de liste
  function distanceTri(x) {
    if (x.d !== null) return x.d;
    return !x.l.adresse && !x.l.adresseMasquee ? -1 : Infinity;
  }

  // Une période « MM-JJ » à « MM-JJ » (qui peut passer le nouvel an, comme le plan hiver)
  function dansPeriode(x, maintenant) {
    const j = String(maintenant.getMonth() + 1).padStart(2, "0") + "-" + String(maintenant.getDate()).padStart(2, "0");
    return x.du <= x.au ? j >= x.du && j <= x.au : j >= x.du || j <= x.au;
  }

  const METEO_URL = "https://api.open-meteo.com/v1/forecast?latitude=50.63&longitude=3.06&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=Europe%2FParis&forecast_days=3";

  function infoMeteo(maintenant) {
    const d = etat.meteo;
    if (!d) return null;
    const auj = maintenant.getFullYear() + "-" + String(maintenant.getMonth() + 1).padStart(2, "0") + "-" + String(maintenant.getDate()).padStart(2, "0");
    const i = d.jours.indexOf(auj);
    if (i === -1) return null;
    // La nuit qui vient : le minimum du lendemain matin ; entre minuit et 6 h, on est dans la nuit du jour
    const nuit = maintenant.getHours() < 6 ? d.min[i] : d.min[i + 1];
    const max = d.max[i];
    if (typeof nuit === "number" && nuit <= 0) return { type: "alerte", icone: "i-alerte", texte: t("im_glace", { t: Math.round(nuit) }), lien: "tel:115" };
    if (typeof nuit === "number" && nuit <= 5) return { type: "alerte", icone: "i-alerte", texte: t("im_froid", { t: Math.round(nuit) }), lien: "tel:115" };
    if (typeof max === "number" && max >= 30) return { type: "alerte", icone: "i-alerte", texte: t("im_chaleur", { t: Math.round(max) }), lien: "#cat-accueil" };
    if (typeof d.pluie[i] === "number" && d.pluie[i] >= 5) return { type: "info", icone: "i-info", texte: t("im_pluie"), lien: "#cat-accueil" };
    return null;
  }

  function chargerMeteo() {
    const c = stock.lire("meteo", null);
    if (c && c.d) etat.meteo = c.d;
    if ((c && Date.now() - c.t < 3 * 3600 * 1000) || !navigator.onLine || !/^https?:$/.test(location.protocol)) return;
    fetch(METEO_URL, { referrerPolicy: "no-referrer" })
      .then((rep) => (rep.ok ? rep.json() : Promise.reject(rep.status)))
      .then((j) => {
        const d = { jours: j.daily.time, min: j.daily.temperature_2m_min, max: j.daily.temperature_2m_max, pluie: j.daily.precipitation_sum };
        stock.ecrire("meteo", { t: Date.now(), d: d });
        etat.meteo = d;
        if (vueCourante().vue === "accueil") rafraichir();
      })
      .catch(() => { /* pas de météo : les autres infos restent */ });
  }

  // Jours fériés en France : dates fixes, puis lundi de Pâques, Ascension et lundi de Pentecôte
  function estFerie(d) {
    if (/^(1-1|5-1|5-8|7-14|8-15|11-1|11-11|12-25)$/.test(d.getMonth() + 1 + "-" + d.getDate())) return true;
    const a = d.getFullYear(), g = a % 19, c = Math.floor(a / 100);
    const h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7; // calcul de Gauss
    const paques = Date.UTC(a, 2, 28 + i - j);
    const jours = (Date.UTC(a, d.getMonth(), d.getDate()) - paques) / 864e5;
    return jours === 1 || jours === 39 || jours === 50;
  }

  // Un jour férié, les horaires habituels ne valent plus, sauf lieu qui dit ouvrir tous les jours de l'année (« feries »)
  function plagesDu(l, d) {
    return !l.feries && estFerie(d) ? [] : plages(l, JOURS[d.getDay()]);
  }

  function jourPlus(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  // Ouvert maintenant ({ ouvert: true, fin }) ou prochaine ouverture aujourd'hui ({ ouvert: false, debut, dans } en minutes)
  function momentLieu(l, maintenant) {
    if (!l.horaires || l.horaires === "24/7") return null;
    const m = maintenant.getHours() * 60 + maintenant.getMinutes();
    for (const p of plagesDu(l, jourPlus(maintenant, -1))) {
      if (enMinutes(p[1]) <= enMinutes(p[0]) && m < enMinutes(p[1])) return { ouvert: true, fin: p[1] };
    }
    let prochain = null;
    for (const p of plagesDu(l, maintenant)) {
      const d = enMinutes(p[0]);
      const f = enMinutes(p[1]);
      if ((f > d && m >= d && m < f) || (f <= d && m >= d)) return { ouvert: true, fin: p[1] };
      if (d > m && (!prochain || d - m < prochain.dans)) prochain = { ouvert: false, debut: p[0], dans: d - m };
    }
    return prochain;
  }

  /* Fond de carte : OpenFreeMap « Positron » (gratuit, sans clé ni limite, données OpenStreetMap).
   * Carte vectorielle nette et sobre, dessinée par MapLibre, chargé seulement à l'ouverture de la
   * carte (800 Ko). Sans WebGL, sans internet ou si OpenFreeMap ne répond pas : tuiles
   * OpenStreetMap à la place. (CARTO, Stadia… demandent une clé.) */
  const STYLE_CARTE = "https://tiles.openfreemap.org/styles/positron";
  const ATTRIB_OSM = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  let promesseMaplibre = null;


  function chargerScript(src) {
    return new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = ko;
      document.head.appendChild(s);
    });
  }

  function chargerMaplibre() {
    if (!promesseMaplibre) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "vendor/maplibre/maplibre-gl.css";
      document.head.appendChild(css);
      promesseMaplibre = chargerScript("vendor/maplibre/maplibre-gl.js").then(() => chargerScript("vendor/maplibre/leaflet-maplibre-gl.js"));
    }
    return promesseMaplibre;
  }

  function webglPossible() {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }

  // Deux erreurs de suite : message « fond indisponible » ; une réussite l'efface
  function suiviErreurs() {
    let erreurs = 0;
    return {
      erreur() {
        erreurs++;
        if (erreurs >= 2 && !etat.fondEnErreur) {
          etat.fondEnErreur = true;
          montrerRues();
          majMsgCarte();
        }
      },
      ok() {
        erreurs = 0;
        if (etat.fondEnErreur) {
          etat.fondEnErreur = false;
          if (etat.rues) etat.rues.remove();
          majMsgCarte();
        }
      }
    };
  }

  /* Sans internet : les rues du plan gardé pour le guidage (data/chemins.json), dessinées sur le téléphone.
   * shortcut: rues seules, sans nom ni parc ni eau ; à compléter si les femmes s'y perdent. */
  function montrerRues() {
    if (dansUnCadre()) return;
    chargerPlan().then((plan) => {
      if (!etat.fondEnErreur || !etat.carte) return;
      if (!etat.rues) etat.rues = coucheRues(plan);
      etat.rues.addTo(etat.carte);
    }).catch(() => { /* plan pas encore gardé : fond gris, les lieux restent */ });
  }

  function coucheRues(plan) {
    const Z = 14, T = 256; // les rues sont rangées par tuile du zoom 14
    const cases = new Map();
    plan.troncons.forEach((tr) => {
      const pts = tr.geo.map((p) => L.CRS.EPSG3857.latLngToPoint(L.latLng(p[0], p[1]), Z));
      new Set(pts.map((p) => Math.floor(p.x / T) + "," + Math.floor(p.y / T))).forEach((c) => {
        if (!cases.has(c)) cases.set(c, []);
        cases.get(c).push(pts);
      });
    });
    const Rues = L.GridLayer.extend({
      createTile(coord) {
        const tuile = document.createElement("canvas");
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        tuile.width = tuile.height = T * dpr;
        const x = tuile.getContext("2d");
        const e = Math.pow(2, coord.z - Z); // échelle entre le zoom 14 et cette tuile
        x.scale(dpr, dpr);
        x.strokeStyle = "#c3cdd8";
        x.lineWidth = Math.max(0.6, Math.min(6, 1.4 * Math.sqrt(e)));
        x.lineCap = x.lineJoin = "round";
        x.beginPath();
        // Une case de plus autour : une rue qui traverse la tuile sans y avoir de point y est aussi
        for (let i = Math.floor(coord.x / e) - 1; i <= Math.floor((coord.x + 1) / e) + 1; i++) {
          for (let j = Math.floor(coord.y / e) - 1; j <= Math.floor((coord.y + 1) / e) + 1; j++) {
            (cases.get(i + "," + j) || []).forEach((pts) => pts.forEach((p, k) =>
              x[k ? "lineTo" : "moveTo"](p.x * e - coord.x * T, p.y * e - coord.y * T)));
          }
        }
        x.stroke();
        return tuile;
      }
    });
    return new Rues({ minZoom: 9, maxZoom: 19 });
  }

  function ajouterFond(carte) {
    if (!webglPossible()) return fondTuiles(carte);
    chargerMaplibre()
      .then(() => {
        if (!L.maplibreGL) throw new Error("MapLibre absent");
        const couche = L.maplibreGL({
          style: STYLE_CARTE,
          // Fluidité : suivi de la carte à chaque image, pas de fondu des étiquettes, résolution plafonnée
          updateInterval: 16,
          fadeDuration: 0,
          pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
          antialias: false,
          validateStyle: false,
          refreshExpiredTiles: false,
          // mention affichée par l'extension Leaflet (sinon elle reprend celle du style)
          attributionControl: { customAttribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> ' + ATTRIB_OSM }
        }).addTo(carte);
        const gl = couche.getMaplibreMap();
        const suivi = suiviErreurs();
        let charge = false;
        let abandon = false;
        gl.on("load", () => {
          charge = true;
          // Moins de couches à dessiner : sans bâtiments, points d'intérêt ni numéros de maison
          (gl.getStyle().layers || []).forEach((c) => { if (/building|poi|housenumber|aeroway/.test(c.id)) gl.removeLayer(c.id); });
          suivi.ok();
        });
        gl.on("data", (e) => {
          if (e.tile) suivi.ok();
        });
        gl.on("error", () => {
          if (abandon) return;
          if (charge) return suivi.erreur();
          // le style n'a pas pu se charger : tuiles OpenStreetMap à la place
          abandon = true;
          carte.removeLayer(couche);
          fondTuiles(carte);
        });
      })
      .catch(() => fondTuiles(carte));
  }

  function fondTuiles(carte) {
    const fond = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      className: "fond-tuiles", // couleurs adoucies dans css/app.css
      crossOrigin: "anonymous", // pour que le service worker puisse garder les tuiles hors ligne
      attribution: ATTRIB_OSM
    });
    const suivi = suiviErreurs();
    fond.on("tileerror", suivi.erreur);
    fond.on("tileload", suivi.ok);
    fond.addTo(carte);
  }

  // Où montrer un lieu sur la carte : à sa position, ou, pour une adresse protégée, au lieu
  // public où l'on peut demander à y aller (jamais à sa vraie adresse)
  function pointCarte(l) {
    if (aCoord(l)) return { lat: l.lat, lng: l.lng, acces: null };
    const a = l.adresseMasquee && l.acces ? lieu(l.acces) : null;
    return a && aCoord(a) ? { lat: a.lat, lng: a.lng, acces: a } : null;
  }

  // Plusieurs lieux à la même adresse : leurs repères sont écartés en cercle pour rester tous visibles
  function ecarter(points) {
    const groupes = {};
    points.forEach((p) => {
      const cle = p.lat.toFixed(4) + "," + p.lng.toFixed(4);
      (groupes[cle] = groupes[cle] || []).push(p);
    });
    Object.keys(groupes).forEach((cle) => {
      const g = groupes[cle];
      if (g.length < 2) return;
      g.forEach((p, i) => {
        const angle = (2 * Math.PI * i) / g.length - Math.PI / 2;
        p.dx = Math.round(Math.cos(angle) * 22);
        p.dy = Math.round(Math.sin(angle) * 22);
      });
    });
  }

  function lienItineraire(l) {
    const destination = l.adresse ? encodeURIComponent(l.adresse) : l.lat + "," + l.lng;
    return "https://www.google.com/maps/dir/?api=1&destination=" + destination + "&travelmode=walking";
  }

  function majMoiSurCarte(centrer) {
    if (!etat.carte || !etat.position) return;
    const ll = [etat.position.lat, etat.position.lng];
    if (!etat.marqueurMoi) {
      etat.marqueurMoi = L.marker(ll, {
        icon: L.divIcon({ className: "marqueur-boite", html: '<span class="moi"><span class="moi-cap"></span><svg class="moi-fleche" viewBox="0 0 14 11" aria-hidden="true"><path d="M7 0 14 11 7 8 0 11Z"/></svg></span>', iconSize: [22, 22], iconAnchor: [11, 11] }),
        title: t("vousEtesIci"),
        keyboard: false,
        zIndexOffset: 1000
      }).addTo(etat.carte).bindTooltip(t("vousEtesIci"));
    } else {
      etat.marqueurMoi.setLatLng(ll);
    }
    if (centrer && !document.getElementById("vue-carte").hidden) etat.carte.setView(ll, Math.max(etat.carte.getZoom(), 15));
    demarrerBoussole(false);
    dessinerCap();
  }

  /* ---------- Boussole : sur « vous êtes ici », un faisceau montre où l'on regarde ----------
   * Boussole du téléphone (deviceorientation) ; en marchant, à défaut, la direction donnée par le GPS.
   * Sur iPhone il faut l'accord de la personne : demandé quand elle touche le bouton de position ou « Y aller ».
   * La direction reste sur le téléphone, comme la position. */
  let boussole = null; // nom de l'évènement écouté
  let capCourant = null;
  let capAffiche = null;
  let capImage = 0;

  function surOrientation(e) {
    let cap = null;
    if (typeof e.webkitCompassHeading === "number" && !isNaN(e.webkitCompassHeading)) cap = e.webkitCompassHeading; // iPhone
    else if (e.absolute && typeof e.alpha === "number") cap = 360 - e.alpha; // Android
    if (cap === null) return;
    const ecran = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    majCap((cap + ecran + 360) % 360);
  }

  function majCap(cap) {
    capCourant = cap;
    if (!capImage) capImage = requestAnimationFrame(() => { capImage = 0; dessinerCap(); });
  }

  function dessinerCap() {
    const el = etat.marqueurMoi && etat.marqueurMoi.getElement();
    const moi = el && el.querySelector(".moi");
    if (!moi) return;
    if (capCourant === null) return moi.classList.remove("moi--cap");
    // Toujours tourner par le plus court chemin (pas de tour complet en passant par le nord)
    capAffiche = capAffiche === null ? capCourant : capAffiche + (((capCourant - capAffiche) % 360) + 540) % 360 - 180;
    moi.style.setProperty("--cap", capAffiche.toFixed(1) + "deg");
    moi.classList.add("moi--cap");
  }

  function demarrerBoussole(depuisUnGeste) {
    if (boussole || !("DeviceOrientationEvent" in window)) return;
    const ecouter = () => {
      if (boussole || !document.body.classList.contains("sur-carte")) return;
      boussole = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
      window.addEventListener(boussole, surOrientation);
    };
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      if (depuisUnGeste) DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") ecouter(); }).catch(() => {});
    } else ecouter();
  }

  function arreterBoussole() {
    if (boussole) window.removeEventListener(boussole, surOrientation);
    boussole = null;
    capCourant = null;
    capAffiche = null;
  }

  /* ---------- Toilettes, eau potable, lieux sûrs (data/equipements.js, OpenStreetMap) ----------
   * Identifiants : « eqt3 » (toilettes n° 3), « eqe12 » (eau), « eqs0 » (lieu sûr). */
  const EQ = window.PALADINES_EQUIP || { t: [], e: [], s: [] };
  // Arrêts de métro, tram et bus (data/arrets.js) : « eqa12 », [lat, lng, nom, « M1 TR L5 »]
  EQ.a = (window.PALADINES_ARRETS || { a: [] }).a;
  const TYPES_EQ = { t: "toilettes", e: "eau", a: "arret" };


  function equip(id) {
    const m = /^eq([tesa])(\d+)$/.exec(id || "");
    if (!m) return null;
    const x = (EQ[m[1]] || [])[Number(m[2])];
    if (!x) return null;
    const type = m[1] === "s" ? x[2] : TYPES_EQ[m[1]];
    return {
      id: id,
      groupe: m[1],
      type: type,
      lat: x[0],
      lng: x[1],
      nom: (m[1] === "s" && x[3]) || (m[1] === "a" && x[2]) || t("eq_" + type),
      lignes: m[1] === "a" ? String(x[3] || "").split(" ").filter(Boolean) : [],
      tel: m[1] === "s" ? x[4] || "" : "",
      payant: m[1] === "t" && /p/.test(x[2] || ""),
      fauteuil: m[1] === "t" && /f/.test(x[2] || "")
    };
  }

  const ICONE_EQ = { toilettes: "i-wc", eau: "i-goutte", police: "i-bouclier", urgences: "i-croix", arret: "i-bus" };

  // Les lignes d'un arrêt en pastilles : métro (M1, M2), tram (R, T), bus
  function htmlLignes(lignes) {
    return '<span class="lignes">' + lignes.map((l) => {
      const metro = /^M\d$/.test(l), tram = /^T[A-Z]$/.test(l);
      const mode = t(metro ? "modeMetro" : tram ? "modeTram" : "modeBus");
      return '<span class="ligne-tc ligne-tc--' + (metro ? l.toLowerCase() : tram ? "tram" : "bus") + '" title="' + esc(mode + " " + (tram ? l.slice(1) : l)) + '">' +
        '<span class="visuellement-cache">' + esc(mode) + " </span>" + esc(tram ? l.slice(1) : l) + "</span>";
    }).join("") + "</span>";
  }

  // Les arrêts les plus proches d'un point (moins de 700 m), du plus proche au plus loin
  function arretsProches(pt, n) {
    return (EQ.a || []).map((x, i) => ({ i: i, d: distanceM(pt, { lat: x[0], lng: x[1] }) }))
      .filter((y) => y.d <= 700).sort((a, b) => a.d - b.d).slice(0, n)
      .map((y) => Object.assign(equip("eqa" + y.i), { d: y.d }));
  }

  // Sur la fiche d'un lieu : où descendre, et combien de minutes à pied jusqu'au lieu
  function htmlArretsLieu(l) {
    const pt = pointCarte(l);
    const proches = pt ? arretsProches(pt, 3) : [];
    if (!proches.length) return "";
    return (
      '<section class="carte bloc arrets"><h2>' + icone("i-bus") + esc(t("arretsTitre")) + '</h2><p class="aide">' + esc(t("arretsAide")) + "</p>" +
      "<ul>" + proches.map((x) =>
        '<li><a href="#guide-' + x.id + '">' + htmlLignes(x.lignes) +
        '<span class="arret-nom">' + esc(x.nom) + "</span>" +
        '<span class="arret-min">' + esc(t("arretMinutes", { m: Math.max(1, Math.round(x.d / 75)) })) + "</span></a></li>"
      ).join("") + "</ul>" +
      '<p class="aide">' + esc(t("arretsSource")) + "</p></section>"
    );
  }

  function listeEquip(groupe) {
    return (EQ[groupe] || []).map((_, i) => equip("eq" + groupe + i));
  }

  /* Lieux sûrs où l'on peut entrer jour et nuit, vérifiés un par un le 30/12/2026 (sante.fr, ghicl.fr, chu-lille.fr) :
   * urgences 24 h/24, et l'hôtel de police de Lille. Les autres commissariats ferment souvent la nuit et les urgences
   * de Wattrelos ne sont pas confirmées : ils restent sur la carte, jamais proposés ici. */
  const URGENCES_SURES = [
    [/Saint-Vincent/, "Boulevard de Belfort, Lille"],
    [/Universitaire de Lille/, "Hôpital Roger Salengro, avenue du Professeur Émile Laine, Lille"],
    [/Philibert/, "Rue du Grand But, Lomme"],
    [/de Roubaix/, "11 boulevard Lacordaire, Roubaix"],
    [/de Tourcoing/, "155 rue du Président Coty, Tourcoing"]
  ];

  function lieuxSursProches(n) {
    const police = lieu("l36");
    const liste = listeEquip("s").map((x) => {
      const u = x.type === "urgences" && URGENCES_SURES.find((y) => y[0].test(x.nom));
      return u ? Object.assign(x, { adresse: u[1] }) : null;
    }).filter(Boolean).concat(police && aCoord(police) ? [Object.assign({}, police, { type: "police" })] : []);
    const ref = etat.position || D.ville; // sans position : les plus proches du centre de Lille
    return liste.map((x) => ({ x: x, d: distanceM(ref, x) })).sort((a, b) => a.d - b.d).slice(0, n).map((y) => y.x);
  }

  /* ---------- Guidage à pied, comme une appli GPS, sans internet ----------
   * Le chemin est calculé sur le téléphone (js/chemins.js) avec le plan des rues de Lille
   * (data/chemins.json, gardé par le service worker). La position GPS reste sur le téléphone.
   * Voix coupée par défaut (discrétion) ; une petite vibration avant chaque virage. */
  let promessePlan = null;

  function chargerPlan() {
    if (!promessePlan) {
      promessePlan = fetch("data/chemins.json")
        .then((r) => {
          if (!r.ok) throw new Error("plan absent");
          return r.json();
        })
        .then((j) => window.PaladinesChemins.lire(j))
        .catch((e) => {
          promessePlan = null; // on réessaiera
          throw e;
        });
    }
    return promessePlan;
  }

  const FLECHES = {
    "tout-droit": '<path d="M12 21V4M5 11l7-7 7 7"/>',
    depart: '<path d="M12 21V4M5 11l7-7 7 7"/>',
    droite: '<path d="M6 21v-8a4 4 0 0 1 4-4h10M14 3l6 6-6 6"/>',
    gauche: '<path d="M18 21v-8a4 4 0 0 0-4-4H4M10 3L4 9l6 6"/>',
    "leg-droite": '<path d="M8 21v-7l9-9M10 5h7v7"/>',
    "leg-gauche": '<path d="M16 21v-7L7 5M14 5H7v7"/>',
    "demi-tour": '<path d="M16 21V9a5 5 0 0 0-10 0v6M2 11l4 4 4-4"/>',
    escalier: '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
    traversee: '<path d="M5 3v18M19 3v18M9 6h6M9 12h6M9 18h6"/>',
    arrivee: '<path d="M6 22V3M6 4h12l-3 4.5L18 13H6"/>'
  };

  function fleche(type) {
    return '<svg class="guide-fleche" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + (FLECHES[type] || FLECHES["tout-droit"]) + "</svg>";
  }

  function vraiNom(nom) {
    return nom && nom.charAt(0) !== "#";
  }

  // Texte d'une consigne ; html : nom de rue isolé pour le sens de lecture (arabe)
  function consigne(e, html) {
    const rue = (n) => (html ? "<bdi>" + esc(n) + "</bdi>" : n);
    const txt = (cle, vars) => (html ? esc(t(cle, vars)) : t(cle, vars));
    if (e.type === "arrivee") return html ? esc(t("g_arrivee", { lieu: "\u0001" })).replace("\u0001", rue(etat.guide.nomLieu)) : t("g_arrivee", { lieu: etat.guide.nomLieu });
    if (e.type === "escalier" || e.type === "traversee") return txt("g_" + e.type);
    if (e.type === "depart") {
      if (!vraiNom(e.nom)) return txt("g_suivre");
      return html ? esc(t("g_depart", { rue: "\u0001" })).replace("\u0001", rue(e.nom)) : t("g_depart", { rue: e.nom });
    }
    let s = txt("g_" + e.type);
    if (vraiNom(e.nom)) s += " " + (html ? esc(t("g_sur", { rue: "\u0001" })).replace("\u0001", rue(e.nom)) : t("g_sur", { rue: e.nom }));
    else if (e.nom === "#chemin") s += " " + txt("g_surChemin");
    return s;
  }

  function distanceCourte(m) {
    if (m < 1000) return Math.max(5, Math.round(m / (m < 100 ? 5 : 10)) * (m < 100 ? 5 : 10)) + " m";
    return new Intl.NumberFormat(LOCALES[etat.langue], { maximumFractionDigits: 1 }).format(m / 1000) + " km";
  }

  function demarrerGuide(id) {
    if (etat.guide && etat.guide.id === id) return;
    arreterGuide();
    const l = lieu(id);
    const x = l ? null : equip(id);
    const pt = l ? pointCarte(l) : x ? { lat: x.lat, lng: x.lng } : null;
    const zone = document.getElementById("vue-carte");
    zone.classList.add("en-guide");
    document.body.classList.add("en-guide");
    fermerFicheCarte();
    const g = (etat.guide = {
      id: id,
      nomLieu: l ? l.nom : x ? x.nom : "",
      tel: l ? l.tel : x ? x.tel : "",
      fiche: !!l,
      dest: pt ? { lat: pt.lat, lng: pt.lng } : null,
      etat: pt ? "position" : "erreur",
      erreur: pt ? null : "guideSansLieu",
      trajet: null,
      i: 1,
      dist: 0,
      hors: 0,
      annonces: {},
      suivre: true,
      voix: stock.lire("guideVoix", false),
      couches: L.layerGroup().addTo(etat.carte)
    });
    majMarqueurs();
    etat.carteCadree = true;
    if (pt) etat.carte.setView([pt.lat, pt.lng], 16);
    rendreGuide();
    if (!pt) return;
    chargerPlan().catch(() => {});
    garderEcranAllume(true);
    if (!gpsPossible()) return erreurGuide("guideSansGps");
    g.suivi = navigator.geolocation.watchPosition(
      (pos) => surPositionGuide(pos),
      (err) => {
        if (etat.guide !== g) return;
        if (!g.trajet || (err && err.code === 1)) erreurGuide("guideSansGps");
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
    );
  }

  function erreurGuide(cle) {
    const g = etat.guide;
    if (!g) return;
    g.etat = "erreur";
    g.erreur = cle;
    rendreGuide();
  }

  function arreterGuide() {
    const g = etat.guide;
    if (!g) return;
    if (g.suivi != null) navigator.geolocation.clearWatch(g.suivi);
    if (g.couches) g.couches.remove();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    garderEcranAllume(false);
    etat.guide = null;
    document.getElementById("vue-carte").classList.remove("en-guide");
    document.body.classList.remove("en-guide");
    document.getElementById("guide-haut").hidden = true;
    document.getElementById("guide-bas").hidden = true;
    if (etat.coucheLieux) majMarqueurs();
  }

  // L'écran reste allumé pendant le guidage (navigateurs qui le permettent)
  let verrouEcran = null;
  function garderEcranAllume(oui) {
    if (!("wakeLock" in navigator)) return;
    if (!oui) {
      if (verrouEcran) verrouEcran.release().catch(() => {});
      verrouEcran = null;
      return;
    }
    navigator.wakeLock.request("screen").then((v) => { verrouEcran = v; }).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && etat.guide && !verrouEcran) garderEcranAllume(true);
  });

  function surPositionGuide(pos) {
    const g = etat.guide;
    if (!g) return;
    const ici = { lat: pos.coords.latitude, lng: pos.coords.longitude, source: "gps" };
    const precision = pos.coords.accuracy || 20;
    etat.position = ici;
    if (!boussole && typeof pos.coords.heading === "number" && !isNaN(pos.coords.heading) && pos.coords.speed > 0.6) majCap(pos.coords.heading);
    majMoiSurCarte(false);
    if (!g.trajet) {
      if (g.etat === "calcul") return;
      g.etat = "calcul";
      rendreGuide();
      calculerTrajet(ici);
      return;
    }
    if (g.etat === "arrivee") return;
    const s = window.PaladinesChemins.suivre(g.trajet, ici, g.i);
    if (!s || s.ecart > Math.max(30, precision * 1.2)) {
      // Écartée du chemin deux fois de suite : nouveau chemin depuis ici
      g.hors++;
      if (g.hors >= 2 && Date.now() - (g.dernierCalcul || 0) > 6000) {
        g.etat = "recalcul";
        rendreGuide();
        calculerTrajet(ici);
        return;
      }
    } else {
      g.hors = 0;
      g.i = s.i;
      g.dist = Math.max(g.dist, s.dist);
    }
    const reste = g.trajet.longueur - g.dist;
    if (reste < 15 || window.PaladinesChemins.metres([ici.lat, ici.lng], [g.dest.lat, g.dest.lng]) < 20) {
      g.etat = "arrivee";
      annoncer("arrivee", consigne({ type: "arrivee" }, false));
      if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
      g.couches.clearLayers();
      g.ligne = null;
    } else dessinerTrajet();
    if (g.suivre && Date.now() > (g.suivreApres || 0)) etat.carte.setView([ici.lat, ici.lng], Math.max(etat.carte.getZoom(), 17), { animate: true });
    rendreGuide();
  }

  function calculerTrajet(depart) {
    const g = etat.guide;
    chargerPlan()
      .then((plan) => {
        if (etat.guide !== g) return;
        const tr = window.PaladinesChemins.itineraire(plan, depart, g.dest);
        g.dernierCalcul = Date.now();
        if (!tr) return erreurGuide("guideHorsZone");
        const premier = !g.trajet;
        g.trajet = tr;
        g.i = 1;
        g.dist = 0;
        g.hors = 0;
        g.annonces = {};
        g.etat = "actif";
        dessinerTrajet();
        if (premier) {
          // D'abord tout le chemin, puis la carte suit la marche
          etat.carte.fitBounds(tr.points, { paddingTopLeft: [30, 150], paddingBottomRight: [30, 170], maxZoom: 17 });
          g.suivreApres = Date.now() + 3500;
        }
        rendreGuide();
      })
      .catch(() => {
        if (etat.guide === g) erreurGuide("guideSansPlan");
      });
  }

  function dessinerTrajet() {
    const g = etat.guide;
    if (!g || !g.trajet) return;
    const tr = g.trajet;
    // Partie qui reste à faire : depuis la position sur le chemin
    const k = Math.max(1, g.i);
    const debut = tr.cumul[k] - tr.cumul[k - 1] > 0 ? (g.dist - tr.cumul[k - 1]) / (tr.cumul[k] - tr.cumul[k - 1]) : 0;
    const a = tr.points[k - 1], b = tr.points[k];
    const reste = [[a[0] + (b[0] - a[0]) * debut, a[1] + (b[1] - a[1]) * debut]].concat(tr.points.slice(k));
    if (!g.ligne) {
      g.bord = L.polyline(reste, { color: "#ffffff", weight: 11, opacity: 0.95, interactive: false }).addTo(g.couches);
      g.ligne = L.polyline(reste, { color: "#1e63d6", weight: 7, opacity: 1, interactive: false }).addTo(g.couches);
    } else {
      g.bord.setLatLngs(reste);
      g.ligne.setLatLngs(reste);
    }
  }

  function prochaineEtape(g) {
    const liste = g.trajet.etapes;
    for (let n = 0; n < liste.length; n++) {
      if (liste[n].type === "depart" && g.dist < 10) return n;
      if (liste[n].type !== "depart" && liste[n].dist > g.dist + 3) return n;
    }
    return liste.length - 1;
  }

  function annoncer(cle, texte) {
    const g = etat.guide;
    if (!g || g.annonces[cle]) return;
    g.annonces[cle] = true;
    if (!g.voix || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = VOIX[etat.langue];
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }

  // Pas de guidage possible : les réglages à toucher, l'adresse et l'arrêt le plus proche
  function htmlSansGuide(g) {
    const l = lieu(g.id);
    const adresse = l && !l.adresseMasquee ? l.adresse : "";
    const arret = g.dest && arretsProches(g.dest, 1)[0];
    const etapes = g.erreur === "guideSansGps" ? etapesPosition() : "";
    return (
      (etapes ? '<p class="aide">' + esc(etapes) + "</p>" : "") +
      (adresse ? '<p class="aide">' + esc(t("sansGuide")) + '<br><strong class="adresse-txt" dir="ltr">' + esc(adresse) + "</strong></p>" : "") +
      (arret ? '<p class="aide guide-arret">' + icone("i-bus") + htmlLignes(arret.lignes) + "<span>" + esc(arret.nom) + " · " + esc(t("arretMinutes", { m: Math.max(1, Math.round(arret.d / 75)) })) + "</span></p>" : "")
    );
  }

  function rendreGuide() {
    const g = etat.guide;
    const haut = document.getElementById("guide-haut");
    const bas = document.getElementById("guide-bas");
    if (!g) return;
    haut.hidden = false;
    bas.hidden = false;
    haut.className = "guide-haut" + (g.etat === "arrivee" ? " guide-haut--arrivee" : "") + (g.etat === "erreur" ? " guide-haut--erreur" : "");
    const boutonsBas = (fin) =>
      '<div class="guide-boutons">' +
      (voixDispo() && !fin
        ? '<button type="button" class="btn btn--doux guide-voix" data-action="guide-voix" aria-pressed="' + !!g.voix + '">' + icone("i-son") + esc(t("guideVoix")) + "</button>"
        : "") +
      '<button type="button" class="btn ' + (fin ? "" : "btn--doux ") + 'guide-arreter" data-action="guide-arreter">' + (fin ? "" : SVG_FERMER) + esc(t(fin ? "guideTerminer" : "guideArreter")) + "</button></div>";

    if (g.etat === "erreur") {
      haut.innerHTML = '<p class="guide-msg">' + icone("i-alerte") + esc(t(g.erreur)) + "</p>";
      bas.innerHTML =
        '<p class="guide-dest">' + esc(g.nomLieu) + "</p>" + htmlSansGuide(g) +
        '<div class="guide-boutons">' +
        (g.erreur !== "guideSansLieu" ? '<button type="button" class="btn" data-action="guide-reessayer">' + esc(t("guideReessayer")) + "</button>" : "") +
        (g.tel ? '<a class="btn btn--appel" href="' + telLien(g.tel) + '">' + icone("i-tel") + esc(t("appeler")) + "</a>" : "") +
        '<button type="button" class="btn btn--doux" data-action="guide-arreter">' + esc(t("guideArreter")) + "</button></div>" +
        (g.dest && g.erreur !== "guideSansPlan" ? '<a class="guide-autre" target="_blank" rel="noopener noreferrer" href="' + esc(lienItineraire(g.dest)) + '">' + esc(t("guideAutreAppli")) + "</a>" : "");
      return;
    }
    if (g.etat === "position" || g.etat === "calcul" || (g.etat === "recalcul" && !g.trajet)) {
      haut.innerHTML = '<p class="guide-msg"><span class="guide-attente" aria-hidden="true"></span>' + esc(t(g.etat === "position" ? "guidePosition" : "guideCalcul")) + "</p>";
      bas.innerHTML = '<p class="guide-dest">' + esc(g.nomLieu) + "</p>" + boutonsBas(false);
      return;
    }
    if (g.etat === "arrivee") {
      haut.innerHTML = fleche("arrivee") + '<div class="guide-texte"><p class="guide-dist">' + esc(t("guideArrivee")) + '</p><p class="guide-consigne">' + esc(g.nomLieu) + "</p></div>";
      bas.innerHTML = (g.fiche ? '<a class="btn btn--doux" href="#lieu-' + g.id + '">' + esc(t("voirFiche")) + "</a>" : "") + boutonsBas(true);
      return;
    }
    const tr = g.trajet;
    const n = prochaineEtape(g);
    const e = tr.etapes[n];
    const d = Math.max(0, e.dist - g.dist);
    const texte = consigne(e, false);
    if (e.type !== "depart") {
      if (d <= 40) {
        annoncer("pres" + n, texte);
        if (navigator.vibrate && !g.annonces["vib" + n]) {
          g.annonces["vib" + n] = true;
          navigator.vibrate(120);
        }
      } else if (d <= 200 && d > 120) annoncer("loin" + n, t("guideDans", { dist: distanceCourte(d), consigne: texte }));
    } else annoncer("depart", texte);
    const suite = tr.etapes[n + 1];
    const reste = tr.longueur - g.dist;
    const min = Math.max(1, Math.round(reste / 75)); // 4,5 km/h
    const arrivee = new Date(Date.now() + min * 60000).toLocaleTimeString(LOCALES[etat.langue], { hour: "2-digit", minute: "2-digit" });
    haut.innerHTML =
      fleche(e.type) +
      '<div class="guide-texte">' +
      (e.type === "depart" ? "" : '<p class="guide-dist" dir="ltr">' + esc(distanceCourte(d)) + "</p>") +
      '<p class="guide-consigne">' + consigne(e, true) + "</p>" +
      (suite && e.type !== "depart" && suite.dist - e.dist < 60 ? '<p class="guide-puis">' + esc(t("guidePuis")) + " : " + consigne(suite, true) + "</p>" : "") +
      "</div>";
    bas.innerHTML =
      '<div class="guide-resume"><p class="guide-temps">' + esc(t("guideResteMin", { min: min })) + "</p>" +
      '<p class="guide-detail"><span dir="ltr">' + esc(distanceCourte(reste)) + "</span> · " + esc(t("guideArriveeA", { h: arrivee })) + "</p>" +
      '<p class="guide-dest">' + esc(g.nomLieu) + "</p></div>" +
      boutonsBas(false);
    document.getElementById("btn-localiser").classList.toggle("btn-localiser--visible", !g.suivre);
  }


  /* ---------- Actions ---------- */
  function copier(texte, bouton) {
    const fini = () => {
      const ancien = bouton.innerHTML;
      bouton.innerHTML = icone("i-check") + esc(t("copie"));
      setTimeout(() => (bouton.innerHTML = ancien), 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texte).then(fini, () => selectionner(bouton));
    } else {
      selectionner(bouton);
    }
  }

  function selectionner(bouton) {
    const cible = bouton.parentElement.querySelector(".adresse-txt");
    if (!cible) return;
    const r = document.createRange();
    r.selectNodeContents(cible);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  function partager(l) {
    const texte = l.nom + "\n" + (l.adresseMasquee || !l.adresse ? "" : l.adresse + "\n") + (l.tel ? l.tel + "\n" : "");
    const url = location.href.split("#")[0] + "#lieu-" + l.id;
    if (navigator.share) {
      navigator.share({ title: l.nom, text: texte, url: url }).catch(() => { /* annulé */ });
    } else {
      location.href = "sms:?&body=" + encodeURIComponent(texte + url);
    }
  }

  /* ---------- Signalements ----------
   * Envoyés à /api/signalement (functions/api/signalement.js) : le lieu, la raison, le message
   * facultatif et la langue. Jamais la position ni rien qui identifie la personne.
   * Sans internet, le message attend sur le téléphone et part au retour de la connexion. */
  const MAX_ATTENTE = 10;

  async function posterSignalement(s) {
    try {
      const rep = await fetch("/api/signalement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
        cache: "no-store",
        referrerPolicy: "no-referrer"
      });
      if (rep.ok) return "envoye";
      return rep.status >= 500 ? "attente" : "refuse";
    } catch (e) {
      return "attente";
    }
  }

  function mettreEnAttente(s) {
    const liste = stock.lire("signalements", []).concat([s]).slice(-MAX_ATTENTE);
    stock.ecrire("signalements", liste);
  }

  let envoiEnCours = false;
  async function envoyerEnAttente() {
    if (envoiEnCours || navigator.onLine === false) return;
    const liste = stock.lire("signalements", []);
    if (!liste.length) return;
    envoiEnCours = true;
    const restent = [];
    for (const s of liste) {
      if ((await posterSignalement(s)) === "attente") restent.push(s);
    }
    // Relire : un message a pu être ajouté pendant l'envoi
    const ajoutes = stock.lire("signalements", []).slice(liste.length);
    stock.ecrire("signalements", restent.concat(ajoutes).slice(-MAX_ATTENTE));
    envoiEnCours = false;
  }


  /* ---------- Compteur de visites ----------
   * Au plus une fois par jour et par téléphone, avec internet : /api/visite ajoute 1 au
   * compteur du mois. Rien n'est envoyé sur la personne ; seule la date du jour reste ici. */
  function compterVisite() {
    if (!/^https?:$/.test(location.protocol) || navigator.onLine === false) return;
    const d = new Date();
    const jour = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    if (stock.lire("visite", "") === jour) return;
    fetch("/api/visite", { method: "POST", cache: "no-store", referrerPolicy: "no-referrer", keepalive: true })
      .then((rep) => { if (rep.ok) stock.ecrire("visite", jour); })
      .catch(() => { /* pas compté, ce n'est pas grave */ });
  }

  function estIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  // Dans l'aperçu (page intégrée dans une autre), l'installation et le QR code n'ont pas de sens
  function dansUnCadre() {
    try {
      return window.self !== window.top;
    } catch (e) {
      return true;
    }
  }

  function estInstallee() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  }

  function urlSite() {
    return location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
  }

  function dessinerQrSite() {
    const zone = document.getElementById("qr-site");
    if (!zone) return;
    const dessiner = () => {
      const qr = window.qrcode(0, "M");
      qr.addData(urlSite());
      qr.make();
      zone.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    };
    if (window.qrcode) return dessiner();
    const sc = document.createElement("script");
    sc.src = "vendor/qrcode/qrcode.js";
    sc.onload = dessiner;
    document.head.appendChild(sc);
  }

  /* ---------- Lecture à voix haute ---------- */
  // Le téléphone a-t-il une voix pour cette langue ? (souvent pas pour le pachto ou le tigrinya)
  function voixDispo() {
    if (!("speechSynthesis" in window)) return false;
    const voix = speechSynthesis.getVoices();
    if (!voix.length) return true; // liste pas encore chargée : on suppose que oui
    const code = VOIX[etat.langue].slice(0, 2).toLowerCase();
    return voix.some((v) => String(v.lang).toLowerCase().indexOf(code) === 0);
  }

  const SVG_FERMER = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  /* =====================================================================
   * 3. Écrans
   * ===================================================================== */

  // Ce qu'un lieu offre aux femmes : { niveau: "reserve" | "creneau" | "specialise", texte }
  function pourFemmes(l) {
    if (l.femmes) return l.femmes;
    return l.criteres && l.criteres.femmes ? { niveau: "reserve", texte: "" } : null;
  }

  function badgeFemmes(l) {
    const f = pourFemmes(l);
    return f && f.niveau !== "specialise" ? '<span class="badge-femmes">' + esc(t("badge_" + f.niveau)) + "</span>" : "";
  }

  // Un lieu n'apparaît sur la carte et n'a de distance que si sa position est connue et publique
  function aCoord(l) {
    return !l.adresseMasquee && typeof l.lat === "number" && typeof l.lng === "number";
  }

  // Les grandes catégories de l'accueil : un nom court (celui du besoin quand il n'y en a qu'un)
  function nomFamille(f) {
    return f.cats.length === 1 ? t("cat_" + f.cats[0]) : t("fam_" + f.id);
  }
  function lienFamille(f) {
    return f.cats.length === 1 ? "#cat-" + f.cats[0] : "#rubrique-" + f.id;
  }

  // Les lieux où l'on peut entrer maintenant : ni numéro à appeler, ni dossier, ni public précis
  function nbOuverts(lieux, maintenant) {
    return lieux.filter((l) => (l.adresse || l.adresseMasquee) && rangAcces({ l: l, s: statut(l, maintenant) }) === 0).length;
  }

  // « 3 ouverts », « Appeler avant » (horaires inconnus) ou « Fermé », en court et en long
  function resumeOuverts(lieux, maintenant) {
    const n = nbOuverts(lieux, maintenant);
    const inconnus = n === 0 && lieux.some((l) => statut(l, maintenant).ouvert === null);
    return {
      n: n,
      classe: n ? "ouvert" : inconnus ? "inconnu" : "ferme",
      court: n === 0 ? t(inconnus ? "nbInconnu" : "nbOuvert0") : n === 1 ? t("nbOuvert1") : t("nbOuvertN", { n: n }),
      long: n === 0 ? t(inconnus ? "ouvertsInconnus" : "ouverts0") : n === 1 ? t("ouverts1") : t("ouvertsN", { n: n })
    };
  }

  /* ---------- Morceaux communs ---------- */

  // Le bandeau bleu nuit, avec le plan des rues de Lille en filigrane (img/bandeau-lille.webp)
  function bandeau(contenu, classe) {
    return '<header class="bande ' + (classe || "") + '"><div class="bande-in">' + contenu + "</div></header>";
  }

  function marque() {
    return '<a class="marque" href="#accueil"><svg class="marque-logo" viewBox="0 0 48 60" aria-hidden="true"><use href="#logo"></use></svg><span>Paladines</span></a>';
  }

  function retour(texte) {
    return '<a class="retour" href="#accueil" data-action="retour">' + icone("i-retour") + "<span>" + esc(texte || t("retour")) + "</span></a>";
  }

  // En-tête d'une page : retour (ou la marque), pictogramme, titre, sous-titre, puis ce qu'on veut
  function bandeauPage(o) {
    return bandeau(
      (o.marque ? '<div class="bande-haut">' + marque() + "</div>" : retour(o.retour)) +
      '<div class="page-tete">' +
      (o.icone ? '<span class="page-ic' + (o.iconeClasse ? " " + o.iconeClasse : "") + '">' + icone(o.icone) + "</span>" : "") +
      "<div><h1>" + esc(o.titre) + "</h1>" + (o.sous ? '<p class="page-sous">' + esc(o.sous) + "</p>" : "") + "</div></div>" +
      (o.apres || ""),
      "bande--page " + (o.classe || "")
    );
  }

  // Sur ordinateur, les listes et les fiches ont la carte de leurs lieux à droite
  function colonnes(contenu) {
    return '<div class="colonnes"><div class="col-principale">' + contenu + '</div><div class="col-carte" id="emplacement-carte"></div></div>';
  }

  function htmlRecherche() {
    return (
      '<form class="recherche" role="search" data-recherche>' +
      '<label class="visuellement-cache" for="q">' + esc(t("rechTitre")) + "</label>" + icone("i-loupe") +
      '<input id="q" name="q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="60" placeholder="' + esc(t("rechExemple")) + '" value="' + esc(etat.recherche) + '">' +
      '<button type="submit" class="visuellement-cache">' + esc(t("rechBouton")) + "</button></form>"
    );
  }

  /* ---------- Accueil ---------- */
  // Français facile : le strict nécessaire, en gros boutons
  const CATS_FACILES = ["dormir", "manger", "hygiene", "sante", "ecoute"];
  function vueAccueilFacile() {
    const maintenant = new Date();
    const haut =
      '<div class="bande-haut">' + marque() +
      '<button type="button" class="rond-verre" data-action="menu-langue" aria-haspopup="true" aria-expanded="false" aria-label="' + esc(t("langue")) + '">' + icone("i-globe") + "</button></div>" +
      '<h1 class="bande-titre"><span>' + esc(t("bonjour")) + "</span> " + esc(t("besoin")) + "</h1>";
    return (
      bandeau(haut, "bande--accueil") +
      '<div class="feuille feuille--etroite"><ul class="facile-liste">' +
      CATS_FACILES.map((id) => {
        const c = categorie(id);
        const r = resumeOuverts(D.lieux.filter((l) => dansCat(l, id)), maintenant);
        return '<li><a class="facile-bouton" href="#cat-' + id + '"><span class="tuile-ic"' + styleCouleur(c.couleur) + ">" + icone(c.icone) + "</span>" +
          '<span class="facile-txt"><strong>' + esc(t("cat_" + id)) + '</strong><small class="tuile-nb--' + r.classe + '">' + esc(r.court) + "</small></span>" + icone("i-chevron", "chevron") + "</a></li>";
      }).join("") + "</ul>" +
      '<div class="facile-urgence">' +
      '<a class="bouton bouton--vert bouton--large" href="tel:115">' + icone("i-tel") + esc(t("urg115")) + ' <span dir="ltr">115</span></a>' +
      '<a class="bouton bouton--rouge bouton--large" href="#aide">' + icone("i-bouclier") + esc(t("aideBouton")) + "</a></div></div>"
    );
  }

  function vueAccueil() {
    if (allege()) return vueAccueilFacile();
    const maintenant = new Date();
    const date = dateEcrite(maintenant, { weekday: "long", day: "numeric", month: "long" });
    const nbLille = nbOuverts(D.lieux, maintenant);

    const haut =
      '<div class="bande-haut">' + marque() +
      '<button type="button" class="rond-verre" data-action="menu-langue" aria-haspopup="true" aria-expanded="false" aria-label="' + esc(t("langue")) + '">' + icone("i-globe") + "</button></div>" +
      htmlBandeauInstallation() +
      (date ? '<p class="bande-date">' + esc(date) + "</p>" : "") +
      '<h1 class="bande-titre"><span>' + esc(t("bonjour")) + "</span> " + esc(t("besoin")) + "</h1>" +
      htmlRecherche() +
      '<a class="proche" href="#proche"><span class="proche-ic">' + icone("i-position") + "</span>" +
      '<span class="proche-txt"><strong>' + esc(t("procheCta")) + "</strong><small>" + esc(t(nbLille === 0 ? "liveLille0" : nbLille === 1 ? "liveLille1" : "liveLilleN", { n: nbLille })) + "</small></span>" +
      icone("i-chevron", "chevron") + "</a>";

    const femmes = resumeOuverts(D.lieux.filter(pourFemmes), maintenant);
    const tuiles = D.familles.map((f) => {
      const r = resumeOuverts(D.lieux.filter((l) => dansFamille(l, f)), maintenant);
      return (
        '<li><a class="tuile" href="' + lienFamille(f) + '" aria-label="' + esc(nomFamille(f) + " : " + r.long) + '">' +
        '<span class="tuile-ic"' + styleCouleur(f.couleur) + ">" + icone(f.icone) + "</span>" +
        '<span class="tuile-nom">' + esc(nomFamille(f)) + "</span>" +
        '<span class="tuile-nb tuile-nb--' + r.classe + '" aria-hidden="true">' + esc(r.court) + "</span></a></li>"
      );
    }).join("");

    return (
      bandeau(haut, "bande--accueil") +
      '<div class="feuille">' +
      '<div class="accueil-grille">' +
      '<section class="besoins" aria-labelledby="h-besoins"><h2 id="h-besoins" class="visuellement-cache">' + esc(t("jeCherche")) + "</h2>" +
      '<ul class="grille">' + tuiles + "</ul>" +
      '<a class="lien-toutes" href="#rubrique-toutes">' + esc(t("fam_toutes")) + icone("i-chevron", "chevron") + "</a></section>" +
      '<a class="carte lien-ligne" href="#trouver">' + icone("i-sms") + "<span>" + esc(t("asTitre")) + '<small class="aide">' + esc(t("asSous")) + "</small></span>" + icone("i-chevron", "chevron") + "</a>" +
      htmlMoment(maintenant) +
      '<a class="carte-femmes" href="#pourvous"><span class="carte-femmes-ic">' + icone("i-coeur") + "</span>" +
      '<span class="carte-femmes-txt"><span class="etiquette">' + esc(t("femmesTitre")) + "</span><strong>" + esc(femmes.long) + "</strong><small>" + esc(t("femmesSous")) + "</small></span>" +
      icone("i-chevron", "chevron") + "</a>" +
      "</div>" +
      '<p class="note-bas">' + esc(t("prototype")) + "<br>" + esc(t("donneesDu", { date: formatDate(D.majDonnees) })) + "</p>" +
      "</div>"
    );
  }

  /* ---------- « En ce moment » : les infos utiles maintenant, en cartes qui défilent ----------
   * Météo de Lille (Open-Meteo, gardée 3 h), périodes de l'année (plan hiver…), lieux ouverts ou qui
   * ouvrent bientôt pour dormir, manger, se laver, lieux réservés aux femmes, réouvertures, la nuit.
   * Les cartes défilent seules (une barre se remplit sous la carte en cours) ; un doigt, la souris
   * ou le clavier les arrêtent ; on peut les faire glisser. Rien ne bouge si « réduire les animations ». */
  function infosDuMoment(maintenant) {
    const infos = [];
    const h = maintenant.getHours();
    const appeler115 = t("appeler") + " 115";

    const alerte = infoMeteo(maintenant);
    if (alerte) {
      const froid = alerte.lien === "tel:115"; // gel ou froid : appeler le 115 ; chaleur : se mettre au frais
      infos.push({
        type: alerte.type === "alerte" ? (froid ? "froid" : "chaleur") : "pluie",
        eti: t("imEtiMeteo"),
        icone: alerte.type !== "alerte" ? "i-pluie" : froid ? "i-flocon" : "i-soleil",
        texte: alerte.texte,
        lien: alerte.lien,
        action: alerte.lien === "tel:115" ? appeler115 : t("voirLieux")
      });
    } else if (etat.meteo) {
      const m = etat.meteo;
      const auj = isoJour(maintenant);
      const i = m.jours.indexOf(auj);
      if (i !== -1 && typeof m.max[i] === "number") {
        const nuit = h < 6 ? m.min[i] : m.min[i + 1];
        infos.push({
          type: "meteo",
          eti: t("imEtiMeteo"),
          icone: "i-soleil",
          texte: t("im_meteo", { max: Math.round(m.max[i]), min: Math.round(typeof nuit === "number" ? nuit : m.min[i]) })
        });
      }
    }

    (D.infos || []).filter((x) => dansPeriode(x, maintenant)).forEach((x) => {
      infos.push({
        type: x.type === "alerte" ? "hiver" : "info",
        eti: t("imEtiInfo"),
        icone: x.type === "alerte" ? "i-flocon" : "i-info",
        texte: x.texte[etat.langue] || x.texte.fr,
        lien: x.lien,
        action: x.lien === "tel:115" ? appeler115 : t("voirLieux")
      });
    });

    // Les lieux : le plus proche d'abord si la position est connue
    const proche = (a, b) => (etat.position && aCoord(a.l) && aCoord(b.l) ? distanceM(etat.position, a.l) - distanceM(etat.position, b.l) : 0);
    const candidats = (filtre) => D.lieux.filter((l) => filtre(l) && !surDossier(l) && !publicPrecis(l)).map((l) => ({ l: l, mo: momentLieu(l, maintenant) })).filter((x) => x.mo);
    const ouvertDabord = (liste) => liste.filter((x) => x.mo.ouvert).sort(proche)[0];
    const bientot = (liste, max) => liste.filter((x) => !x.mo.ouvert && x.mo.dans <= max).sort((a, b) => a.mo.dans - b.mo.dans)[0];
    const carteLieu = (type, eti, ic, cle, x, heure) => ({ type: type, eti: eti, icone: ic, texte: t(cle, { nom: x.l.nom, h: formatHeure(heure) }), lien: "#lieu-" + x.l.id, action: t("voirFiche") });

    const dormir = candidats((l) => dansCat(l, "dormir"));
    const dOuvert = ouvertDabord(dormir);
    const dSoir = bientot(dormir, 600);
    if (dOuvert) infos.push(carteLieu("dormir", t("imEtiMaintenant"), "i-lune", "im_dormirOuvert", dOuvert, dOuvert.mo.fin));
    else if (dSoir) infos.push(carteLieu("dormir", t("imEtiSoir"), "i-lune", "im_dormirSoir", dSoir, dSoir.mo.debut));

    const manger = candidats((l) => dansCat(l, "manger"));
    const mOuvert = ouvertDabord(manger);
    const mBientot = bientot(manger, 180);
    if (mOuvert) infos.push(carteLieu("manger", t("imEtiMaintenant"), "i-bol", "im_mangerOuvert", mOuvert, mOuvert.mo.fin));
    else if (mBientot) infos.push(carteLieu("manger", t("imEtiBientot"), "i-bol", "im_mangerBientot", mBientot, mBientot.mo.debut));

    const laver = nbOuverts(D.lieux.filter((l) => dansCat(l, "hygiene")), maintenant);
    if (laver) infos.push({ type: "laver", eti: t("imEtiMaintenant"), icone: "i-goutte", texte: t(laver === 1 ? "im_laver1" : "im_laver", { n: laver }), lien: "#cat-hygiene", action: t("voirLieux") });

    const femmes = ouvertDabord(candidats((l) => { const f = pourFemmes(l); return f && f.niveau !== "specialise"; }));
    if (femmes) infos.push(carteLieu("femmes", t("femmesTitre"), "i-coeur", "im_femmes", femmes, femmes.mo.fin));

    // La nuit : combien de lieux restent ouverts
    if (h >= 21 || h < 7) {
      const n = nbOuverts(D.lieux, maintenant);
      if (n) infos.push({ type: "nuit", eti: t("imEtiSoir"), icone: "i-lune", texte: t("im_nuit", { n: n }), lien: "#proche", action: t("voirLieux") });
    }

    // Réouvertures dans les 7 jours (par ex. les Restos du Cœur à la campagne d'hiver)
    const dans7 = isoJour(new Date(maintenant.getTime() + 7 * 864e5));
    const rouvrent = D.lieux.filter((l) => l.fermeTemp && l.fermeTemp.jusqu && fermeEnCeMoment(l) && l.fermeTemp.jusqu < dans7)
      .sort((a, b) => (a.fermeTemp.jusqu < b.fermeTemp.jusqu ? -1 : 1));
    if (rouvrent.length) {
      const premier = rouvrent[0];
      const memes = rouvrent.filter((l) => l.fermeTemp.jusqu === premier.fermeTemp.jusqu && (l.structure || l.nom) === (premier.structure || premier.nom));
      const lendemain = new Date(premier.fermeTemp.jusqu + "T12:00:00");
      lendemain.setDate(lendemain.getDate() + 1);
      infos.push({
        type: "rouvre",
        eti: t("imEtiBientot"),
        icone: "i-check",
        texte: t("im_rouvre", { nom: memes.length > 1 && premier.structure ? premier.structure : premier.nom, date: formatJour(lendemain) }),
        lien: memes.length > 1 ? "#cat-" + premier.cat : "#lieu-" + premier.id,
        action: memes.length > 1 ? t("voirLieux") : t("voirFiche")
      });
    }
    return infos;
  }

  function isoJour(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function formatJour(d) {
    try {
      return new Intl.DateTimeFormat(LOCALES[etat.langue], { weekday: "long", day: "numeric", month: "long" }).format(d);
    } catch (e) {
      return isoJour(d);
    }
  }

  function htmlMoment(maintenant) {
    const infos = infosDuMoment(maintenant);
    if (!infos.length) return "";
    const n = infos.length;
    const cartes = infos.map((x, i) => {
      const dedans =
        '<span class="moment-haut"><span class="moment-ic">' + icone(x.icone) + '</span><span class="moment-eti">' + esc(x.eti) + "</span></span>" +
        '<span class="moment-txt">' + esc(x.texte) + "</span>" +
        (x.lien ? (/^tel:/.test(x.lien)
          ? '<span class="moment-action moment-action--appel">' + icone("i-tel") + esc(x.action) + "</span>" // « Appeler » toujours vert
          : '<span class="moment-action">' + esc(x.action) + icone("i-chevron", "chevron") + "</span>") : "");
      return (
        '<li class="moment-carte moment--' + x.type + '" aria-roledescription="info" aria-label="' + esc(t("im_numero", { i: i + 1, n: n })) + '">' +
        (x.lien ? '<a class="moment-lien" href="' + esc(x.lien) + '">' + dedans + "</a>" : '<div class="moment-lien">' + dedans + "</div>") +
        "</li>"
      );
    }).join("");
    return (
      '<section class="moment" aria-roledescription="carrousel" aria-labelledby="h-moment">' +
      '<div class="section-tete"><h2 id="h-moment">' + esc(t("enCeMoment")) + "</h2>" +
      (n > 1 ? '<button type="button" class="moment-pause" data-action="moment-pause" aria-pressed="' + etat.momentPause + '" aria-label="' + esc(t(etat.momentPause ? "imReprendre" : "imPause")) + '">' + icone(etat.momentPause ? "i-lecture" : "i-pause") + "</button>" : "") +
      "</div>" +
      '<ul class="moment-piste">' + cartes + "</ul>" +
      (n > 1 ? '<div class="moment-barres" aria-hidden="true">' + infos.map(() => "<span><i></i></span>").join("") + "</div>" : "") +
      "</section>"
    );
  }

  // Défilement des cartes « En ce moment » : la barre de la carte en cours se remplit, puis carte suivante
  function animerMoment() {
    const boite = document.querySelector("#vue .moment");
    if (!boite) return;
    const piste = boite.querySelector(".moment-piste");
    const cartes = Array.from(piste.children);
    const barres = Array.from(boite.querySelectorAll(".moment-barres > span"));
    if (cartes.length < 2) return;
    const calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let courant = 0;
    let retenu = false;
    let attente = null;

    const decalage = (carte) => {
      const p = piste.getBoundingClientRect();
      const r = carte.getBoundingClientRect();
      const marge = parseFloat(getComputedStyle(piste).paddingInlineStart) || 0;
      return getComputedStyle(piste).direction === "rtl" ? r.right - (p.right - marge) : r.left - (p.left + marge);
    };
    const montrer = (i) => {
      courant = i;
      etat.momentIndex = i;
      barres.forEach((b, k) => {
        b.className = k < i ? "passe" : k === i ? "actif" : "";
        // relancer l'animation de la barre en cours
        const trait = b.firstElementChild;
        trait.style.animation = "none";
        void trait.offsetWidth;
        trait.style.animation = "";
      });
      boite.classList.toggle("en-pause", calme || retenu || etat.momentPause);
    };
    const aller = (i) => {
      piste.scrollBy({ left: decalage(cartes[i]), behavior: calme ? "auto" : "smooth" });
      montrer(i);
    };
    const retenir = (oui) => {
      retenu = oui;
      boite.classList.toggle("en-pause", calme || retenu || etat.momentPause);
    };

    // Quand la barre est pleine : carte suivante (la première après la dernière)
    barres.forEach((b, k) => b.firstElementChild.addEventListener("animationend", () => {
      if (k === courant && document.body.contains(piste)) aller((courant + 1) % cartes.length);
    }));
    // Glisser du doigt : la carte la plus proche du bord devient la carte en cours
    piste.addEventListener("scroll", () => {
      clearTimeout(attente);
      attente = setTimeout(() => {
        let mieux = 0;
        cartes.forEach((c, k) => { if (Math.abs(decalage(c)) < Math.abs(decalage(cartes[mieux]))) mieux = k; });
        if (mieux !== courant) montrer(mieux);
      }, 120);
    }, { passive: true });
    piste.addEventListener("pointerdown", () => retenir(true));
    piste.addEventListener("pointerup", () => setTimeout(() => retenir(false), 2500));
    piste.addEventListener("mouseenter", () => retenir(true));
    piste.addEventListener("mouseleave", () => retenir(false));
    boite.addEventListener("focusin", () => retenir(true));
    boite.addEventListener("focusout", () => retenir(false));
    const depart = Math.min(etat.momentIndex, cartes.length - 1);
    if (depart) piste.scrollBy({ left: decalage(cartes[depart]), behavior: "auto" });
    montrer(depart);
  }

  /* ---------- Installer l'appli ---------- */
  function estAndroid() {
    return /android/i.test(navigator.userAgent);
  }

  // Les étapes dans l'ordre, avec le dessin du bouton à toucher. « Ouvrez dans Safari / Chrome » : seulement si on n'y est pas.
  function etapesInstallation(android) {
    const ua = navigator.userAgent;
    const etapes = android
      ? [["instAnd2", "i-points-v"], ["instAnd3", "i-installer"], ["instAnd4", "i-check"]]
      : [["instIos2", "i-partage-ios"], ["instIos3", "i-ajouter"], ["instIos4", "i-check"]];
    // iPhone, Safari 26 et suivants : « Partager » est rangé derrière les trois barres, à côté de l'adresse
    const safari = estIOS() && /Version\/(\d+)/.exec(ua);
    if (!android && !(safari && (safari[1] < 26 || !/iphone/i.test(ua)))) etapes.unshift(["instIosPoints", "i-barres"]);
    if (android ? !estAndroid() || !/Chrome\//.test(ua) || /; wv\)|SamsungBrowser|EdgA|OPR\//.test(ua) : !safari) etapes.unshift([android ? "instAnd1" : "instIos1", null]);
    return '<ol class="etapes-install">' + etapes.map((x, i) =>
      '<li><span class="etape-n">' + (i + 1) + "</span><span>" + esc(t(x[0])) + "</span>" + (x[1] ? '<span class="etape-ic">' + icone(x[1]) + "</span>" : "") + "</li>").join("") + "</ol>";
  }

  // Page « Installer l'appli » : le bouton direct si le navigateur le propose, sinon les étapes en images
  function vueInstaller() {
    const bloc = (android) => '<section class="carte bloc"><h2>' + esc(t(android ? "instAndroid" : "instIphone")) + "</h2>" + etapesInstallation(android) + "</section>";
    return (
      bandeauPage({ titre: t("installerTitre"), icone: "i-installer", sous: t("instPourquoi") }) +
      '<div class="feuille feuille--etroite">' +
      (estInstallee() ? '<p class="carte texte ok">' + icone("i-check") + esc(t("installee")) + "</p>" : "") +
      (!estInstallee() && etat.installation ? '<section class="carte bloc"><p>' + esc(t("instUnGeste")) + '</p><button type="button" class="bouton bouton--nuit bouton--large" data-action="installer">' + icone("i-installer") + esc(t("installerCourt")) + "</button></section>" : "") +
      bloc(estAndroid()) + bloc(!estAndroid()) +
      "</div>"
    );
  }

  /* ---------- Qui sommes-nous ? Le projet, JUNIA, les partenaires (data/partenaires.js) ---------- */
  function vueQui() {
    const partenaires = window.PALADINES_PARTENAIRES || [];
    const unPartenaire = (p) => {
      const dedans = (p.logo ? '<img src="' + esc(p.logo) + '" alt="" loading="lazy">' : "") + "<strong>" + esc(p.nom) + "</strong>" + (p.role ? "<small>" + esc(p.role) + "</small>" : "");
      return "<li>" + (p.lien ? '<a href="' + esc(p.lien) + '" target="_blank" rel="noopener noreferrer">' + dedans + "</a>" : "<div>" + dedans + "</div>") + "</li>";
    };
    return (
      bandeauPage({ titre: t("quiTitre"), sous: t("quiSous"), apres: '<img class="junia-bandeau" src="img/junia-blanc.png" alt="' + esc(t("juniaAlt")) + '">' }) +
      '<div class="feuille feuille--etroite">' +
      '<section class="carte texte qui"><p>' + esc(t("quiTexte1")) + "</p><p>" + esc(t("quiTexte2")) + "</p></section>" +
      '<h2 class="titre-section">' + esc(t("quiValeursTitre")) + "</h2>" +
      '<ul class="carte valeurs">' +
      [["i-bouclier", "quiV1"], ["i-position", "quiV2"], ["i-check", "quiV3"]].map((v) => '<li><span class="ligne-ic">' + icone(v[0]) + "</span><span>" + esc(t(v[1])) + "</span></li>").join("") +
      "</ul>" +
      '<h2 class="titre-section">' + esc(t("partenairesTitre")) + "</h2>" +
      (partenaires.length ? '<ul class="partenaires">' + partenaires.map(unPartenaire).join("") + "</ul>" : '<p class="carte texte">' + esc(t("partenairesVide")) + "</p>") +
      '<a class="carte lien-ligne" href="#signaler">' + icone("i-drapeau") + "<span>" + esc(t("partenairesContact")) + "</span>" + icone("i-chevron", "chevron") + "</a>" +
      // Page de présentation en texte simple (a-propos.html, en français) : lue par Google, facile à partager
      '<a class="carte lien-ligne" href="/a-propos">' + icone("i-info") + "<span>" + esc(t("presentationLien")) + "</span>" + icone("i-chevron", "chevron") + "</a>" +
      "</div>"
    );
  }

  // Sur téléphone, dans le navigateur seulement. Une fois installée (Android le dit), plus rien, sauf si le navigateur la repropose.
  function installationUtile() {
    return (estIOS() || estAndroid()) && !estInstallee() && !dansUnCadre() && (!!etat.installation || !stock.lire("appliInstallee", false));
  }

  // Tout en haut de l'accueil
  function htmlBandeauInstallation() {
    if (!installationUtile()) return "";
    return '<button type="button" class="installer-haut" data-action="' + (etat.installation ? "installer" : "avis-installer") + '">' +
      icone("i-installer") + "<span>" + esc(t("installerTitre")) + "</span>" + icone("i-chevron", "chevron") + "</button>";
  }

  // La notification avec le mode d'emploi : à l'arrivée sur le site, ou en touchant le bandeau de l'accueil
  function majAvisInstaller() {
    const a = document.getElementById("avis-installer");
    if (vueCourante().vue !== "accueil" || !installationUtile()) etat.avisInstaller = false;
    const ouvrir = a.hidden && etat.avisInstaller;
    a.hidden = !etat.avisInstaller;
    // Pendant le message, la page derrière est floue et ne répond plus
    document.getElementById("vue").inert = document.querySelector(".onglets").inert = !a.hidden;
    a.innerHTML = a.hidden ? "" :
      '<div class="avis-carte"><button type="button" class="pl-fermer" data-action="avis-fermer" aria-label="' + esc(t("fermer")) + '">' + SVG_FERMER + "</button>" +
      '<img src="icons/icon-180.png" alt="" width="64" height="64">' +
      '<h2 id="h-avis-installer">' + esc(t("installerTitre")) + "</h2><p>" + esc(t("installerBandeau")) + "</p>" +
      (etat.installation
        ? '<button type="button" class="bouton bouton--nuit bouton--large" data-action="installer">' + icone("i-installer") + esc(t("installerCourt")) + "</button>"
        : etapesInstallation(estAndroid())) +
      '<button type="button" class="bouton bouton--gris bouton--large" data-action="avis-fermer">' + esc(t("installerPlusTard")) + "</button></div>";
    if (ouvrir) a.focus({ preventScroll: true });
  }

  // Fermée : elle ne revient pas toute seule avant 7 jours (le bandeau de l'accueil reste)
  function fermerAvisInstaller() {
    stock.ecrire("avisInstallerLe", Date.now());
    etat.avisInstaller = false;
    majAvisInstaller();
  }

  /* ---------- Listes de lieux ---------- */
  // Position bloquée : où la rallumer, selon le téléphone
  function etapesPosition() {
    return estIOS() ? t("posIphone") : estAndroid() ? t("posAndroid") : "";
  }

  function htmlFiltres(o) {
    const p = etat.position;
    const actif = !!(p && etat.triDistance);
    const nbAutres = CRITERES.filter((f) => etat.filtres.has(f)).length;
    let msg = "";
    if (etat.positionMessage === "positionEnCours") msg = t("positionEnCours");
    else if (etat.positionMessage === "gpsGarde" && p) msg = t("gpsGarde", { nom: p.nom || t("positionAffiche") });
    else if (etat.positionMessage) msg = t(etat.positionMessage) + (etat.positionMessage === "gpsRefuse" ? " " + etapesPosition() : "");
    else if (actif) msg = p.source === "gps" ? t("positionOk") + " " + t("positionPrive") : t("positionQR", { nom: p.nom || t("positionAffiche") });
    return (
      '<div class="puces">' +
      '<button type="button" class="puce" data-action="proche" aria-pressed="' + actif + '">' + icone("i-position") + esc(t("presDeMoi")) + "</button>" +
      (o.ouvert ? '<button type="button" class="puce" data-action="filtre" data-filtre="ouvert" aria-pressed="' + etat.filtres.has("ouvert") + '">' + esc(t("f_ouvert")) + "</button>" : "") +
      '<button type="button" class="puce" data-action="filtres" aria-expanded="' + etat.filtresOuverts + '" aria-controls="filtres-plus">' + icone("i-reglages") + esc(t("filtres")) +
      '<span class="nb-filtres">' + (nbAutres ? " " + nbAutres : "") + "</span></button>" +
      "</div>" +
      (msg ? '<p class="position-msg" role="status">' + esc(msg) + "</p>" : "")
    );
  }

  function htmlFiltresPlus() {
    return (
      '<div id="filtres-plus" class="filtres-plus carte"' + (etat.filtresOuverts ? "" : " hidden") + ' role="group" aria-label="' + esc(t("filtres")) + '">' +
      CRITERES.map((f) => '<button type="button" class="puce puce--claire" data-action="filtre" data-filtre="' + f + '" aria-pressed="' + etat.filtres.has(f) + '">' + esc(t("f_" + f)) + "</button>").join("") +
      "</div>"
    );
  }

  function quiPeutVenir(l) {
    return codes(l, 0).map(nomPublic).join(" · ");
  }

  function htmlLigne(x, avecCat, avecFemmes) {
    const l = x.l;
    const cat = categorie(l.cat);
    const f = avecFemmes ? pourFemmes(l) : null;
    return (
      '<li class="ligne"><a class="ligne-lien" href="#lieu-' + l.id + '">' +
      '<span class="ligne-ic"' + styleCouleur(couleurCat(l.cat)) + ">" + icone(cat.icone) + "</span>" +
      '<span class="ligne-corps">' +
      (avecCat ? '<span class="ligne-cat">' + esc(t("cat_" + l.cat)) + "</span>" : "") +
      '<span class="ligne-nom">' + esc(l.nom) + "</span>" + badgeFemmes(l) +
      (f && f.texte && etat.langue === "fr" ? '<span class="ligne-femmes">' + esc(f.texte) + "</span>" : publicPrecis(l) ? '<span class="ligne-femmes">' + esc(quiPeutVenir(l)) + "</span>" : "") +
      '<span class="ligne-meta"><span class="statut statut--' + x.s.classe + '">' + esc(x.s.texte) + "</span>" +
      (x.d !== null ? '<span class="ligne-dist" dir="ltr">' + esc(distanceCourte(x.d)) + "</span>" : "") +
      "</span></span>" + icone("i-chevron", "chevron") + "</a>" +
      (l.tel ? '<a class="ligne-appel" href="' + telLien(l.tel) + '" aria-label="' + esc(t("appeler") + " " + l.nom) + '">' + icone("i-tel") + "</a>" : "") +
      "</li>"
    );
  }

  function htmlListe(prepares, avecCat, avecFemmes) {
    if (!prepares.length) return '<p class="vide">' + esc(t("aucun")) + "</p>";
    return (
      '<p class="compte">' + esc(prepares.length === 1 ? t("nbLieu1") : t("nbLieux", { n: prepares.length })) + " · " + esc(t("aConfirmer")) + "</p>" +
      '<ul class="liste">' + prepares.map((x) => htmlLigne(x, avecCat, avecFemmes)).join("") + "</ul>"
    );
  }

  // Une page de liste : bandeau avec les filtres, puis les lieux (et la carte à droite sur ordinateur)
  function pageListe(o) {
    return (
      bandeauPage({ titre: o.titre, sous: o.sous, icone: o.icone, iconeClasse: o.iconeClasse, retour: o.retour, apres: (o.avantFiltres || "") + htmlFiltres({ ouvert: !o.forcerOuvert }) }) +
      '<div class="feuille">' +
      colonnes(htmlFiltresPlus() + (o.avant || "") + '<div id="resultats">' + htmlListe(preparer(o.lieux, o.forcerOuvert), o.avecCat, o.avecFemmes) + "</div>" + (o.apres || "")) +
      "</div>"
    );
  }

  function lienToilettes() {
    return '<a class="carte lien-ligne" href="#carte-toilettes">' + icone("i-wc") + "<span>" + esc(t("eq_voirCarte")) + "</span>" + icone("i-chevron", "chevron") + "</a>";
  }

  function vueCategorie(id) {
    const c = categorie(id);
    if (!c) return vueAccueil();
    const numero = (n) => '<a class="bouton bouton--vert" href="' + telLien(n) + '">' + icone("i-tel") + esc(t("appeler")) + ' <span dir="ltr">' + n + "</span></a>";
    const boutons = id === "dormir" ? numero("115") : id === "ecoute"
      ? numero("17") + numero("3919") + '<a class="bouton bouton--nuit" href="' + esc("sms:114?&body=" + encodeURIComponent(t("aideSmsTexte"))) + '">' + icone("i-sms") + 'SMS <span dir="ltr">114</span></a>'
      : "";
    const rappel = boutons ? '<div class="carte rappel-appels"><p>' + esc(t("rappel_" + id)) + '</p><div class="boutons">' + boutons + "</div></div>" : "";
    const eq = id === "hygiene" ? lienToilettes() : "";
    return pageListe({ titre: t("cat_" + id), sous: t("catd_" + id), icone: c.icone, lieux: D.lieux.filter((l) => dansCat(l, id)), avant: rappel + eq });
  }

  // Une grande catégorie de plusieurs besoins (S’équiper ; Recharger, se connecter) ou toutes les catégories
  function vueRubrique(id) {
    const f = id === "toutes" ? { id: "toutes", icone: "i-grille", cats: D.categories.map((c) => c.id) } : famille(id);
    if (!f) return vueAccueil();
    if (f.cats.length === 1) return vueCategorie(f.cats[0]); // une famille d'un seul besoin : sa page
    const raccourcis = '<nav class="puces puces--sous" aria-label="' + esc(t("jeCherche")) + '">' +
      f.cats.map((c) => '<a class="puce" href="#cat-' + c + '">' + icone(categorie(c).icone) + esc(t("cat_" + c)) + "</a>").join("") + "</nav>";
    return pageListe({
      titre: id === "toutes" ? t("fam_toutes") : nomFamille(f),
      sous: t("famd_" + f.id),
      icone: f.icone,
      lieux: id === "toutes" ? D.lieux : D.lieux.filter((l) => dansFamille(l, f)),
      avecCat: true,
      avantFiltres: id === "toutes" ? "" : raccourcis
    });
  }

  function vueProche() {
    // Demander la position une seule fois, au moment où la personne en a besoin
    if (!etat.gpsDemande && !(etat.position && etat.position.source === "gps")) setTimeout(demanderPosition, 0);
    return pageListe({ titre: t("procheTitre"), sous: t("procheSous"), icone: "i-position", iconeClasse: "page-ic--bleu", lieux: D.lieux, forcerOuvert: true, avecCat: true });
  }

  function vueFavoris() {
    const liste = etat.favoris.map(lieu).filter(Boolean);
    if (!liste.length) {
      return bandeauPage({ titre: t("favorisTitre"), icone: "i-etoile" }) + '<div class="feuille"><p class="vide">' + esc(t("favorisVide")) + "</p></div>";
    }
    return pageListe({ titre: t("favorisTitre"), icone: "i-etoile", lieux: liste, avecCat: true });
  }

  function vuePourVous() {
    const niveaux = ["reserve", "creneau", "specialise"];
    const lieux = (niveau) => D.lieux.filter((l) => { const f = pourFemmes(l); return f && f.niveau === niveau; });
    const protections = D.lieux.filter((l) => l.protections);
    const sommaire = '<nav class="puces puces--sous" aria-label="' + esc(t("pvTitre")) + '">' +
      niveaux.filter((x) => lieux(x).length).map((x) => '<a class="puce" href="#pourvous-' + x + '">' + esc(t("pvCourt_" + x)) + " · " + lieux(x).length + "</a>").join("") +
      '<a class="puce" href="#pourvous-protections">' + esc(t("pvCourt_protections")) + "</a></nav>";
    const groupes = niveaux.map((niveau) => {
      const l = lieux(niveau);
      return l.length ? '<section class="groupe" id="pv-' + niveau + '"><h2 class="titre-section">' + esc(t("pv_" + niveau)) + "</h2>" + htmlListe(preparer(l), true, true) + "</section>" : "";
    }).join("");
    return (
      bandeauPage({ titre: t("pvTitre"), sous: t("pvSous"), icone: "i-coeur", iconeClasse: "page-ic--blanc", apres: sommaire + htmlFiltres({ ouvert: false }) }) +
      '<div class="feuille">' +
      colonnes(
        htmlFiltresPlus() + groupes +
        '<section class="groupe" id="pv-protections"><h2 class="titre-section">' + esc(t("pv_protections")) + "</h2>" +
        '<p class="carte texte">' + esc(t(protections.length ? "pvProtectionsIntro" : "pvProtectionsVide")) + "</p>" +
        (protections.length ? htmlListe(preparer(protections), true, false) : "") + "</section>"
      ) +
      "</div>"
    );
  }

  function htmlResultatsRecherche() {
    if (!etat.recherche.trim()) return '<p class="vide">' + esc(t("rechVide")) + "</p>";
    const mots = motsRecherche(etat.recherche);
    const prepares = preparer(chercher(etat.recherche)).sort((a, b) => pertinence(a.l, mots) - pertinence(b.l, mots));
    // « toilettes », « wc » : les toilettes publiques sont sur la carte, pas dans les listes
    const wc = mots.some((m) => /^toilette/.test(m)) ? lienToilettes() : "";
    if (!prepares.length) return wc || '<p class="vide">' + esc(t("rechAucun")) + "</p>";
    return wc + htmlListe(prepares, true);
  }

  function vueRecherche() {
    const familles = '<section class="groupe"><h2 class="titre-section">' + esc(t("rechOu")) + '</h2><nav class="puces puces--claires">' +
      '<a class="puce" href="#pourvous">' + icone("i-coeur") + esc(t("femmesTitre")) + "</a>" +
      D.familles.map((f) => '<a class="puce" href="' + lienFamille(f) + '">' + icone(f.icone) + esc(nomFamille(f)) + "</a>").join("") + "</nav></section>";
    return (
      bandeauPage({ titre: t("rechBouton"), icone: "i-loupe", apres: htmlRecherche() + htmlFiltres({ ouvert: true }) }) +
      '<div class="feuille">' + colonnes(htmlFiltresPlus() + '<div id="resultats">' + htmlResultatsRecherche() + "</div>" + familles) + "</div>"
    );
  }

  /* ---------- Fiche d'un lieu ---------- */
  /* Sur place et conditions. En français : le texte complet. Dans les autres langues : l'essentiel traduit
   * (data/fiches.js), puis le texte français, replié. En français facile : l'essentiel seulement. */
  function htmlSurPlace(l, femmes) {
    const liste = (cle, prefixe, i, ic) => codes(l, i).length
      ? '<section class="carte bloc"><h2>' + esc(t(cle)) + '</h2><ul class="criteres">' + codes(l, i).map((c) => "<li>" + icone(ic) + esc(t(prefixe + c)) + "</li>").join("") + "</ul></section>"
      : "";
    const traduit = liste("commentVenir", "ac_", 1, "i-info") + liste("surPlace", "se_", 2, "i-check");
    if (allege()) return traduit;
    const services = '<ul class="puces-txt">' + l.services.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
    if (etat.langue === "fr") {
      return '<section class="carte bloc"><h2>' + esc(t("surPlace")) + "</h2>" + services + "</section>" +
        (l.conditions ? '<section class="carte bloc"><h2>' + esc(t("conditions")) + "</h2><p>" + esc(l.conditions) + "</p></section>" : "");
    }
    return traduit +
      '<details class="carte signaler"' + (traduit ? "" : " open") + "><summary>" + icone("i-info") + esc(t("detailsFr")) + icone("i-chevron", "chevron") + "</summary>" +
      '<div class="details-fr" lang="fr" dir="ltr">' + (femmes && femmes.texte ? "<p>" + esc(femmes.texte) + "</p>" : "") + services + (l.conditions ? "<p>" + esc(l.conditions) + "</p>" : "") + "</div></details>";
  }

  function vueLieu(id) {
    const l = lieu(id);
    if (!l) return bandeauPage({ titre: t("introuvable") }) + '<div class="feuille"></div>';
    const cat = categorie(l.cat);
    const maintenant = new Date();
    const s = statut(l, maintenant);
    const fav = etat.favoris.indexOf(l.id) !== -1;
    const aujourdhui = JOURS[maintenant.getDay()];
    const femmes = pourFemmes(l);
    const acces = l.adresseMasquee && l.acces ? lieu(l.acces) : null;
    const allerA = l.adresseMasquee ? (acces && aCoord(acces) ? acces.id : null) : l.adresse || aCoord(l) ? l.id : null;
    const distance = etat.position && aCoord(l) ? distanceM(etat.position, l) : null;

    let horaires;
    if (l.horaires === "24/7") horaires = "<p>" + esc(t("h24")) + "</p>";
    else if (!l.horaires) {
      horaires = "<p>" + esc(t(l.entree ? "entree_" + l.entree : "horairesInconnus")) + "</p>" + (l.horairesTexte ? '<p class="aide">' + esc(t("horairesSource")) + " : " + '<span lang="fr">' + esc(l.horairesTexte) + "</span></p>" : "");
    } else {
      horaires = '<table class="horaires"><tbody>' + SEMAINE.map((j) =>
        "<tr" + (j === aujourdhui ? ' class="auj"' : "") + '><th scope="row">' + esc(t("jours")[j]) + (j === aujourdhui ? " · " + esc(t("aujourdhui")) : "") +
        "</th><td>" + (plages(l, j).length ? plages(l, j).map((x) => esc(formatHeure(x[0]) + " – " + formatHeure(x[1]))).join("<br>") : esc(t("ferme"))) + "</td></tr>"
      ).join("") + "</tbody></table>";
    }

    const criteres = CRITERES.filter((c) => l.criteres && l.criteres[c]);
    const langues = (l.langues || []).map((c) => t("nomsLangues")[c] || c);

    const actions =
      '<div class="fiche-actions">' +
      (allerA ? '<a class="bouton bouton--blanc" href="#guide-' + allerA + '">' + icone("i-itineraire") + esc(t("yAller")) + "</a>" : "") +
      (l.tel ? '<a class="bouton bouton--vert" href="' + telLien(l.tel) + '">' + icone("i-tel") + esc(t("appeler")) + "</a>" : "") +
      "</div>";
    // Garder et Envoyer : en haut à droite, comme dans une barre d'iPhone
    const ronds =
      '<div class="bande-ronds">' +
      '<button type="button" class="rond-verre" data-action="garder" data-id="' + l.id + '" aria-pressed="' + fav + '" aria-label="' + esc(fav ? t("garde") : t("garder")) + '">' + icone(fav ? "i-etoile-pleine" : "i-etoile") + "</button>" +
      '<button type="button" class="rond-verre" data-action="partager" data-id="' + l.id + '" aria-label="' + esc(t("partager")) + '">' + icone("i-partager") + "</button>" +
      "</div>";

    const adresse =
      '<div class="carte infos-lieu">' +
      (l.adresseMasquee
        ? '<div class="info">' + icone("i-bouclier") + "<span>" + esc(t("adresseMasquee")) +
          (acces ? '<br><span class="aide">' + esc(t("ouDemander")) + ' <a href="#lieu-' + acces.id + '">' + esc(acces.nom) + "</a></span>" : "") + "</span></div>"
        : !l.adresse
        ? '<div class="info">' + icone("i-tel") + "<span>" + esc(t("sansAdresse")) + "</span></div>"
        : '<div class="info">' + icone("i-carte") + '<span><span class="adresse-txt" dir="ltr">' + esc(l.adresse) + "</span>" +
          (distance !== null ? '<br><span class="aide">' + esc(formatDistance(distance)) + "</span>" : "") + "</span>" +
          '<button type="button" class="bouton-mini" data-action="copier" data-texte="' + esc(l.adresse) + '">' + esc(t("copier")) + "</button></div>") +
      (l.tel ? '<div class="info">' + icone("i-tel") + '<a class="lien-tel" dir="ltr" href="' + telLien(l.tel) + '">' + esc(l.tel) + "</a></div>" : "") +
      "</div>";

    return (
      bandeau(
        '<div class="bande-haut">' + retour() + ronds + "</div>" +
        '<p class="fiche-cat">' + esc(t("cat_" + l.cat)) + (allege() ? "" : " · " + esc(t("fictif"))) + "</p>" +
        '<h1 class="fiche-nom">' + esc(l.nom) + "</h1>" +
        '<p class="pastille-statut statut--' + s.classe + '"><i aria-hidden="true"></i>' + esc(s.texte) + "</p>" +
        (codes(l, 0).length ? '<p class="fiche-qui"><span>' + esc(t("quiPeut")) + "</span> " + esc(quiPeutVenir(l)) + "</p>" : "") +
        actions,
        "bande--page bande--fiche"
      ) +
      '<div class="feuille">' +
      colonnes(
        (fermeEnCeMoment(l) && l.fermeTemp.texte ? '<p class="carte note note--ferme">' + icone("i-alerte") + '<span lang="fr">' + esc(l.fermeTemp.texte) + "</span></p>" : "") +
        (placesDuJour(l) ? '<p class="carte note">' + icone("i-lit") + "<span>" + esc(t("placesLibres", { n: l.places.n })) + "</span></p>" : "") +
        (l.noteEquipe ? '<p class="carte note">' + icone("i-info") + "<span><strong>" + esc(t("noteEquipe")) + '</strong> <span lang="fr">' + esc(l.noteEquipe) + "</span></span></p>" : "") +
        adresse +
        (allege() ? '<section class="carte bloc"><h2>' + esc(t("horaires")) + "</h2>" + horaires + "</section>" + htmlSurPlace(l) : "") +
        (allege() ? "" :
        (femmes && femmes.texte && etat.langue === "fr" ? '<section class="carte bloc-femmes"><h2>' + icone("i-coeur") + esc(t("encartFemmes")) + "</h2>" + badgeFemmes(l) + "<p>" + esc(femmes.texte) + "</p></section>" : "") +
        '<section class="carte bloc"><h2>' + esc(t("horaires")) + "</h2>" + horaires + "</section>" +
        htmlSurPlace(l, femmes) +
        htmlArretsLieu(l) +
        (criteres.length ? '<section class="carte bloc"><h2>' + esc(t("bonASavoir")) + '</h2><ul class="criteres">' + criteres.map((c) => "<li>" + icone("i-check") + esc(t("f_" + c)) + "</li>").join("") + "</ul></section>" : "") +
        (langues.length ? '<section class="carte bloc"><h2>' + esc(t("languesParlees")) + "</h2><p>" + esc(langues.join(", ")) + "</p></section>" : "") +
        htmlAvis(l) +
        '<details class="carte signaler"><summary>' + icone("i-drapeau") + esc(t("signaler")) + icone("i-chevron", "chevron") + "</summary>" +
        htmlFormSignaler(l.id, ["ferme", "horaires", "adresse", "accueil", "autre"]) + "</details>" +
        '<div class="note-bas note-bas--gauche"><p>' + esc(t("verifie", { date: formatDate(l.verifie) })) + " " + esc(t("appelerAvant")) + "</p>" +
        (l.sources && l.sources.length ? "<p>" + esc(t("sources")) + " : " + l.sources.map((u) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(hote(u)) + "</a>").join(", ") + "</p>" : "") +
        "</div>")
      ) +
      "</div>"
    );
  }

  function htmlAvis(l) {
    if (avisDonne(l.id)) return '<section class="carte avis"><p class="ok">' + icone("i-check") + esc(t("avisMerci")) + "</p></section>";
    return (
      '<section class="carte avis"><h2>' + esc(t("avisQuestion")) + "</h2>" +
      '<div class="boutons">' +
      '<button type="button" class="bouton bouton--gris" data-action="avis" data-id="' + l.id + '" data-valeur="oui">👍 ' + esc(t("avisOui")) + "</button>" +
      '<button type="button" class="bouton bouton--gris" data-action="avis" data-id="' + l.id + '" data-valeur="non">👎 ' + esc(t("avisNon")) + "</button>" +
      "</div></section>"
    );
  }

  /* Formulaire « Signaler » : sur chaque fiche (lieu) ou pour toute l'appli (lieu vide) */
  function htmlFormSignaler(idLieu, raisons) {
    return (
      '<form class="form-signaler" data-lieu="' + esc(idLieu) + '"><fieldset><legend>' + esc(t("signalerQuoi")) + "</legend>" +
      raisons.map((r, i) => '<label class="choix-ligne"><input type="radio" name="raison" value="' + r + '"' + (i === 0 ? " required" : "") + "> " + esc(t("sig_" + r)) + "</label>").join("") +
      '<label class="champ"><span>' + esc(t("signalerPrecisez")) + '</span><textarea name="message" rows="3" maxlength="500"></textarea></label>' +
      '<p class="aide">' + esc(t("signalerAnonyme")) + "</p>" +
      // Champ piège invisible : seuls les robots le remplissent
      '<input type="text" name="site" class="piege" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '</fieldset><button type="submit" class="bouton bouton--nuit">' + esc(t("envoyer")) + "</button>" +
      '<p class="merci" role="status" hidden></p></form>'
    );
  }

  function vueSignaler() {
    return (
      bandeauPage({ titre: t("signalerProbleme"), sous: t("signalerIntro"), icone: "i-drapeau" }) +
      '<div class="feuille feuille--etroite"><div class="carte signaler signaler--page">' + htmlFormSignaler("", ["manque", "bug", "traduction", "autre"]) + "</div></div>"
    );
  }

  /* ---------- Urgences et « Je ne me sens pas en sécurité » ---------- */
  function vueUrgences() {
    return (
      bandeauPage({
        marque: true,
        titre: t("navUrgences"),
        sous: t("urgIntro"),
        apres: '<a class="bouton-securite" href="#aide">' + icone("i-bouclier") + "<span>" + esc(t("aideBouton")) + "</span>" + icone("i-chevron", "chevron") + "</a>"
      }) +
      '<div class="feuille feuille--etroite">' +
      '<ul class="urgences">' + D.urgences.map((u) =>
        '<li class="carte urgence' + (u.couleur === "urgent" ? " urgence--forte" : "") + '">' +
        '<a class="urgence-num" dir="ltr" href="' + telLien(u.num) + '">' + u.num + "</a>" +
        '<p class="urgence-txt">' + esc(t("urg_" + u.id)) + "</p>" +
        '<span class="urgence-actions">' +
        (u.sms ? '<a class="rond-action rond-action--gris" href="sms:' + u.num + '" aria-label="' + esc(t("envoyerSms") + " " + u.num) + '">' + icone("i-sms") + "</a>" : "") +
        '<a class="rond-action" href="' + telLien(u.num) + '" aria-label="' + esc(t("appeler") + " " + u.num) + '">' + icone("i-tel") + "</a></span></li>"
      ).join("") + "</ul>" +
      '<p class="carte rappel">' + icone("i-info") + "<span>" + esc(t("urgEnLigne")) + "</span></p>" +
      "</div>"
    );
  }

  function vueAide() {
    const surs = lieuxSursProches(3);
    const sms = "sms:114?&body=" + encodeURIComponent(t("aideSmsTexte"));
    return (
      bandeauPage({ titre: t("aideTitre"), sous: t("aideIntro"), icone: "i-bouclier", iconeClasse: "page-ic--rouge", retour: t("navUrgences") }) +
      '<div class="feuille feuille--etroite"><ol class="etapes">' +
      '<li class="carte etape"><h2>' + esc(t("aideDanger")) + "</h2>" +
      '<a class="bouton bouton--vert bouton--large" href="' + telLien("17") + '">' + icone("i-tel") + esc(t("aideAppeler17")) + "</a></li>" +
      '<li class="carte etape"><h2>' + esc(t("aideParler")) + "</h2><p>" + esc(t("aideSmsExplique")) + "</p>" +
      '<a class="bouton bouton--nuit bouton--large" href="' + esc(sms) + '">' + icone("i-sms") + esc(t("aideSms114")) + "</a></li>" +
      '<li class="carte etape"><h2>' + esc(t("aideLieuSur")) + "</h2><p>" + esc(t("aideLieuSurExplique")) + "</p>" +
      (surs.length
        ? '<ul class="surs">' + surs.map((x) =>
            '<li><span class="ligne-ic">' + icone(ICONE_EQ[x.type]) + '</span><span class="surs-txt"><strong>' + esc(x.nom) + "</strong>" +
            "<small>" + esc(t("eq_" + x.type)) + '<br><span class="adresse-txt" dir="ltr">' + esc(x.adresse) + "</span>" + (etat.position ? ' · <span dir="ltr">' + esc(distanceCourte(distanceM(etat.position, x))) + "</span>" : "") + "</small></span>" +
            '<a class="bouton bouton--bleu bouton--petit" href="#guide-' + x.id + '">' + icone("i-itineraire") + esc(t("yAller")) + "</a></li>"
          ).join("") + "</ul>"
        : "") +
      (etat.position ? "" : '<button type="button" class="bouton bouton--gris" data-action="proche-aide">' + icone("i-position") + esc(t("aidePlusProche")) + "</button>") +
      "</li>" +
      '<li class="carte etape"><h2>' + esc(t("aideCommerce")) + "</h2><p>" + esc(t("aideCommerceExplique")) + "</p>" +
      '<a class="bouton bouton--vert" href="' + telLien("3237") + '">' + icone("i-tel") + esc(t("aidePharmacie")) + ' <span dir="ltr">3237</span></a>' +
      '<p class="aide">' + esc(t("pharmaPrix")) + ' <a href="https://www.3237.fr" target="_blank" rel="noopener noreferrer" dir="ltr">3237.fr</a></p></li>' +
      '<li class="carte etape"><h2>' + esc(t("aideEcoute")) + "</h2><p>" + esc(t("urg_3919")) + "</p>" +
      '<a class="bouton bouton--vert" href="' + telLien("3919") + '">' + icone("i-tel") + esc(t("appeler")) + ' <span dir="ltr">3919</span></a></li>' +
      "</ol></div>"
    );
  }

  /* ---------- « Aidez-moi à trouver » (#trouver) ----------
   * Un assistant sans intelligence artificielle : trois questions, ou une phrase où l'appli reconnaît des mots.
   * Tout se passe sur le téléphone : rien n'est envoyé ni gardé (les réponses partent à la fermeture de l'appli).
   */
  const TROUVER_BESOINS = ["manger", "dormir", "hygiene", "sante", "ecoute", "accueil", "vetements", "droits", "recharge"];

  // Débuts de mots reconnus, toutes langues mélangées, sans accents. Le premier besoin trouvé gagne : le danger d'abord.
  const TROUVER_MOTS = {
    suicide: "suicid|me tuer|en finir|envie de mourir|veux mourir|plus envie de vivre|kill myself|want to die|suizid|matarme|quiero morir|uccidermi|voglio morire|ma omor|vreau sa mor|вбити себе|хочу померти|انتحار|اريد ان اموت|أريد أن أموت|خودکشی|ځان وژن",
    medical: "saigne|respire pas|respire mal|overdose|inconscien|accouche|infarctus|bleeding|can't breathe|unconscious|sangrando|no respira|no puedo respirar|sanguin|non respir|sanger|nu pot respira|кровотеч|не можу дихати|نزيف|لا استطيع التنفس|خونریزی|وينه بهيږي",
    ecoute: "страшно|кривд|ፈሪህ|ፈሪሀ|ይጎድኣ|ዝጎድኣ|peur|fait du mal|font du mal|hurts me|hurting me|frapp|battue|bat |me bat|violen|viol|agress|menac|harcel|mari me|danger|insecurite|afraid|scared|hit me|hits me|beat|rape|abuse|threat|miedo|me pega|golpea|agred|paura|picchia|stupr|frica|ma bate|lovit|боюсь|насил|б'є|бʼє|خائف|خوف|عنف|يضرب|اغتصاب|میترس|ترس|خشونت|ویره|وېر|تاوتریخ|ፍርሒ|ዓመጽ",
    manger: "faim|kebab|sandwich|pizza|ጠም|resto|mange|repas|nourriture|bouffe|soupe|petit dej|colis|hungry|food|eat|meal|hambre|comer|comida|fame|mangiare|cibo|foame|mananc|mancare|голод|їсти|їжа|поїсти|جوع|جائع|اكل|أكل|طعام|گرسنه|غذا|نان|وږی|وږې|ډوډۍ|خواړه|ጥሜት|መግቢ|ምብላዕ",
    dormir: "sa dorm|ዝድቅስ|ክድቅስ|dormir|dors|dormi|coucher|hebergement|logement|abri|nuit|toit|lit |a la rue|dehors|sleep|shelter|bed|homeless|tonight|alojamiento|refugio|techo|dormire|alloggio|letto|cazare|adapost|спати|ночув|ночліг|житло|نوم|انام|أنام|مأوى|ماوى|خواب|سرپناه|ویده|ምድቃስ|መዕቆቢ",
    hygiene: "ستحم|بشوی|ومینځ|مينځ|ክሕጸብ|ሕጸብ|douche|laver|toilette|hygiene|savon|regles|serviette|tampon|lessive|laverie|linge|shower|wash|period|pads|laundry|ducha|lavar|asearme|doccia|lavarmi|lavare|dus |spal|душ|помити|прати|استحم|حمام|دوش|شستشو|تشناب|مینځل|ምሕጻብ",
    sante: "ሓሚመ|ተጎዲአ|malade|mal au|mal a |medecin|docteur|soign|sante|hopital|blesse|enceinte|medicament|grossesse|avort|contracep|sick|doctor|hospital|hurt|pregnan|medic|enferm|embaraz|herida|malat|incinta|ospedale|bolnav|insarcinat|хвор|лікар|вагітн|مريض|طبيب|حامل|مستشفى|مریض|داکتر|حامله|ناروغ|ډاکټر|امیندواره|ሕሙም|ሓኪም|ጥንስ",
    vetements: "جامو|ክዳውን|vetement|habit|manteau|chaussure|pull|couverture|clothes|coat|shoes|blanket|ropa|zapato|abrigo|manta|vestit|scarpe|cappotto|haine|pantofi|одяг|взутт|куртк|ملابس|حذاء|معطف|لباس|بوت|جامې|بوټان|ክዳን|ጫማ",
    droits: "ሰነዳ|papier|carte d'identite|domicili|adresse|courrier|rsa|caf |droits|avocat|titre de sejour|asile|papers|documents|lawyer|asylum|papeles|abogado|asilo|documenti|avvocato|acte|avocat|документ|адвокат|притул|اوراق|أوراق|وثائق|محام|لجوء|اسناد|وکیل|پناهند|سندونه|ሰነድ|ዑቕባ",
    recharge: "ስልከይ|ባትሪ|recharg|batterie|charger|telephone|portable|charge|phone|battery|bateria|cargar|movil|batteria|ricaric|telefon|baterie|зарядити|телефон|شحن|هاتف|چارج|موبایل|ቻርጅ|ቴለፎን",
    accueil: "ቆሪሩ|ከዕርፍ|froid|repos|fatigue|poser|chauffer|au chaud|seule|parler|cafe|cold|tired|rest|warm|lonely|frio|cansad|descans|freddo|stanca|riposar|frig|obosit|odihn|холодно|втомил|відпочи|برد|تعب|راحة|سرد|خسته|استراحت|یخ|ستړ|دمه|ቁሪ|ድኻም"
  };
  const TROUVER_ENFANTS = /enfant|fils|fille|bebe|\bkids?\b|child|my son|daughter|baby|hij[oa]|nin[oa]s?|figli|bambin|copi[il]|fiu|fiic|дит|син|дочк|طفل|اطفال|أطفال|ابني|ابنتي|بچه|کودک|دخترم|پسرم|ماشوم|ቆልዓ|ውላድ/;
  // Le milieu des lieux de chaque quartier (médiane de data/coordonnees.js)
  const QUARTIERS = [
    ["Vieux-Lille", 50.6428, 3.0629], ["Lille-Sud", 50.6071, 3.0546], ["Bois-Blancs", 50.6310, 3.0246], ["Faubourg de Béthune", 50.6195, 3.0421],
    ["Saint-Maurice", 50.6411, 3.0872], ["Wazemmes", 50.6230, 3.0509], ["Moulins", 50.6197, 3.0671], ["Vauban", 50.6350, 3.0460], ["Fives", 50.6323, 3.0921],
    ["Lomme", 50.6401, 3.0123], ["Hellemmes", 50.6271, 3.1095], ["Roubaix", 50.6871, 3.1740], ["Tourcoing", 50.7247, 3.1619], ["Lille-Centre", 50.6324, 3.0662], ["Gare", 50.6365, 3.0705]
  ];

  // Les mots latins et cyrilliques doivent commencer un mot (« eat » ne se trouve pas dans « beaten ») ; en arabe, l'article est collé au mot
  function contientMot(texte, mots) {
    return mots.split("|").some((m) => {
      const mot = sansAccents(m);
      let i = texte.indexOf(mot);
      while (i !== -1) {
        if (!/[a-zЀ-ӿ]/.test(mot[0]) || i === 0 || !/[a-zЀ-ӿ]/.test(texte[i - 1])) return true;
        i = texte.indexOf(mot, i + 1);
      }
      return false;
    });
  }

  function comprendre(phrase) {
    const x = " " + sansAccents(phrase).replace(/[’ʼ]/g, "'").replace(/-/g, " ") + " ";
    const besoin = ["ecoute", "manger", "dormir", "hygiene", "sante", "vetements", "droits", "recharge", "accueil"].find((b) => contientMot(x, TROUVER_MOTS[b]));
    const quartier = QUARTIERS.find((q) => contientMot(x, q[0].replace(/-/g, " ")));
    return {
      urgence: contientMot(x, TROUVER_MOTS.suicide) ? "3114" : contientMot(x, TROUVER_MOTS.medical) ? "15" : null,
      besoin: besoin || null,
      enfants: /(sans|pas d.|no|without|sin|senza|fara) (enfant|child|kids|hij|nin|bambin|figli|copi)/.test(x) ? false : TROUVER_ENFANTS.test(x) || null,
      quartier: quartier || null
    };
  }

  // Dans combien d'heures un lieu fermé ouvre (48 au plus)
  function attente(l, maintenant) {
    for (let h = 1; h < 48; h++) if (statut(l, new Date(maintenant.getTime() + h * 36e5)).ouvert) return h;
    return 48;
  }

  // Il faut passer par un médecin ou un service social : jamais proposé pour manger, dormir ou se soigner, ni pour un service secondaire du lieu
  function surOrientation(l, besoin) {
    return (surDossier(l) || /orientation|orientée par/i.test((l.conditions || "").replace(/sans orientation/i, ""))) &&
      (l.cat !== besoin || ["dormir", "manger", "sante"].indexOf(besoin) !== -1);
  }

  // Trois lieux : ouverts ou qui ouvrent bientôt, accessibles sans dossier, puis proches
  function proposer(r) {
    const maintenant = new Date();
    const ref = r.quartier ? { lat: r.quartier[1], lng: r.quartier[2] } : r.proche ? etat.position : null;
    return D.lieux
      .filter((l) => dansCat(l, r.besoin) && l.tel !== "115" && !surOrientation(l, r.besoin) && !(r.besoin === "dormir" && l.entree === "rdv") &&
        !(r.besoin !== "ecoute" && /victimes de violences/i.test(l.nom)) && // places à garder pour celles qui en ont besoin
        !fermeEnCeMoment(l))
      .map((l) => {
        const s = statut(l, maintenant);
        const c = l.criteres || {};
        const d = ref && aCoord(l) ? distanceM(ref, l) : null;
        let note = s.ouvert ? 0 : s.ouvert === null ? 3 : 1 + attente(l, maintenant) / 8;
        if (publicPrecis(l) || /étudiant|exilé|60 ans|de 30 ans|jeunes|seniors?|dossier|habiter|consomm|musée|réservation|s'inscrire|après inscription|entretien|adhérer/i.test(l.nom + " " + (l.conditions || ""))) note += 4;
        if (r.besoin === "sante") {
          // Un médecin pour toutes d'abord, les soins très précis ensuite
          if (/dépistage|dentaire|auditif|opticien|allaitement|maternité|prostitution/i.test(l.nom)) note += 4;
          if (/PASS|Médecins|Repaire santé/.test(l.nom)) note -= 2;
        }
        if (r.besoin === "hygiene" && /laverie/i.test(l.nom) && !/lessive|laverie|linge|laundry/i.test(r.phrase)) note += 3; // se laver, pas laver son linge
        if (l.cat !== r.besoin) note += 1;
        if (c.inconditionnel || c.sansRdv) note -= 0.5;
        if (pourFemmes(l)) note -= 0.5;
        if (r.enfants && c.enfants) note -= 1;
        if (ref) note += d === null ? 2 : Math.min(d / 1500, 6);
        return { l: l, s: s, d: d, note: note };
      })
      .sort((a, b) => a.note - b.note)
      .slice(0, 3);
  }

  function carteTrouvee(x) {
    const l = x.l;
    return (
      '<li class="carte trouve"><a class="trouve-lien" href="#lieu-' + l.id + '"><strong>' + esc(l.nom) + "</strong>" +
      '<span class="ligne-meta"><span class="statut statut--' + x.s.classe + '">' + esc(x.s.texte) + "</span>" +
      (x.d !== null ? '<span class="ligne-dist" dir="ltr">' + esc(distanceCourte(x.d)) + "</span>" : "") + "</span>" +
      (l.horaires || !l.horairesTexte || allege() || etat.langue !== "fr" ? "" : "<small>" + esc(l.horairesTexte) + "</small>") + "</a>" +
      '<div class="boutons">' +
      (l.tel ? '<a class="bouton bouton--vert bouton--petit" href="' + telLien(l.tel) + '">' + icone("i-tel") + esc(t("appeler")) + "</a>" : "") +
      (aCoord(l) ? '<a class="bouton bouton--bleu bouton--petit" href="#guide-' + l.id + '">' + icone("i-itineraire") + esc(t("yAller")) + "</a>" : "") +
      "</div></li>"
    );
  }

  function vueTrouver() {
    const r = etat.trouver;
    const dit = (texte) => '<p class="bulle">' + esc(texte) + "</p>";
    const repond = (texte) => '<p class="bulle bulle--moi"><span class="visuellement-cache">' + esc(t("asVous")) + " </span>" + esc(texte) + "</p>";
    const choix = (liste) => '<div class="choix">' + liste.map((c) =>
      '<button type="button" class="choix-rep" data-action="trouver" data-champ="' + c[0] + '" data-valeur="' + c[1] + '">' + (c[3] ? icone(c[3]) : "") + "<span>" + esc(c[2]) + "</span></button>").join("") + "</div>";
    const appel = (num, texte) => '<p class="carte trouve-urgence"><span>' + esc(texte) + '</span><a class="bouton bouton--vert bouton--large" href="' + telLien(num) + '">' + icone("i-tel") + esc(t("appeler")) + ' <span dir="ltr">' + num + "</span></a></p>";

    let fil = "";
    if (r.phrase) fil += repond(r.phrase);
    if (r.urgence) fil += appel(r.urgence, t(r.urgence === "3114" ? "asSuicide" : "asMedical"));
    if (r.perdu) fil += dit(t("asPerdu"));
    if (!r.besoin) {
      if (!r.urgence) fil += dit(t("asBesoin")) + choix(TROUVER_BESOINS.map((b) => ["besoin", b, t("asb_" + b), categorie(b).icone]));
    } else {
      fil += dit(t("asBesoin")) + repond(t("asb_" + r.besoin));
      // En danger : pas de questions, l'aide tout de suite
      const presse = r.besoin === "ecoute" || r.urgence;
      if (!presse && r.enfants === null) fil += dit(t("asEnfants")) + choix([["enfants", "oui", t("asEnfantsOui")], ["enfants", "non", t("asEnfantsNon")]]);
      else {
        if (!presse) fil += dit(t("asEnfants")) + repond(t(r.enfants ? "asEnfantsOui" : "asEnfantsNon"));
        if (!presse && !r.quartier && r.proche === null) fil += dit(t("asOu")) + choix([["proche", "oui", t("procheCta"), "i-position"], ["proche", "non", t("asPartout")]]);
        else {
          if (!presse) fil += dit(t("asOu")) + repond(r.quartier ? r.quartier[0] : t(r.proche ? "procheCta" : "asPartout"));
          if (r.proche && !r.quartier && !etat.position) fil += dit(t(etat.positionMessage || "positionEnCours"));
          if (r.besoin === "dormir") fil += appel("115", t("rappel_dormir"));
          if (r.besoin === "sante") fil += appel("15", t("urg_15"));
          if (r.besoin === "ecoute") {
            fil += appel("17", t("aideDanger")) + appel("3919", t("urg_3919")) +
              '<a class="bouton bouton--rouge bouton--large" href="#aide">' + icone("i-bouclier") + esc(t("aideTitre")) + "</a>";
          }
          const lieux = proposer(r);
          if (lieux.length) {
            fil += dit(t(lieux.some((x) => x.s.ouvert) ? "asResultat" : "asFerme")) +
              '<ul class="trouves">' + lieux.map(carteTrouvee).join("") + "</ul>";
          }
          fil += '<a class="lien-toutes" href="#cat-' + r.besoin + '">' + esc(t("voirTout")) + icone("i-chevron", "chevron") + "</a>";
        }
      }
    }
    const debut = !r.phrase && !r.besoin;
    const sms = "sms:114?&body=" + encodeURIComponent(t("aideSmsTexte"));
    return (
      bandeauPage({ titre: t("asTitre"), sous: t("asSous"), icone: "i-sms" }) +
      '<div class="feuille feuille--etroite"><div class="fil">' + fil + "</div>" +
      '<form class="trouver-form" data-trouver><label class="visuellement-cache" for="q-trouver">' + esc(t("asEcrire")) + "</label>" +
      '<input id="q-trouver" name="phrase" type="text" autocomplete="off" enterkeyhint="send" maxlength="160" placeholder="' + esc(t("asExemple")) + '">' +
      '<button type="submit" class="bouton bouton--nuit" aria-label="' + esc(t("asEnvoyer")) + '">' + icone("i-chevron") + "</button></form>" +
      (debut ? "" : '<button type="button" class="bouton bouton--gris bouton--large" data-action="trouver-debut">' + esc(t("asRecommencer")) + "</button>") +
      '<nav class="trouver-urgences" aria-label="' + esc(t("navUrgences")) + '">' +
      ["115", "3919", "17"].map((n) => '<a href="' + telLien(n) + '">' + icone("i-tel") + '<span dir="ltr">' + n + "</span></a>").join("") +
      '<a href="' + esc(sms) + '">' + icone("i-sms") + '<span dir="ltr">SMS 114</span></a></nav></div>'
    );
  }

  // Après une réponse : redessiner et amener la suite à l'écran (et au lecteur d'écran)
  function suiteTrouver() {
    rafraichir();
    const bulles = document.querySelectorAll(".fil > .trouve-urgence, .fil > .bulle:not(.bulle--moi)");
    const urgence = document.querySelector(".fil > .trouve-urgence");
    const cible = urgence || bulles[bulles.length - 1];
    if (!cible) return;
    cible.setAttribute("tabindex", "-1");
    cible.focus({ preventScroll: true });
    cible.scrollIntoView({ block: "center" });
  }

  /* ---------- Infos pratiques ---------- */
  const FICHES = {
    "115": { ic: "i-lit", tel: ["115"] },
    proteger: { ic: "i-bouclier", tel: ["3919", "17"], sms: "114" },
    sante: { ic: "i-croix", cat: "sante" },
    regles: { ic: "i-goutte", cat: "hygiene" },
    adresse: { ic: "i-papier", cat: "droits" },
    papiers: { ic: "i-sac", cat: "bagagerie", lien: "https://www.reconnect.fr", lienTxt: "reconnectLien" },
    securite: { ic: "i-bouclier", aide: true }
  };

  function vueInfos(ouvrir) {
    const junia =
      '<a class="carte-junia" href="#qui"><img src="img/junia-blanc.png" alt="' + esc(t("juniaAlt")) + '">' +
      '<span><strong>' + esc(t("projetJunia")) + "</strong><small>" + esc(t("quiTitre")) + "</small></span>" + icone("i-chevron", "chevron") + "</a>";
    const actions = (f) => {
      const x = FICHES[f.id] || {};
      const liens = (x.tel || []).map((n) => '<a class="bouton bouton--vert bouton--petit" href="' + telLien(n) + '">' + icone("i-tel") + esc(t("appeler")) + ' <span dir="ltr">' + n + "</span></a>")
        .concat(x.sms ? ['<a class="bouton bouton--gris bouton--petit" href="sms:' + x.sms + '">' + icone("i-sms") + esc(t("envoyerSms")) + ' <span dir="ltr">' + x.sms + "</span></a>"] : [])
        .concat(x.cat ? ['<a class="bouton bouton--gris bouton--petit" href="#cat-' + x.cat + '">' + icone(categorie(x.cat).icone) + esc(t("cat_" + x.cat)) + "</a>"] : [])
        .concat(x.lien ? ['<a class="bouton bouton--gris bouton--petit" href="' + esc(x.lien) + '" target="_blank" rel="noopener noreferrer">' + icone("i-papier") + esc(t(x.lienTxt)) + "</a>"] : []);
      if (x.aide) liens.push('<a class="bouton bouton--rouge bouton--petit" href="#aide">' + icone("i-bouclier") + esc(t("aideBouton")) + "</a>");
      return liens.length ? '<div class="boutons">' + liens.join("") + "</div>" : "";
    };
    // Une seule entrée par page : la langue et l'effacement sont dans « Réglages », le projet sur la carte JUNIA
    const plus = [
      ["#favoris", "i-etoile", t("favorisTitre")],
      ["#alertes", "i-cloche", t("alertesTitre")],
      ["#installer", "i-installer", t("installerCourt")],
      ["#reglages", "i-reglages", t("reglages") + " · " + TR[etat.langue].nomLangue],
      ["#signaler", "i-drapeau", t("signalerProbleme")],
      ["#apropos", "i-info", t("apropos")]
    ];
    return (
      bandeauPage({ marque: true, titre: t("infosTitre"), sous: t("infosSous") }) +
      '<div class="feuille feuille--etroite">' +
      '<div class="fiches">' + t("fiches").map((f) =>
        '<details class="carte fiche" id="fiche-' + f.id + '"' + (f.id === ouvrir ? " open" : "") + ">" +
        '<summary><span class="ligne-ic">' + icone((FICHES[f.id] || {}).ic || "i-info") + "</span>" +
        '<span class="fiche-tete"><span class="fiche-titre">' + esc(f.titre) + '</span><span class="fiche-resume">' + esc(f.points[0]) + "</span></span>" +
        icone("i-chevron", "chevron") + "</summary>" +
        '<ul class="puces-txt">' + f.points.slice(1).map((p) => "<li>" + esc(p) + "</li>").join("") + "</ul>" + actions(f) +
        "</details>"
      ).join("") + "</div>" +
      '<h2 class="titre-section">' + esc(t("plus")) + "</h2>" +
      '<nav class="carte liens">' + plus.map((p) => '<a href="' + p[0] + '">' + icone(p[1]) + "<span>" + esc(p[2]) + "</span>" + icone("i-chevron", "chevron") + "</a>").join("") + "</nav>" +
      junia +
      "</div>"
    );
  }

  /* ---------- Notifications ----------
   * Coupées au départ. Le téléphone s'inscrit auprès de /api/alertes (functions/api/alertes.js) avec les sujets
   * choisis. Les messages reçus sont gardés par le service worker : lisibles ici même sans internet. */
  const SUJETS_ALERTES = [["meteo", "i-flocon"], ["hebergement", "i-lit"], ["lieux", "i-position"]];

  function alertesPossibles() {
    return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && !dansUnCadre();
  }

  function vueAlertes() {
    const choix = stock.lire("alertes", []);
    const possible = alertesPossibles();
    const aide = possible
      ? (Notification.permission === "denied" ? t("alRefus") : "")
      : estIOS() && !estInstallee() ? t("alInstaller") : t("alImpossible");
    return (
      bandeauPage({ titre: t("alertesTitre"), sous: t("alIntro"), icone: "i-cloche" }) +
      '<div class="feuille feuille--etroite">' +
      (possible ? '<div class="carte liens alertes">' + SUJETS_ALERTES.map((s) =>
        '<button type="button" role="switch" data-action="alerte" data-valeur="' + s[0] + '" aria-checked="' + (choix.indexOf(s[0]) !== -1) + '">' + icone(s[1]) + "<span>" + esc(t("al_" + s[0])) + '</span><i class="inter" aria-hidden="true"></i></button>'
      ).join("") + "</div>" : "") +
      '<p id="alertes-msg" class="carte rappel" role="status"' + (aide ? "" : " hidden") + ">" + icone("i-info") + "<span>" + esc(aide) + "</span></p>" +
      (!possible && estIOS() && !estInstallee() ? '<a class="bouton bouton--nuit" href="#installer">' + icone("i-installer") + esc(t("instVoir")) + "</a>" : "") +
      '<section class="groupe"><h2 class="titre-section">' + esc(t("alRecus")) + '</h2><div id="alertes-recues"></div><p class="aide">' + esc(t("alReseau")) + "</p></section>" +
      '<p class="carte rappel">' + icone("i-bouclier") + "<span>" + esc(t("alPrive")) + "</span></p></div>"
    );
  }

  async function afficherAlertesRecues() {
    let liste = [];
    try {
      const r = await (await caches.open("paladines-alertes")).match("messages");
      if (r) liste = await r.json();
    } catch (e) {
      /* navigation privée : pas de messages gardés */
    }
    const zone = document.getElementById("alertes-recues");
    if (!zone) return;
    zone.innerHTML = liste.length ? liste.map((m) =>
      '<article class="carte bloc"><p class="aide">' + esc(formatJour(new Date(m.date))) + "</p>" +
      (m.detail ? '<p lang="fr" dir="auto">' + esc(m.detail) + "</p>" : "<p>" + esc(m.texte) + "</p>") +
      (m.modele === "gel" ? '<a class="bouton bouton--vert" href="tel:115">' + icone("i-tel") + esc(t("appeler")) + ' <span dir="ltr">115</span></a>' : "") +
      (m.modele === "chaleur" ? '<a class="bouton bouton--nuit" href="#cat-accueil">' + esc(t("voirLieux")) + "</a>" : "") + "</article>"
    ).join("") : '<p class="vide">' + esc(t("alVide")) + "</p>";
  }

  // Envoie les choix au serveur ; aucun choix : le téléphone est effacé du serveur et désinscrit
  async function inscrireAlertes(sujets) {
    const reg = await navigator.serviceWorker.ready;
    let abo = await reg.pushManager.getSubscription();
    if (!sujets.length) {
      // Coupé d'abord sur le téléphone, même sans réseau ; le serveur l'oublie tout de suite, ou au prochain envoi
      stock.ecrire("alertes", []);
      if (!abo) return;
      const corps = JSON.stringify({ abo: abo.toJSON(), sujets: [] });
      await abo.unsubscribe();
      fetch("/api/alertes", { method: "POST", headers: { "Content-Type": "application/json" }, body: corps, referrerPolicy: "no-referrer" }).catch(() => {});
      return;
    }
    if (!abo) {
      const cle = (await (await fetch("/api/alertes", { cache: "no-store" })).json()).cle;
      const b = atob(cle.replace(/-/g, "+").replace(/_/g, "/"));
      abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(b, (c) => c.charCodeAt(0)) });
    }
    const rep = await fetch("/api/alertes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ abo: abo.toJSON(), sujets: sujets, langue: etat.langue }),
      referrerPolicy: "no-referrer"
    });
    if (!rep.ok) throw new Error("inscription " + rep.status);
    stock.ecrire("alertes", sujets);
    stock.ecrire("alertesLe", Date.now());
  }

  async function basculerAlerte(el) {
    const msg = document.getElementById("alertes-msg");
    const dire = (cle) => {
      msg.hidden = !cle;
      msg.querySelector("span").textContent = cle ? t(cle) : "";
    };
    const avant = stock.lire("alertes", []);
    const oui = avant.indexOf(el.dataset.valeur) === -1;
    // L'accord du téléphone se demande tout de suite, pendant le toucher (Safari l'exige)
    if (oui && (await Notification.requestPermission()) !== "granted") return dire("alRefus");
    const boutons = document.querySelectorAll(".alertes button");
    boutons.forEach((b) => { b.disabled = true; });
    el.setAttribute("aria-checked", String(oui));
    try {
      await inscrireAlertes(oui ? avant.concat(el.dataset.valeur) : avant.filter((x) => x !== el.dataset.valeur));
      dire("");
    } catch (e) {
      el.setAttribute("aria-checked", String(!oui));
      dire("alErreur");
    }
    boutons.forEach((b) => { b.disabled = false; });
  }

  // Une fois par mois, ou si la langue change : sans cela, le serveur oublie le téléphone au bout de 180 jours
  function rafraichirAlertes() {
    const sujets = stock.lire("alertes", []);
    if (!sujets.length || !alertesPossibles() || !navigator.onLine) return;
    if (Notification.permission !== "granted") return stock.ecrire("alertes", []);
    inscrireAlertes(sujets).catch(() => { /* on réessaiera à la prochaine ouverture */ });
  }

  /* ---------- Réglages ---------- */
  function htmlOuvrirTelephone() {
    if (dansUnCadre() || !/^https?:$/.test(location.protocol)) return "";
    return (
      '<section class="carte bloc"><h2>' + esc(t("ouvrirTelephone")) + "</h2>" +
      '<div class="qr-telephone"><div class="qr" id="qr-site" aria-hidden="true"></div>' +
      "<p>" + esc(t("ouvrirTelephoneAide")) + '<br><strong class="lien-site">' + esc(urlSite()) + "</strong></p></div></section>"
    );
  }

  function vueReglages() {
    return (
      bandeauPage({ titre: t("reglages"), icone: "i-reglages" }) +
      '<div class="feuille feuille--etroite">' +
      '<section class="bloc-nu"><h2 class="titre-section">' + esc(t("langue")) + '</h2><div class="carte langues">' +
      LANGUES.map((l) => '<button type="button" class="langue" data-action="langue" data-valeur="' + l + '" lang="' + langHtml(l) + '"' + (DROITE_A_GAUCHE.indexOf(l) !== -1 ? ' dir="rtl"' : "") + ' aria-pressed="' + (etat.langue === l) + '">' +
        "<span>" + esc(TR[l].nomLangue) + "</span>" + (etat.langue === l ? icone("i-check") : "") + "</button>").join("") +
      "</div></section>" +
      htmlOuvrirTelephone() +
      '<section class="carte bloc"><h2>' + esc(t("effacer")) + '</h2><p class="aide">' + esc(t("effacerAide")) + "</p>" +
      '<div class="effacer"><button type="button" class="bouton bouton--gris bouton--danger" data-action="effacer">' + esc(t("effacerBouton")) + "</button>" +
      '<div class="effacer-confirmer boutons" hidden><button type="button" class="bouton bouton--rouge" data-action="effacer-oui">' + esc(t("confirmerEffacer")) + '</button><button type="button" class="bouton bouton--gris" data-action="effacer-non">' + esc(t("annuler")) + "</button></div>" +
      '<p class="ok" role="status" hidden>' + icone("i-check") + esc(t("effacerOk")) + "</p></div></section>" +
      "</div>"
    );
  }

  /* ---------- À propos ---------- */
  function vueApropos() {
    return (
      bandeauPage({ titre: t("apTitre"), icone: "i-info" }) +
      '<div class="feuille feuille--etroite"><article class="carte texte apropos">' +
      "<p><strong>" + esc(t("apBut")) + "</strong></p><p>" + esc(t("apPrive")) + "</p><p>" + esc(t("apVerif", { n: D.lieux.length })) + "</p></article>" +
      // Outils de l'équipe : en français, comme les pages qu'ils ouvrent
      '<section class="carte bloc"><h2>' + esc(t("apOutils")) + '</h2><div class="boutons" lang="fr" dir="ltr">' +
      '<a class="bouton bouton--gris" href="pro.html">' + icone("i-info") + "Guide pour les professionnelles</a>" +
      '<a class="bouton bouton--gris" href="affiche.html">' + icone("i-qr") + "Créer une affiche avec QR code</a>" +
      '<a class="bouton bouton--gris" href="/equipe">' + icone("i-drapeau") + "Espace de l'équipe</a></div></section></div>"
    );
  }

  /* =====================================================================
   * 4. Carte
   * Onglet Carte : la carte en plein écran, des filtres en haut, un panneau en bas (à gauche sur
   * ordinateur) avec la recherche, les catégories et les lieux ; un lieu touché s'ouvre dans ce panneau.
   * Sur ordinateur, la même carte se place à droite des listes et des fiches (majPanneau).
   * ===================================================================== */
  function creerCarte() {
    const ref = etat.position || D.ville;
    // Pas de bande de mentions en bas : elles sont derrière le bouton i (rendreHautCarte)
    const carte = L.map("carte", { zoomControl: false, attributionControl: false, zoomSnap: 0.25 /* pas d'à-coup à la fin d'un pincement */ }).setView([ref.lat, ref.lng], D.ville.zoom);
    L.control.zoom({ position: "bottomright" }).addTo(carte);
    ajouterFond(carte);
    carte.on("zoomend", () => {
      if (!etat.guide && !etat.panneau) majMarqueurs();
    });
    carte.on("moveend", () => {
      // Arrêts : redessinés seulement en sortant de la zone déjà remplie, ou en passant sous le zoom 14
      if (etat.carteEq.a && !etat.guide && (carte.getZoom() < 14 || !etat.zoneArrets || !etat.zoneArrets.contains(carte.getBounds()))) majEquip();
      majMsgCarte();
    });
    carte.on("click", () => {
      if (!etat.guide) fermerFicheCarte();
    });
    // Pendant le guidage, déplacer la carte arrête de suivre la marche (bouton pour recentrer)
    carte.on("dragstart", () => {
      if (!etat.guide) return;
      etat.guide.suivre = false;
      rendreGuide();
    });
    etat.carte = carte;
    etat.coucheLieux = L.layerGroup().addTo(carte);
    etat.coucheEq = L.layerGroup().addTo(carte);
  }

  function afficherCarte() {
    rangerCarte();
    etat.panneau = null;
    etat.panneauCle = "";
    document.body.classList.remove("avec-panneau");
    // La page sous la carte est vidée mais garde sa hauteur et son défilement : sans cela, Safari (iPhone)
    // redépliait sa barre du bas sur la carte, et les onglets y étaient plus hauts que sur les autres pages
    const vue = document.getElementById("vue");
    vue.style.minHeight = vue.offsetHeight + "px";
    vue.innerHTML = "";
    const zone = document.getElementById("vue-carte");
    zone.hidden = false;
    const msg = zone.querySelector(".carte-msg");
    if (!window.L) {
      msg.textContent = t("carteIndispo");
      msg.hidden = false;
      return;
    }
    if (!etat.carte) creerCarte();
    rendreHautCarte();
    rendrePanneauCarte();
    majMarqueurs();
    majMoiSurCarte(false);
    setTimeout(() => {
      etat.carte.invalidateSize();
      cadrerCarte();
    }, 0);
  }

  // Remettre la carte à sa place, hors de l'écran qui va être redessiné
  function rangerCarte() {
    const zone = document.getElementById("vue-carte");
    if (zone.parentElement !== document.body) document.body.insertBefore(zone, document.querySelector(".onglets"));
  }

  // Ce que cachent le panneau et les boutons : pour cadrer la carte sur la partie visible
  function margesCarte() {
    const p = document.getElementById("panneau-carte");
    const c = document.getElementById("carte").getBoundingClientRect();
    const r = p && !etat.panneau && p.offsetParent ? p.getBoundingClientRect() : null;
    if (r && r.width > c.width * 0.6) return { haut: 120, bas: Math.max(40, c.bottom - r.top + 16), gauche: 30, droite: 70 };
    if (r) return { haut: 40, bas: 40, gauche: r.right - c.left + 24, droite: 40 };
    return { haut: 40, bas: 40, gauche: 40, droite: 40 };
  }

  function cadrerCarte() {
    if (etat.carteCadree || !etat.carte) return;
    if (etat.position) {
      centrerSur([etat.position.lat, etat.position.lng], 15);
      etat.carteCadree = true;
      return;
    }
    // Menu « Que cherchez-vous ? » ouvert : on reste sur Lille, le cadrage se fait après le choix
    if (etat.carteCat === null && !etat.panneau) {
      etat.carteCadree = true;
      return;
    }
    const pts = D.lieux.filter(aCoord).map((l) => [l.lat, l.lng]);
    if (pts.length >= 2) {
      const m = margesCarte();
      etat.carte.fitBounds(pts, { paddingTopLeft: [m.gauche, m.haut], paddingBottomRight: [m.droite, m.bas], maxZoom: 15 });
      etat.carteCadree = true;
    }
  }

  // Centrer un point dans la partie visible de la carte (au-dessus ou à côté du panneau)
  function centrerSur(ll, zoom) {
    const carte = etat.carte;
    const z = zoom || Math.max(carte.getZoom(), 15);
    const m = margesCarte();
    const decal = L.point((m.gauche - m.droite) / 2, (m.haut - m.bas) / 2);
    carte.setView(carte.unproject(carte.project(ll, z).subtract(decal), z), z);
  }

  function majMsgCarte() {
    const msg = document.querySelector("#vue-carte .carte-msg");
    if (!msg) return;
    let txt = "";
    if (!D.lieux.some(aCoord)) txt = t("carteSansPositions");
    else if (etat.fondEnErreur && navigator.onLine !== false) txt = t(dansUnCadre() ? "fondApercu" : "fondIndispo");
    else if (etat.carteEq.a && etat.carte && etat.carte.getZoom() < 14 && !etat.guide) txt = t("zoomArrets");
    msg.textContent = txt;
    msg.hidden = !txt;
  }

  function toutVisible() {
    return etat.carteCat === "toutes" && !etat.carteOuvert && !etat.carteFemmes && !etat.carteTexte.trim();
  }

  // Les lieux montrés : ceux de la liste (ordinateur), ou ceux qui passent les filtres de la carte
  function lieuxCarte() {
    if (etat.panneau) return D.lieux.filter((l) => etat.panneau.has(l.id));
    if ((etat.carteCat === null || etat.carteCat === "aucune") && !etat.carteTexte.trim()) return [];
    const maintenant = new Date();
    const f = etat.carteCat && etat.carteCat !== "toutes" && etat.carteCat !== "aucune" ? famille(etat.carteCat) : null;
    const texte = etat.carteTexte.trim() ? new Set(chercher(etat.carteTexte).map((l) => l.id)) : null;
    return D.lieux.filter((l) =>
      (!f || dansFamille(l, f)) &&
      (!etat.carteOuvert || statut(l, maintenant).ouvert === true) &&
      (!etat.carteFemmes || pourFemmes(l)) &&
      (!texte || texte.has(l.id))
    );
  }

  // Vus de loin, les lieux à moins de 44 px les uns des autres ne font qu'un rond avec leur nombre :
  // bien moins de repères à déplacer. De près (zoom 16), pendant le guidage et à côté d'une liste : tous séparés.
  function grouper(points) {
    const z = etat.carte.getZoom();
    if (z >= 16 || etat.guide || etat.panneau || points.length < 12) return points.map((p) => [p]);
    const groupes = [];
    points.forEach((p) => {
      const px = etat.carte.project([p.lat, p.lng], z);
      const g = p.l.id === etat.ficheCarte ? null : groupes.find((x) => x.px && x.px.distanceTo(px) < 44);
      if (g) return g.push(p);
      const neuf = [p];
      neuf.px = p.l.id === etat.ficheCarte ? null : px;
      groupes.push(neuf);
    });
    return groupes;
  }

  function marqueurGroupe(g) {
    const couleurs = new Set(g.map((p) => couleurCat(p.l.cat)));
    const zone = L.latLngBounds(g.map((p) => [p.lat, p.lng]));
    const nom = t("nbLieux", { n: g.length });
    L.marker([g[0].lat, g[0].lng], {
      icon: L.divIcon({
        className: "marqueur-boite",
        html: '<span class="marqueur marqueur--groupe"' + (couleurs.size === 1 ? styleCouleur([...couleurs][0]) : "") + ">" + g.length + "</span>",
        iconSize: [42, 42],
        iconAnchor: [21, 21]
      }),
      title: nom,
      alt: nom
    })
      .on("click", () => centrerSur(zone.getCenter(), Math.min(16, Math.max(etat.carte.getZoom() + 1, etat.carte.getBoundsZoom(zone.pad(0.5))))))
      .addTo(etat.coucheLieux);
  }

  function majMarqueurs() {
    if (!etat.coucheLieux) return;
    const maintenant = new Date();
    etat.coucheLieux.clearLayers();
    majMsgCarte();
    const tout = document.querySelector(".pc-cat--tout");
    if (tout) tout.setAttribute("aria-pressed", String(toutVisible()));
    const points = [];
    (etat.guide ? [lieu(etat.guide.id)].filter(Boolean) : lieuxCarte()).forEach((l) => {
      const pt = pointCarte(l);
      // Pendant le guidage : seulement le lieu où l'on va (jamais une adresse protégée)
      if (!pt || (etat.guide && pt.acces)) return;
      points.push({ l: l, s: statut(l, maintenant), acces: pt.acces, lat: pt.lat, lng: pt.lng, dx: 0, dy: 0 });
    });
    const groupes = grouper(points);
    const seuls = groupes.filter((g) => g.length === 1).map((g) => g[0]);
    groupes.filter((g) => g.length > 1).forEach(marqueurGroupe);
    ecarter(seuls);
    seuls.forEach((p) => {
      const cat = categorie(p.l.cat);
      const ic = L.divIcon({
        className: "marqueur-boite",
        html: '<span class="marqueur' + (p.s.ouvert === true ? "" : " marqueur--ferme") + (p.acces ? " marqueur--protege" : "") + (etat.ficheCarte === p.l.id ? " marqueur--choisi" : "") + '"' + styleCouleur(couleurCat(p.l.cat)) + ' data-id="' + p.l.id + '">' + icone(cat.icone) + "</span>",
        iconSize: [36, 36],
        iconAnchor: [18 - p.dx, 18 - p.dy]
      });
      L.marker([p.lat, p.lng], { icon: ic, title: p.l.nom, alt: p.l.nom, interactive: !etat.guide, keyboard: !etat.guide })
        .on("click", () => ouvrirFicheCarte(p.l))
        .addTo(etat.coucheLieux);
    });
    majEquip();
  }

  function majEquip() {
    if (!etat.coucheEq) return;
    etat.coucheEq.clearLayers();
    etat.zoneArrets = null;
    const montrer = [];
    if (etat.guide) {
      const x = equip(etat.guide.id);
      if (x) montrer.push(x);
    } else if (!etat.panneau) {
      Object.keys(etat.carteEq).forEach((g) => {
        if (!etat.carteEq[g]) return;
        if (g !== "a") return montrer.push(...listeEquip(g));
        // Plus de 2 000 arrêts : seulement ceux qu'on voit, et pas en vue d'ensemble
        if (!etat.carte || etat.carte.getZoom() < 14) return;
        const b = (etat.zoneArrets = etat.carte.getBounds().pad(0.3));
        (EQ.a || []).forEach((x, i) => { if (b.contains([x[0], x[1]])) montrer.push(equip("eqa" + i)); });
      });
    }
    montrer.forEach((x) => {
      const ic = L.divIcon({
        className: "marqueur-boite",
        html: '<span class="marqueur-eq marqueur-eq--' + x.type + (etat.ficheCarte === x.id ? " marqueur--choisi" : "") + '" data-id="' + x.id + '">' + icone(ICONE_EQ[x.type]) + "</span>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      L.marker([x.lat, x.lng], { icon: ic, title: x.nom, alt: x.nom, interactive: !etat.guide })
        .on("click", () => ouvrirFicheCarte(x))
        .addTo(etat.coucheEq);
    });
  }

  function majMarqueurChoisi() {
    document.querySelectorAll(".marqueur--choisi").forEach((m) => m.classList.remove("marqueur--choisi"));
    if (!etat.ficheCarte) return;
    const m = document.querySelector('#carte [data-id="' + etat.ficheCarte + '"]');
    if (m) m.classList.add("marqueur--choisi");
  }

  /* ---------- Les filtres en haut de la carte ---------- */
  function rendreHautCarte() {
    const haut = document.getElementById("carte-haut");
    haut.innerHTML =
      '<div class="carte-puces">' +
      '<button type="button" class="puce-carte" data-action="carte-ouvert" aria-pressed="' + etat.carteOuvert + '">' + icone("i-horloge") + esc(t("f_ouvert")) + "</button>" +
      '<button type="button" class="puce-carte" data-action="carte-femmes" aria-pressed="' + etat.carteFemmes + '">' + icone("i-coeur") + esc(t("carteFemmes")) + "</button></div>" +
      '<div class="carte-ronds">' +
      '<button type="button" id="btn-localiser" class="rond-carte rond-carte--bleu" data-action="localiser" aria-label="' + esc(t("centrerSurMoi")) + '" title="' + esc(t("centrerSurMoi")) + '">' + icone("i-position") + "</button>" +
      '<button type="button" class="rond-carte" data-action="calques" aria-expanded="' + etat.calquesOuverts + '" aria-controls="menu-calques" aria-label="' + esc(t("calquesTitre")) + '" title="' + esc(t("calquesTitre")) + '">' + icone("i-calques") + "</button>" +
      '<div id="menu-calques" class="menu-calques"' + (etat.calquesOuverts ? "" : " hidden") + '><p class="menu-titre">' + esc(t("calquesTitre")) + "</p>" +
      [["t", "i-wc", "eq_puceToilettes"], ["e", "i-goutte", "eq_puceEau"], ["s", "i-bouclier", "eq_puceSurs"], ["a", "i-bus", "calqueArrets"]].map((x) =>
        '<button type="button" class="calque" data-action="carte-eq" data-valeur="' + x[0] + '" aria-pressed="' + etat.carteEq[x[0]] + '">' + icone(x[1]) + "<span>" + esc(t(x[2])) + "</span>" + icone("i-check", "coche") + "</button>"
      ).join("") +
      "</div>" +
      '<button type="button" class="rond-carte" data-action="sources-carte" aria-expanded="' + etat.sourcesOuvertes + '" aria-controls="menu-sources" aria-label="' + esc(t("sources")) + '" title="' + esc(t("sources")) + '">' + icone("i-info") + "</button>" +
      '<div id="menu-sources" class="menu-calques menu-sources"' + (etat.sourcesOuvertes ? "" : " hidden") + '><p class="menu-titre">' + esc(t("sources")) + "</p>" +
      '<p class="sources-carte">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre</a> · <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a></p></div>' +
      "</div>";
  }

  /* ---------- Le panneau : recherche, catégories, lieux, ou le lieu touché ---------- */
  function htmlFicheLieuCarte(l) {
    const s = statut(l, new Date());
    const acces = l.adresseMasquee && l.acces ? lieu(l.acces) : null;
    const ici = acces || l;
    return (
      '<div class="pl-tete"><span class="ligne-ic"' + styleCouleur(couleurCat(l.cat)) + ">" + icone(categorie(l.cat).icone) + "</span>" +
      '<div class="pl-titre"><p class="ligne-cat">' + esc(t("cat_" + l.cat)) + "</p><h2>" + esc(l.nom) + "</h2></div>" +
      '<button type="button" class="pl-fermer" data-action="fermer-fiche-carte" aria-label="' + esc(t("fermer")) + '">' + SVG_FERMER + "</button></div>" +
      '<p class="statut statut--' + s.classe + '">' + esc(s.texte) + "</p>" +
      (etat.position && aCoord(ici) ? '<p class="aide">' + esc(formatDistance(distanceM(etat.position, ici))) + "</p>" : "") +
      badgeFemmes(l) +
      (acces ? '<p class="aide">' + esc(t("accesProtege", { lieu: acces.nom })) + "</p>" : "") +
      '<div class="pl-actions">' +
      (acces || l.adresse ? '<a class="bouton bouton--bleu" href="#guide-' + ici.id + '">' + icone("i-itineraire") + esc(t("yAller")) + "</a>" : "") +
      (l.tel ? '<a class="bouton bouton--vert" href="' + telLien(l.tel) + '">' + icone("i-tel") + esc(t("appeler")) + "</a>" : "") +
      '<a class="bouton bouton--gris" href="#lieu-' + l.id + '">' + esc(t("voirFiche")) + "</a></div>"
    );
  }

  function htmlFicheEquip(x) {
    const details = [];
    if (x.groupe === "t") {
      details.push(t(x.payant ? "eq_payantes" : "eq_gratuites"));
      if (x.fauteuil) details.push(t("eq_fauteuil"));
    } else if (x.groupe === "e") details.push(t("eq_eauGratuite"));
    return (
      '<div class="pl-tete"><span class="ligne-ic">' + icone(ICONE_EQ[x.type]) + "</span>" +
      '<div class="pl-titre">' + (x.nom !== t("eq_" + x.type) ? '<p class="ligne-cat">' + esc(t("eq_" + x.type)) + "</p>" : "") + "<h2>" + esc(x.nom) + "</h2></div>" +
      '<button type="button" class="pl-fermer" data-action="fermer-fiche-carte" aria-label="' + esc(t("fermer")) + '">' + SVG_FERMER + "</button></div>" +
      (x.type === "urgences" ? '<p class="statut statut--ouvert">' + esc(t("h24")) + "</p>" : "") +
      (x.type === "police" ? '<p class="statut statut--inconnu">' + esc(t("policeHoraires")) + "</p>" : "") +
      (details.length ? '<p class="aide">' + esc(details.join(" · ")) + "</p>" : "") +
      (x.lignes.length ? "<p>" + htmlLignes(x.lignes) + "</p>" : "") +
      (etat.position ? '<p class="aide">' + esc(formatDistance(distanceM(etat.position, x))) + "</p>" : "") +
      '<p class="aide">' + esc(t(x.groupe === "a" ? "arretsSource" : "eq_source")) + "</p>" +
      '<div class="pl-actions"><a class="bouton bouton--bleu" href="#guide-' + x.id + '">' + icone("i-itineraire") + esc(t("yAller")) + "</a>" +
      (x.tel ? '<a class="bouton bouton--vert" href="' + telLien(x.tel) + '">' + icone("i-tel") + esc(t("appeler")) + "</a>" : "") +
      "</div>"
    );
  }

  function rendrePanneauCarte() {
    const p = document.getElementById("panneau-carte");
    if (!p) return;
    const sel = etat.ficheCarte;
    const x = sel ? equip(sel) : null;
    const l = sel && !x ? lieu(sel) : null;
    p.classList.toggle("panneau-carte--lieu", !!(x || l));
    p.classList.toggle("panneau-carte--choix", !(x || l) && etat.carteCat === null);
    if (x || l) {
      p.innerHTML = x ? htmlFicheEquip(x) : htmlFicheLieuCarte(l);
      return;
    }
    // Pas encore de catégorie : on demande ce qu'elle cherche, et la carte n'affiche que cela
    if (etat.carteCat === null) {
      p.innerHTML =
        '<h2 class="choix-titre">' + esc(t("carteChoixTitre")) + "</h2>" +
        '<div class="pc-cherche">' + icone("i-loupe") +
        '<label class="visuellement-cache" for="q-carte">' + esc(t("carteChercher")) + "</label>" +
        '<input id="q-carte" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="60" placeholder="' + esc(t("carteChercher")) + '" value="' + esc(etat.carteTexte) + '"></div>' +
        '<div class="choix-cats" role="group" aria-label="' + esc(t("jeCherche")) + '">' +
        D.familles.map((f) =>
          '<button type="button" class="choix-cat" data-action="carte-cat" data-valeur="' + f.id + '"><span class="choix-ic"' + styleCouleur(f.couleur) + ">" + icone(f.icone) + "</span><span>" + esc(nomFamille(f)) + "</span></button>"
        ).join("") + "</div>" +
        '<div class="choix-autres">' +
        '<button type="button" class="choix-femmes" data-action="carte-choix-femmes">' + icone("i-coeur") + esc(t("carteFemmes")) + "</button>" +
        '<button type="button" class="choix-tout" data-action="carte-tout">' + esc(t("carteToutVoir")) + "</button></div>";
      return;
    }
    // Petit panneau : la recherche et une rangée de catégories ; les lieux se voient sur la carte
    p.innerHTML =
      '<div class="pc-cherche">' + icone("i-loupe") +
      '<label class="visuellement-cache" for="q-carte">' + esc(t("carteChercher")) + "</label>" +
      '<input id="q-carte" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="60" placeholder="' + esc(t("carteChercher")) + '" value="' + esc(etat.carteTexte) + '"></div>' +
      '<div class="pc-rang"><button type="button" class="pc-cat pc-cat--tout" data-action="carte-tout" aria-pressed="' + toutVisible() + '">' + esc(t("carteToutVoir")) + "</button>" +
      '<div class="pc-cats" role="group" aria-label="' + esc(t("jeCherche")) + '">' +
      D.familles.map((f) =>
        '<button type="button" class="pc-cat" data-action="carte-cat" data-valeur="' + f.id + '" aria-pressed="' + (etat.carteCat === f.id) + '"' + styleCouleur(f.couleur) + ">" + icone(f.icone) + "<span>" + esc(nomFamille(f)) + "</span></button>"
      ).join("") + "</div></div>";
  }

  // Après une catégorie ou une recherche : la carte se cadre sur les lieux trouvés
  function cadrerSurLieux() {
    if (!etat.carte || (etat.carteCat === null && !etat.carteTexte.trim())) return;
    const pts = lieuxCarte().map(pointCarte).filter(Boolean).map((pt) => [pt.lat, pt.lng]);
    if (!pts.length) return;
    if (pts.length === 1) return centrerSur(pts[0], 16);
    const m = margesCarte();
    etat.carte.fitBounds(pts, { paddingTopLeft: [m.gauche, m.haut], paddingBottomRight: [m.droite, m.bas], maxZoom: 16 });
  }

  function ouvrirFicheCarte(x) {
    // Ordinateur, carte à côté d'une liste : ouvrir la fiche du lieu
    if (etat.panneau) {
      if (!equip(x.id)) location.hash = "#lieu-" + x.id;
      return;
    }
    etat.ficheCarte = x.id;
    rendrePanneauCarte();
    majMarqueurChoisi();
    const pt = equip(x.id) ? { lat: x.lat, lng: x.lng } : pointCarte(x);
    if (pt) centrerSur([pt.lat, pt.lng]);
  }

  function fermerFicheCarte() {
    if (!etat.ficheCarte) return;
    etat.ficheCarte = null;
    if (!document.getElementById("vue-carte").hidden && !etat.panneau) rendrePanneauCarte();
    majMarqueurChoisi();
  }

  /* ---------- Ordinateur : la carte à droite des listes et des fiches ---------- */
  function lieuxDeLaVue(h) {
    switch (h.vue) {
      case "cat": return D.lieux.filter((l) => dansCat(l, h.param));
      case "rubrique": {
        const f = famille(h.param);
        return h.param === "toutes" ? D.lieux : f ? D.lieux.filter((l) => dansFamille(l, f)) : null;
      }
      case "recherche": return chercher(etat.recherche);
      case "proche": return D.lieux;
      case "pourvous": return D.lieux.filter((l) => pourFemmes(l) || l.protections);
      case "favoris": return etat.favoris.map(lieu).filter(Boolean);
      case "lieu": {
        const l = lieu(h.param);
        return l ? [l] : null;
      }
      default: return null;
    }
  }

  function majPanneau() {
    const h = vueCourante();
    if (h.vue === "carte" || h.vue === "guide") return;
    const zone = document.getElementById("vue-carte");
    const emplacement = document.getElementById("emplacement-carte");
    const base = BUREAU.matches && window.L && emplacement ? lieuxDeLaVue(h) : null;
    document.body.classList.toggle("avec-panneau", !!base);
    if (!base) {
      etat.panneau = null;
      etat.panneauCle = "";
      rangerCarte();
      zone.hidden = true;
      return;
    }
    const lieux = h.vue === "lieu" ? base : preparer(base, h.vue === "proche").map((x) => x.l);
    etat.panneau = new Set(lieux.map((l) => l.id));
    if (zone.parentElement !== emplacement) emplacement.appendChild(zone);
    zone.hidden = false;
    if (!etat.carte) creerCarte();
    const cle = h.vue + h.param + "|" + lieux.map((l) => l.id).join(",");
    const nouvelle = cle !== etat.panneauCle;
    if (nouvelle) {
      etat.panneauCle = cle;
      etat.ficheCarte = h.vue === "lieu" ? h.param : null; // la fiche d'un lieu : son repère est mis en avant
    }
    majMarqueurs();
    majMoiSurCarte(false);
    setTimeout(() => {
      etat.carte.invalidateSize();
      if (!nouvelle) return;
      const pts = lieux.map(pointCarte).filter(Boolean).map((p) => [p.lat, p.lng]);
      if (pts.length === 1) etat.carte.setView(pts[0], 16);
      else if (pts.length) etat.carte.fitBounds(pts, { padding: [40, 40], maxZoom: 16 });
    }, 0);
  }

  /* =====================================================================
   * 5. Actions, routeur, démarrage
   * ===================================================================== */
  function basculerFavori(id, bouton) {
    const i = etat.favoris.indexOf(id);
    if (i === -1) etat.favoris.push(id);
    else etat.favoris.splice(i, 1);
    stock.ecrire("favoris", etat.favoris);
    const fav = i === -1;
    bouton.setAttribute("aria-pressed", String(fav));
    bouton.setAttribute("aria-label", fav ? t("garde") : t("garder"));
    bouton.innerHTML = icone(fav ? "i-etoile-pleine" : "i-etoile");
  }

  function basculerFiltre(f) {
    if (etat.filtres.has(f)) etat.filtres.delete(f);
    else etat.filtres.add(f);
    document.querySelectorAll('#vue [data-action="filtre"][data-filtre="' + f + '"]').forEach((b) => b.setAttribute("aria-pressed", String(etat.filtres.has(f))));
    const nb = document.querySelector("#vue .nb-filtres");
    if (nb) {
      const n = CRITERES.filter((x) => etat.filtres.has(x)).length;
      nb.textContent = n ? " " + n : "";
    }
    majResultats();
  }

  function surClic(e) {
    if (e.target.closest('[data-action="localiser"], a[href^="#guide-"]')) demarrerBoussole(true);
    if (e.target.closest('.onglets a[data-onglet="carte"]')) {
      etat.carteCat = null;
      etat.carteFemmes = false;
    }
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    const id = el.dataset.id;
    switch (action) {
      case "retour":
        if (etat.navInterne) {
          e.preventDefault();
          history.back();
        }
        break;
      case "trouver": {
        const v = el.dataset.valeur;
        etat.trouver[el.dataset.champ] = v === "oui" ? true : v === "non" ? false : v;
        etat.trouver.perdu = false;
        if (el.dataset.champ === "proche" && v === "oui") demanderPosition();
        suiteTrouver();
        break;
      }
      case "trouver-debut":
        etat.trouver = trouverVide();
        rafraichir();
        window.scrollTo(0, 0);
        break;
      case "sauter":
        e.preventDefault();
        document.getElementById("vue").focus();
        break;
      case "menu-langue": {
        const menu = document.getElementById("menu-langue");
        if (menu.hidden) {
          e.stopPropagation();
          ouvrirMenuLangue(el);
        } else fermerMenus();
        break;
      }
      case "langue":
        changerLangue(el.dataset.valeur);
        break;
      case "filtre":
        basculerFiltre(el.dataset.filtre);
        break;
      case "filtres": {
        etat.filtresOuverts = !etat.filtresOuverts;
        el.setAttribute("aria-expanded", String(etat.filtresOuverts));
        const plus = document.getElementById("filtres-plus");
        if (plus) plus.hidden = !etat.filtresOuverts;
        break;
      }
      case "proche":
        // « Près de moi » : active ou coupe le tri par distance ; demande le GPS si besoin
        if (etat.position && etat.triDistance) {
          etat.triDistance = false;
          etat.positionMessage = null;
          rafraichir();
        } else if (etat.position) {
          etat.triDistance = true;
          rafraichir();
        } else demanderPosition();
        break;
      case "proche-accueil":
      case "proche-aide":
        demanderPosition();
        break;
      case "garder":
        basculerFavori(id, el);
        break;
      case "partager":
        partager(lieu(id));
        break;
      case "copier":
        copier(el.dataset.texte, el);
        break;
      case "avis":
        donnerAvis(id, el.dataset.valeur);
        el.closest(".avis").innerHTML = '<p class="ok">' + icone("i-check") + esc(t("avisMerci")) + "</p>";
        break;
      case "installer":
        if (etat.installation) {
          etat.installation.prompt();
          etat.installation.userChoice.then(() => {
            etat.installation = null;
            rafraichir();
          });
        }
        break;
      case "avis-installer":
        etat.avisInstaller = true;
        majAvisInstaller();
        break;
      case "avis-fermer":
        // Toucher autour du message le ferme aussi ; toucher le message lui-même, non
        if (el.id !== "avis-installer" || e.target === el) fermerAvisInstaller();
        break;
      case "effacer":
        el.hidden = true;
        el.parentElement.querySelector(".effacer-confirmer").hidden = false;
        break;
      case "effacer-non": {
        const boite = el.closest(".effacer");
        boite.querySelector(".effacer-confirmer").hidden = true;
        boite.querySelector('[data-action="effacer"]').hidden = false;
        break;
      }
      case "alerte":
        basculerAlerte(el);
        break;
      case "effacer-oui": {
        if (stock.lire("alertes", []).length) inscrireAlertes([]).catch(() => {});
        if (window.caches) caches.delete("paladines-alertes");
        stock.toutEffacer();
        etat.favoris = [];
        const boite = el.closest(".effacer");
        boite.querySelector(".effacer-confirmer").hidden = true;
        boite.querySelector(".ok").hidden = false;
        break;
      }
      case "moment-pause": {
        etat.momentPause = !etat.momentPause;
        el.setAttribute("aria-pressed", String(etat.momentPause));
        el.setAttribute("aria-label", t(etat.momentPause ? "imReprendre" : "imPause"));
        el.innerHTML = icone(etat.momentPause ? "i-lecture" : "i-pause");
        el.closest(".moment").classList.toggle("en-pause", etat.momentPause);
        break;
      }
      // Carte
      case "carte-cat": {
        // Retoucher la catégorie choisie : retour au menu « Que cherchez-vous ? »
        const avant = etat.carteCat;
        etat.carteCat = avant === el.dataset.valeur ? null : el.dataset.valeur;
        if (avant === null || etat.carteCat === null) rendrePanneauCarte();
        else document.querySelectorAll('#panneau-carte [data-action="carte-cat"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.valeur === etat.carteCat)));
        majMarqueurs();
        cadrerSurLieux();
        break;
      }
      case "carte-tout":
        // Toujours tous les lieux : sans catégorie, sans filtre, sans recherche
        etat.carteCat = "toutes";
        etat.carteOuvert = etat.carteFemmes = false;
        etat.carteTexte = "";
        rendreHautCarte();
        rendrePanneauCarte();
        if (e.detail === 0) document.querySelector(".pc-cat--tout").focus({ preventScroll: true }); // au clavier seulement
        majMarqueurs();
        cadrerSurLieux();
        break;
      case "carte-choix-femmes":
        etat.carteFemmes = true;
        etat.carteCat = "toutes";
        rendreHautCarte();
        rendrePanneauCarte();
        majMarqueurs();
        cadrerSurLieux();
        break;
      case "carte-ouvert":
        etat.carteOuvert = !etat.carteOuvert;
        el.setAttribute("aria-pressed", String(etat.carteOuvert));
        majMarqueurs();
        break;
      case "carte-femmes":
        etat.carteFemmes = !etat.carteFemmes;
        el.setAttribute("aria-pressed", String(etat.carteFemmes));
        majMarqueurs();
        break;
      case "sources-carte": {
        const ouvert = !etat.sourcesOuvertes;
        fermerMenus();
        etat.sourcesOuvertes = ouvert;
        el.setAttribute("aria-expanded", String(ouvert));
        document.getElementById("menu-sources").hidden = !ouvert;
        if (ouvert) e.stopPropagation();
        break;
      }
      case "calques":
        if (!etat.calquesOuverts) fermerMenus();
        etat.calquesOuverts = !etat.calquesOuverts;
        el.setAttribute("aria-expanded", String(etat.calquesOuverts));
        document.getElementById("menu-calques").hidden = !etat.calquesOuverts;
        if (etat.calquesOuverts) e.stopPropagation();
        break;
      case "carte-eq":
        etat.carteEq[el.dataset.valeur] = !etat.carteEq[el.dataset.valeur];
        el.setAttribute("aria-pressed", String(etat.carteEq[el.dataset.valeur]));
        majEquip();
        majMsgCarte();
        break;
      case "fermer-fiche-carte":
        fermerFicheCarte();
        break;
      case "localiser":
        if (etat.guide) {
          etat.guide.suivre = true;
          etat.guide.suivreApres = 0;
          if (etat.position) etat.carte.setView([etat.position.lat, etat.position.lng], Math.max(etat.carte.getZoom(), 17));
          rendreGuide();
        } else if (etat.position && etat.position.source === "gps") centrerSur([etat.position.lat, etat.position.lng]);
        else demanderPosition();
        break;
      case "guide-arreter":
        arreterGuide();
        if (etat.navInterne) history.back();
        else location.hash = "#carte";
        break;
      case "guide-voix":
        if (!etat.guide) break;
        etat.guide.voix = !etat.guide.voix;
        stock.ecrire("guideVoix", etat.guide.voix);
        if (!etat.guide.voix && "speechSynthesis" in window) speechSynthesis.cancel();
        etat.guide.annonces = {};
        rendreGuide();
        break;
      case "guide-reessayer": {
        const g = etat.guide && etat.guide.id;
        arreterGuide();
        if (g) demarrerGuide(g);
        break;
      }
      default:
        break;
    }
  }

  function surSaisie(e) {
    const cible = e.target;
    if (cible.id === "q" && vueCourante().vue !== "recherche") {
      // Comme sur iPhone : dès qu'on tape, la page de recherche s'ouvre et garde le clavier
      etat.recherche = cible.value.slice(0, 60);
      etat.focusRecherche = true;
      location.hash = "#recherche";
      return;
    }
    if (cible.id === "q") {
      clearTimeout(surSaisie.minuterie);
      surSaisie.minuterie = setTimeout(() => {
        etat.recherche = cible.value.trim().slice(0, 60);
        majResultats();
      }, 200);
      return;
    }
    if (cible.id === "q-carte") {
      clearTimeout(surSaisie.minuterie);
      surSaisie.minuterie = setTimeout(() => {
        etat.carteTexte = cible.value.slice(0, 60);
        majMarqueurs();
        cadrerSurLieux();
      }, 200);
    }
  }

  async function surEnvoi(e) {
    const form = e.target;
    if (form.hasAttribute && form.hasAttribute("data-recherche")) {
      e.preventDefault();
      etat.recherche = form.elements.q.value.trim().slice(0, 60);
      if (vueCourante().vue === "recherche") {
        majResultats();
        form.elements.q.blur();
      } else location.hash = "#recherche";
      return;
    }
    if (form.hasAttribute && form.hasAttribute("data-trouver")) {
      e.preventDefault();
      const phrase = form.elements.phrase.value.trim();
      if (!phrase) return;
      const lu = comprendre(phrase);
      const r = etat.trouver;
      // Une phrase complète ce qui est déjà dit ; un nouveau besoin repart de zéro
      const suite = r.besoin && !lu.besoin && !lu.urgence;
      etat.trouver = Object.assign(suite ? r : trouverVide(), { phrase: phrase, urgence: lu.urgence });
      if (lu.besoin) etat.trouver.besoin = lu.besoin;
      if (lu.enfants !== null) etat.trouver.enfants = lu.enfants;
      if (lu.quartier) etat.trouver.quartier = lu.quartier;
      etat.trouver.perdu = !lu.besoin && !lu.urgence && lu.enfants === null && !lu.quartier;
      suiteTrouver();
      return;
    }
    if (!form.classList || !form.classList.contains("form-signaler")) return;
    e.preventDefault();
    const champs = form.querySelector("fieldset");
    const bouton = form.querySelector('button[type="submit"]');
    const msg = form.querySelector(".merci");
    const s = {
      lieu: form.dataset.lieu || "",
      raison: form.elements.raison.value,
      message: form.elements.message.value.trim(),
      langue: etat.langue,
      site: form.elements.site.value
    };
    champs.disabled = true;
    bouton.disabled = true;
    const resultat = navigator.onLine === false ? "attente" : await posterSignalement(s);
    if (resultat === "attente") mettreEnAttente(s);
    if (resultat === "refuse") {
      msg.classList.add("merci--erreur");
      msg.textContent = t("signalerErreur");
      champs.disabled = false;
      bouton.disabled = false;
    } else {
      msg.classList.remove("merci--erreur");
      msg.textContent = t(resultat === "envoye" ? "signalerMerci" : "signalerAttente");
      bouton.hidden = true;
    }
    msg.hidden = false;
  }

  /* ---------- Langue ---------- */
  function changerLangue(l) {
    if (LANGUES.indexOf(l) === -1) return;
    etat.langue = l;
    stock.ecrire("langue", l);
    rafraichirAlertes();
    fermerMenus();
    appliquerReglages();
    rafraichir();
    if (etat.carte && !document.getElementById("vue-carte").hidden) {
      rendreHautCarte();
      rendrePanneauCarte();
      majMarqueurs();
    }
  }

  function remplirMenuLangue() {
    document.getElementById("menu-langue").innerHTML =
      '<p class="menu-titre">' + esc(t("langue")) + "</p>" +
      LANGUES.map((l) =>
        '<button type="button" role="menuitemradio" lang="' + langHtml(l) + '"' + (DROITE_A_GAUCHE.indexOf(l) !== -1 ? ' dir="rtl"' : "") +
        ' data-action="langue" data-valeur="' + l + '" aria-checked="' + (etat.langue === l) + '"><span>' + esc(TR[l].nomLangue) + "</span>" + (etat.langue === l ? icone("i-check") : "") + "</button>"
      ).join("");
  }

  function ouvrirMenuLangue(declencheur) {
    const menu = document.getElementById("menu-langue");
    menu.hidden = false;
    declencheur.setAttribute("aria-expanded", "true");
    const actif = menu.querySelector('[aria-checked="true"]');
    if (actif) actif.focus();
  }

  function fermerMenus() {
    const menu = document.getElementById("menu-langue");
    if (menu && !menu.hidden) {
      menu.hidden = true;
      document.querySelectorAll('[data-action="menu-langue"]').forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
    const sources = document.getElementById("menu-sources");
    if (sources && !sources.hidden) {
      sources.hidden = true;
      etat.sourcesOuvertes = false;
      const b = document.querySelector('[data-action="sources-carte"]');
      if (b) b.setAttribute("aria-expanded", "false");
    }
    const calques = document.getElementById("menu-calques");
    if (calques && !calques.hidden) {
      calques.hidden = true;
      etat.calquesOuverts = false;
      const b = document.querySelector('[data-action="calques"]');
      if (b) b.setAttribute("aria-expanded", "false");
    }
  }

  function appliquerReglages() {
    const html = document.documentElement;
    html.lang = langHtml(etat.langue);
    document.body.classList.toggle("allege", allege());
    html.dir = DROITE_A_GAUCHE.indexOf(etat.langue) !== -1 ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach((el) => {
      el.textContent = t(el.dataset.t);
    });
    document.querySelectorAll("[data-t-label]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.tLabel));
      el.title = t(el.dataset.tLabel);
    });
    document.querySelectorAll(".code-langue").forEach((el) => {
      el.textContent = etat.langue.toUpperCase();
    });
    remplirMenuLangue();
  }

  function majNav(vue) {
    const correspond = {
      accueil: "accueil", cat: "accueil", rubrique: "accueil", recherche: "accueil", proche: "accueil", trouver: "accueil",
      pourvous: "pourvous",
      carte: "carte", guide: "carte",
      urgences: "urgences", aide: "urgences",
      infos: "infos", favoris: "infos", reglages: "infos", alertes: "infos", signaler: "infos", apropos: "infos", qui: "infos", installer: "infos"
    };
    const actif = correspond[vue] || null;
    document.querySelectorAll(".onglets a").forEach((a) => {
      if (a.dataset.onglet === actif) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function majHorsLigne() {
    const coupe = navigator.onLine === false;
    document.getElementById("bandeau-horsligne").hidden = !coupe;
    document.body.classList.toggle("hors-ligne", coupe); // la page se décale d'autant : rien n'est caché
  }

  function majResultats() {
    const h = vueCourante();
    const zone = document.getElementById("resultats");
    if (zone && h.vue === "recherche") zone.innerHTML = htmlResultatsRecherche();
    else if (zone && ["cat", "rubrique", "proche", "favoris"].indexOf(h.vue) !== -1) zone.innerHTML = htmlListe(preparer(lieuxDeLaVue(h), h.vue === "proche"), h.vue !== "cat");
    else return rafraichir();
    majPanneau();
  }

  /* ---------- Routeur ---------- */
  function vueCourante() {
    const h = decodeURIComponent(location.hash.replace(/^#/, "")) || "accueil";
    const i = h.indexOf("-");
    return { vue: i === -1 ? h : h.slice(0, i), param: i === -1 ? "" : h.slice(i + 1) };
  }

  function route(options) {
    const opts = options || {};
    const h = vueCourante();
    const main = document.getElementById("vue");
    majNav(h.vue);
    fermerMenus();
    majAvisInstaller();

    if (h.vue === "carte" || h.vue === "guide") {
      document.body.classList.add("sur-carte");
      if (h.vue === "carte") {
        arreterGuide();
        // « #carte-toilettes » : la carte avec les toilettes et l'eau potable ; « #carte-surs » : les lieux sûrs
        if (h.param === "toilettes") etat.carteEq.t = etat.carteEq.e = true;
        if (h.param === "surs") etat.carteEq.s = true;
        if ((h.param === "toilettes" || h.param === "surs") && etat.carteCat === null) etat.carteCat = "aucune";
      }
      afficherCarte();
      if (h.vue === "guide" && etat.carte) demarrerGuide(h.param);
      return;
    }
    document.body.classList.remove("sur-carte");
    arreterBoussole();
    arreterGuide();
    fermerFicheCarte();
    rangerCarte();
    document.getElementById("vue-carte").hidden = true;
    main.hidden = false;
    main.style.minHeight = "";

    let html;
    switch (h.vue) {
      case "cat": html = vueCategorie(h.param); break;
      case "rubrique": html = vueRubrique(h.param); break;
      case "recherche": html = vueRecherche(); break;
      case "proche": html = vueProche(); break;
      case "pourvous": html = vuePourVous(); break;
      case "favoris": html = vueFavoris(); break;
      case "lieu": html = vueLieu(h.param); break;
      case "urgences": html = vueUrgences(); break;
      case "aide": html = vueAide(); break;
      case "trouver": html = vueTrouver(); break;
      case "infos": html = vueInfos(h.param); break;
      case "reglages": html = vueReglages(); break;
      case "alertes": html = vueAlertes(); break;
      case "signaler": html = vueSignaler(); break;
      case "apropos": html = vueApropos(); break;
      case "qui": html = vueQui(); break;
      case "installer": html = vueInstaller(); break;
      default: html = vueAccueil();
    }
    const afficher = () => {
      // Le fondu peut arriver après un autre rendu qui a déjà remis la carte dans la page : la ressortir d'abord
      rangerCarte();
      main.innerHTML = html;
      main.dataset.vue = h.vue;
      main.classList.toggle("entiere", !!opts.y);
      if (h.vue === "accueil" || h.vue === "") animerMoment();
      if (h.vue === "reglages") dessinerQrSite();
      if (h.vue === "alertes") afficherAlertesRecues();
      majPanneau();
      if (etat.focusRecherche) {
        etat.focusRecherche = false;
        const q = document.getElementById("q");
        if (q) {
          q.focus({ preventScroll: true });
          q.setSelectionRange(q.value.length, q.value.length);
          return;
        }
      }
      if (opts.rafraichir) return;
      const ancre = !h.param ? null : h.vue === "pourvous" ? "pv-" + h.param : h.vue === "infos" ? "fiche-" + h.param : h.vue === "reglages" ? h.param : null;
      const cible = !opts.y && ancre && document.getElementById(ancre);
      if (cible) cible.scrollIntoView();
      else window.scrollTo(0, opts.y || 0);
      if (etat.navInterne) {
        const titre = main.querySelector("h1");
        if (titre) {
          titre.setAttribute("tabindex", "-1");
          titre.focus({ preventScroll: true });
        }
      }
    };
    afficher();
    // Changement d'écran : un fondu court du contenu seulement. (Avant, startViewTransition photographiait
    // toute la page : la barre d'onglets perdait son flou, devenait transparente et sautait.)
    if (!opts.rafraichir && etat.navInterne) {
      main.classList.remove("fondu");
      void main.offsetWidth;
      main.classList.add("fondu");
    }
  }

  // Re-dessine l'écran sans remonter en haut (après un réglage, la position…)
  function rafraichir() {
    const v = vueCourante().vue;
    if (v === "carte" || v === "guide") return;
    route({ rafraichir: true });
  }

  /* ---------- Démarrage ---------- */
  function demarrer() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // Safari : quand la feuille claire arrive sous l'heure, la zone de l'heure passe en gris clair (.teinte-haut)
    window.addEventListener("scroll", () => {
      const b = document.querySelector("#vue > .bande");
      document.body.classList.toggle("defile", !!b && b.getBoundingClientRect().bottom < 24);
    }, { passive: true });
    chargerMeteo();
    // Appli installée sur iPhone : au tout premier lancement, l'écran peut rester décalé jusqu'au premier défilement
    if (navigator.standalone) {
      window.addEventListener("load", () => setTimeout(() => {
        window.scrollBy(0, 1);
        window.scrollBy(0, -1);
      }, 300));
    }
    // La première visite reste libre : le message d'installation attend une autre visite, et jamais en scannant une affiche
    const premiere = stock.lire("premiereVisite", 0);
    if (!premiere) stock.ecrire("premiereVisite", Date.now());
    const autreVisite = !!premiere && Date.now() - premiere > 36e5 && !/[?&](pres|nom)=/.test(location.search);
    document.title = "Paladines"; // discrétion : le titre long d'index.html ne sert qu'aux moteurs de recherche
    lirePositionQR();
    chargerCorrections();
    appliquerCoordonnees();
    appliquerReglages();
    // Le message d'installation s'affiche en même temps que l'accueil, sans attendre
    etat.avisInstaller = autreVisite && Date.now() - stock.lire("avisInstallerLe", 0) > 7 * 864e5;
    route();

    const defilements = {};
    const lienVers = (hash) => '#vue a[href="' + CSS.escape(hash) + '"]';
    let page = (history.state && history.state.page) || Date.now();
    history.replaceState({ page: page }, "");
    window.addEventListener("hashchange", () => {
      etat.navInterne = true;
      // « Retour » : la page revient là où on l'avait laissée ; une page neuve s'ouvre en haut
      const lien = document.querySelector(lienVers(location.hash));
      defilements[page] = { y: window.scrollY, lien: location.hash, haut: lien && lien.getBoundingClientRect().top };
      const connue = history.state && history.state.page;
      if (!connue) history.replaceState({ page: Date.now() }, "");
      page = history.state.page;
      const avant = connue && defilements[page];
      route({ y: avant ? avant.y : 0 });
      // Le lien touché revient exactement où il était sous le doigt
      const touche = avant && avant.haut !== null && document.querySelector(lienVers(avant.lien));
      if (touche) window.scrollBy(0, touche.getBoundingClientRect().top - avant.haut);
    });
    document.addEventListener("click", surClic);
    // Sans écouteur de toucher, Safari (iPhone) n'applique pas :active : pas de retour quand on touche un bouton
    document.addEventListener("touchstart", () => {}, { passive: true });
    document.addEventListener("input", surSaisie);
    document.addEventListener("submit", surEnvoi);
    // Fermer les menus en touchant ailleurs
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#menu-langue, [data-action='menu-langue'], #menu-calques, [data-action='calques'], #menu-sources, [data-action='sources-carte']")) fermerMenus();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const menu = document.getElementById("menu-langue");
      if (!menu.hidden || etat.calquesOuverts || etat.sourcesOuvertes) return fermerMenus();
      if (etat.avisInstaller) return fermerAvisInstaller();
      if (etat.ficheCarte && !document.getElementById("vue-carte").hidden) fermerFicheCarte();
    });
    if (BUREAU.addEventListener) BUREAU.addEventListener("change", () => route({ rafraichir: true }));

    window.addEventListener("online", majHorsLigne);
    window.addEventListener("offline", majHorsLigne);
    majHorsLigne();
    window.addEventListener("online", geocoderManquants);
    geocoderManquants();
    window.addEventListener("online", envoyerEnAttente);
    envoyerEnAttente();
    window.addEventListener("online", envoyerAvis);
    window.addEventListener("online", chargerCorrections);
    envoyerAvis();
    compterVisite();
    compterScan();

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      etat.installation = e;
      if (["reglages", "accueil"].indexOf(vueCourante().vue) !== -1) rafraichir();
    });
    window.addEventListener("appinstalled", () => {
      etat.installation = null;
      stock.ecrire("appliInstallee", true);
      if (["reglages", "accueil"].indexOf(vueCourante().vue) !== -1) rafraichir();
    });

    // « Ouvert », « ferme bientôt » : à jour chaque minute (l'accueil toutes les 5 minutes)
    let minutes = 0;
    setInterval(() => {
      minutes++;
      const v = vueCourante().vue;
      const occupe = document.activeElement && document.activeElement.closest("#vue form, #vue .filtres-plus, #vue details[open]");
      if (["cat", "rubrique", "proche", "favoris", "lieu", "pourvous"].indexOf(v) !== -1 && !occupe) rafraichir();
      if (v === "accueil" && minutes % 5 === 0 && !occupe) rafraichir();
      if (v === "carte" && !etat.guide) majMarqueurs();
    }, 60000);

    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      // Nouvelle version en ligne : la page se recharge une fois, dans les secondes qui suivent l'ouverture
      // (jamais plus tard, pour ne pas perdre ce que la personne fait). Sinon, il fallait l'ouvrir deux fois.
      const ouverture = Date.now();
      const dejaGardee = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (dejaGardee && Date.now() - ouverture < 10000) location.reload();
      });
      if (Date.now() - stock.lire("alertesLe", 0) > 30 * 864e5) rafraichirAlertes();
      navigator.serviceWorker.register("sw.js").catch(() => { /* pas de mode hors ligne, l'appli marche quand même */ });
    }
  }

  // Exposé pour les tests
  window.PALADINES = { statut: statut, distanceM: distanceM };

  demarrer();
})();
