# Dépendances et licences — pilote 0.9.0

Inventaire des manifests et du verrou au 4 décembre 2026. Les licences et notices distribuées avec les paquets restent applicables.

Les versions 0.8 et 0.9 n’ajoutent aucun paquet. Les mouvements utilisent les API natives Web Animations et IntersectionObserver, plus CSS. L’inspiration visuelle du projet local KCS Nexus AI ne requiert ni Framer Motion ni ses ressources. L’audit de publication est consigné dans le [rapport de validation](VALIDATION_REPORT.md).

## Dépendances directes

| Paquet | Version verrouillée | Usage | Licence déclarée |
| --- | --- | --- | --- |
| lucide-react | 0.468.0 | Interface du pilote | ISC |
| react | 19.2.0 | Interface du pilote | MIT |
| react-dom | 19.2.0 | Interface du pilote | MIT |
| @axe-core/playwright | 4.14.1 | Développement / analyse WCAG automatisée | MPL-2.0 |
| @playwright/test | 1.65.1 | Développement / contrôle | Apache-2.0 |
| @types/react | 19.2.2 | Développement / contrôle | MIT |
| @types/react-dom | 19.2.2 | Développement / contrôle | MIT |
| typescript | 5.9.3 | Développement / contrôle | Apache-2.0 |
| vite | 6.4.6 | Développement / contrôle | MIT |

Aucun nouveau paquet npm n’est introduit par les changements 0.6 examinés : téléchargement, effets et règles PWA utilisent les API existantes. L’audit CI 0.6 du [run PR 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763) signale 0 vulnérabilité ; l’audit du [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025) de publication confirme aussi 0 vulnérabilité. Aucun résultat de sécurité de l’infrastructure cible n’en est déduit. Le retrait de DM Sans/Manrope et les audits sans vulnérabilité de la 0.5 sont historiques.

La version 0.7 ajoute uniquement `@axe-core/playwright` et sa dépendance `axe-core`, toutes deux en développement, verrouillées en 4.14.1 et déclarées MPL-2.0. Elles servent à la recette et ne sont pas importées par l’application publiée. Le tableau et l’audit 0.6 ci-dessus restent attribués à cette édition historique. Le résultat de l’audit 0.7 est consigné dans le rapport de validation.

## Police intégrée au dépôt

IBM Plex Sans variable est utilisée sous **OFL-1.1**. Les deux WOFF2 originaux Latin/Latin Extended proviennent de la distribution `@fontsource-variable/ibm-plex-sans` **5.3.0**, sans installation de ce paquet comme dépendance. Ils totalisent **76 676 octets** (30 964 + 45 712).

La [provenance](FONT_PROVENANCE.json) contient le dépôt source IBM, l’URL et la taille de l’archive, son intégrité SHA-512 et les SHA-256 des fichiers. Le texte de licence est conservé dans `public/licenses/IBM-Plex-Sans-OFL.txt` et déployé avec les ressources publiques. Les fichiers de police ne sont pas modifiés.

## Outils locaux du dossier PDF

Le générateur `scripts/generate_pilot_report.py` utilise Python **3.12.14**, ReportLab **4.4.9** et pypdf **6.21.4** dans l’environnement de génération vérifié. Le rendu nécessite Poppler (`pdftoppm`). FontTools **4.69.1** et Brotli **1.2.1**, installés seulement dans `.local/pdf-font-tools`, servent à décoder les WOFF2 et produire des instances de poids 400/700 dans `.local/pdf-fonts`. ReportLab incorpore ensuite les sous-ensembles dans le PDF. Les WOFF2 originaux restent intacts ; aucun TTF autonome n’est distribué.

Les instances PDF utilisent des noms internes distincts `ImperiumReportSans-Regular` et `ImperiumReportSans-Bold` pour conserver des métriques séparées dans ReportLab. Ces dérivés temporaires conservent l’attribution et la licence ; ils ne remplacent pas les WOFF2 originaux de l’application.

```sh
python -m pip install --target .local/pdf-font-tools fonttools==4.69.1 brotli==1.2.1
```

Ces outils sont propres à la génération documentaire et ne sont ajoutés ni à `package.json`, ni au verrou npm, ni au bundle de l’application. Les licences des outils installés restent applicables. Le générateur vérifie les tailles et SHA-256 des polices d’origine ainsi que la présence du texte OFL.


## Verrou complet

