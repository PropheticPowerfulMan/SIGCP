# Publication de la démonstration GitHub Pages

État documentaire du 30 novembre 2026 : version 0.5.0 validée par 56 tests Node, 27 parcours Chromium, audit sans vulnérabilité et build strict en CI PR 5 ; un test de captures conditionnel ignoré. Six parcours locaux distincts réussis. PR 5 fusionnée au commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`. Publication et ressources publiques exactes confirmées par le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706). La publication 0.4.0 constitue l’historique vérifié.

Adresse du projet : [IMPERIUM RDC](https://propheticpowerfulman.github.io/SIGCP/). Le dépôt est public avec l’accord du propriétaire et la source Pages est GitHub Actions.

## Chaîne de publication

1. Publier la correction sur une branche et faire passer la validation de la pull request, ou utiliser le déclenchement autorisé sur `main`.
2. Le workflow **Validate and deploy demo** exécute `npm ci`, `npm audit --audit-level=high`, `npm test`, le build TypeScript/Vite/PWA puis les tests Playwright Chromium.
3. Le job build téléverse `dist`. Le job deploy publie seulement une exécution réussie sur `main`, hors événement de pull request.
4. Relever le SHA, le run, les jobs et l’artefact. Vérifier l’URL retournée par le déploiement, les bundles, le manifeste, le service worker, les icônes, l’emblème, les deux polices WOFF2 et la licence OFL.
5. Contrôler le parcours d’entrée et le rechargement hors connexion sur l’URL publique avant de présenter la nouvelle édition.

Les changements de documentation seuls sont ignorés par le déclencheur push ; ils ne relancent pas la publication. Aucun changement de visibilité n’est automatique.

## Activation et diagnostic

Dans [Settings → Pages](https://github.com/PropheticPowerfulMan/SIGCP/settings/pages), choisir **Build and deployment → Source → GitHub Actions**. Le [workflow](https://github.com/PropheticPowerfulMan/SIGCP/actions) peut être lancé manuellement avec **Run workflow**.

- **Get Pages site failed** : vérifier l’activation et la source GitHub Actions.
- **Resource not accessible by integration** : vérifier les permissions `pages: write` et `id-token: write` du job deploy et l’éligibilité du dépôt.
- **404 après succès** : vérifier l’URL du déploiement, la casse `/SIGCP/` et un éventuel domaine personnalisé, puis attendre la disponibilité effective.
- **Échec de build/tests** : corriger l’erreur des journaux avant de considérer la version publiée.

L’activation initiale de Pages reste distincte de la publication ; la configuration du site doit exister avant le déploiement. Voir l’[action configure-pages](https://github.com/actions/configure-pages/blob/main/action.yml) et la [documentation des limites Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Vérifications de la version 0.5.0

| Étape | État |
| --- | --- |
| Tests Node et build strict | 56 tests et build réussis en CI/localement |
| CI PR 5 | [run PR 46367381803](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46367381803), source `628b96ba3ae7cf0b3f2927da3a0a2bdaffc71851`, build `141676117454` réussi |
| Parcours navigateur | 27 Chromium CI et six parcours locaux distincts réussis ; un test de captures conditionnel ignoré |
| Source fusionnée | PR 5, `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5` |
| Publication main | [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), succès ; build `141678711747`, deploy `141679110918`, artefact `15353830390` |
| Ressources publiques | Onze URL : HTTP 200 et MIME attendus ; empreintes SHA-256 identiques au dist |
| Cache publié | `9254ae3987de1470e885`, 13 ressources statiques ; correspondance du service worker confirmée |
| Bundles publiés | `index-bUe3Y4zq.js` : 345 414 octets / 102,21 kB gzip ; `index-gEAy0Yuk.css` : 114 616 octets / 23,82 kB gzip |
| Deux polices locales | Latin `IvpUvPa2`, Latin Extended `CIII54If` : HTTP 200, `font/woff2`, SHA-256 conformes |
| Licence OFL, contrôle complémentaire | HTTP 200, `text/plain; charset=utf-8`, 4 429 octets ; contenu identique au dist par SHA-256 |
| Test public hors connexion | Un succès en une tentative ; scénario 55,024 s / exécution 139,067 s ; réseau/cache HTTP désactivés, SW/CSS/IBM Plex Sans 400/700/images et 42 dossiers disponibles |

Le [relevé public archivé](proofs/v05-public-proof.json) consigne les résultats HTTP, les empreintes et les identifiants du run de publication. La [preuve publique hors connexion](proofs/v05-public-offline-proof.json) conserve le test unique réussi, ses durées et ses assertions. Ce contrôle est distinct de la CI et ne démontre pas une installation native sur tous les systèmes.

Le manifeste conserve l’identité, le point d’entrée et le périmètre `/SIGCP/`, le mode `standalone` et les icônes 192 any, 512 any et 512 maskable. Le service worker précache uniquement les ressources statiques connues, dont les polices compilées. Une mise à jour exige une confirmation et reste bloquée pendant une édition. Le nettoyage vise uniquement les caches `imperium-sigcp-shell-`.

La nouvelle propriété optionnelle `replyToId` est compatible avec les dossiers sans lien. Les anciens propriétaires ne sont pas réaffectés. Pour utiliser le nouveau jeu initial, la réinitialisation des données fictives doit être explicite. Ces opérations locales n’ajoutent aucun backend ni habilitation serveur.

## Historique publié 0.4.0

La [validation PR 45985797807](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45985797807), source `ea5eccfa`, puis le [run main 45986496672](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45986496672) ont réussi. La PR 4 a été fusionnée au commit applicatif `be9463cd13cc596ac63e0e4a190b02272a14c223` : 47 Node, 23 Chromium, audit/typage/build et un test conditionnel ignoré.

Build `140463373730`, deploy `140463879230`, artefact `15191024538`. Bundles `index-DRwZDCfA.js` / `index-CF7AcEUd.css`, cache `cc9b9de510c6dda81353` de 27 ressources. Page, manifeste, SW, bundles, trois icônes et emblème contrôlés en HTTP 200 avec les types attendus. Le test public hors connexion a réussi en 25,0 s de scénario, 1,0 min d’exécution et code 0, avec CSS, DM Sans, images et 42 dossiers disponibles.

Ces références ne prouvent pas la publication de la 0.5.0. Le [rapport de validation](VALIDATION_REPORT.md) conserve également les publications antérieures. La publication statique ne met en place aucune identité OIDC, base métier, GED privée ni infrastructure institutionnelle.
