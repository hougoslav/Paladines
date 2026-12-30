/*
 * Les versions de l'appli et ce que chacune a apporté, montrées sur la page de l'équipe
 * (/equipe → Statistiques). La plus récente en premier.
 *
 * À chaque nouvelle version : ajouter ici une entrée en haut de la liste. Dans sw.js,
 * VERSION vaut « paladines-v<numéro>.<révision> » (ex. paladines-v21.0) : augmenter la
 * révision à chaque mise en ligne, même sans nouvelle version affichée ici.
 */
export const VERSIONS = [
  {
    v: 59,
    date: "2026-12-30",
    titre: "Plus sûre, plus claire",
    nouveautes: [
      "Les lieux où l'on peut entrer tout de suite passent en premier ; ceux où il faut être envoyée par un service passent à la fin.",
      "Les jours fériés, l'appli écrit « Jour férié : appelez avant » au lieu d'annoncer des lieux ouverts.",
      "Fiches des lieux : qui peut venir, comment venir et ce qu'on y trouve, dans toutes les langues.",
      "« Je ne me sens pas en sécurité » ne propose que des lieux vérifiés, ouverts jour et nuit, avec leur adresse.",
      "Accueil : les besoins sont en haut. Le message d'installation attend la deuxième visite.",
      "Sans internet, la carte dessine les rues et le bandeau ne cache plus rien.",
      "Les trois lieux réservés aux hommes ne s'affichent plus.",
      "v59.1 : tous les téléphones rechargent les bons fichiers après la mise en ligne."
    ]
  },
  {
    v: 58,
    date: "2026-12-17",
    titre: "Recherche plus juste",
    nouveautes: [
      "La recherche comprend une phrase : « je cherche une douche » ou « j'ai faim » trouvent les bons lieux, et « Restos du coeur » s'écrit sans « œ ».",
      "Les lieux dont le nom ou le besoin correspond passent en premier dans les résultats.",
      "Une correction de l'équipe arrive sur les téléphones en une minute au lieu de cinq.",
      "Page de l'équipe : les cases à cocher sont à côté de leur texte, et la liste des changements à valider est toujours la dernière."
    ]
  },
  {
    v: 57,
    date: "2026-12-14",
    titre: "Aidez-moi à trouver",
    nouveautes: [
      "Nouveau bouton sur l'accueil : quelques questions (« J'ai faim », « Je ne sais pas où dormir »…) ou une phrase écrite, et l'appli propose trois lieux avec « Appeler » et « Y aller ».",
      "Sans intelligence artificielle et sans internet : l'appli reconnaît des mots, dans toutes les langues. Rien n'est envoyé ni gardé.",
      "En cas de danger, d'envie de mourir ou d'urgence médicale, le bon numéro s'affiche tout de suite."
    ]
  },
  {
    v: 56,
    date: "2026-12-14",
    titre: "Horaires relus chaque semaine",
    nouveautes: [
      "Chaque semaine, les sites officiels des lieux sont relus. Les changements trouvés arrivent en haut de l'onglet « Lieux » : « Valider » met l'appli à jour, « Ignorer » cache la ligne sur ce téléphone.",
      "Les téléphones prévenus pour Instagram reçoivent aussi une notification quand il y a des changements à valider."
    ]
  },
  {
    v: 55,
    date: "2026-12-14",
    titre: "Des verbes pour les catégories",
    nouveautes: [
      "Toutes les catégories portent maintenant un verbe, dans toutes les langues : « Fuir les violences », « S'habiller », « Faire ses papiers », « Se connecter », « S'équiper ». Les anciens mots (vêtements, droits, wifi) marchent toujours dans la recherche."
    ]
  },
  {
    v: 54,
    date: "2026-12-11",
    titre: "Tirer pour recharger",
    nouveautes: [
      "Dans l'appli installée et dans l'espace équipe : tout en haut de la page, tirer vers le bas recharge la page. Un petit rond se remplit, puis tourne pendant le chargement. Rien sur la carte."
    ]
  },
  {
    v: 53,
    date: "2026-12-11",
    titre: "Instagram dans l'espace équipe",
    nouveautes: [
      "Nouvel onglet « Instagram » dans l'espace équipe : les visuels de la semaine (stories et publications) à valider. « Valider et publier » les met en ligne sur @paladines_junia ; « Demander un changement » laisse une note.",
      "Bilan du compte dans le même onglet : abonné·es, dernières publications, j'aime et commentaires."
    ]
  },
  {
    v: 52,
    date: "2026-12-11",
    titre: "Français facile",
    nouveautes: [
      "Nouveau choix dans les langues : « Français facile ». Phrases courtes et affichage allégé : 5 gros boutons à l'accueil (dormir, manger, se laver, se soigner, violences), le 115 et l'aide en cas de peur.",
      "En Français facile, la fiche d'un lieu garde l'essentiel : ouvert ou fermé, y aller, appeler, l'adresse et les heures."
    ]
  },
  {
    v: 51,
    date: "2026-12-11",
    titre: "Espace partenaires, affiches, Soliguide",
    nouveautes: [
      "Espace partenaires : l'équipe crée un lien secret par structure (onglet « Lieux »). La structure met à jour elle-même ses lieux : fermeture, horaires, téléphone, message, places libres du jour.",
      "Places libres aujourd'hui : affichées sur la fiche du lieu, le jour même seulement.",
      "Affiches : chaque affiche QR est comptée sous son nom (onglet « Statistiques »), sans rien sur la personne.",
      "Soliguide : chaque lundi, les lieux dont les horaires, le téléphone ou la fermeture diffèrent sur Soliguide sont signalés dans l'onglet « Lieux » (il faut la clé API de Solinum)."
    ]
  },
  {
    v: 50,
    date: "2026-12-09",
    titre: "Italien et Infos pratiques plus claires",
    nouveautes: [
      "L'appli existe maintenant en italien : 10 langues en tout.",
      "« Infos pratiques » : une seule entrée par page (la langue est dans « Réglages »), et la carte « Un projet étudiant JUNIA » y est rangée, au lieu de l'accueil.",
      "« Mes lieux gardés » devient « Mes lieux favoris »."
    ]
  },
  {
    v: 49,
    date: "2026-12-04",
    titre: "Horaires complétés",
    nouveautes: [
      "25 lieux de plus ont leurs horaires, trouvés sur des sites publics et associatifs.",
      "53 lieux sans heures d'ouverture disent comment y accéder : sur rendez-vous, par téléphone, sur orientation…",
      "Page de l'équipe, onglet « Lieux » : une case « À appeler » montre les lieux dont les horaires restent inconnus, les plus importants d'abord."
    ]
  },
  {
    v: 48,
    date: "2026-12-04",
    titre: "Notifications",
    nouveautes: [
      "Dans « Infos pratiques » : des notifications à activer ou couper, sur trois sujets (grand froid et canicule, hébergement, lieux qui ouvrent ou ferment). Coupées au départ.",
      "Les messages reçus restent lisibles dans l'appli, même sans internet. L'écran verrouillé ne montre rien de sensible.",
      "Page de l'équipe : un onglet « Alertes » pour écrire un message. L'alerte météo part toute seule."
    ]
  },
  {
    v: 47,
    date: "2026-12-03",
    titre: "Apparence d'avant",
    nouveautes: [
      "L'accueil et les listes retrouvent l'apparence d'avant les essais de mise en page. Les corrections de bugs restent."
    ]
  },
  {
    v: 46,
    date: "2026-12-03",
    titre: "Retour à la mise en page précédente",
    nouveautes: [
      "La mise en page de la v45 est retirée, à la demande de l'équipe.",
      "Barre du bas : cinq onglets de même largeur, « Femmes » bien au centre."
    ]
  },
  {
    v: 45,
    date: "2026-12-03",
    titre: "Plus simple et plus aéré",
    nouveautes: [
      "Accueil : une question et dix grandes cases, puis l'aide d'urgence en deux gros boutons.",
      "Listes : une carte par lieu, avec « Appeler » et « Y aller » écrits en toutes lettres.",
      "Fiches : les heures d'aujourd'hui d'abord. Urgences : les trois numéros les plus utiles en grand.",
      "iPhone : l'étape des trois barres revient dans le mode d'emploi pour installer l'appli."
    ]
  },
  {
    v: 44,
    date: "2026-12-03",
    titre: "Finitions et fluidité",
    nouveautes: [
      "iPhone : le mode d'emploi pour installer l'appli commence par « Partager ».",
      "Plus de rectangle bleu en bas de la carte, et le logo n'est plus coupé.",
      "« Retour » ramène là où on en était dans la liste ; les longues listes s'ouvrent plus vite.",
      "Listes, cartes « En ce moment », onglets et panneau de la carte plus soignés."
    ]
  },
  {
    v: 43,
    date: "2026-12-03",
    titre: "Message d'installation en grand",
    nouveautes: [
      "Le message qui explique comment installer l'appli s'affiche dès l'arrivée sur le site, en grand, devant l'accueil flouté."
    ]
  },
  {
    v: 42,
    date: "2026-12-03",
    titre: "Installer l'appli, bien visible",
    nouveautes: [
      "Sur téléphone, un bandeau jaune en haut de l'accueil et une notification expliquent, étape par étape, comment ajouter Paladines à l'écran d'accueil.",
      "Les étapes suivent le téléphone : iPhone récent, iPhone plus ancien ou Android.",
      "Carte : un bouton « Tout voir » toujours présent à côté des catégories, qui ne glissent plus que de gauche à droite."
    ]
  },
  {
    v: 41,
    date: "2026-12-02",
    titre: "Carte plus fluide",
    nouveautes: [
      "La carte suit le doigt plus vite, dessine moins de détails inutiles, et les boutons posés dessus ne floutent plus le fond (très coûteux pour le téléphone).",
      "Vus de loin, les lieux proches sont réunis en un rond avec leur nombre ; on le touche pour s'approcher.",
      "« Tout voir » se cadre sur les lieux, au lieu de rester très loin."
    ]
  },
  {
    v: 40,
    date: "2026-12-02",
    titre: "Une carte plus fluide",
    nouveautes: [
      "En ouvrant la carte, un menu demande d'abord « Que cherchez-vous ? » : Dormir, Manger, Se laver…, « Pour les femmes » ou « Tout voir ». La carte n'affiche que ces lieux : elle est bien plus fluide.",
      "Retoucher la catégorie choisie ramène au menu ; on peut aussi chercher un lieu par son nom."
    ]
  },
  {
    v: 39,
    date: "2026-12-02",
    titre: "Dans Safari, une zone de l'heure discrète",
    nouveautes: [
      "Dans Safari, la zone de l'heure prend la couleur de ce qu'il y a dessous : bleu nuit en haut des pages, gris clair quand on fait défiler, couleur du plan sur la carte."
    ]
  },
  {
    v: 38,
    date: "2026-12-02",
    titre: "Retour à l'écran jusqu'en haut",
    nouveautes: [
      "L'appli installée va de nouveau jusqu'en haut, derrière l'heure, avec le léger flou qu'ajoute l'iPhone (la bande de la v37 était moins jolie). Pour en profiter, supprimez l'icône Paladines puis réinstallez-la une fois."
    ]
  },
  {
    v: 37,
    date: "2026-12-02",
    titre: "Essai : bande sous l'heure (annulé en v38)",
    nouveautes: [
      "Essai d'une bande de couleur sous l'heure à la place du flou de l'iPhone, retiré le jour même."
    ]
  },
  {
    v: 36,
    date: "2026-12-02",
    titre: "Plus de voile en haut de l'écran",
    nouveautes: [
      "Dans l'appli installée, l'écran va jusqu'en haut, derrière l'heure : plus de bande bleue en faisant défiler, plus d'ombre en haut de la carte."
    ]
  },
  {
    v: 35,
    date: "2026-12-02",
    titre: "Une flèche sur votre position, des onglets qui ne sautent plus",
    nouveautes: [
      "Sur la carte, une flèche et un faisceau bleu sur « vous êtes ici » montrent dans quelle direction vous regardez (boussole du téléphone ; sur iPhone, l'appli la demande quand vous touchez le bouton de position ou « Y aller »).",
      "En marchant, si la boussole ne répond pas, la flèche suit la direction donnée par le GPS.",
      "La barre d'onglets en bas ne saute plus et ne devient plus transparente quand on change de page : seul le contenu fait un fondu."
    ]
  },
  {
    v: 34,
    date: "2026-12-01",
    titre: "Roubaix et Tourcoing, transports, onglet Femmes",
    nouveautes: [
      "Un onglet « Femmes » en couleur dans la barre du bas : les lieux pensés pour les femmes en un geste.",
      "L'onglet « Infos » s'appelle maintenant « Infos pratiques ».",
      "16 lieux de Roubaix et de Tourcoing (Maison des Femmes, accueils de jour, repas, santé, droits, écoute, médiathèques), relevés sur internet, à confirmer par téléphone.",
      "Métro, tram et bus : sur chaque fiche, les arrêts les plus proches avec leurs lignes et le temps à pied ; sur la carte, un calque « Arrêts » et le guidage à pied jusqu'à l'arrêt.",
      "Nouvelle page « Qui sommes-nous ? » avec le logo JUNIA, et une place pour les partenaires (data/partenaires.js).",
      "Installer l'appli devient plus simple : le bouton direct quand le téléphone le permet, sinon une page pas à pas pour iPhone et Android, proposée dès l'accueil."
    ]
  },
  {
    v: 33,
    date: "2026-11-30",
    titre: "Une couleur par catégorie",
    nouveautes: [
      "Chaque grande catégorie a sa couleur (Dormir en indigo, Manger en ocre, Se laver en bleu canard…) : sur l'accueil, dans les listes, dans le panneau et sur les repères de la carte.",
      "Sur la carte, un lieu ouvert a un repère plein de sa couleur ; un lieu fermé, un repère blanc avec le pictogramme en couleur.",
      "Le logo et le nom « Paladines » sont plus grands en haut de l'écran."
    ]
  },
  {
    v: 32,
    date: "2026-11-17",
    titre: "Plus lisible et plus facile à toucher",
    nouveautes: [
      "Les textes suivent partout les mêmes tailles, comme sur iPhone ; les petits textes gris sont un peu plus grands.",
      "Tous les boutons, les numéros de téléphone et les repères de la carte se touchent facilement du doigt (44 px au moins).",
      "Les textes clairs sur les cartes bleues de « En ce moment » et « Pour les femmes » sont mieux lisibles.",
      "« Appeler le 115 » dans « En ce moment » est maintenant vert, comme tous les boutons « Appeler ».",
      "Un bouton réagit dès qu'on le touche, pas seulement quand on lève le doigt.",
      "Si le téléphone demande moins d'animations ou moins de transparence, l'appli le respecte partout (plus de fondu entre les écrans, menus et boutons sans effet de verre).",
      "Sur ordinateur : le menu en haut est plus lisible (« Urgences » surtout) et la carte ne disparaît plus en passant d'une liste à une autre page."
    ]
  },
  {
    v: 31,
    date: "2026-11-13",
    titre: "Nouvelle appli, refaite de zéro",
    nouveautes: [
      "Chaque écran commence par un bandeau bleu nuit avec le plan des rues de Lille, puis des cartes blanches simples.",
      "Accueil : la recherche, « Ouvert maintenant, près de moi », puis « En ce moment » tout en haut, « Pour les femmes » en grand et les besoins en icônes.",
      "« En ce moment » : les infos utiles défilent seules en cartes (froid ou chaleur, plan hiver, où dormir ce soir, repas, douches, lieux pour les femmes, réouvertures), avec une barre qui montre la carte en cours ; on peut les arrêter ou les faire glisser.",
      "Onglet Carte comme l'app Plans : la carte en plein écran, un petit panneau avec la recherche et une rangée de catégories ; choisir une catégorie montre ses lieux sur la carte. Les mentions de la carte sont derrière le bouton i.",
      "Sur ordinateur : menu en haut à droite et carte à droite des listes et des fiches.",
      "Retirés à la demande de l'équipe : le bouton « Quitter », le carnet et la lecture facile.",
      "Nouveau logo pour l'appli et pour la page de l'équipe : la lanterne bleu nuit sur fond blanc.",
      "La page de l'équipe a le même style que l'appli : bandeau bleu nuit, cartes blanches, onglets en bas.",
      "iPhone : le plan du bandeau monte jusqu'en haut de la page, sans bande ni flou, et plus de bande bleue sous la carte.",
      "Les onglets sont en bas de l'écran ; la carte ne fait plus redéplier la barre de Safari, ils y sont donc à la même place que sur les autres onglets.",
      "Après une mise à jour, l'appli se recharge seule à l'ouverture : plus besoin de l'ouvrir deux fois."
    ]
  },
  {
    v: 30,
    date: "2026-11-12",
    titre: "Appli refaite de zéro : style Apple, simple et clair",
    nouveautes: [
      "Une seule mise en forme, refaite de zéro dans le style des applis Apple : fond gris clair, cartes blanches, grands titres, listes simples.",
      "Accueil épuré : la recherche, « Ouvert maintenant, près de moi », les catégories et « Je ne me sens pas en sécurité ». Les infos qui défilaient sont remplacées par une ligne par alerte (froid, plan hiver…).",
      "Dès qu'on tape dans « Que recherchez-vous ? », la page de recherche s'ouvre avec les résultats.",
      "Fiche d'un lieu comme dans Plans : Itinéraire et Appeler en grand, puis Envoyer, Garder, Écouter ; les infos rangées dans des cartes.",
      "Le mode sombre du téléphone est suivi automatiquement.",
      "Sur ordinateur : le menu passe dans une barre à gauche, la carte reste à droite des listes."
    ]
  },
  {
    v: 29,
    date: "2026-11-12",
    titre: "Nouvelle appli : recherche, catégories comme Soliguide, Liquid Glass et version ordinateur",
    nouveautes: [
      "Sur l'accueil, « Que recherchez-vous ? » : on tape un mot (repas, douche, médecin…) et les lieux qui correspondent s'affichent. Le mot n'apparaît jamais dans l'adresse de la page.",
      "Les catégories reprennent celles de Soliguide : Hébergement et logement, Alimentation, Hygiène et bien-être, Santé, Accueil de jour, Conseil et démarches, Matériel, Technologie, plus « Violences, écoute » et « Pour les femmes » mis en avant. « Toutes les catégories » montre les 213 lieux.",
      "Nouveau style Liquid Glass blanc et bleu Paladines : verre translucide, bandeau bleu avec des repères qui flottent, panneau des catégories qui le chevauche.",
      "Sur ordinateur : le menu passe en haut, l'accueil s'élargit, et chaque liste ou fiche montre ses lieux sur la carte, à droite.",
      "La carte, le GPS, le guidage à pied et l'appli sans connexion marchent comme avant."
    ]
  },
  {
    v: 28,
    date: "2026-11-12",
    titre: "Nouveau style : blanc et bleu Paladines",
    nouveautes: [
      "L'appli passe du fond bleu nuit à un fond blanc, plus clair et plus lisible en plein jour, inspiré des sites d'aide comme Soliguide.",
      "Sur l'accueil, un bandeau bleu Paladines avec le grand bouton blanc « Ouvert maintenant, près de moi ».",
      "Les besoins sont des cartes blanches avec leur pictogramme bleu ; le jaune disparaît, le bleu Paladines sert aux boutons et aux choix.",
      "Les couleurs d'action ne changent pas : vert pour appeler, rouge pour quitter et les urgences, bleu vif pour l'itinéraire."
    ]
  },
  {
    v: 27,
    date: "2026-11-12",
    titre: "157 lieux de plus à Lille, Lomme et Hellemmes",
    nouveautes: [
      "213 lieux au lieu de 56 : accueils, distributions des Restos du Cœur, épiceries solidaires, permanences du CIDFF, points-justice, mairies de quartier, Maisons Nord Solidarités, médiathèques, musées gratuits…",
      "Repérés à partir de la liste Soliguide, puis chacun revérifié sur les sites officiels (Ville, Département, associations), avec les sources sur la fiche.",
      "Lieux réservés aux femmes bien rangés : accueil santé de l'ADSF, lits de soins pour femmes d'Eole, Maison des Marraines.",
      "Les lieux fermés en ce moment (centres des Restos du Cœur avant la campagne d'hiver) affichent « Fermé en ce moment ».",
      "41 lieux encore peu sûrs sont à confirmer par téléphone (liste dans docs/LIEUX-LILLE.md)."
    ]
  },
  {
    v: 26,
    date: "2026-10-12",
    titre: "6 nouvelles langues",
    nouveautes: [
      "L'appli parle maintenant 9 langues : français, anglais, arabe, espagnol, roumain, ukrainien, dari, pachto et tigrinya.",
      "Le dari et le pachto s'écrivent de droite à gauche, comme l'arabe ; les numéros et les heures restent en chiffres habituels.",
      "La langue du téléphone est choisie toute seule ; on la change avec le globe en haut ou dans Réglages.",
      "« Écouter » n'apparaît que si le téléphone a une voix pour la langue choisie.",
      "Traductions à faire relire par des personnes qui parlent ces langues ; les fiches des lieux restent en français."
    ]
  },
  {
    v: 25,
    date: "2026-10-12",
    titre: "Mon carnet, lecture facile, guide pour les pros",
    nouveautes: [
      "« Mon carnet » (depuis « Gardés ») : rendez-vous, numéros utiles avec bouton « Appeler », et notes. Tout reste sur le téléphone, rien n'est envoyé.",
      "Le rendez-vous du jour ou du lendemain s'affiche sur l'accueil.",
      "Discrétion : le carnet peut s'effacer tout seul en appuyant sur « Quitter ».",
      "Réglages → « Lecture facile » : textes et pictogrammes plus grands, et un bouton « Écouter la page » sur chaque écran.",
      "Nouvelle page pour les travailleuses sociales et les maraudes (paladines.pages.dev/pro.html) : comment présenter l'appli, QR code, à imprimer."
    ]
  },
  {
    v: 24,
    date: "2026-10-12",
    titre: "L'équipe corrige les lieux elle-même",
    nouveautes: [
      "Page de l'équipe : nouvel onglet « Lieux » pour fermer un lieu quelques jours, changer ses horaires ou son numéro, ou afficher un court message sur sa fiche, sans toucher au code.",
      "On peut aussi y ajouter un lieu : sa position est trouvée toute seule à partir de l'adresse.",
      "Les téléphones reçoivent les corrections en quelques minutes et les gardent sans internet ; un lieu fermé apparaît « Fermé en ce moment ».",
      "Chaque signalement a un lien « Corriger ce lieu ».",
      "Sur chaque fiche : « Ce lieu vous a aidée ? » Oui / Non, sans rien écrire, un avis par lieu et par mois. Les réponses sont dans « Statistiques », les lieux avec le plus de « Non » en premier."
    ]
  },
  {
    v: 23,
    date: "2026-10-12",
    titre: "Toilettes, eau potable et lieux sûrs",
    nouveautes: [
      "Sur la carte, trois nouveaux boutons : « Toilettes » (70), « Eau » (87 fontaines) et « Lieux sûrs » (commissariats et urgences des hôpitaux), avec « Y aller ».",
      "Nouveau bouton rouge « Je ne me sens pas en sécurité » (accueil et urgences) : appeler le 17, SMS au 114 déjà écrit si l'on ne peut pas parler, le lieu sûr le plus proche, la pharmacie de garde (3237) et le 3919.",
      "Infos pratiques : lien direct vers Reconnect, coffre-fort numérique gratuit pour garder une copie de ses papiers.",
      "Ces données viennent d'OpenStreetMap et sont mises à jour chaque mois."
    ]
  },
  {
    v: 22,
    date: "2026-10-12",
    titre: "Guidage à pied, même sans réseau",
    nouveautes: [
      "« Itinéraire » guide pas à pas dans l'appli, comme une appli GPS : flèche, distance avant le virage, nom de la rue, temps restant et heure d'arrivée.",
      "Marche sans internet : le plan des rues de Lille est gardé sur le téléphone et le chemin est calculé dessus ; la position n'est jamais envoyée.",
      "Nouveau chemin calculé tout seul si l'on s'écarte ; petite vibration avant chaque virage ; voix possible (coupée par défaut, par discrétion).",
      "Sur la carte, toucher un lieu ouvre une carte simple en bas de l'écran : ouvert ou non, distance, et les boutons « Y aller », « Appeler », « Voir la fiche ».",
      "Correction : les boutons secondaires (Copier, Voir la fiche…) sont de nouveau en verre et non en jaune."
    ]
  },
  {
    v: 21,
    date: "2026-10-12",
    titre: "Refonte : plus simple, bleu nuit et jaune",
    nouveautes: [
      "Un seul style, bleu nuit et jaune, sur un fond uni ; peu de couleurs et de vraies couleurs : jaune pour choisir, vert pour « Ouvert » et « Appeler », rouge pour « Quitter » et les urgences, bleu pour « Itinéraire ».",
      "Listes plus courtes : un bouton « Près de moi » pour trier du plus proche au plus loin, « Ouvert maintenant », et les autres filtres rangés dans « Plus de filtres ».",
      "Fini « Je suis près de… » et « Me placer sur la carte » : seul le tri par distance reste.",
      "Infos pratiques en fiches claires : une phrase pour l'essentiel, le détail en touchant la fiche, et les boutons « Appeler » ou « Voir les lieux » directement dedans.",
      "Nouvelle carte nette et sobre (OpenFreeMap) : fond clair, les lieux ouverts en jaune ressortent, les autres en bleu nuit.",
      "Page de l'équipe aux mêmes couleurs."
    ]
  },
  {
    v: 20,
    date: "2026-10-12",
    titre: "Nouveau look façon iPhone (Liquid Glass)",
    nouveautes: [
      "Verre transparent partout (cartes, boutons, menus), en-tête en verre et barre d'onglets flottante ; la carte va jusqu'en bas de l'écran.",
      "Style noir et blanc soigné : fond gris de l'iPhone (noir profond en mode sombre), ombres légères, fondu entre les écrans.",
      "Une seule police, celle du téléphone, avec des tailles claires ; titres de section en gras ; listes de lieux façon iPhone avec bouton d'appel rond.",
      "Vert pour « Ouvert » et « Appeler », rouge pour « Quitter » et les numéros d'urgence ; tous les textes vérifiés lisibles.",
      "Carte : repères noirs pour les lieux ouverts, blancs pour les autres ; l'icône dit le besoin.",
      "Réglages : sélecteurs façon iPhone et nouveau style de couleurs « Paladines » (bleu nuit, jaune lampe, verre lumineux).",
      "Page de l'équipe au même style, avec onglets « À traiter », « Historique », « Statistiques » et un tableau de bord des chiffres clés.",
      "Corrections : « A++ » dans le bon sens en arabe, mode sombre lisible sur les navigateurs sans flou, 110 Ko de moins à l'installation."
    ]
  },
  {
    v: 19,
    date: "2026-10-12",
    titre: "Page de l'équipe : signalements et statistiques",
    nouveautes: [
      "La page /equipe a deux onglets : « Signalements » et « Statistiques ».",
      "Statistiques : la version en ligne, l'historique des versions et le nombre de visites par mois.",
      "Compteur de visites anonyme : un téléphone compte une fois par jour, sans aucune donnée sur la personne."
    ]
  },
  {
    v: 18,
    date: "2026-10-12",
    titre: "Adresse courte pour l'équipe",
    nouveautes: [
      "La page des signalements s'ouvre à l'adresse paladines.pages.dev/equipe.",
      "Bouton « Lire les signalements reçus » dans la page « À propos »."
    ]
  },
  {
    v: 17,
    date: "2026-10-12",
    titre: "Les signalements partent vraiment",
    nouveautes: [
      "« Signaler une erreur » sur chaque fiche envoie le message à l'équipe, avec un texte facultatif.",
      "Nouvelle page « Signaler un problème » : lieu manquant, souci dans l'appli, traduction fausse.",
      "Sans internet, le message attend sur le téléphone et part au retour de la connexion.",
      "Page de l'équipe protégée par mot de passe pour lire et supprimer les messages."
    ]
  },
  {
    v: 16,
    date: "2026-10-09",
    titre: "Correction de l'arabe",
    nouveautes: ["Températures en arabe écrites avec le symbole ° (« حتى 3° »), sans faute d'accord."]
  },
  {
    v: 15,
    date: "2026-10-09",
    titre: "Accueil relu et corrigé",
    nouveautes: [
      "Accueil plus serré sur les petits écrans ; « Pour les femmes » devient la première tuile.",
      "« Appeler avant » au lieu de « Fermé » quand les horaires sont inconnus.",
      "GPS refusé : le message renvoie vers « Je suis près de… »."
    ]
  },
  {
    v: 14,
    date: "2026-10-09",
    titre: "Infos du moment",
    nouveautes: [
      "Un bandeau qui défile sur l'accueil : plan hiver, météo de Lille (froid, chaleur, pluie), lieux ouverts en ce moment.",
      "Pas de défilement automatique si le téléphone demande moins d'animations."
    ]
  },
  {
    v: 13,
    date: "2026-10-09",
    titre: "Accueil épuré",
    nouveautes: [
      "Accueil deux fois moins long : « Ouvert maintenant, près de moi », les besoins en grille, les numéros d'urgence.",
      "Fiche d'un lieu : « Itinéraire » et « Appeler » en grand.",
      "Tout tient sur les petits téléphones (320 px)."
    ]
  },
  {
    v: 12,
    date: "2026-10-09",
    titre: "Pensée pour les femmes",
    nouveautes: [
      "Nouvelle page « Pour les femmes » : lieux réservés, créneaux femmes, santé, protections périodiques.",
      "Badges « Réservé aux femmes » et « Créneau femmes » dans les listes, les fiches et sur la carte.",
      "13 lieux décrits pour les femmes."
    ]
  },
  {
    v: 11,
    date: "2026-10-08",
    titre: "Identité choisie",
    nouveautes: [
      "Style « Nuit raffinée » : bleu nuit et lampe jaune.",
      "Logo « La lanterne » dans l'appli, sur les affiches et les icônes du téléphone."
    ]
  },
  {
    v: 10,
    date: "2026-10-08",
    titre: "Propositions d'identité",
    nouveautes: ["5 logos et 5 styles à essayer directement sur son téléphone, pour le choix du groupe."]
  },
  {
    v: 9,
    date: "2026-10-08",
    titre: "Wifi gratuit",
    nouveautes: [
      "Nouvelle catégorie « Wifi gratuit » : 15 lieux à Lille (médiathèques, gare Lille Flandres, Euralille…).",
      "Comment se connecter, pour chaque lieu."
    ]
  },
  {
    v: 8,
    date: "2026-10-08",
    titre: "Tous les lieux sur la carte",
    nouveautes: [
      "Positions des lieux vérifiées rue par rue.",
      "Lieux à adresse protégée : repère au lieu public où demander à y aller, jamais à la vraie adresse.",
      "Services sans adresse (115, équipe mobile) : bouton « Par téléphone » sur la carte."
    ]
  },
  {
    v: 7,
    date: "2026-10-08",
    titre: "Mise en ligne",
    nouveautes: [
      "L'appli est en ligne sur paladines.pages.dev.",
      "Correction : l'appli installée sur iPhone s'ouvre de nouveau."
    ]
  },
  {
    v: 6,
    date: "2026-10-08",
    titre: "Heures lisibles",
    nouveautes: ["Les heures ne sont plus coupées en fin de ligne (« 20 h 30 »)."]
  },
  {
    v: 5,
    date: "2026-10-08",
    titre: "Repères « Je suis près de »",
    nouveautes: [
      "15 repères (gares, métro, Grand Place…) pour trier les lieux par distance sans GPS.",
      "Positions des lieux confirmées par deux recherches."
    ]
  },
  {
    v: 4,
    date: "2026-10-08",
    titre: "Près de moi, appel direct et carte",
    nouveautes: [
      "Tri par distance : GPS, « Je suis près de… » ou toucher la carte.",
      "Bouton « Appeler » sur chaque lieu.",
      "Installation sur le téléphone (Android et iPhone) et QR code « Ouvrir sur mon téléphone »."
    ]
  },
  {
    v: 3,
    date: "2026-10-07",
    titre: "De vrais lieux à Lille",
    nouveautes: [
      "46 vrais lieux de Lille, avec leurs sources.",
      "Adresses des hébergements de femmes masquées ; 115 et équipe mobile présentés comme numéros à appeler.",
      "Alerte plan hiver."
    ]
  },
  {
    v: 2,
    date: "2026-10-07",
    titre: "Un lieu, plusieurs besoins",
    nouveautes: [
      "Un lieu apparaît dans chaque besoin qu'il couvre (par exemple douches et bagagerie).",
      "Positions GPS des lieux calculées à partir des adresses."
    ]
  },
  {
    v: 1,
    date: "2026-10-07",
    titre: "Premier prototype",
    nouveautes: [
      "Lieux ouverts près de soi pour dormir, manger, se laver, se soigner, être aidée.",
      "Fiches, carte, numéros d'urgence, lieux gardés, bouton « Quitter ».",
      "Français, anglais, arabe, lecture à voix haute, mode sombre.",
      "Marche sans internet et s'installe sans store ; affiches avec QR code."
    ]
  }
];
