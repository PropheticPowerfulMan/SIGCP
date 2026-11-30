# Plan technique — IMPERIUM RDC

## Livraison actuelle

Frontend statique React/TypeScript 0.6.0, données synthétiques locales, base `/SIGCP/`. Le [run PR 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763) a réussi : 62 Node, 34 Chromium, audit sans vulnérabilité et build final strict ; un test de captures conditionnel ignoré. Sept nouveaux parcours locaux ont également réussi sans reprise. PR 6 fusionnée au commit `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`.

Le PDF final vérifié comporte 35 pages, 29 captures et 35 signets (4 420 731 octets), avec deux copies identiques. Le cache du build est `7678f4b3332f647e3da6`, 16 ressources. Publication confirmée par le [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025), 19 URL HTTP 200/MIME et SHA-256 identiques au dist, dont le PDF exact. Trois tests publics PDF/hors connexion ont réussi sans reprise (182,785 s au total) : octets exacts, accès mobile/PDF/plage 206, puis coque/IBM 400-700/CSS/images/42 dossiers ; les preuves 0.5 sont historiques et décrites dans `VALIDATION_REPORT.md`.

## Dossier public et téléchargement

`src/PresentationDownload.tsx` fournit les accès de la connexion, du menu, de la barre supérieure et de l’aide. La requête protège contre le double clic, exige HTTP 200, une signature `%PDF-` et au plus 25 Mio, puis prépare le fichier avec un objet Blob libéré après usage. Le composant expose préparation, réussite, erreur et nouvelle tentative ; l’état d’occupation provient de la requête réelle. Le PDF est public et distinct des documents de correspondance.

`scripts/build-pwa.mjs` exige `public/documents/IMPERIUM_RDC_Presentation.pdf`, vérifie signature/taille puis admet uniquement ce chemin documentaire dans la liste statique. Les autres chemins métier restent refusés. Les octets du PDF et le code canonique du worker participent à la version du cache. Un changement du worker seul crée un nouvel espace ; l’échec d’installation conserve le cache de l’ancienne version active. Le service worker restitue le document en cache et prend en charge les plages simples 206/416 ; aucune promesse de cache de la future GED n’en découle.

Le document final est généré à partir de 29 captures réelles : 35 pages, 35 signets et 4 420 731 octets, rendus et contrôlés. Les copies docs/public sont identiques ; leur SHA-256 figure dans le rapport. La page de résultats présente 62 Node et sept nouveaux Chrome locaux, les preuves finales de CI/publication restant suivies séparément. Les outils documentaires sont séparés des dépendances npm.

## Effets et identité PWA

`src/ButtonEffects.tsx` rend un retour décoratif de pression/onde pour les actions prévues. Il tient compte du clavier, de l’activation assistée, de la couche des dialogues, des contrôles inertes/désactivés/occupés et de la réduction des mouvements. Les activations natives et les états métier doivent rester cohérents ; les quatre parcours locaux ciblés ont réussi sans reprise, avec les trois nouveaux parcours PDF ; la suite complète CI confirme 34 parcours réussis et un test de captures conditionnel ignoré.

Les icônes `any` 192/512 arrondies utilisent des coins transparents ; la maskable reste opaque et distincte. Le JPG original de l’emblème n’est pas retouché. Le manifeste conserve l’identité, le périmètre et le point d’entrée `/SIGCP/`. Géométrie et installation sont documentées dans `BRAND_ASSETS.md` et `PWA_INSTALLATION.md`.

## Fonctions et compatibilité conservées

IBM Plex Sans est hébergée localement sous OFL, avec provenance et empreintes. Réponses liées via `replyToId?`, validation individuelle des dossiers et des relations du registre complet, réseau en consultation seule sur registre invalide, éligibilité des sources et destination explicite restent conservés. Les 42 nouveaux dossiers du Pilote A n’entraînent aucune réaffectation automatique des anciens dossiers.

Les profils AP/RC/AV servent à la présentation, sans authentification ni droit serveur. Le domaine frontend séparé de la vue prépare un futur raccordement API.

## Architecture cible

Monolithe modulaire Java 25/Spring Boot, couches domain, application, infrastructure et presentation. Modules identité, référentiels, registre, workflow, GED, messagerie, audit, échanges et migration. PostgreSQL/Flyway ; BFF OIDC avec cookies HttpOnly/Secure ; stockage documentaire privé compatible S3 ; outbox transactionnelle. Versions exactes, maintenance, licences et compatibilité restent à vérifier au démarrage du chantier serveur.

## Backlog priorisé

1. Faire valider institutionnellement le pilote 0.6.0 ; CI 62 Node/34 Chromium, publication, PDF final, sept nouveaux parcours locaux et trois tests publics sont vérifiés, sans homologation implicite.
2. Faire valider institutionnellement parcours, charte, organigramme, numérotation, classifications, rôles, délégations et circuits.
3. Initialiser backend, migrations, environnement Docker et identité OIDC.
4. Réaliser autorisations serveur, transactions/concurrence, GED privée, antivirus et audit durable.
5. Intégrer messagerie de test et passerelle entre institutions fictives isolées.
6. Tester contrats, isolation, sécurité, sauvegarde/restauration et résilience.
7. Produire les douze PDF prescrits avec preuves et limites ; préparer migration à blanc, réconciliation et retour arrière avant validation de l’usage réel.

## Frontières

Le navigateur et `localStorage` ne constituent pas une frontière de sécurité. Aucun contenu institutionnel ni secret ne doit être chargé sur Pages. Le dossier de présentation est volontairement public ; aucun document métier, export, réponse d’API ou jeton n’est ajouté au cache. Les données initiales synthétiques restent dans le bundle et les dossiers saisis dans le stockage local.

Les contrôles d’accès, signatures vérifiables, garanties d’archivage et habilitations nécessitent le serveur. L’installation native dépend du navigateur et du système. Les résultats frontend et le PDF ne constituent aucune homologation. Aucun accès au système historique n’a été effectué.
