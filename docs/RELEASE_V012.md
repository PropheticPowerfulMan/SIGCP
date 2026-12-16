# SIGCP · Guide de la version 0.12

[Ouvrir SIGCP](https://propheticpowerfulman.github.io/SIGCP/) · [Consulter les comptes de démonstration](../README.md#accéder-à-la-démonstration) · [Comprendre les limites du pilote](SECURITY_MODEL.md)

Ce parcours permet de présenter un courrier sortant de l’institution A, son enregistrement dans le registre de B et le retour de l’accusé à A. Utilisez exclusivement des informations fictives dans le même profil de navigateur et à la même adresse. Les données restent sur cet appareil.

## Ouvrir les deux espaces

Sur l’écran de connexion, choisissez l’administration et le profil sous **Compte de démonstration**. Cliquez sur **Utiliser les identifiants de démonstration**, puis **Ouvrir la démonstration**. Vous pouvez aussi saisir les identifiants du tableau.

| Administration | Adresse de l’agent pilote | Mot de passe public | Dossiers au premier démarrage |
| --- | --- | --- | ---: |
| Institution pilote A | `agent@ipa.sigcp.test` | `SIGCP-IPA-01` | 42 |
| Institution partenaire B | `agent@ipb.sigcp.test` | `SIGCP-IPB-01` | 24 |
| Institution partenaire C | `agent@ipc.sigcp.test` | `SIGCP-IPC-01` | 12 |

Les trois profils de chaque administration partagent son registre. Les chiffres du tableau concernent un navigateur sans données antérieures. A et B peuvent échanger dans les deux sens. C dispose de ses propres dossiers et travaille hors du réseau simulé.

**Dans un seul onglet**, cliquez sur le nom de l’administration active dans le menu ou sur **Changer d’administration** dans votre profil. Sélectionner un autre espace ferme la session courante et prépare la connexion au nouveau compte. **Rester dans mon espace** ferme la fenêtre sans changer de session.

**Avec deux onglets**, ouvrez [la connexion](https://propheticpowerfulman.github.io/SIGCP/#/login) dans chacun, puis connectez A dans le premier et B dans le second. Vérifiez le nom de l’administration avant de poursuivre. Les deux onglets doivent partager les données du site. Une fenêtre privée et une fenêtre ordinaire utilisent des espaces de stockage différents.

## Faire parvenir un courrier à B

1. **Créer dans A.** Ouvrez **Réseau institutionnel** et choisissez **Rédiger pour ce partenaire** sur la carte de B. Saisissez par exemple « Calendrier fictif des permanences de janvier ». Vérifiez le destinataire et choisissez **Enregistrer le courrier**. Notez la référence de sortie.
2. **Valider le dossier.** Dans la fiche, passez successivement à **Affecté**, **En traitement** et **En validation**, puis cliquez sur **Valider le dossier**. Fermez la fiche. Cette validation rend le courrier éligible à un échange.
3. **Transmettre depuis A.** Dans **Réseau institutionnel**, sélectionnez la référence créée dans **Courrier sortant validé** et choisissez B comme **Institution destinataire**. Cliquez sur **Préparer le scénario**, puis **Transmettre au partenaire**. Le statut devient **Transmis**. Un scénario seulement préparé reste chez A.
4. **Recevoir dans B.** Dans la vue d’ensemble ou les notifications, choisissez **Consulter**. Vous pouvez également ouvrir **Réseau institutionnel**. Dans **Courriers à réceptionner**, vérifiez l’objet et la référence de A, puis cliquez sur **Enregistrer la réception**. La fiche qui s’ouvre possède sa propre référence dans les **Courriers entrants** de B. L’onglet **Évolution** rappelle la référence de sortie de A.
5. **Vérifier dans A.** Retrouvez l’échange dans le journal du réseau. Une fois la réception enregistrée par B, cliquez sur **Constater la réception**, puis **Confirmer l’accusé fictif**. Consultez **Historique** pour revoir les étapes.

Les scénarios fournis en exemple exercent les statuts dans un seul espace. Pour observer une réception chez le partenaire, créez un nouveau courrier et utilisez explicitement **Transmettre au partenaire**. Une nouvelle préparation du même courrier pour le même destinataire retrouve l’échange existant.

### Informations visibles

B voit l’administration émettrice, l’objet, la référence d’origine et la date de transmission. L’enregistrement crée un dossier entrant distinct. Les observations, les pièces et les étapes de traitement internes de A restent chez A. En retour, A peut consulter la référence et la date d’enregistrement chez B. Le traitement interne du dossier entrant relève de B.

Si B ne voit pas le courrier, vérifiez que les deux comptes utilisent le même navigateur, que A a bien transmis le nouveau scénario et que la destination est B. Recherchez également l’objet dans les courriers entrants de B. Une transmission déjà enregistrée disparaît de la liste d’attente.

## Reprendre une saisie

Dès la première modification d’un formulaire, vérifiez le message **Brouillon enregistré dans cet onglet**. Fermer le formulaire conserve le brouillon. Pour le retrouver, revenez dans le même onglet avec la même administration et le même profil.

- Pour une création, ouvrez **Nouveau courrier**. Les créations entrantes et sortantes partagent un emplacement de brouillon pour ce profil.
- Pour une réponse, retrouvez le courrier d’origine et choisissez **Préparer une réponse**. Chaque courrier d’origine possède son propre brouillon de réponse.
- Dans **Brouillon disponible**, vérifiez l’objet et l’heure de Kinshasa. **Reprendre** restaure les champs. **Supprimer** abandonne cette saisie. Enregistrer le courrier avec succès libère l’emplacement du brouillon.

Les brouillons utilisent `sessionStorage`. Ils peuvent survivre à un rechargement ou à un changement de compte dans ce même onglet. Ils ne se synchronisent pas avec les autres onglets. Si le navigateur indique **Brouillon en mémoire**, enregistrez le dossier avant tout rechargement. La fermeture de l’onglet peut faire perdre le brouillon. Évitez de laisser une saisie sur un poste partagé.

## Travailler dans plusieurs onglets

Les dossiers enregistrés utilisent `localStorage`. Dans deux onglets ouverts sur la même administration, un enregistrement dans le premier actualise le registre du second. Le filtre, le journal d’activité de session et les champs d’une saisie ouverte restent propres à chaque onglet.

Si un message annonce **Enregistrement annulé**, le registre affiché a changé avant l’écriture. Relisez les données actualisées, vérifiez les champs conservés et réessayez. En cas de **Réinitialisation annulée**, vérifiez les modifications intervenues dans les dossiers ou les échanges avant d’ouvrir une nouvelle confirmation.

Le contrôle compare le contenu disponible au moment de l’écriture. Le stockage du navigateur ne garantit pas une transaction entre plusieurs processus écrivant exactement au même instant. Les données ne se synchronisent pas entre appareils.

## Restaurer les exemples

Dans **Paramètres du pilote**, choisissez **Exporter** pour garder un relevé CSV des courriers. Si vous souhaitez conserver le journal des échanges, utilisez **Exporter le journal** dans le réseau. Ces exports servent à la consultation et ne permettent pas de restaurer automatiquement le pilote.

Choisissez **Réinitialiser**, vérifiez le nom de l’administration, puis **Réinitialiser les dossiers**. Cette action remplace les dossiers et échanges de l’administration sélectionnée pour ses trois profils. Elle supprime aussi les brouillons de cette administration dans l’onglet courant. Les registres des autres administrations restent distincts. Pour une démonstration complète, terminez le cycle de réception avant de réinitialiser les exemples.

## Mettre à jour SIGCP

Ouvrez **Paramètres du pilote → Version et mises à jour → Vérifier les mises à jour**. En ligne, une page visible recherche aussi les nouvelles versions automatiquement. Quand la fenêtre centrale annonce **Une nouvelle version est prête**, terminez toute saisie protégée avec **Terminer ma saisie**, puis choisissez **Mettre à jour maintenant**. Les dossiers enregistrés sont indépendants du cache de l’application.

GitHub Pages héberge uniquement la démonstration statique. Les identifiants sont publics, les échanges se déroulent dans le navigateur et l’accusé est fictif. Une exploitation institutionnelle requiert une authentification, des habilitations et une traçabilité contrôlées côté serveur, ainsi qu’une infrastructure de transmission sécurisée.