Les dépendances optionnelles par plateforme sont incluses. `npm ci` utilise versions et empreintes du verrou.

| Chemin dans le verrou | Version | Licence déclarée |
| --- | --- | --- |
| node_modules/@axe-core/playwright | 4.14.1 | MPL-2.0 |
| node_modules/axe-core | 4.14.1 | MPL-2.0 |
| node_modules/@esbuild/aix-ppc64 | 0.25.12 | MIT |
| node_modules/@esbuild/android-arm | 0.25.12 | MIT |
| node_modules/@esbuild/android-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/android-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/darwin-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/darwin-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/freebsd-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/freebsd-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/linux-arm | 0.25.12 | MIT |
| node_modules/@esbuild/linux-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/linux-ia32 | 0.25.12 | MIT |
| node_modules/@esbuild/linux-loong64 | 0.25.12 | MIT |
| node_modules/@esbuild/linux-mips64el | 0.25.12 | MIT |
| node_modules/@esbuild/linux-ppc64 | 0.25.12 | MIT |
| node_modules/@esbuild/linux-riscv64 | 0.25.12 | MIT |
| node_modules/@esbuild/linux-s390x | 0.25.12 | MIT |
| node_modules/@esbuild/linux-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/netbsd-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/netbsd-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/openbsd-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/openbsd-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/openharmony-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/sunos-x64 | 0.25.12 | MIT |
| node_modules/@esbuild/win32-arm64 | 0.25.12 | MIT |
| node_modules/@esbuild/win32-ia32 | 0.25.12 | MIT |
| node_modules/@esbuild/win32-x64 | 0.25.12 | MIT |
| node_modules/@playwright/test | 1.65.1 | Apache-2.0 |
| node_modules/@rollup/rollup-android-arm-eabi | 4.68.8 | MIT |
| node_modules/@rollup/rollup-android-arm64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-android-x64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-darwin-arm64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-darwin-x64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-freebsd-arm64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-freebsd-x64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-arm-gnueabihf | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-arm-musleabihf | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-arm64-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-arm64-musl | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-loong64-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-loong64-musl | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-ppc64-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-ppc64-musl | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-riscv64-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-riscv64-musl | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-s390x-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-x64-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-linux-x64-musl | 4.68.8 | MIT |
| node_modules/@rollup/rollup-openbsd-x64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-openharmony-arm64 | 4.68.8 | MIT |
| node_modules/@rollup/rollup-win32-arm64-msvc | 4.68.8 | MIT |
| node_modules/@rollup/rollup-win32-ia32-msvc | 4.68.8 | MIT |
| node_modules/@rollup/rollup-win32-x64-gnu | 4.68.8 | MIT |
| node_modules/@rollup/rollup-win32-x64-msvc | 4.68.8 | MIT |
| node_modules/@types/estree | 1.0.11 | MIT |
| node_modules/@types/react | 19.2.2 | MIT |
| node_modules/@types/react-dom | 19.2.2 | MIT |
| node_modules/csstype | 3.2.4 | MIT |
| node_modules/esbuild | 0.25.12 | MIT |
| node_modules/fdir | 6.5.0 | MIT |
| node_modules/fsevents | 2.3.3 | MIT |
| node_modules/lucide-react | 0.468.0 | ISC |
| node_modules/nanoid | 3.3.20 | MIT |
| node_modules/picocolors | 1.1.1 | ISC |
| node_modules/picomatch | 4.0.7 | MIT |
| node_modules/playwright | 1.65.1 | Apache-2.0 |
| node_modules/playwright-core | 1.65.1 | Apache-2.0 |
| node_modules/postcss | 8.5.33 | MIT |
| node_modules/react | 19.2.0 | MIT |
| node_modules/react-dom | 19.2.0 | MIT |
| node_modules/rollup | 4.68.8 | MIT |
| node_modules/scheduler | 0.27.0 | MIT |
| node_modules/source-map-js | 1.2.4 | BSD-3-Clause |
| node_modules/tinyglobby | 0.2.17 | MIT |
| node_modules/typescript | 5.9.3 | Apache-2.0 |
| node_modules/vite | 6.4.6 | MIT |

Le PDF public est une ressource du projet, pas une dépendance npm. Les outils de génération documentaire ne font pas partie du bundle applicatif. Cet inventaire n’est ni un audit juridique indépendant ni une attestation de sécurité de l’infrastructure.
