# Plan technique — IMPERIUM RDC

## Livraison actuelle

Édition statique React/TypeScript 0.5.0, à données synthétiques locales, base URL `/SIGCP/`. Les 56 tests Node, 27 parcours Chromium, l’audit sans vulnérabilité et le build strict ont réussi en CI PR 5 ([run PR 46367381803](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46367381803)) ; un test de captures conditionnel ignoré. Six parcours locaux ciblés ont également réussi. La PR 5 est fusionnée au commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`. Revue visuelle confirmée : 54 états/4 268 éléments sur six configurations clair/sombre, sans autre police, débordement horizontal de racine ou erreur JavaScript ; six captures figées. Publication confirmée par le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706) ; onze URL HTTP 200/MIME attendus, SHA-256 identiques au dist, cache 9254ae3987de1470e885 de 13 ressources. Le test public hors connexion a réussi en une tentative : scénario 55,024 s / exécution 139,067 s, réseau/cache HTTP désactivés, SW/CSS/IBM Plex Sans 400/700/images et 42 dossiers disponibles. Le PDF de revue (dix pages, 1 146 551 octets) a été généré, rendu et inspecté ; IBM Plex Sans est incorporée en deux poids distincts 400/700. Les résultats 0.4.0 sont historiques.

L’entrée AP/RC/AV, l’emblème fourni, les modes clair/sombre, le menu adaptatif et la PWA sont conservés. Les profils n’authentifient aucune identité et ne donnent aucun droit serveur. Le domaine frontend est séparé de la vue pour préparer le raccordement d’une API.

## Changements de la 0.5.0

IBM Plex Sans variable est hébergée dans deux WOFF2 originaux, 76 676 octets au total, avec déclaration CSS locale, licence OFL et provenance vérifiée dans `FONT_PROVENANCE.json`. Les dépendances DM Sans/Manrope sont retirées ; aucun paquet nouveau n’est introduit.

Le modèle ajoute `replyToId?: string`. La préparation d’une réponse ne modifie pas l’entrant : elle fournit un brouillon sortant prérempli, conservant son propriétaire et inversant les interlocuteurs. L’enregistrement crée un nouveau dossier et les fiches exposent le lien. Le validateur individuel `isValidMailRecord` vérifie la forme d’un dossier ; `parseStoredMail` vérifie également les relations du registre complet. Un lien exige une origine entrante existante du même propriétaire et une chronologie cohérente. Cette séparation permet de conserver une réponse dans un instantané d’échange sans dupliquer l’origine.

Le réseau reçoit l’état de consultation seule du registre et bloque toutes ses mutations si celui-ci est invalide, y compris l’enregistrement automatique. L’admissibilité exige un sortant validé/expédié et une source connectée. Toute destination devenue incompatible est effacée ; aucun choix de destinataire n’est effectué silencieusement.

Les 42 nouveaux dossiers initiaux appartiennent à l’espace Pilote A ; leurs expéditeurs restent distincts. Aucun dossier déjà persisté n’est réaffecté automatiquement. Les anciens dossiers sans `replyToId` restent compatibles. Une réinitialisation explicite permet d’utiliser les nouveaux exemples avant une démonstration.

## Architecture cible

Monolithe modulaire Java 25/Spring Boot, couches domain, application, infrastructure et presentation. Modules identité, référentiels, registre, workflow, GED, messagerie, audit, échanges et migration. PostgreSQL/Flyway ; BFF OIDC avec cookies HttpOnly et Secure ; documents privés compatibles S3 ; outbox transactionnelle. Versions exactes, maintenance, licences et compatibilité restent à vérifier lors du chantier serveur.

## Backlog priorisé

1. Faire valider institutionnellement les parcours et la charte ; la recette, la publication et le dossier de revue du pilote 0.5.0 sont vérifiés, sans homologation implicite.
2. Formaliser organigramme, numérotation, classifications, rôles, délégations et circuits approuvés.
3. Initialiser backend, migrations, environnement Docker et identité OIDC.
4. Implémenter autorisations serveur, transitions concurrentes et registre transactionnel.
5. Ajouter GED privée, quarantaine antivirus, audit durable et conservation.
6. Intégrer messagerie de test et passerelle entre institutions fictives isolées.
7. Exécuter tests de contrats, isolation, sécurité, sauvegarde et restauration.
8. Produire les douze PDF requis avec preuves, captures réelles et limites explicites.
9. Préparer migration à blanc, réconciliation et retour arrière avant validation de l’usage réel.

## Frontières et validation

Le navigateur et `localStorage` ne constituent pas une frontière de sécurité. Aucun secret ni contenu institutionnel ne doit être chargé sur Pages. React encode les champs affichés et les exports CSV neutralisent les formules. Les contrôles d’accès, signatures vérifiables et garanties d’archivage nécessitent le serveur.

Le cache PWA reste limité à la coque statique connue. Données saisies, réponses d’API, pièces, exports et jetons n’y sont pas ajoutés ; le jeu initial reste dans le bundle. La mise à jour exige une confirmation et reste bloquée pendant l’édition. L’installation native dépend du navigateur et du système.

Tout changement passe par les tests, la compilation et la revue du pilote. Les résultats exacts figurent dans `VALIDATION_REPORT.md`. Les contrôles de production et validations institutionnelles restent nécessaires avant migration. Aucun accès au système historique n’a été effectué.
