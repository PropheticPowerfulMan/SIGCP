# Publication GitHub Pages · IMPERIUM RDC

## Publication 0.9 vérifiée

Source `0d307ced850876afd2a810938ca20e6b1c4b55c2`, [run 47321988074](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47321988074), build 145003515911 et deploy 145005122542 réussis. Bundles index-BptMxh3Y.js / index-C_Sk3fHw.css, cache f3a75184cfd7386da03f, 16 ressources. 19 URL publiques sont identiques au dist ; la pression, la prévisualisation et les préférences hors connexion sont contrôlées. [Preuve publique](proofs/v09-public-proof.json). Les publications suivantes sont historiques.


## Publication 0.8 vérifiée

Source `b04a5fb91b4dc236aa2bd476fef9cd22c13451ed` publiée par le [run 47281443087](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47281443087), build 144867762783 et deploy 144868964475 réussis. Les 19 URL contrôlées correspondent au build ; bundles index-BMnf9JWa.js / index-Dj9T3pHJ.css, cache 190eccbc3410c335c09c et 16 ressources.

La PWA publique conserve la préférence des animations et permet de la changer hors connexion. Recherche, fiche, focus, emblème original et plage PDF 206 sont vérifiés avec cache HTTP désactivé. Les mises à jour installées gardent leur confirmation explicite et la protection des formulaires en cours.

[Preuves HTTP](proofs/v08-public-assets-proof.json) · [PWA publique](proofs/v08-public-browser-proof.json) · [Validation](VALIDATION_REPORT.md). Les éditions suivantes restent historiques.


## Publication 0.7 vérifiée

Source `e74c5c223b8e838f742571114c73967e9c3417ff` publiée par le [run 47223912772](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772). Build 144673044973 et déploiement 144674141881 réussis. Les 19 URL contrôlées correspondent au dist ; cache `48a969d4c99820384c5e`, 16 ressources. Le rechargement PWA mobile hors connexion réussit après activation du service worker.

La concurrence CI est isolée par référence ; un verrou distinct protège Pages. Les rapports de test sont conservés 14 jours, y compris sur les exécutions réussies. L’application installée présente sa mise à jour explicite ; elle reste bloquée pendant l’édition d’un formulaire.

[Preuves de publication](proofs/v07-public-assets-proof.json) · [Recette publique](proofs/v07-public-browser-proof.json) · [Validation](VALIDATION_REPORT.md). Les informations des éditions précédentes ci-dessous restent historiques.


## Mise à jour 0.6.1 — 3 décembre 2026

Filigranes RDC adaptés du traitement SIGA, avec le JPG original déjà intégré. La recette locale réussit sur 47 états et cinq configurations : ordinateur/téléphone en clair et sombre, tablette en sombre. Six captures ont été relues ; leurs métadonnées sont archivées et les fichiers de recette sont conservés dans l’espace local. Les commandes, le focus, les champs opaques, l’absence de débordement et le masquage impression/couleurs forcées sont contrôlés.

