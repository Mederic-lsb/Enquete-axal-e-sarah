# Enquête : l'affaire Azalée et Sarah — mise en ligne

## 1. Créer la Google Sheet qui reçoit les réponses (10 minutes, une seule fois)

1. Créez une nouvelle Google Sheet (par exemple « Enquête – réponses »).
2. Menu **Extensions > Apps Script**. Effacez le code présent et collez tout le contenu du fichier `google-script.gs`. Enregistrez.
3. Cliquez sur **Déployer > Nouveau déploiement**, choisissez le type **Application Web**.
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
4. Cliquez sur **Déployer** et acceptez les autorisations demandées par Google.
5. Copiez l'**URL de l'application Web** (elle finit par `/exec`).

**Pas de menu Extensions (compte scolaire) ?** Allez directement sur **script.google.com**, cliquez sur **Nouveau projet**, collez `google-script.gs`, enregistrez, choisissez la fonction **installer** en haut et cliquez sur **Exécuter** (acceptez les autorisations). La Google Sheet « Enquêtes – réponses » est créée dans votre Drive. Faites ensuite l'étape 3 ci-dessus (Déployer > Nouveau déploiement > Application Web).

## 2. Brancher la page

Ouvrez `index.html`, cherchez la ligne :

```
const SCRIPT_URL='';
```

et collez votre URL entre les apostrophes :

```
const SCRIPT_URL='https://script.google.com/macros/s/XXXX/exec';
```

## 3. Mettre sur GitHub Pages

1. Créez un dépôt sur GitHub et téléversez `index.html` et le dossier `img` (gardez le même nom de dossier).
2. Dans le dépôt : **Settings > Pages**, Source : **Deploy from a branch**, branche **main**, dossier **/ (root)**.
3. Après une minute, votre site est à l'adresse `https://votre-nom.github.io/nom-du-depot/`. Donnez ce lien aux élèves.

## 3 bis. Ou bien sur Netlify (encore plus simple)

1. Allez sur **app.netlify.com/drop** (créez un compte gratuit si demandé).
2. Glissez-déposez le dossier complet du site (celui qui contient `index.html` et `img`) dans la page.
3. Netlify vous donne une adresse du type `https://nom-au-hasard.netlify.app`. Vous pouvez la renommer dans **Site configuration > Change site name**.
4. Pour une mise à jour : onglet **Deploys**, glissez-déposez à nouveau le dossier.

Vous pouvez aussi relier Netlify à votre dépôt GitHub (**Add new site > Import an existing project > GitHub**) : chaque changement sur GitHub met le site à jour tout seul.

## 4. Voir les réponses

- Sur n'importe quel ordinateur, ouvrez le site, cliquez sur **Admin** et entrez **1418**. La liste se met à jour toutes les 20 secondes.
- Vous pouvez aussi ouvrir directement la Google Sheet : une ligne par élève.

## À savoir

- Le mot de passe est aussi vérifié par le script Google, mais il est visible dans le code de la page : ce n'est pas une vraie sécurité.
- Pour changer le mot de passe, changez-le à deux endroits : `ADMIN_MDP` dans `index.html` et `MOT_DE_PASSE` dans le script Google (puis **Déployer > Gérer les déploiements > Modifier > Nouvelle version**).
- Si un élève change d'ordinateur ou de navigateur, il recommence un nouveau carnet.
- **Déjà fait pour l'enquête de la forêt ?** Pas besoin de recommencer : collez la même URL de script Google dans `SCRIPT_URL`. Chaque enquête affiche seulement ses propres élèves dans son Admin.

## Mettre à jour le script Google (pour le bouton Reset)

Quand `google-script.gs` change : ouvrez votre projet sur **script.google.com**, remplacez tout le code par la nouvelle version, enregistrez, puis **Déployer > Gérer les déploiements**, cliquez sur le crayon, choisissez **Version : Nouvelle version** et cliquez sur **Déployer**. L'adresse `/exec` reste la même.
