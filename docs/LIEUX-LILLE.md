# Les lieux de Lille dans Paladines

Relevés sur internet le **7 octobre 2026** par plusieurs agents de recherche, puis contre-vérifiés par d'autres agents chargés de trouver les erreurs (lieux fermés, déménagés, horaires périmés). **Aucun lieu n'a encore été appelé.**

> **À faire avant de lancer l'appli** : appeler chaque lieu (en commençant par ceux en confiance moyenne ou basse) pour confirmer l'adresse, les horaires, le public accueilli et l'accord pour figurer dans l'appli. Corriger ensuite `data/lieux.js`, puis lancer `node outils/geocoder.mjs`.

## Sources principales

- [Annuaire Solidarités de la Ville de Lille](https://solidarites.lille.fr/) (Ville et CCAS) : la source la plus complète et la plus à jour, classée par besoin.
- [Guide « Info sans abris » 2025, version facile à lire](https://www.lillemetropole.fr/sites/default/files/2025-03/Guide%20info%20sans%20abris%20(Version%20facile%20%C3%A0%20lire%20et%20%C3%A0%20comprendre%20-%20FALC).pdf) (Métropole Européenne de Lille).
- [Guides CMAO des maraudes et accueils de jour](https://www.sante-solidarite.org/ressources-pour-besoins-primaires-cmao.html) (Réseau Santé Solidarité Lille Métropole).
- [CMAO](https://cmao-asso.fr/) : 115, Samu social et SIAO de la métropole lilloise.
- [Soliguide, métropole de Lille](https://soliguide.fr/) et les sites des associations.

## Ce que la recherche a montré

- **Pas de halte de nuit en accès direct réservée aux femmes à Lille.** Les places réservées aux femmes passent par le 115 (Eole) ou par une orientation (Maison Corinne Masiero, pour les femmes qui consomment des drogues). La Halte de nuit abej (mixte) a des chambres plus petites pour les femmes.
- **Accueils de jour pour femmes** : Eole (femmes seules, couples, familles, 7 jours sur 7) et Rosa / SOLFA (femmes victimes de violences).
- **Les bains-douches municipaux n'existent plus** (Fives fermé en 2019, Wazemmes avant). Les douches se trouvent dans les accueils de jour. Certains annuaires en ligne affichent encore les anciens bains-douches.
- **Protections périodiques** : aucun point de distribution public trouvé pour les femmes à la rue (les distributeurs gratuits sont réservés aux étudiantes). À demander dans les accueils pour femmes. Une vraie piste d'action pour le projet.
- **Repas le soir et le week-end** : très peu de solutions toute l'année (RestoChaud en semaine, petit-déjeuner du samedi, Tente des Glaneurs le dimanche).
- **Bagageries** : aucune bagagerie indépendante confirmée ; des casiers existent dans certains accueils (Eole, Rosa, Halte de nuit).
- **Horaires** : beaucoup de lieux ont des horaires différents selon les sources. Dans l'appli, on ne garde que les heures communes à toutes les sources, et on affiche le texte de chaque source.

## Pistes trouvées mais pas ajoutées

| Piste | Pourquoi elle n'est pas dans l'appli |
| --- | --- |
| Les Fabuleuses (accueil réservé aux femmes en grande précarité) | Deux adresses contradictoires, activité 2025-2026 non confirmée. **Piste prioritaire à appeler.** |
| SOLFA « Habiter Ensemble », 66 rue Léon Blum (03 20 30 09 37) | Public et mode d'accès pas clairs. |
| ALEFPA Capharnaüm, 4 rue Mirabeau (03 20 34 07 20) | Une fiche administrative indique une fermeture en 2024, la Ville le cite encore. |
| Bagagerie du Secours populaire, 18-20 rue Cabanis (03 20 71 48 72) | Aucune source récente. |
| Bagagerie Colligo (cathédrale Notre-Dame-de-la-Treille) | Sources introuvables à la contre-vérification. |
| PASS du CHU de Lille | Pas trouvée en ligne (la PASS de l'hôpital Saint-Vincent-de-Paul est dans l'appli). |
| Médecins du Monde, 129 boulevard Montebello (09 83 85 54 78) | Seuls les bureaux sont confirmés, pas un accueil de soins. |
| SDJ Solidarité agir ensemble (repas le dimanche, jardin de l'église Saint-Sauveur) | Fiche de la Ville ancienne. |
| Maraudes (Soldats du Sourire, Restos du Cœur, Action Froid…) | Horaires des tournées non vérifiés ; une maraude n'a pas d'adresse fixe. |
| 23 toilettes publiques gratuites de la Ville | Horaires non vérifiés ; à ajouter depuis la page de la Ville. |
| Épiceries solidaires (13 à Lille) | Il faut être orientée et donner une preuve de domicile : peu adapté. |
| La Malle aux trésors (Secours catholique) | Elle est à Comines, pas à Lille. |
| Dispositifs d'hiver (gymnase, auberge de jeunesse) | Temporaires : à ajouter chaque hiver (accès par le 115). |

## Dormir

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **115 – Samu social (hébergement d'urgence)** | pas d'accueil sur place | 115 | 24 h/24 | haute | [lillemetropole.fr](https://www.lillemetropole.fr/sites/default/files/2025-03/Guide%20info%20sans%20abris%20(Version%20facile%20%C3%A0%20lire%20et%20%C3%A0%20comprendre%20-%20FALC).pdf), [cmao-asso.fr](https://cmao-asso.fr/), [cmao-asso.fr](https://cmao-asso.fr/le-115/) |
| **Halte de nuit abej SOLIDARITÉ** *(aussi : se laver, laisser ses affaires)* | 22 parvis Saint-Michel, 59000 Lille | 03 66 19 09 30 | lun 21:00-08:00 ; mar 21:00-08:00 ; mer 21:00-08:00 ; jeu 21:00-08:00 ; ven 21:00-08:00 ; sam 21:00-08:00 ; dim 21:00-08:00 | moyenne | [abej-solidarite.fr](https://abej-solidarite.fr/structure/halte-de-nuit/), [lillemetropole.fr](https://www.lillemetropole.fr/sites/default/files/2025-03/Guide%20info%20sans%20abris%20(Version%20facile%20%C3%A0%20lire%20et%20%C3%A0%20comprendre%20-%20FALC).pdf), [moncompagnonderoute.fr](https://www.moncompagnonderoute.fr/fr/structures/halte-de-nuit-abej-solidarit-rzk3hcn89ogtmyiq519enzqs) |
| **Sleep'in – accueil de nuit (CAARUD)** *(aussi : se soigner)* | 247 boulevard Victor Hugo, 59000 Lille | 03 28 04 53 80 | lun 20:30-08:00 ; mar 20:30-08:00 ; mer 20:30-08:00 ; jeu 20:30-08:00 ; ven 20:30-08:00 ; sam 20:30-08:00 ; dim 20:30-08:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/38/3-cedragir-le-sleep-in.htm), [drogues-info-service.fr](https://www.drogues-info-service.fr/Adresses-utiles/5298), [cedragir.fr](https://www.cedragir.fr/CAARUD) |
| **Maison Corinne Masiero** | confidentielle | 03 66 19 09 10 | À confirmer (source : Pas d'accueil direct : on entre seulement après une orientation (Sleep'in, Halte de nuit, 115 ou CAARUD partenaire). Selon la presse (2025), une équipe est présente 24h/24, 7j/7 pour les femmes hébergées.) | moyenne | [mediacites.fr](https://www.mediacites.fr/solutions/lille/2025/10/09/une-maison-corinne-masiero-pour-les-femmes-sdf-toxicomanes-bientot-perennisee-pres-de-lille/), [france3-regions.franceinfo.fr](https://france3-regions.franceinfo.fr/hauts-de-france/nord-0/lille/la-maison-corinne-masiero-un-accueil-pour-les-femmes-sdf-et-consommatrices-de-drogue-bientot-perennise-3231293.html), [francebleu.fr](https://www.francebleu.fr/emissions/l-info-d-ici-ici-nord/lille-des-femmes-sans-domicile-et-consommatrices-de-drogue-trouvent-refuge-dans-la-maison-corinne-masiero-9576818) |
| **Hébergement d'urgence femmes seules – Eole** | confidentielle | 03 20 55 07 87 | À confirmer (source : Non précisé : l'accès se fait par le 115.) | moyenne | [prod.eole-asso.fr](https://prod.eole-asso.fr/actions/hebergement-urgence-femmes), [eole-asso.fr](https://eole-asso.fr/annuaire), [annuaire.action-sociale.org](https://annuaire.action-sociale.org/?p=chu-eole-lille-590064606&details=caracteristiques) |
| **Hébergement d'urgence familles – Eole** | confidentielle | 03 20 55 07 87 | À confirmer (source : Non précisé : l'accès se fait par le SIAO / 115.) | moyenne | [prod.eole-asso.fr](https://prod.eole-asso.fr/actions/hebergement-urgence-familles), [sante.fr](https://www.sante.fr/autre-centre-daccueil/lille/centre-daccueil-durgence-familles-eole-lille), [annuaire.action-sociale.org](https://annuaire.action-sociale.org/?p=chu-eole-lille-590064598&details=caracteristiques) |
| **Les Moulins de l'Espoir (Armée du Salut)** | 48 rue de Valenciennes, 59000 Lille | 03 20 52 69 09 | À confirmer | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/179/3-la-fondation-de-l-armee-du-salut-les-moulins-de-l-espoir.htm), [groupe3f.fr](https://www.groupe3f.fr/actualites/3f-residences-inaugure-le-chrs-les-moulins-de-lespoir-lille-59), [jeveuxaider.gouv.fr](https://www.jeveuxaider.gouv.fr/organisations/1364-fondation-de-larmee-du-salut-chrs-de-lille-les-moulins-de-lespoir) |

## Manger

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **RestoChaud (Restos du Cœur) – repas chaud du soir** | 217 rue des Postes, 59000 Lille | 03 20 26 47 01 | lun 18:30-20:15 ; mar 18:30-20:15 ; mer 18:30-20:15 ; jeu 18:30-20:15 ; ven 18:30-20:15 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/213/3-les-restos-du-coeur-de-la-region-lilloise-lille-centre.htm), [ad59a-restosducoeur.org](https://www.ad59a-restosducoeur.org/le-restochaud), [info.lenord.fr](https://info.lenord.fr/restos-du-cur-des-repas-chauds-tous-les-jours-pour-les-sans-abris) |
| **Petit-déjeuner du samedi – Entraide protestante** | 68 rue du Marché, 59000 Lille | 03 20 54 77 28 | sam 08:30-10:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/207/3-entraide-eglise-protestante-unie-de-lille.htm), [circonflexmag.fr](https://circonflexmag.fr/vestiaire-solidaire-de-lille-bien-plus-que-des-vetements-un-lieu-de-reconfort/) |
| **Repas solidaire du mardi – Ephatha** | 19 rue Saint-Louis, 59000 Lille | 03 20 19 52 08 | À confirmer (source : Chaque mardi à 12h30, toute l'année sauf pendant les vacances d'été.) | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/257/3-ephatha.htm), [pariszigzag.fr](https://www.pariszigzag.fr/lille-actu/friperie-ephatha/), [jeveuxaider.gouv.fr](https://www.jeveuxaider.gouv.fr/missions-benevolat/56949/benevolat-ephatha-3) |
| **La Tente des Glaneurs – fruits et légumes du dimanche** | Cour de la mairie de quartier de Wazemmes, 100 rue de l'Abbé Aerts (entrée rue Racine), 59000 Lille | 06 81 56 21 28 | À confirmer (source : Chaque dimanche après-midi. L'heure varie selon les sources : 15h (Ville de Lille), 14h30 (site de l'association), ou 12h-15h (annuaire).) | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/227/3-la-tente-des-glaneurs.htm), [latentedesglaneurs.fr](https://latentedesglaneurs.fr/), [franceinfo.fr](https://www.franceinfo.fr/france/ilsontlasolution/depuis-treize-ans-la-tente-des-glaneurs-cultive-la-solidarite-au-marche-de-wazemmes_5869868.html) |
| **Soupe du soir en hiver – salle paroissiale du Sacré-Cœur** | 40 rue Boucher de Perthes, 59000 Lille | 03 20 54 70 43 | À confirmer (source : En hiver seulement : du lundi au samedi, 18h30-20h (saison 2024-2025 : d'octobre à avril). Une autre source dit « tous les soirs, 18h30-20h ». Dates 2026-2027 non publiées.) | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/225/3-conferences-st-vincent-de-paul-paroisses-sacre-coeur-et-saint-michel.htm), [paroissendpentecote-lille.fr](https://paroissendpentecote-lille.fr/accueil-avec-une-soupe/), [solidarites.lille.fr](https://solidarites.lille.fr/aide/475/2-repas-du-soir.htm) |

## Se laver

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Douches solidaires de l'association La Deûle** *(aussi : recharger, wifi)* | 108 quai Géry Legrand, 59000 Lille | 03 20 09 13 02 | À confirmer (source : Lundi, mercredi, samedi et dimanche : 9h-12h (pour tout le monde). Vendredi 9h-12h : réservé aux femmes et aux enfants.) | basse | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/626/3-association-la-deule.htm), [lille.fr](https://www.lille.fr/Actualites/Droits-des-personnes-sans-abris-la-Ville-et-le-CCAS-engages), [ladeule.com](https://ladeule.com/) |
| **Au Lavoir – laverie solidaire** | 32-34 rue de Thumesnil, 59000 Lille | 03 20 29 67 54 | lun 09:00-17:00 ; mar 09:00-17:00 ; mer 09:00-17:00 ; jeu 09:00-17:00 ; ven 09:00-17:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/425/3-au-lavoir.htm), [lille.fr](https://www.lille.fr/lille-moulins/Actualites/Au-Lavoir), [resolis.org](https://resolis.org/?initiative=au-lavoir-une-laverie-sociale-et-solidaire-a-lille) |

## Se soigner

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Médecins Solidarité Lille (MSL)** *(aussi : papiers et droits)* | 112 chemin des Postes, 59120 Loos | 03 20 49 04 77 | lun 09:00-12:00, 14:00-17:00 ; mar 09:00-12:00, 14:00-17:00 ; mer 09:00-12:00, 14:00-17:00 ; jeu 09:00-12:00, 14:00-17:00 ; ven 09:00-12:00, 14:00-17:00 | haute | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/16/2-medecins-solidarite-lille-msl.htm), [solidarites.lille.fr](https://solidarites.lille.fr/aide/398/2-pour-les-situations-administratives-compliquees-pour-acceder-aux-soins.htm), [sante-solidarite.org](https://www.sante-solidarite.org/fichs/11301.pdf) |
| **PASS de l'hôpital Saint-Vincent-de-Paul (soins sans couverture santé)** *(aussi : papiers et droits)* | Hôpital Saint-Vincent-de-Paul, boulevard de Belfort, 59000 Lille | 03 20 87 48 48 | À confirmer | moyenne | [ghicl.fr](https://www.ghicl.fr/reseaux/pass.html), [ghicl.fr](https://www.ghicl.fr/fichs/11667.pdf), [solidarites.lille.fr](https://solidarites.lille.fr/aide/398/2-pour-les-situations-administratives-compliquees-pour-acceder-aux-soins.htm) |
| **CeGIDD de Lille (dépistage gratuit)** | 13 rue Camille Guérin, 59800 Lille | 03 59 73 69 80 | lun 09:00-12:00, 14:00-16:00 ; mar 09:00-12:00, 14:00-16:00 ; mer 09:00-12:00, 14:00-16:00 ; jeu 09:00-12:00, 14:00-16:00 ; ven 09:00-12:00, 14:00-16:00 | haute | [sante.fr](https://www.sante.fr/cegidd-lille), [doctolib.fr](https://www.doctolib.fr/centre-gratuit-information-depistage-diagnostic/lille/cegidd-de-lille), [services.lenord.fr](https://services.lenord.fr/sante-sexuelle--informations-et-conseils) |
| **Planning familial du Nord – centre de santé sexuelle** *(aussi : violences, écoute)* | 16 avenue Kennedy, 59800 Lille | 03 20 57 74 80 | lun 14:00-18:45 ; mar 14:00-18:45 ; mer 14:00-18:45 ; jeu 14:00-18:45 ; ven 14:00-18:45 ; sam 09:00-11:45 | moyenne | [planning-familial.org](https://www.planning-familial.org/fr/le-planning-familial-du-nord-59), [santeenfrance.fr](https://www.santeenfrance.fr/etablissement/49741-ctre-planif-familial-marguerite-surmon), [doctolib.fr](https://www.doctolib.fr/cabinet-medical/lille/planning-familial-du-nord-lille) |
| **Urgences dentaires du CHU (centre Abel Caumartin)** | 1 place de Verdun, 59000 Lille | 03 20 44 43 55 | lun 08:15-11:00, 13:45-16:00 ; mar 08:15-11:00, 13:45-16:00 ; mer 08:15-11:00, 13:45-16:00 ; jeu 08:15-11:00, 13:45-16:00 ; ven 08:15-11:00, 13:45-16:00 | moyenne | [chu-lille.fr](https://www.chu-lille.fr/services/odontologie/), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/114/3-centre-de-soins-dentaires-abel-caumartin-du-chu-de-lille.htm), [hopital.fr](https://www.hopital.fr/index.php/annuaire-etablissement/centre-de-soins-dentaires-abel-caumartin-lille,1664) |
| **CAARUD Spiritek (réduction des risques)** *(aussi : se laver)* | 49 rue du Molinel, 59800 Lille | 03 28 36 28 40 | À confirmer | moyenne | [drogues-info-service.fr](https://www.drogues-info-service.fr/Adresses-utiles/1738), [sante.fr](https://www.sante.fr/centre-daccueil-et-daccompagnement-la-reduction-des-risques-pour-usagers-de-drogues-caarud/lille/caarud-association-spiritek), [santeenfrance.fr](https://www.santeenfrance.fr/etablissement/49951-caarud-spiritek) |
| **Diogène – équipe mobile santé mentale et précarité** | pas d'accueil sur place | 03 59 09 04 28 | À confirmer | moyenne | [epsm-al.fr](https://www.epsm-al.fr/structure/diogene), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/126/3-diogene.htm), [epsm-lille-metropole.fr](https://www.epsm-lille-metropole.fr/lequipe-mobile-sante-mentale-et-precarite-diogene) |
| **Maternité Jeanne de Flandre (CHU de Lille)** | Hôpital Jeanne de Flandre, avenue Eugène Avinée, 59000 Lille | 03 20 44 69 08 | À confirmer | moyenne | [maternite.chru-lille.fr](https://maternite.chru-lille.fr/ma-grossesse/le-suivi-de-ma-grossesse/), [maternite.chru-lille.fr](https://maternite.chru-lille.fr/ma-grossesse/inscription-maternite-3/), [hopital.fr](https://www.hopital.fr/index.php/annuaire-etablissement/hopital-jeanne-de-flandre-lille,1312) |
| **Pôle ressources santé de Lille-Sud** | Centre de santé de Lille-Sud, 462 rue du Faubourg d'Arras, 59000 Lille | 03 20 96 19 51 | À confirmer | haute | [lille.fr](https://www.lille.fr/Vivre-a-Lille/Ma-sante/Poles-ressources-sante) |
| **Pôle ressources santé de Fives** | Centre social Mosaïque, 30 rue Cabanis, 59800 Lille | 03 20 56 72 61 | À confirmer | moyenne | [lille.fr](https://www.lille.fr/Vivre-a-Lille/Ma-sante/Poles-ressources-sante), [openagenda.com](https://openagenda.com/en/metropole-europeenne-de-lille/events/forum-ma-sante-mes-droits) |

## Se poser (accueils de jour)

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Accueil de jour abej SOLIDARITÉ (Solférino)** *(aussi : se laver, se soigner, recharger, wifi, vêtements)* | 14 rue du Four à Chaux, 59000 Lille | 03 66 19 09 10 | lun 08:00-18:00 ; mar 13:30-18:00 ; mer 08:00-18:00 ; jeu 08:00-18:00 ; ven 08:00-18:00 ; dim 08:00-12:00 | haute | [abej-solidarite.fr](https://abej-solidarite.fr/structure/accueil-solferino/), [abej-solidarite.fr](https://abej-solidarite.fr/2026/01/23/le-nouvel-accueil-de-jour-un-lieu-repense-avec-celles-et-ceux-qui-lhabitent/), [lille.fr](https://www.lille.fr/Actualites/Nouvelle-adresse-memes-combats) |
| **Accueil de jour Eole – femmes seules, couples et familles** *(aussi : se laver, laisser ses affaires, manger, papiers et droits)* | 8 rue de Tenremonde, 59000 Lille | 03 20 57 88 00 | lun 09:30-12:30, 13:30-17:00 ; mar 09:30-12:30, 13:30-17:00 ; mer 09:30-12:30, 13:30-17:00 ; jeu 09:30-12:30, 13:30-14:00 ; ven 09:30-12:30, 13:30-17:00 ; sam 09:30-12:30, 13:30-17:00 ; dim 09:30-12:30, 13:30-17:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/105/3-association-eole-accueil-de-jour-femmes-seules-et-familles.htm), [prod.eole-asso.fr](https://prod.eole-asso.fr/actions/accueil-de-jour-femmes-familles), [solidarites.lille.fr](https://solidarites.lille.fr/aide/248/2-accueil-de-jour-pour-les-femmes-et-familles-sans-domicile.htm) |
| **Accueil de jour Magdala** *(aussi : se laver, recharger, wifi, papiers et droits)* | 31 rue des Sarrazins, 59000 Lille | 03 20 57 29 62 | lun 09:00-11:45 ; mar 09:00-11:45 ; mer 09:00-11:45 ; jeu 09:00-11:45 ; ven 09:00-11:45 | moyenne | [magdala.asso.fr](https://magdala.asso.fr/accompagnement-social/nos-lieux/accueil-de-jour/), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/230/3-association-magdala-accueil-de-jour.htm), [lillemetropole.fr](https://www.lillemetropole.fr/sites/default/files/2025-03/Guide%20info%20sans%20abris%20(Version%20facile%20%C3%A0%20lire%20et%20%C3%A0%20comprendre%20-%20FALC).pdf) |
| **Accueil de jour Frédéric Ozanam** *(aussi : se laver, vêtements)* | 81 rue Barthélémy Delespaul, 59000 Lille | 03 20 06 00 60 | lun 08:45-11:00, 13:45-16:00 ; mar 08:45-11:00, 13:45-16:00 ; mer 13:45-16:00 ; jeu 08:45-11:00, 13:45-16:00 ; ven 08:45-11:00, 13:45-16:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/206/3-accueil-de-jour-frederic-ozanam.htm), [ssvp.fr](https://www.ssvp.fr/accueil-frederic-ozanam-de-lille/), [lille.catholique.fr](https://lille.catholique.fr/accueil-frederic-ozanam/) |
| **Point de Repère (abej) – accueil de jour 18-25 ans** *(aussi : se soigner, se laver, papiers et droits)* | 22 parvis Saint-Michel, 59000 Lille | 03 66 19 09 20 | lun 08:00-12:00, 13:00-16:00 ; mar 08:00-12:00, 13:00-16:00 ; jeu 08:00-12:00, 13:00-16:00 ; ven 08:00-12:00, 13:00-16:00 | haute | [solidarites.lille.fr](https://solidarites.lille.fr/aide/445/2-accueil-de-jour-pour-les-jeunes-de-18-a-25-ans.htm), [solidarites.lille.fr](https://solidarites.lille.fr/aide/374/2-pour-les-jeunes-de-18-a-25-ans-sans-domicile.htm), [abej-solidarite.fr](https://abej-solidarite.fr/2020/05/04/un-nouvel-accueil-de-jour-pour-les-18-25-ans/) |
| **AIDA – accueil de jour pour personnes exilées** *(aussi : manger, papiers et droits)* | 58-60 rue de la Justice, 59000 Lille | 03 20 78 25 67 | lun 14:00-16:00 ; mar 08:30-11:00, 14:00-17:00 ; mer 08:30-11:00, 14:00-16:00 ; jeu 08:30-11:00, 14:00-17:00 ; ven 08:30-11:00, 14:00-16:00 | basse | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/242/3-aida-association-insertion-des-demandeurs-d-asile.htm), [solidarites.lille.fr](https://solidarites.lille.fr/aide/477/2-repas-du-midi.htm) |
| **L'Île de Solidarité – accueil du matin** | 13 rue de Rivoli, 59800 Lille | 06 63 65 74 36 | lun 08:30-12:00 ; mar 08:30-12:00 ; mer 08:30-12:00 ; jeu 08:30-12:00 ; ven 08:30-12:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/aide/247/2-se-laver-laver-ses-vetements-acceder-aux-toilettes-se-poser.htm), [helloasso.com](https://www.helloasso.com/associations/l-ile-de-solidarite) |

## Violences, écoute

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Accueil de jour Rosa (SOLFA) – femmes victimes de violences** *(aussi : se poser (accueils de jour), se laver, laisser ses affaires, vêtements, papiers et droits)* | 94 rue de Wazemmes, 59000 Lille | 03 20 57 94 27 | lun 13:00-17:00 ; mar 13:00-20:00 ; mer 09:00-17:00 ; jeu 07:00-15:00 ; ven 09:00-13:00 | haute | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/264/3-association-solfa-solidarite-femmes-accueil-pole-violences-faites-aux-femmes.htm), [caf.fr](https://www.caf.fr/sites/default/files/medias/598/Documents/AVVC/A4%20AVVC%20Orientation%20accueil.pdf), [nord.gouv.fr](https://www.nord.gouv.fr/contenu/telechargement/94037/671863/file/Fiche%20arrondissement%20Lille_fev_2024.pdf) |
| **AIAVM – France Victimes 59 (aide aux victimes)** *(aussi : papiers et droits)* | Hôtel de Ville, place Roger Salengro, 59000 Lille | 03 20 49 50 79 | lun 09:30-12:30, 13:30-17:00 ; mar 09:30-12:30, 13:30-17:00 ; mer 09:30-12:30, 13:30-17:00 ; jeu 09:30-12:30, 13:30-17:00 ; ven 09:30-12:30, 13:30-17:00 | haute | [caf.fr](https://www.caf.fr/sites/default/files/medias/598/Documents/AVVC/A4%20AVVC%20Orientation%20accueil.pdf), [france-victimes.fr](https://www.france-victimes.fr/index.php/docman/grand-public/offres-d-emploi/4063-07-2026-juriste-cdi-temps-complet-aiavm-france-victimes-59-lille/file), [france-victimes.fr](https://france-victimes.fr/index.php/docman/grand-public/offres-d-emploi/4032-12-2025-juriste-cdi-temps-plein-aiavm-lille/file) |
| **MAVIe – Maison d'accueil des victimes de violences (CHU de Lille)** *(aussi : se soigner)* | Hôpital Albert Calmette, 2e étage, boulevard du Professeur Jules Leclercq, 59000 Lille | 03 20 44 44 55 | À confirmer | moyenne | [chu-lille.fr](https://www.chu-lille.fr/wp-content/uploads/2025/05/CHU-LILLE-Plaquette-inauguration-MAVIe-280525.pdf), [creditmutuel.fr](https://www.creditmutuel.fr/fr/alliancefederale/presse/communiques-de-presse/mavie-la-fondation-cmne-mecene-majeur.html), [chu-lille.fr](https://www.chu-lille.fr/wp-content/uploads/2026/04/Plaquette-UMJ-2025.pdf) |
| **CIDFF – droits des femmes et des familles** *(aussi : papiers et droits)* | 48 rue Nicolas Leblanc, 59000 Lille | 03 20 70 22 18 | À confirmer (source : Sur rendez-vous, du lundi au vendredi 9h-12h30 et 13h30-17h (document de la CAF du Nord). Permanence à la mairie de quartier de Lille-Sud les 2e et 4e mercredis du mois, 13h30-16h30.) | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/263/3-cidff-centre-d-information-sur-les-droits-des-femmes-et-des-familles.htm), [nord.gouv.fr](https://www.nord.gouv.fr/index.php/contenu/telechargement/94241/673047/file/Fiche%20arrondissement%20Lille_fev_2024.pdf), [nord.gouv.fr](https://www.nord.gouv.fr/contenu/telechargement/92739/663233/file/Les%20contacts%20contre%20les%20violences%20conjugales%20dans%20le%20département%20du%20Nord.pdf) |
| **Hôtel de police de Lille – porter plainte** | 19 rue de Marquillies, 59000 Lille | 03 62 59 80 00 | 24 h/24 | haute | [lannuaire.service-public.fr](https://lannuaire.service-public.fr/hauts-de-france/nord/commissariat_police-59350-02), [candidat.francetravail.fr](https://candidat.francetravail.fr/offres/recherche/detail/191LWQJ), [france-victimes.fr](https://france-victimes.fr/index.php/docman/grand-public/offres-d-emploi/3830-01-2024-travailleur-se-social-e-cdi-temps-plein-aiavim-lille/file) |
| **Entr'Actes (Itinéraires) – personnes en situation de prostitution** *(aussi : se soigner, papiers et droits)* | 10 rue de Metz, 59000 Lille | 03 20 55 64 66 | mar 14:30-18:00 ; jeu 14:30-18:00 ; ven 14:00-17:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/183/3-itineraires-entr-actes.htm), [itineraires.asso.fr](https://itineraires.asso.fr/entractes-reduction-des-risques-lies-a-la-prostitution/), [solidarites.lille.fr](https://solidarites.lille.fr/aide/454/2-pour-les-personnes-dans-la-prostitution.htm) |

## Vêtements

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Friperie solidaire Ephatha** | 176 rue de Lannoy, 59000 Lille | 03 20 19 52 08 | À confirmer (source : Friperie et café solidaire : du lundi au samedi, 14h-19h (selon un article de presse, à confirmer).) | basse | [pariszigzag.fr](https://www.pariszigzag.fr/lille-actu/friperie-ephatha/), [findglocal.com](https://www.findglocal.com/FR/Lille/1113407548707948/Caf%C3%A9-Solidaire-Ephatha) |

## Papiers et droits

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Maison des Solidarités (CCAS de Lille)** | 104-108 boulevard de Metz, 59000 Lille | 03 66 19 33 90 | lun 13:30-17:00 ; mar 09:00-17:00 ; mer 09:00-17:00 ; jeu 09:00-17:00 ; ven 09:00-17:00 | haute | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/1028/3-maison-des-solidarites.htm), [lille.fr](https://www.lille.fr/Nos-equipements/La-Maison-des-Solidarites), [solidarites.lille.fr](https://solidarites.lille.fr/aide/240/2-domiciliation.htm) |
| **Croix-Rouge – unité locale de Lille (domiciliation, vestiaire)** *(aussi : vêtements)* | 10/12 place Guy de Dampierre, 59000 Lille | 03 20 16 98 60 | lun 09:00-12:00 ; mar 09:00-12:00 ; mer 09:00-12:00 ; jeu 09:00-12:00 ; ven 09:00-12:00 | haute | [croix-rouge.fr](https://www.croix-rouge.fr/unite-locale-de-lille), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/95/3-croix-rouge-francaise-unite-locale-de-lille.htm), [solidarites.lille.fr](https://solidarites.lille.fr/aide/240/2-domiciliation.htm) |
| **La Cimade – permanence juridique pour les personnes étrangères** | 9 boulevard de la Moselle, 59000 Lille | — | mar 14:00-17:00 ; jeu 14:00-17:00 ; sam 09:00-12:00 | haute | [lacimade.org](https://www.lacimade.org/wp-content/uploads/2024/03/LaCimadeNordPicardie_presentation-des-actions-menees_sept2025-2.pdf), [lacimade.org](https://lacimade.org/wp-content/uploads/2024/03/La-Cimade-Nord-Picardie_presentation_2024.pdf) |
| **Point-justice – Maison de la Médiation et du Citoyen** | Hôtel de Ville, place Roger Salengro (côté Porte de Paris), 59000 Lille | 03 20 49 50 77 | lun 09:00-12:30, 13:30-17:00 ; mar 09:00-12:30, 13:30-17:00 ; mer 09:00-12:30, 13:30-17:00 ; jeu 09:00-12:30, 13:30-17:00 ; ven 09:00-12:30, 13:30-17:00 | haute | [solidarites.lille.fr](https://solidarites.lille.fr/aide/626/2-pour-tous.htm), [lille.fr](https://www.lille.fr/Annuaire-des-demarches/Conseil-juridique), [cdad-nord.justice.fr](https://www.cdad-nord.justice.fr/c/63/1/mjd-et-point-justice-lille-et-metropole.html) |
| **Maison de l'Avocat – consultations gratuites** | 8 rue d'Angleterre, 59800 Lille | 03 20 55 73 45 | À confirmer | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/975/3-maison-de-l-avocat.htm), [solidarites.lille.fr](https://solidarites.lille.fr/aide/280/2-avocat.htm), [annuaire-administration.com](https://www.annuaire-administration.com/permanence-juridique/point-d-acces-au-droit-de-lille-permanence-juridique-59350-05.html) |

## Recharger

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Médiathèque Jean Lévy (Lille-Centre)** | 32-34 rue Edouard Delesalle, 59000 Lille | 03 20 15 97 20 | lun 14:00-19:00 ; mar 14:00-19:00 ; mer 10:00-19:00 ; jeu 10:00-19:00 ; ven 12:00-20:00 ; sam 10:00-19:00 | haute | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-Lille-Centre-Jean-Levy), [bm-lille.fr](https://bm-lille.fr/jean-levy-lille-centre.aspx?_lg=fr-FR), [bm-lille.fr](https://bm-lille.fr/services-numeriques.aspx?_lg=fr-FR) |
| **Médiathèque de Fives** | 18 rue Bourjembois, 59800 Lille | 03 20 47 55 14 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | moyenne | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Fives), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/148/3-mediatheque-de-fives.htm) |
| **Médiathèque de Lille-Sud** | 11 rue de l'Asie, 59000 Lille | 03 20 53 07 62 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | moyenne | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Lille-Sud), [bm-lille.fr](https://bm-lille.fr/default/horaires.aspx?_lg=fr-FR), [citizenkid.com](https://www.citizenkid.com/sortie/mediatheque-de-lille-sud-lille-a1013027) |

## Wifi gratuit

Recherche du 8 octobre 2026 : chaque lieu a été trouvé par un agent puis revérifié par un autre. Le wifi des médiathèques de Lille est gratuit pour tout le monde : on reçoit le code par SMS, ou avec la carte gratuite de consultation sur place (pièce d'identité demandée). **À confirmer sur place** : la méthode exacte, et la panne d'internet signalée au Vieux-Lille.

| Lieu | Adresse | Téléphone | Horaires | Confiance | Sources |
| --- | --- | --- | --- | --- | --- |
| **Douches solidaires de l'association La Deûle** *(aussi : se laver, recharger)* | 108 quai Géry Legrand, 59000 Lille | 03 20 09 13 02 | À confirmer | basse | [solidarites.lille.fr](https://solidarites.lille.fr/acteur/626/3-association-la-deule.htm), [lille.fr](https://www.lille.fr/Actualites/Droits-des-personnes-sans-abris-la-Ville-et-le-CCAS-engages), [ladeule.com](https://ladeule.com/) |
| **L'Île de Solidarité – accueil du matin** *(aussi : se poser)* | 13 rue de Rivoli, 59800 Lille | 06 63 65 74 36 | lun 08:30-12:00 ; mar 08:30-12:00 ; mer 08:30-12:00 ; jeu 08:30-12:00 ; ven 08:30-12:00 | moyenne | [solidarites.lille.fr](https://solidarites.lille.fr/aide/247/2-se-laver-laver-ses-vetements-acceder-aux-toilettes-se-poser.htm), [helloasso.com](https://www.helloasso.com/associations/l-ile-de-solidarite), [solidarites.lille.fr](https://solidarites.lille.fr/aide/586/2-acceder-au-wifi-recharger-son-telephone.htm) |
| **Médiathèque Jean Lévy (Lille-Centre)** *(aussi : recharger)* | 32-34 rue Edouard Delesalle, 59000 Lille | 03 20 15 97 20 | lun 14:00-19:00 ; mar 14:00-19:00 ; mer 10:00-19:00 ; jeu 10:00-19:00 ; ven 12:00-20:00 ; sam 10:00-19:00 | haute | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-Lille-Centre-Jean-Levy), [bm-lille.fr](https://bm-lille.fr/jean-levy-lille-centre.aspx?_lg=fr-FR), [bm-lille.fr](https://bm-lille.fr/services-numeriques.aspx?_lg=fr-FR) |
| **Médiathèque de Fives** *(aussi : recharger)* | 18 rue Bourjembois, 59800 Lille | 03 20 47 55 14 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | haute | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Fives), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/148/3-mediatheque-de-fives.htm), [bm-lille.fr](https://bm-lille.fr/fives.aspx?_lg=fr-FR) |
| **Médiathèque de Lille-Sud** *(aussi : recharger)* | 11 rue de l'Asie, 59000 Lille | 03 20 53 07 62 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | haute | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Lille-Sud), [bm-lille.fr](https://bm-lille.fr/default/horaires.aspx?_lg=fr-FR), [citizenkid.com](https://www.citizenkid.com/sortie/mediatheque-de-lille-sud-lille-a1013027) |
| **Médiathèque de Wazemmes** *(aussi : recharger)* | 134 rue de l'Abbé Aerts, 59000 Lille | 03 20 12 84 68 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | haute | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Wazemmes), [lille.fr](https://www.lille.fr/Wazemmes/Decouvrir-le-quartier/Culture-loisirs-et-patrimoine/Mediatheque-de-Wazemmes), [bm-lille.fr](https://bm-lille.fr/default/wazemmes.aspx?_lg=fr-FR) |
| **Médiathèque du Vieux-Lille** | 25-27 place Louise de Bettignies, 59000 Lille | 03 20 55 75 90 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | basse | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-du-Vieux-Lille), [bm-lille.fr](https://bm-lille.fr/default/vieux-lille.aspx?_lg=fr-FR), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/152/3-mediatheque-du-vieux-lille.htm) |
| **Médiathèque des Bois-Blancs** *(aussi : recharger)* | 36 avenue Marx Dormoy, 59000 Lille | 03 20 92 52 87 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | moyenne | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-des-Bois-Blancs), [bm-lille.fr](https://bm-lille.fr/default/bois-blancs.aspx?_lg=fr-FR), [bm-lille.fr](https://bm-lille.fr/faq.aspx?_lg=fr-FR) |
| **Médiathèque de Moulins** *(aussi : recharger)* | 8 allée de la Filature, 59000 Lille | 03 28 55 30 93 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | moyenne | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Moulins), [lille.fr](https://www.lille.fr/lille-moulins/Decouvrir-le-quartier/Culture-loisirs-et-patrimoine/Mediatheque-de-Moulins), [bm-lille.fr](https://bm-lille.fr/faq.aspx?_lg=fr-FR) |
| **Médiathèque de Saint-Maurice Pellevoisin** *(aussi : recharger)* | 205 bis rue du Faubourg de Roubaix, 59000 Lille | 03 20 12 53 90 | mar 14:00-18:00 ; mer 10:00-13:00, 14:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-13:00, 14:00-18:00 | moyenne | [lille.fr](https://www.lille.fr/Nos-equipements/Mediatheque-de-Saint-Maurice-Pellevoisin), [solidarites.lille.fr](https://solidarites.lille.fr/acteur/151/3-mediatheque-de-saint-maurice-pellevoisin.htm), [solidarites.lille.fr](https://solidarites.lille.fr/aide/608/1-pour-une-consultation-libre.htm?show=82) |
| **Le Fil, médiathèque d'Hellemmes** *(aussi : recharger)* | 48 rue Faidherbe, 59260 Lille-Hellemmes | 03 20 56 93 38 | mar 14:00-18:00 ; mer 10:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-18:00 | moyenne | [bm-lille.fr](https://bm-lille.fr/bml/hellemmes-le-fil.aspx?_lg=fr-FR), [hellemmes.fr](https://www.hellemmes.fr/Culture-et-loisirs/La-culture-a-Hellemmes/Le-Fil-mediatheque/La-mediatheque-infos-pratiques), [bm-lille.fr](https://bm-lille.fr/default/horaires.aspx?_lg=fr-FR) |
| **L'Odyssée, médiathèque de Lomme** *(aussi : recharger)* | 794 avenue de Dunkerque, 59160 Lille-Lomme | 03 20 17 27 40 | mar 14:00-18:00 ; mer 10:00-18:00 ; jeu 14:00-18:00 ; ven 14:00-18:00 ; sam 10:00-18:00 ; dim 10:00-13:00 | moyenne | [bm-lille.fr](https://bm-lille.fr/lomme.aspx?_lg=fr-FR), [bm-lille.fr](https://bm-lille.fr/default/lomme.aspx), [bm-lille.fr](https://bm-lille.fr/default/horaires.aspx?_lg=fr-FR) |
| **Médiathèque de la Cité (hôpital Claude Huriez)** *(aussi : recharger)* | Hall de l'hôpital Claude Huriez, rue Michel Polonovski, 59000 Lille | 03 62 94 36 50 | lun 12:00-16:00 ; mar 12:00-16:00 ; mer 12:00-16:00 ; jeu 12:00-16:00 ; ven 12:00-16:00 | moyenne | [bm-lille.fr](https://bm-lille.fr/bml/mediatheque-de-la-cite-chu-de-lille.aspx?_lg=fr-FR), [chu-lille.fr](https://www.chu-lille.fr/wp-content/uploads/2025/08/agenda-culturel-2025-2026-web.pdf), [chu-lille.fr](https://www.chu-lille.fr/pendant-votre-hospitalisation/) |
| **Gare Lille Flandres (hall)** *(aussi : recharger)* | Place des Buisses, 59000 Lille | — | lun 04:35-23:45 ; mar 04:35-23:45 ; mer 04:35-23:45 ; jeu 04:35-23:45 ; ven 04:35-23:45 ; sam 05:40-23:45 ; dim 05:40-00:00 | haute | [garesetconnexions.sncf](https://www.garesetconnexions.sncf/fr/gares-services/lille-flandres/services-commerces/wifi), [garesetconnexions.sncf](https://www.garesetconnexions.sncf/en/stations-services/lille-flandres), [garesetconnexions.sncf](https://www.garesetconnexions.sncf/en/stations-services/lille-flandres/pratical-info) |
| **Centre commercial Westfield Euralille** | Centre commercial Euralille, avenue Willy Brandt, 59777 Lille | 03 20 14 52 20 | lun 09:30-20:00 ; mar 09:30-20:00 ; mer 09:30-20:00 ; jeu 09:30-20:00 ; ven 09:30-20:00 ; sam 09:30-20:00 | moyenne | [westfield.com](https://www.westfield.com/fr/france/euralille), [westfield.com](https://www.westfield.com/fr/france/euralille/horaires), [westfield.com](https://www.westfield.com/fr/france/euralille/actualites/ouverture-exceptionnelle-dimanche-28-juin/137385) |

Pistes écartées faute de preuve d'un wifi gratuit et ouvert à toutes : gare Lille Europe, Hôtel de Ville, mairies de quartier, Maisons Folie, office de tourisme, métro, parcs et places, cyber-espaces des maisons de quartier (ordinateurs seulement), Emmaüs Connect (sur orientation), accueils de jour abej, Magdala, Ozanam et Rosa (pas de wifi mentionné). Le réseau Le Carillon (La Cloche) existe, mais aucun commerce lillois partenaire n'a été trouvé : **piste à appeler**.

## Pour les femmes

Analyse du 9 octobre 2026 : chaque lieu a été relu avec ses sources pour dire ce qu'il offre aux femmes. Ces informations apparaissent dans l'appli (badge, fiche, page « Pour les femmes », filtre de la carte).

### Réservés aux femmes

| Lieu | Ce qui est prévu pour les femmes |
| --- | --- |
| **Maison Corinne Masiero** | Cette maison est réservée aux femmes sans domicile qui consomment des drogues, et vous y avez votre propre chambre. |
| **Hébergement d'urgence femmes seules – Eole** | Cet hébergement d'urgence est réservé aux femmes seules : demandez une place au 115. |
| **Accueil de jour Rosa (SOLFA) – femmes victimes de violences** | Cet accueil est réservé aux femmes victimes de violences, avec ou sans enfants, et vous pouvez y rester anonyme. |

### Un créneau, un espace ou des places pour les femmes

| Lieu | Ce qui est prévu pour les femmes |
| --- | --- |
| **Halte de nuit abej SOLIDARITÉ** | Des chambres plus petites sont prévues pour les femmes. |
| **Douches solidaires de l'association La Deûle** | Le vendredi de 9h à 12h est réservé aux femmes et aux enfants, et vous pouvez aussi y prendre un petit-déjeuner et laver votre linge. |
| **Accueil de jour abej SOLIDARITÉ (Solférino)** | Un espace de repos avec casiers est réservé aux femmes : inscrivez-vous à l'accueil, pour 2 heures maximum. |

### Santé, droits et écoute des femmes

| Lieu | Ce qui est prévu pour les femmes |
| --- | --- |
| **Médecins Solidarité Lille (MSL)** | Une consultation de gynécologie gratuite est proposée. |
| **CeGIDD de Lille (dépistage gratuit)** | Vous pouvez y avoir gratuitement la contraception d'urgence (pilule du lendemain), en priorité sans rendez-vous. |
| **Planning familial du Nord – centre de santé sexuelle** | Une conseillère vous reçoit sans rendez-vous pour la contraception, la pilule du lendemain, un test de grossesse ou une IVG. |
| **Maternité Jeanne de Flandre (CHU de Lille)** | Vous pouvez y être suivie pendant votre grossesse, y accoucher et consulter en gynécologie. |
| **Accueil de jour Eole – femmes seules, couples et familles** | Cet accueil reçoit les femmes seules, avec ou sans enfants, et les familles, mais pas les hommes seuls. |
| **CIDFF – droits des femmes et des familles** | Une juriste vous informe gratuitement sur vos droits (séparation, enfants, travail), et vous pouvez être aidée en cas de violences dans le couple ou la famille. |
| **Point-justice – Maison de la Médiation et du Citoyen** | Le CIDFF, une association pour les droits des femmes et des familles, y tient des permanences gratuites : appelez pour connaître les jours. |

**À vérifier par téléphone :**

- **Point de Repère (abej)** : une page de l'abej indique que l'accueil du CAARUD est réservé aux femmes le mercredi de 9h à 11h30, mais nos données disent que l'accueil 18-25 ans est fermé le mercredi. Pas affiché tant que ce n'est pas confirmé (03 66 19 09 20).
- **Protections périodiques** : aucune source ne dit qu'un lieu en donne librement à Lille. L'association SOLFA (accueil Rosa) en a collecté et distribué par le passé. Demander aux accueils pour femmes s'ils en ont : c'est une vraie piste d'action pour le projet.
- **Accueil de jour Magdala** : pas encore vérifié pour les femmes.


## Ajout du 12 novembre 2026 : 157 lieux repérés sur Soliguide

La liste des 181 lieux de Lille (Lomme et Hellemmes compris) de [Soliguide](https://soliguide.fr/fr/search/lille) a servi de point de départ. Chaque lieu a été revérifié sur des sources officielles : annuaire Solidarités de la Ville, lille.fr, sites des associations, Département du Nord. Aucun texte de Soliguide n'a été recopié. Résultat : 21 lieux déjà présents mis à jour, 157 lieux ajoutés, 3 écartés.

### Écartés

- **ColombAge (Lille)** : Pas à Lille : le site officiel ne liste aucune agence à Lille (Paris, Hauts-de-Seine, Tours, Nantes). Et c'est une agence payante d'aide à domicile pour les personnes âgées et de cohabitation entre jeunes et seniors.
- **Résidence de logements temporaires Le Bocage - Aréli** : La résidence Le Bocage est au 27 rue René Cassin à Marquette-lez-Lille, pas à Lille.
- **Restos du Coeur - Centre d'activité de Lille Herriot / Moulins** : Le centre Herriot a fusionné avec le centre des Meuniers (12 rue des Meuniers) selon la carte officielle des Restos du Cœur Nord-Lille.

### À appeler en premier (confiance basse : 41 lieux)

Sources rares, anciennes ou contradictoires. À confirmer par téléphone, sinon à retirer.

| Id | Lieu | Adresse | Ce qui manque |
| --- | --- | --- | --- |
| l13 | Douches solidaires de l'association La Deûle | 108 quai Géry Legrand, 59000 Lille |  |
| l30 | AIDA – accueil de jour pour personnes exilées | 58-60 rue de la Justice, 59000 Lille |  |
| l38 | Friperie solidaire Ephatha | 176 rue de Lannoy, 59000 Lille |  |
| l59 | Accueil de jour TARA (Hellemmes) | 28 rue du Théâtre de Verdure, 59260 Lille-Hellemmes | Aucune source officielle trouvée (annuaire de la Ville, site de la mairie d'Hellemmes, recherches web). Seule l'adresse existe (Base Adresse Nationale). Ni gestionnaire, ni public, ni horaires connus. À ne pas publier sa |
| l60 | Le Gardin de Marianne (Andès) – emploi en chantier d'insertion au marché de gros de Lomme | Marché d'intérêt national (MIN), 9e avenue, 59160 Lille-Lomme | Site Andès : un chantier d'insertion au marché de gros de Lille (MIN de Lomme). Le nom « Gardin de Marianne » n'est confirmé que par une page de la Fondation Veolia (2011). Pas de téléphone ni d'adresse précise trouvés s |
| l62 | Adepape du Nord – entraide pour les jeunes qui ont été placés (ASE) | 71 avenue de la République, 59160 Lille-Lomme | Pas de site officiel trouvé ni de fiche Ville. Adresse confirmée seulement par des annuaires privés ; mission générale des ADEPAPE par l'Onisep. Pas de téléphone vérifié. |
| l66 | Article 1 – aide aux études et à l'orientation pour les jeunes | — | Le site confirme 11 antennes régionales mais n'affiche ni adresse ni téléphone pour Lille (carte chargée en JavaScript). Pas de fiche Ville. Adresse inconnue : pas de lieu où se rendre. |
| l71 | Ateliers et Animations – espace de vie sociale d'Hellemmes | 12 rue Paul Lafargue, 59260 Lille-Hellemmes | Aucune source officielle trouvée (annuaire de la Ville, site de la mairie d'Hellemmes, recherche web). Seule l'adresse existe (Base Adresse Nationale). Pas de téléphone. |
| l74 | Biclou – atelier vélo participatif d'Hellemmes | 1 bis rue François Marceau, 59260 Lille-Hellemmes | Site biclou.org injoignable. Seule source : livret vélo de l'Office de tourisme de Lille (2024), qui place Biclou à Hellemmes (et non 59800 Lille). Statut d'espace de vie sociale (EVS) et horaires non vérifiés. Pas de fi |
| l93 | Épicerie Terres de Sens (Fives) | 57 rue Pierre Legrand, 59800 Lille | Aucune source officielle trouvée : pas de fiche dans l'annuaire de la Ville, ni dans l'annuaire anti-gaspi 2025 de la Métropole. Le site terresdesens.fr est une autre structure (séjours bien-être). Au 55 rue Pierre Legra |
| l116 | La Cloche – point Repère du centre (place Sébastopol) | Place Sébastopol, 59000 Lille | Le point « REPERE Centre » place Sébastopol n'apparaît sur aucune source officielle : nature, jours et heures inconnus. Téléphone = antenne de Lille (site lacloche.org) ; la fiche Ville (2026) donne 09 51 06 33 24 (siège |
| l124 | Les Fabuleuses (rue Jeanne d'Arc) | 6 rue Jeanne d'Arc, 59000 Lille | Aucune source officielle trouvée (ni fiche Ville, ni site). lesfabuleuses.fr est une troupe de spectacle sans lien. Activité, public et existence à confirmer par téléphone avant publication. |
| l125 | Accueil social – Maison de quartier Les Moulins | 1 rue Armand Carrel, 59000 Lille | Structure « Lieu d'Accueil Social » non identifiée sur une source officielle (ni Ville de Lille, ni CCAS, ni Département du Nord trouvés). L'adresse est celle de la Maison de quartier Les Moulins (fiche Ville 2025) ; le  |
| l126 | Accueil social – Saint-Maurice Pellevoisin | rue Saint-Gabriel, 59800 Lille | Structure « Lieu d'Accueil Social » non identifiée sur une source officielle (ni Ville de Lille, ni CCAS, ni Département du Nord trouvés). Pas de numéro de rue ; téléphone = mairie de quartier de Saint-Maurice Pellevoisi |
| l127 | Accueil social – Maison du citoyen et des solidarités de Lomme | 343 avenue de Dunkerque, 59160 Lille-Lomme | Structure « Lieu d'Accueil Social » non identifiée sur une source officielle (ni Ville de Lille, ni CCAS, ni Département du Nord trouvés). Le 343 avenue de Dunkerque abrite la Maison du citoyen et des solidarités de Lomm |
| l128 | Accueil social – Lomme (avenue de la République) | 72 avenue de la République, 59160 Lille-Lomme | Structure « Lieu d'Accueil Social » non identifiée sur une source officielle (ni Ville de Lille, ni CCAS, ni Département du Nord trouvés). Le 72 avenue de la République est donné comme siège du CCAS de Lomme dans des doc |
| l129 | Accueil social – Hellemmes (rue des Travailleurs) | rue des Travailleurs, 59260 Lille-Hellemmes | Structure « Lieu d'Accueil Social » non identifiée sur une source officielle (ni Ville de Lille, ni CCAS, ni Département du Nord trouvés). Pas de numéro de rue, aucune structure trouvée rue des Travailleurs à Hellemmes.  |
| l130 | Lieu d'accueil social d'Hellemmes | 8 rue de la Ville de Naumbourg, 59260 Lille-Hellemmes | Aucune source officielle trouvée pour cette adresse (site hellemmes.fr, annuaire de la Ville, recherches web). Structure, téléphone et horaires inconnus. À confirmer par téléphone (mairie d'Hellemmes 03 20 41 82 50 ; CCA |
| l132 | Maison des Solidarités de la Mitterie (Lomme) – accueil de quartier | 1 allée des Châtaigniers, 59160 Lille-Lomme | Soliguide donne « rue des Villas, Lomme » sans numéro. Le site de Lomme ne cite que deux lieux d'accueil social (Marais, rue Thénard ; Mitterie, 1 allée des Châtaigniers) : on suppose que c'est la Mitterie, non confirmé. |
| l133 | Linkee – colis alimentaires pour étudiantes (Bazaar St So) | 292 rue Camille Guérin, 59800 Lille | La fiche de la Ville (2024) cite le Bazaar St So, mais la page Lille de Linkee (consultée le 2026-11-12) ne liste plus que la distribution de Chaud Bouillon (Fives). Distribution au Bazaar St So probablement arrêtée : à  |
| l155 | Maison Nord Solidarités – rue des Postes (Département du Nord) | 11 rue des Postes, 59000 Lille | Aucune source officielle trouvée pour une Maison Nord Solidarités au 11 rue des Postes : ni l'annuaire de la Ville, ni acceslibre. Les MNS de Lille connues sont à Vauban (2 rue Saint-Bernard), Fives, Lille-Sud, Moulins e |
| l167 | SOLIHA – permanence logement (Lille-Sud – Maison Nord Solidarités) | 3 rue de Cannes, 59000 Lille | SOLIHA Métropole Nord confirme des « permanences sociales » dans la métropole (rapport 2025), mais aucune source officielle ne donne la liste des lieux ni les horaires. Le téléphone est celui du siège (Croix), pas de la  |
| l168 | SOLIHA – permanence logement (mairie de Saint-Maurice Pellevoisin) | 74 rue Saint-Gabriel, 59000 Lille | SOLIHA Métropole Nord confirme des « permanences sociales » dans la métropole (rapport 2025), mais aucune source officielle ne donne la liste des lieux ni les horaires. Le téléphone est celui du siège (Croix), pas de la  |
| l169 | SOLIHA – permanence logement (Maison de quartier de Wazemmes) | 36 rue d'Eylau, 59000 Lille | SOLIHA Métropole Nord confirme des « permanences sociales » dans la métropole (rapport 2025), mais aucune source officielle ne donne la liste des lieux ni les horaires. Le téléphone est celui du siège (Croix), pas de la  |
| l170 | SOLIHA – permanence logement (Moulins – Maison Nord Solidarités) | 1 rue Bayard, 59000 Lille | SOLIHA Métropole Nord confirme des « permanences sociales » dans la métropole (rapport 2025), mais aucune source officielle ne donne la liste des lieux ni les horaires. Le téléphone est celui du siège (Croix), pas de la  |
| l171 | CLCV – aide aux locataires (Lomme) | 9 rue Gutenberg, 59160 Lille-Lomme | Aucune source officielle ne confirme une permanence CLCV au 9 rue Gutenberg. La Ville de Lomme annonce plutôt des permanences pour locataires avec la CNL (autre association). Lieu peut-être fermé : à vérifier par télépho |
| l172 | SOLIHA – permanence logement (CCAS d'Hellemmes) | 176 rue Roger Salengro, 59260 Lille-Hellemmes | SOLIHA Métropole Nord confirme des « permanences sociales » dans la métropole (rapport 2025), mais aucune source officielle ne donne la liste des lieux ni les horaires. Le téléphone est celui du siège (Croix), pas de la  |
| l173 | SOLIHA – permanence logement (centre social de l'Arbrisseau) | 194 rue du Vaisseau le Vengeur, 59000 Lille | SOLIHA Métropole Nord confirme des « permanences sociales » dans la métropole (rapport 2025), mais aucune source officielle ne donne la liste des lieux ni les horaires. Le téléphone est celui du siège (Croix), pas de la  |
| l175 | CIDFF – permanence au lycée Gaston Berger (élèves) | Avenue Gaston Berger, 59000 Lille | Aucune source officielle trouvée pour cette permanence (absente de la liste du CIDFF Nord/Territoires). Lieu non ouvert au public : intérêt faible pour l'appli. |
| l178 | CLCV – aide aux locataires (Wazemmes, locataires LMH) | 36 rue d'Eylau, 59000 Lille | Permanence non confirmée par une source officielle ; la Maison de quartier de Wazemmes (36 rue d'Eylau) existe bien. Pour les locataires de Lille Métropole Habitat. |
| l179 | CLCV – aide aux locataires (Wazemmes, locataires Vilogia) | Résidence Magenta Fombelle, bâtiment 1, rue Fombelle, 59000 Lille | Fiche de la Ville ancienne (2020), sans horaires. Pour les locataires de Vilogia. |
| l180 | CLCV – aide aux locataires (Lille-Sud) | 7 rue de l'Asie, 59000 Lille | Permanence non confirmée par une source officielle (adresse partagée avec la Fabrique du Sud et Lille Sud Insertion). |
| l181 | CLCV – aide aux locataires (Lille-Centre, tous bailleurs) | 1 rue Georges Lefebvre, 59000 Lille | Permanence non confirmée par une source officielle ; l'adresse est celle du centre social La Busette. Soliguide donne 59800, la Ville donne 59000. |
| l182 | Repas du dimanche des paroisses de Lille (rue de Fleurus) | 13 bis rue de Fleurus, 59000 Lille | Contradiction : Soliguide parle de petits déjeuners du dimanche ; la seule source officielle (fiche Ville 2020) parle d'un repas du midi le 3e dimanche du mois au 13 bis. Aucune source récente, pas de téléphone. À confir |
| l186 | RAIL – Réseau d'accueil des personnes immigrées | 27 rue Jean Bart, 59000 Lille | Aucune source officielle trouvée (pas dans l'annuaire de la Ville, pas de site, recherche web sans résultat). L'existence et l'activité de l'association ne sont pas confirmées : à vérifier par téléphone avant publication |
| l187 | Repas fraternels et solidaires – Maison solidaire Magdala | 3 rue de Colmar, 59000 Lille | Le lien entre « Repas fraternels et solidaires » et Magdala est une déduction : la Ville liste l'espace polyvalent Magdala au 3 rue de Colmar ; le site de Magdala place la Maison solidaire au 5 rue de Colmar avec des rep |
| l203 | Secours Catholique – accueil d'Hellemmes | 221 rue Roger Salengro, 59260 Lille-Hellemmes | Le site n-lille.secours-catholique.org n'a pas pu être ouvert directement (inaccessible depuis cet environnement) : infos lues via un résumé de moteur de recherche de la carte des lieux de la délégation, page non datée.  |
| l204 | Secours Catholique – accueil de Wazemmes | rue des Meuniers, 59000 Lille | Numéro de rue inconnu (local ouvert en 2023 rue des Meuniers selon la délégation) : la position ne pourra pas être géocodée précisément. Le téléphone est celui de la délégation (39 rue de la Monnaie). « Lundi matin » vie |
| l208 | Théâtre Moderne (Fives) – lieu culturel | 300 rue Pierre Legrand, 59800 Lille | Aucune source officielle trouvée pour un « Théâtre Moderne » au 300 rue Pierre Legrand : absent de l'annuaire de la Ville, de lille.fr ; theatremoderne.com est un organisme de formation sans lien avec Fives. Existence, a |
| l209 | Tombée du Nid – soutien aux familles d'enfants handicapés | — | Association nationale, active dans le Nord ; pas d'adresse, de téléphone ni de site officiel joignable (tombeedunid.fr inaccessible). Pas de lieu physique à Lille : intérêt faible pour l'appli. « Gratuit » supposé (bénév |
| l211 | CLCV du Nord – aide pour les litiges de logement et de consommation | 2 rue Claude Bernard, 59000 Lille | Contradiction d'adresse : la liste Soliguide donne 5 rue Jules de Vicq (MRES, Fives) alors que le site de la CLCV et la Ville (2020) donnent 2 rue Claude Bernard. Gardé l'adresse des sources officielles, peut-être ancien |

## Roubaix et Tourcoing (ajoutés le 1er décembre 2026)

16 lieux (`l214` à `l229`), relevés sur internet, **non appelés**. Les annuaires officiels en ligne de ces deux villes sont maigres : beaucoup de lieux n'ont pas d'horaires confirmés (« appelez avant »).

| Lieu | Confiance | Source principale |
| --- | --- | --- |
| Maison des Femmes (CCAS de Roubaix), 231 rue Decrême | haute | [Ville de Roubaix](https://www.ville-roubaix.fr/services-infos-pratiques/social-solidarites/ou-se-renseigner/les-structures-daccueil-ccas/) |
| Accueil Fraternel Roubaisien, 36 rue du Duc | basse (adresse et horaires mal rattachés sur la page de la Ville) | Ville de Roubaix |
| Restaurant l'Univers, 93 rue de l'Épeule | basse (site tiers) | aide-sociale.fr |
| Restos du Cœur, 18 rue d'Ypres (ouvert en 2025) | moyenne | RoubaixXL |
| Hôpital de Roubaix (PASS à demander) | moyenne | annuaires hospitaliers |
| CeGIDD de Roubaix, 16 bd du Général de Gaulle | moyenne | RoubaixXL |
| Médiathèque La Grand-Plage | moyenne (horaires de 2022) | RoubaixXL |
| SIAO Roubaix-Tourcoing (téléphone) | moyenne | Mission locale de Roubaix |
| CCAS de Tourcoing, 26 rue de la Bienfaisance | haute | [tourcoing.fr](https://www.tourcoing.fr/solidarite-et-social/j-ai-besoin-d-aide/) |
| CIDFF de Tourcoing, 81 rue de Lille | haute | tourcoing.fr |
| Aide aux victimes, 7 rue Gabriel Péri | haute | tourcoing.fr |
| Commissariat de Tourcoing, 6 rue de l'Industrie | haute | tourcoing.fr |
| Hôpital de Tourcoing (PASS à demander) | moyenne | annuaires hospitaliers |
| Planning familial, 124 bis rue de l'Épidème | basse (document de 2021) | préfecture du Nord |
| Médiathèque André-Malraux, 26 rue Famelart | moyenne | acceslibre |
| Relais Soleil Tourquennois, 27 rue de Roubaix | moyenne | livret FSL de la MEL |

### Pistes à appeler

| Piste | Pourquoi elle n'est pas dans l'appli |
| --- | --- |
| Bethel (Home des Flandres), 50 bis bd Gambetta, Tourcoing, 03 20 28 02 80 | Type d'accueil non décrit en ligne. |
| Restos du Cœur de Tourcoing | Aucune adresse confirmée. |
| Secours populaire et Secours catholique de Roubaix et Tourcoing | Pas d'adresse ni d'horaires trouvés. |
| Amitié Partage, Roubaix (aide alimentaire) | Adresse et horaires illisibles sur la page de la Ville. |
| Le guide « Info sans abris » de la MEL | Le PDF n'est plus en ligne (erreur 404). |