La [PR 7](https://github.com/PropheticPowerfulMan/SIGCP/pull/7) utilise la source `0b5d297e218cf7e69726329a9eaca7a265bd259b`. Son run `47155724458` a réussi : 62 Node, 33 parcours Chromium au premier passage et un contrôle de focus réussi à la reprise ; une capture facultative ignorée. Le [run main 47198652548](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47198652548) publie `1cfb91e6d431aff2139973e0b229d54f420c2851` avec **62 Node, 34 Chromium réussis sans reprise**, audit 0, build `144583775308` et deploy `144584765958` réussis.

Bundles `index-yZnQSMAk.js` / `index-DKYOaa-C.css`, cache `72c09c889333460913b6`, 16 ressources. Six URL publiques répondent HTTP 200 et leur SHA-256 est identique au dist. Le contrôle navigateur public vérifie les filigranes clair/sombre, les dialogues et, sur téléphone émulé, le rechargement hors connexion et le JPG original de 61 844 octets, cache HTTP désactivé.

[Recette visuelle](proofs/v061-visual-proof.json) · [Fichiers publics](proofs/v061-public-proof.json) · [PWA publique hors connexion](proofs/v061-public-watermark-proof.json).

Le dossier PDF de 35 pages demeure la référence fonctionnelle 0.6.0 du 30 novembre, sans les nouveaux filigranes d’écran. Les installations physiques et une nouvelle certification d’accessibilité ne sont pas déduites de ces contrôles.

## Historique de validation et de publication 0.6.0


État du 30 novembre 2026 : version 0.6.0 publiée et contrôlée. CI PR 6 confirmée par le [run PR 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763) : 62 Node, 34 Chromium, un test de captures conditionnel ignoré, audit sans vulnérabilité et build final strict réussis. PR 6 fusionnée au commit `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`. Publication et 19 URL publiques vérifiées par le [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025) ; les trois tests publics de téléchargement/hors connexion ont réussi sans reprise, distincts de la CI.

Adresse du projet : [IMPERIUM RDC](https://propheticpowerfulman.github.io/SIGCP/). La source Pages est GitHub Actions. L’URL existante ne prouve pas que la nouvelle édition est déployée.

## Construction et publication 0.6.0

1. Geler le dossier illustré puis placer le PDF public à `public/documents/IMPERIUM_RDC_Presentation.pdf`. Vérifier ses pages rendues et sa taille maximale de 25 Mio ; le build refuse l’absence ou une signature différente de `%PDF-`.
2. Exécuter les tests et la construction finale. Le workflow **Validate and deploy demo** utilise `npm ci`, `npm audit --audit-level=high`, `npm test`, build TypeScript/Vite/PWA puis Playwright Chromium.
3. Publier la source autorisée. Le job deploy n’exécute que la construction réussie de `main`, hors événement de pull request ; `dist` constitue l’artefact Pages.
4. Relever SHA, run, jobs, artefact, noms des bundles et version du cache. Contrôler page, manifeste, service worker, deux WOFF2, icônes arrondies/maskable, emblème, licence et PDF public avec leurs types MIME et empreintes.
5. Tester le téléchargement depuis les accès prévus, puis le rechargement public hors connexion et les plages simples PDF 206/416. Vérifier le véritable PDF après activation du nouveau service worker.

Le chemin public du document est `/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf`. Ses octets contribuent à l’empreinte du cache avec les ressources admises et le code canonique du worker. Un changement du worker seul utilise un nouvel espace de cache ; une installation échouée ne supprime pas le cache de la version active. Les autres documents, courriers, téléversements, exports, données d’API et jetons restent exclus ; cette exception ne doit pas être élargie aux pièces métier.

Les mises à jour exigent une confirmation et restent bloquées pendant l’édition. Seuls les caches `imperium-sigcp-shell-` sont nettoyés. Les changements de documentation seuls sont ignorés par le déclencheur push ; ils ne relancent pas le déploiement. La visibilité du dépôt n’est pas modifiée automatiquement.

## Vérifications 0.6.0

| Étape | État |
| --- | --- |
| Node et build strict final | 62 tests et construction finale avec PDF réussis en CI PR 6 |
| PDF illustré final | 35 pages/29 captures/35 signets, 4 420 731 octets ; deux copies identiques et rendu/relecture contrôlés ; SHA-256 `a2dc0448b6d2d13a7df712210343aa53a7987b2d126fa64f5845a35eab5b0a69` |
| Nouveaux parcours navigateur locaux | Sept réussis sans reprise en 1,1 min : quatre effets et trois PDF ; distincts de la CI complète |
| CI PR 6 | [run PR 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763), build `141761196216` réussi ; audit sans vulnérabilité |
| Suite Chromium complète | 34 réussis ; un test de captures conditionnel ignoré |
| Source fusionnée | PR 6, `b52bcd0cc80b1179a928b0a1343aee896e33c0a6` |
| Cache/bundles du build | `7678f4b3332f647e3da6`, 16 ressources ; `index-CUnNY4uk.js` / `index-BP1UKWf3.css` |
| Publication main | [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025), succès ; source `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`, build `141763834131`, deploy `141764596276`, artefact `15364664051` |
| Ressources publiques/bundles/cache | 19 URL HTTP 200/MIME et SHA-256 conformes au dist ; JS 352 604 octets / 104,68 kB gzip, CSS 123 032 / 25,19 kB gzip ; cache `7678f4b3332f647e3da6`, 16 entrées |
| PDF public | HTTP 200, application/pdf, %PDF-, 4 420 731 octets, SHA-256 identique aux copies public/docs/dist |
| Contrôles publics PDF/hors connexion | Trois réussis sans reprise, flaky, ignoré ni échec inattendu ; 182,785 s au total. Téléchargement/octet exact, menu mobile et PDF hors connexion/plage 206, puis coque/IBM 400-700/CSS/images/42 dossiers vérifiés |

Le [relevé public archivé](proofs/v06-public-proof.json) contient les 19 réponses, empreintes, informations du manifeste et références de publication. Le PDF est accessible à [son adresse publique](https://propheticpowerfulman.github.io/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf). La [preuve navigateur archivée](proofs/v06-public-offline-proof.json) consigne les trois tests publics réussis et leurs assertions. La plage 206 est exercée publiquement ; le worker implémente aussi le refus 416 des plages impossibles. Cette recette ne certifie pas l’installation native sur tous les appareils.

## Activation et diagnostic


Dans [Settings → Pages](https://github.com/PropheticPowerfulMan/SIGCP/settings/pages), choisir **Build and deployment → Source → GitHub Actions**. Le [workflow](https://github.com/PropheticPowerfulMan/SIGCP/actions) peut être lancé manuellement avec **Run workflow**.

- **Get Pages site failed** : vérifier l’activation et la source GitHub Actions.
- **Resource not accessible by integration** : vérifier les permissions `pages: write` et `id-token: write` du job deploy et l’éligibilité du dépôt.
- **404 après succès** : vérifier l’URL du déploiement, la casse `/SIGCP/` et un éventuel domaine personnalisé, puis attendre la disponibilité effective.
- **Échec de build/tests** : corriger l’erreur des journaux avant de considérer la version publiée.

L’activation initiale de Pages reste distincte de la publication ; la configuration du site doit exister avant le déploiement. Voir l’[action configure-pages](https://github.com/actions/configure-pages/blob/main/action.yml) et la [documentation des limites Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).


## Historique publié 0.5.0

Le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706) avait publié le commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5` : 56 Node, 27 Chromium, un test de captures ignoré, audit sans vulnérabilité et build strict. Build `141678711747`, deploy `141679110918`, artefact `15353830390`.

Bundles `index-bUe3Y4zq.js` / `index-gEAy0Yuk.css`, cache `9254ae3987de1470e885` de 13 ressources. Onze URL HTTP 200/MIME/digests conformes, licence contrôlée séparément. Le [relevé de publication](proofs/v05-public-proof.json) et le [test public hors connexion](proofs/v05-public-offline-proof.json) sont historiques. Ce dernier a réussi en une tentative (55,024 s de scénario / 139,067 s d’exécution), avec SW/CSS/IBM Plex Sans/images et 42 dossiers disponibles ; il ne testait pas le nouveau PDF public.

Ces résultats ne valident pas la 0.6.0. Le [rapport](VALIDATION_REPORT.md) conserve également les éditions antérieures. Aucune publication statique ne met en place l’identité, les autorisations serveur, la base métier ou la GED privée.
