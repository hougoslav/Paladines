/*
 * Page de l'équipe (/equipe, functions/equipe.js) : ce qui se dessine dans le navigateur.
 * - Remplace les identifiants des lieux (« l07 ») par leur nom, partout sur la page.
 * - Onglet « Lieux » : un formulaire par lieu (fermeture temporaire, horaires, téléphone,
 *   message sur la fiche) et un formulaire pour ajouter un lieu. Les formulaires sont envoyés
 *   à /equipe, qui vérifie le mot de passe et enregistre.
 * Les lieux viennent de /data/lieux.js et les noms des besoins de /js/i18n.js.
 */
(function () {
  "use strict";
  // Appli installée sur iPhone : la zone de l'heure devient bleu nuit quand la feuille claire passe dessous
  const bande = document.querySelector(".bande");
  const teinte = document.querySelector(".teinte-haut");
  if (bande && teinte) {
    window.addEventListener("scroll", () => {
      document.body.classList.toggle("defile", bande.getBoundingClientRect().bottom < teinte.offsetHeight + 8);
    }, { passive: true });
  }
  // Onglet « Instagram » : être prévenu·e quand de nouveaux visuels arrivent (functions/_notifs.js, envoyerEquipe)
  const notif = document.getElementById("insta-notif");
  if (notif && "serviceWorker" in navigator && "PushManager" in window) {
    notif.hidden = false;
    notif.addEventListener("click", async () => {
      notif.disabled = true;
      try {
        const reg = await navigator.serviceWorker.register("/sw.js");
        await navigator.serviceWorker.ready;
        if ((await Notification.requestPermission()) !== "granted") throw new Error("refus");
        let abo = await reg.pushManager.getSubscription();
        if (!abo) {
          const b = atob((await (await fetch("/api/alertes", { cache: "no-store" })).json()).cle.replace(/-/g, "+").replace(/_/g, "/"));
          abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(b, (c) => c.charCodeAt(0)) });
        }
        const f = new FormData();
        f.set("action", "insta-abo");
        f.set("abo", JSON.stringify(abo.toJSON()));
        if (!(await fetch("/equipe", { method: "POST", body: f })).ok) throw new Error("envoi");
        notif.textContent = "Ce téléphone sera prévenu.";
      } catch (e) {
        notif.disabled = false;
        notif.textContent = "Impossible. Sur iPhone : ajoutez d'abord cette page à l'écran d'accueil.";
      }
    });
  }

  const D = window.PALADINES_DATA;
  if (!D) return;
  const T = (window.PALADINES_I18N || {}).fr || {};
  const SEMAINE = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
  const NOMS_JOURS = { lun: "Lun.", mar: "Mar.", mer: "Mer.", jeu: "Jeu.", ven: "Ven.", sam: "Sam.", dim: "Dim." };
  const bloc = document.getElementById("donnees-lieux");
  const donnees = bloc ? JSON.parse(bloc.textContent) : { corrections: {}, ajouts: [] };
  // Page /partenaire : seulement les lieux de la structure, sans les outils de l'équipe
  const partenaire = donnees.partenaire || null;
  const tous = D.lieux.concat(donnees.ajouts || []).filter((l) => !partenaire || partenaire.lieux.indexOf(l.id) !== -1);
  const parId = {};
  tous.forEach((l) => { parId[l.id] = l; });

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomCat = (c) => T["cat_" + c] || c;

  // Noms des lieux à la place des identifiants
  document.querySelectorAll("[data-nom-lieu]").forEach((el) => {
    const l = parId[el.dataset.nomLieu];
    if (l) el.textContent = l.nom;
  });

  const zone = document.getElementById("lieux-equipe");
  if (!zone) return;

  // [["09:00","12:00"],["14:00","17:30"]] → « 9h-12h, 14h-17h30 »
  const heure = (h) => { const [a, m] = h.split(":"); return +a + "h" + (m === "00" ? "" : m); };
  const texteJour = (horaires, j) => (horaires && horaires !== "24/7" && horaires[j] ? horaires[j].map((p) => heure(p[0]) + "-" + heure(p[1])).join(", ") : "");

  function champsHoraires(horaires) {
    return (
      '<fieldset><legend>Horaires</legend>' +
      '<label class="case"><input type="checkbox" name="h24"' + (horaires === "24/7" ? " checked" : "") + "> Ouvert 24 h/24, 7 j/7</label>" +
      '<div class="jours">' + SEMAINE.map((j) =>
        '<span id="j-' + j + '">' + NOMS_JOURS[j] + '</span><input name="h_' + j + '" aria-labelledby="j-' + j + '" value="' + esc(texteJour(horaires, j)) + '" placeholder="fermé">'
      ).join("") + "</div>" +
      '<p class="discret">Exemple : 9h-12h, 14h-17h30. Laisser vide si fermé ce jour-là. Tout vide : horaires inconnus (« Appeler avant »).</p>' +
      "</fieldset>"
    );
  }

  const aujourdhui = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());

  function formLieu(l) {
    const c = donnees.corrections[l.id] || {};
    const places = c.places && c.places.jour === aujourdhui ? String(c.places.n) : "";
    const horaires = "horaires" in c ? c.horaires : l.horaires;
    const tel = "tel" in c ? c.tel : l.tel || "";
    const badges = (c.ferme ? '<span class="badge badge--ferme">Fermé</span>' : "") + (Object.keys(c).length ? '<span class="badge">Corrigé</span>' : "") +
      (l.ajoutEquipe ? '<span class="badge">Ajouté</span>' : "") + (c.par && !partenaire ? '<span class="badge">Par ' + esc(c.par) + "</span>" : "");
    // À appeler : ni horaires, ni autre mode d'accès connu, et rien encore noté par l'équipe ; les besoins vitaux d'abord
    const aAppeler = !partenaire && l.tel && !l.horaires && !l.entree && !l.ajoutEquipe && !Object.keys(c).length;
    const rang = ["dormir", "manger", "hygiene", "sante", "ecoute", "accueil"].indexOf(l.cat);
    return (
      "<li" + (aAppeler ? ' data-appel style="--rang:' + (rang === -1 ? 9 : rang) + '"' : "") + '><details class="lieu-equipe" id="lieu-' + esc(l.id) + '"' + (donnees.ok === l.id || location.hash === "#lieu-" + l.id ? " open" : "") + ">" +
      '<summary class="lieu-titre">' + esc(l.nom) + '<span class="badges">' + badges + '</span><br><span class="discret">' + esc(nomCat(l.cat)) + (l.adresse ? " · " + esc(l.adresse) : "") + "</span></summary>" +
      (donnees.ok === l.id ? '<p class="ok-msg" role="status">Enregistré.</p>' : "") +
      (aAppeler ? '<p><a class="bouton bouton--vert" href="tel:' + esc(l.tel.replace(/[^\d+]/g, "")) + '">Appeler le ' + esc(l.tel) + "</a></p>" +
        '<p class="discret">À demander : les horaires de chaque jour, qui est accueilli, s\'il faut un rendez-vous, et s\'il y a des protections périodiques.' + (l.horairesTexte ? "<br>Déjà noté : " + esc(l.horairesTexte) : "") + "</p>" : "") +
      '<form method="post" class="form-lieu">' +
      '<input type="hidden" name="action" value="corriger"><input type="hidden" name="id" value="' + esc(l.id) + '">' +
      '<input type="hidden" name="horaires_origine" value="' + esc(JSON.stringify(l.horaires === undefined ? null : l.horaires)) + '">' +
      '<input type="hidden" name="tel_origine" value="' + esc(l.tel || "") + '">' +
      '<fieldset><legend>Fermé pour quelques jours</legend>' +
      '<label class="case"><input type="checkbox" name="ferme"' + (c.ferme ? " checked" : "") + "> Fermé en ce moment</label>" +
      '<label>Jusqu\'au (inclus, facultatif)<input type="date" name="jusqu" value="' + esc(c.ferme ? c.ferme.jusqu : "") + '"></label>' +
      '<label>Raison (facultatif)<input name="raison" maxlength="120" value="' + esc(c.ferme ? c.ferme.texte : "") + '" placeholder="Travaux, congés…"></label>' +
      "</fieldset>" +
      champsHoraires(horaires) +
      '<label>Téléphone<input name="tel" type="tel" maxlength="30" value="' + esc(tel) + '"></label>' +
      '<label>Places libres aujourd\'hui (facultatif, effacé demain)<input name="places" type="number" min="0" max="999" inputmode="numeric" value="' + places + '"></label>' +
      '<label>Message sur la fiche (facultatif, 200 caractères)<textarea name="note" maxlength="200" placeholder="Ex. : distribution déplacée au 12 rue…">' + esc(c.note || "") + "</textarea></label>" +
      '<button type="submit" class="bouton">Enregistrer</button></form>' +
      (Object.keys(c).length && !l.ajoutEquipe && !partenaire
        ? '<form method="post" onsubmit="return confirm(\'Revenir aux infos d\\\'origine de ce lieu ?\')"><input type="hidden" name="action" value="annuler-correction"><input type="hidden" name="id" value="' + esc(l.id) + '"><button type="submit" class="bouton bouton--petit bouton--gris">Revenir aux infos d\'origine</button></form>'
        : "") +
      (l.ajoutEquipe
        ? '<form method="post" onsubmit="return confirm(\'Supprimer ce lieu de l\\\'appli ?\')"><input type="hidden" name="action" value="supprimer-ajout"><input type="hidden" name="id" value="' + esc(l.id) + '"><button type="submit" class="bouton bouton--petit bouton--gris bouton--danger">Supprimer ce lieu</button></form>'
        : "") +
      "</details></li>"
    );
  }

  function formAjout() {
    return (
      '<details class="carte"><summary class="lieu-titre">+ Ajouter un lieu</summary>' +
      '<form method="post" class="form-lieu"><input type="hidden" name="action" value="ajouter">' +
      '<label>Nom<input name="nom" required maxlength="120"></label>' +
      '<label>Besoin<select name="cat" required>' + D.categories.map((c) => '<option value="' + c.id + '">' + esc(nomCat(c.id)) + "</option>").join("") + "</select></label>" +
      '<label>Adresse (la position est trouvée toute seule)<input name="adresse" maxlength="160" placeholder="12 rue Solférino, 59000 Lille"></label>' +
      '<label>Téléphone<input name="tel" type="tel" maxlength="30"></label>' +
      champsHoraires(null) +
      '<label>Sur place (une chose par ligne)<textarea name="services" maxlength="600"></textarea></label>' +
      '<label>Conditions d\'accès<textarea name="conditions" maxlength="400" placeholder="Sans rendez-vous, gratuit…"></textarea></label>' +
      '<label class="case"><input type="checkbox" name="femmes"> Réservé aux femmes</label>' +
      '<p class="discret">Pas d\'adresse protégée ici : pour un hébergement à l\'adresse secrète, passez par l\'équipe technique.</p>' +
      '<button type="submit" class="bouton">Ajouter le lieu</button></form></details>'
    );
  }

  // Accès partenaires : créer un lien secret pour une structure, voir et retirer les liens
  function htmlPartenaires() {
    const liste = donnees.partenaires || [];
    const lien = (p) => location.origin + "/partenaire?c=" + p.code;
    return (
      '<details class="carte" id="lieu-partenaires"' + (donnees.ok === "partenaires" ? " open" : "") + '><summary class="lieu-titre">Accès partenaires (' + liste.length + ")</summary>" +
      '<p class="discret">Un lien secret par structure : elle met à jour elle-même ses lieux (fermeture, horaires, téléphone, message, places libres du jour). Envoyez-le à la personne de contact. Retirez-le si elle quitte la structure.</p>' +
      '<ul class="cartes">' + liste.map((p) =>
        "<li><p><strong>" + esc(p.nom) + '</strong><br><span class="discret">' + p.lieux.map((id) => esc((parId[id] || {}).nom || id)).join(" · ") + "</span></p>" +
        '<p><input readonly value="' + esc(lien(p)) + '" aria-label="Lien de ' + esc(p.nom) + '" onclick="this.select()"></p>' +
        '<form method="post" onsubmit="return confirm(\'Retirer cet accès ? Le lien ne marchera plus.\')"><input type="hidden" name="action" value="supprimer-partenaire"><input type="hidden" name="code" value="' + esc(p.code) + '"><button type="submit" class="bouton bouton--petit bouton--gris bouton--danger">Retirer l\'accès</button></form></li>'
      ).join("") + "</ul>" +
      '<form method="post" class="form-lieu"><input type="hidden" name="action" value="creer-partenaire">' +
      '<label>Nom de la structure<input name="nom" required maxlength="80" placeholder="Ex. : Accueil de jour Frédéric Ozanam"></label>' +
      '<label>Ses lieux (plusieurs possibles : sur ordinateur, Ctrl ou Cmd + clic)<select name="lieux" multiple required size="8">' +
      tous.slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map((l) => '<option value="' + esc(l.id) + '">' + esc(l.nom) + "</option>").join("") + "</select></label>" +
      '<button type="submit" class="bouton">Créer le lien</button></form></details>'
    );
  }

  if (partenaire) {
    zone.innerHTML = '<ul class="cartes liste-lieux">' + tous.map(formLieu).join("") + "</ul>";
    const cible = document.getElementById(location.hash.slice(1));
    if (cible) cible.scrollIntoView();
    return;
  }

  // Lieux qui diffèrent sur Soliguide (data/soliguide-ecarts.json, écrit chaque lundi par outils/soliguide.mjs)
  function montrerEcartsSoliguide(j) {
    if (!j || !Array.isArray(j.ecarts)) return;
    j.ecarts.forEach((e) => {
      const d = document.getElementById("lieu-" + e.id);
      if (!d) return;
      d.parentElement.dataset.soliguide = "";
      d.querySelector(".badges").insertAdjacentHTML("beforeend", '<span class="badge badge--ferme">Soliguide diffère</span>');
      d.querySelector("summary").insertAdjacentHTML("afterend", '<div class="carte"><p><strong>Différent sur Soliguide</strong> (comparé le ' + esc(j.date) + ") : à appeler pour savoir qui a raison.</p><ul>" +
        e.diffs.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
        (/^https:\/\/soliguide\.fr\//.test(e.soliguide) ? '<p><a href="' + esc(e.soliguide) + '" target="_blank" rel="noopener noreferrer">Voir la fiche Soliguide</a></p>' : "") + "</div>");
    });
    const n = zone.querySelectorAll("[data-soliguide]").length;
    if (!n) return;
    soli.parentElement.hidden = false;
    soli.nextElementSibling.textContent = "Différent sur Soliguide (" + n + ")";
  }

  // Changements d'horaires trouvés sur les sites officiels (data/horaires-a-valider.json, écrit chaque semaine).
  // « Valider » remplit le formulaire du lieu et l'envoie ; « Ignorer » cache la ligne sur ce téléphone.
  const texteSemaine = (h) => (h === "24/7" ? "24 h/24, 7 j/7" : !h ? "inconnus" : SEMAINE.filter((j) => h[j] && h[j].length).map((j) => NOMS_JOURS[j] + " " + texteJour(h, j)).join(" · "));
  function montrerAValider(j) {
    if (!j || !Array.isArray(j.changements)) return;
    let ignores = [];
    try { ignores = JSON.parse(localStorage.getItem("equipe.ignores")) || []; } catch (e) { /* rien d'ignoré */ }
    const actuel = (id, champ) => { const c = donnees.corrections[id] || {}; return champ in c ? c[champ] : (parId[id] || {})[champ]; };
    const restants = j.changements.filter((x) => parId[x.id] && ignores.indexOf(JSON.stringify(x)) === -1 && (
      ("horaires" in x && texteSemaine(x.horaires) !== texteSemaine(actuel(x.id, "horaires"))) ||
      ("tel" in x && x.tel !== actuel(x.id, "tel")) ||
      ("note" in x && x.note !== (actuel(x.id, "note") || "")) ||
      ("ferme" in x && !actuel(x.id, "ferme"))));
    if (!restants.length) return;
    const avant = (id, champ) => (champ === "horaires" ? texteSemaine(actuel(id, champ)) : actuel(id, champ) || "rien");
    const ligne = (x, champ, nom, apres) => (champ in x ? "<p><strong>" + nom + '</strong><br><span class="discret">Dans l\'appli : ' + esc(avant(x.id, champ)) + "</span><br>Nouveau : " + esc(apres) + "</p>" : "");
    const bloc = document.getElementById("a-valider");
    bloc.innerHTML = '<h2>Changements à valider (' + restants.length + ')</h2><p class="discret">Trouvés sur les sites officiels le ' + esc(j.date.split("-").reverse().join("/")) + ". Rien ne change dans l'appli sans votre accord.</p>" +
      '<ul class="cartes">' + restants.map((x, i) =>
        '<li><p class="lieu-titre">' + esc(parId[x.id].nom) + "</p>" +
        ligne(x, "horaires", "Horaires", texteSemaine(x.horaires)) +
        ligne(x, "tel", "Téléphone", x.tel) +
        ligne(x, "note", "Message sur la fiche", x.note) +
        ("ferme" in x ? "<p><strong>Fermé</strong><br>" + esc([x.ferme.texte, x.ferme.jusqu && "jusqu'au " + x.ferme.jusqu.split("-").reverse().join("/")].filter(Boolean).join(", ")) + "</p>" : "") +
        (x.extrait ? '<p class="discret">Lu sur le site : « ' + esc(x.extrait) + " »</p>" : "") +
        (/^https?:\/\//.test(x.preuve) ? '<p><a href="' + esc(x.preuve) + '" target="_blank" rel="noopener noreferrer">Voir la page</a></p>' : "") +
        '<p class="boutons"><button type="button" class="bouton" data-valider="' + i + '">Valider</button> <button type="button" class="bouton bouton--gris" data-ignorer="' + i + '">Ignorer</button></p></li>'
      ).join("") + "</ul>";
    bloc.addEventListener("click", (e) => {
      const v = e.target.closest("[data-valider]");
      const g = e.target.closest("[data-ignorer]");
      if (g) {
        try { localStorage.setItem("equipe.ignores", JSON.stringify(ignores = ignores.concat(JSON.stringify(restants[g.dataset.ignorer])).slice(-200))); } catch (err) { /* navigation privée : caché jusqu'au prochain chargement */ }
        g.closest("li").remove();
      }
      if (!v) return;
      const x = restants[v.dataset.valider];
      const f = document.querySelector("#lieu-" + x.id + " .form-lieu").elements;
      if ("horaires" in x) {
        f.h24.checked = x.horaires === "24/7";
        SEMAINE.forEach((jour) => { f["h_" + jour].value = texteJour(x.horaires, jour); });
      }
      if ("tel" in x) f.tel.value = x.tel;
      if ("note" in x) f.note.value = x.note;
      if ("ferme" in x) {
        f.ferme.checked = true;
        f.jusqu.value = x.ferme.jusqu || "";
        f.raison.value = x.ferme.texte || "";
      }
      v.disabled = true;
      f.id.form.submit();
    });
  }

  zone.innerHTML =
    '<div id="a-valider"></div>' +
    htmlPartenaires() +
    formAjout() +
    '<h2>Lieux (' + tous.length + ')</h2>' +
    '<input type="search" class="chercher" placeholder="Chercher un lieu" aria-label="Chercher un lieu">' +
    '<label class="case"><input type="checkbox" class="filtre-appel"><span></span></label>' +
    '<label class="case" hidden><input type="checkbox" class="filtre-soliguide"><span></span></label>' +
    '<ul class="cartes liste-lieux">' + tous.map(formLieu).join("") + "</ul>";

  const chercher = zone.querySelector(".chercher");
  const normal = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const appel = zone.querySelector(".filtre-appel");
  const soli = zone.querySelector(".filtre-soliguide");
  appel.nextElementSibling.textContent = "À appeler : horaires inconnus (" + zone.querySelectorAll("[data-appel]").length + ")";
  const filtrer = () => {
    const q = normal(chercher.value.trim());
    zone.querySelector(".liste-lieux").classList.toggle("par-rang", appel.checked);
    zone.querySelectorAll(".liste-lieux > li").forEach((li) => {
      li.hidden = (q && normal(li.textContent).indexOf(q) === -1) || (appel.checked && !("appel" in li.dataset)) || (soli.checked && !("soliguide" in li.dataset));
    });
  };
  chercher.addEventListener("input", filtrer);
  appel.addEventListener("change", filtrer);
  soli.addEventListener("change", filtrer);
  fetch("/data/soliguide-ecarts.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(montrerEcartsSoliguide).catch(() => {});
  fetch("/data/horaires-a-valider.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(montrerAValider).catch(() => {});
  const cible = document.getElementById(location.hash.slice(1));
  if (cible) cible.scrollIntoView();
})();
