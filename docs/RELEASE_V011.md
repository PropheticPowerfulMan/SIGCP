# SIGCP · Version 0.11

[Ouvrir la démonstration](https://propheticpowerfulman.github.io/SIGCP/) · [Tableau des neuf comptes](../README.md#accéder-à-la-démonstration) · [Modèle de sécurité](SECURITY_MODEL.md)

La version 0.11 donne à chaque administration un registre de courriers distinct. L’écran de connexion affiche d’abord l’adresse e-mail et le mot de passe. L’application installée et la version web portent le nom **SIGCP**.

## Ouvrir un registre

Vous pouvez saisir directement les deux identifiants d’un [compte de démonstration](../README.md#accéder-à-la-démonstration). Pour ouvrir le compte Agent pilote de B, utilisez `agent@ipb.sigcp.test` et `SIGCP-IPB-01`, puis cliquez sur **Ouvrir la démonstration**. Respectez les majuscules du mot de passe.

Pour partir d’un exemple, choisissez **Administration** et **Profil** dans la section **Compte de démonstration** sous les champs. **Aide** affiche les valeurs du compte choisi. Cliquez sur **Utiliser les identifiants de démonstration**, puis sur **Ouvrir la démonstration**. Changer d’administration ou de profil actualise l’adresse et efface le mot de passe. Si vous retapez une autre paire valide, elle détermine le registre ouvert.

| Administration | Dossiers au premier démarrage sans données antérieures | Échanges fictifs |
| --- | ---: | --- |
| Institution pilote A | 42 | Avec B |
| Institution partenaire B | 24 | Avec A |
| Institution partenaire C | 12 | Non connectée au réseau simulé. Son registre reste accessible. |

Chaque registre est partagé entre les profils **Agent pilote**, **Responsable du courrier** et **Autorité de validation** de la même administration. Les comptes sont publics. Utilisez uniquement des données fictives.

## Comparer deux registres

1. Dans B, créez un courrier entrant avec un objet distinctif comme « Exercice B • tournée du 16 décembre ». Enregistrez-le et notez sa référence.
2. Ouvrez le profil, choisissez **Fermer la session de démonstration**, puis connectez-vous à A.
3. Recherchez cette référence dans le registre de A. Le courrier créé dans B n’apparaît ni dans cette recherche ni dans l’export de A.
4. Revenez dans B avec le profil **Responsable du courrier**. Vous y retrouvez le courrier enregistré par l’agent de B.

Les tableaux de bord, les recherches, les dossiers liés, les exports et les journaux d’échanges utilisent le périmètre de l’administration connectée. Simuler un échange vers une autre administration ne dépose pas automatiquement de courrier dans son registre. La démo fonctionne localement, sans serveur de transmission.

## Reprendre les dossiers et restaurer les exemples

La première ouverture après la version 0.10 demande une nouvelle connexion. Le format de session v3 associe désormais le profil à une administration. La session peut être reprise au chargement pendant huit heures à partir de son ouverture. Le navigateur ne ferme pas une saisie en cours à l’échéance.

Les dossiers antérieurs valides sont repris selon leur administration propriétaire et les échanges selon leur administration émettrice. Un registre partenaire déjà enregistré séparément garde ses propres modifications. Les totaux peuvent donc différer de ceux du tableau. Les préférences d’affichage restent communes au navigateur.

Pour restaurer les exemples, ouvrez **Paramètres du pilote**, exportez les dossiers à conserver et choisissez **Réinitialiser**. Vérifiez le nom de l’administration dans la fenêtre de confirmation avant de sélectionner **Réinitialiser les dossiers**. Cette action remplace les courriers et les échanges des trois profils de cette administration. Les deux autres registres sont conservés.

## Mettre à jour SIGCP

Sur un navigateur compatible, SIGCP vérifie les mises à jour toutes les 60 secondes quand la page est visible et en ligne. La vérification peut aussi avoir lieu après une reconnexion ou un retour dans l’application. Pour la lancer vous-même, ouvrez **Paramètres du pilote → Version et mises à jour → Vérifier les mises à jour**.

Lorsqu’une nouvelle version est prête, la fenêtre centrale **Une nouvelle version est prête** impose l’actualisation. Si un courrier ou un motif de correction est en cours, sélectionnez **Terminer ma saisie** et enregistrez votre travail. La fenêtre revient. Choisissez **Mettre à jour maintenant**. Une version déjà préparée peut être activée hors connexion. L’installation initiale ne déclenche pas cette demande.

L’application conserve son adresse et son périmètre `/SIGCP/`. Pour obtenir la nouvelle version, ouvrez le site en ligne sans effacer les données locales. Le [dossier de présentation illustré](https://propheticpowerfulman.github.io/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf) reste l’édition historique 0.6. Ses captures et les [notes de la version 0.10](RELEASE_V010.md) décrivent l’ancien parcours.
