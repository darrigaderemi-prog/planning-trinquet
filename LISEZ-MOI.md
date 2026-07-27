# Planning des Trinquets — déploiement Netlify (avec synchro partagée)

Ce dossier contient votre planning, adapté pour que **toutes les personnes
qui ouvrent le lien voient le même planning en temps réel** :

- `index.html` — votre page (mode "joueur" en lecture seule, mode "admin" avec mot de passe pour modifier)
- `netlify/functions/planning.js` — la fonction serveur qui stocke les données (Netlify Blobs)
- `netlify.toml`, `package.json` — configuration nécessaire

## ⚠️ Étape obligatoire après le premier déploiement

Avec un déploiement en glisser-déposer, Netlify ne configure pas automatiquement
l'accès à Netlify Blobs pour la fonction. Il faut lui fournir manuellement
deux informations, une seule fois :

1. **Récupérer l'ID du site** :
   - Sur la page de votre site → **"Site settings"** → **"General"** → **"Site details"**
   - Copiez la valeur **"Site ID"** (parfois affichée comme "Project ID")

2. **Créer un jeton d'accès personnel** :
   - Cliquez sur votre avatar en haut à droite → **"User settings"**
   - Menu de gauche → **"Applications"** → section **"Personal access tokens"** → **"New access token"**
   - Donnez-lui un nom (ex. "planning-blobs"), générez-le, puis **copiez-le tout de suite** (il ne sera plus jamais réaffiché)

3. **Ajouter ces deux valeurs comme variables d'environnement du site** :
   - Sur la page de votre site → **"Site settings"** → **"Environment variables"** → **"Add a variable"**
   - Ajoutez `NETLIFY_SITE_ID` = (l'ID copié à l'étape 1)
   - Ajoutez `NETLIFY_AUTH_TOKEN` = (le jeton copié à l'étape 2)

4. **Redéployez** : retournez sur l'onglet **"Deploys"** et cliquez **"Trigger deploy" → "Deploy site"**
   (les variables d'environnement ne sont prises en compte qu'après un nouveau déploiement)

Une fois cela fait, la synchro en temps réel doit fonctionner. Pour vérifier :
ouvrez `https://votre-site.netlify.app/.netlify/functions/planning` dans un
navigateur — vous devriez voir `{}` (ou vos données) plutôt qu'un message d'erreur.

## Comment ça marche


- Les joueurs qui ouvrent le site voient toujours les dernières données
  enregistrées par l'admin (récupérées au chargement + rafraîchies toutes
  les 15 secondes).
- Seul l'admin (connecté avec le mot de passe) peut enregistrer des
  modifications, qui sont alors envoyées au serveur et visibles par tout
  le monde.
- Le mot de passe admin **n'est jamais stocké** côté serveur ni dans le
  navigateur : il n'existe qu'en mémoire pendant votre session, et sert
  uniquement à autoriser l'enregistrement.
- Le mot de passe est le même que celui déjà configuré dans votre fichier
  d'origine — vous n'avez rien à changer pour commencer.

## Déployer sur Netlify (aucune ligne de commande nécessaire)

1. Allez sur https://app.netlify.com et créez un compte si besoin (gratuit).
2. Cliquez sur **"Add new site" → "Deploy manually"**.
3. Glissez-déposez **ce dossier entier** (`planning-site`) dans la zone de dépôt.
4. Netlify va détecter le fichier `netlify.toml`, installer `@netlify/blobs`
   automatiquement, et déployer votre site avec sa fonction.
5. Une fois le déploiement terminé, Netlify vous donne une URL du type
   `https://votre-site-xyz.netlify.app`. Partagez ce lien aux joueurs.

> Astuce : dans les paramètres du site sur Netlify, vous pouvez ensuite
> changer le nom du sous-domaine ("Site settings" → "Change site name") ou
> brancher un nom de domaine personnalisé.

## Changer le mot de passe admin (optionnel)

Si un jour vous voulez changer le mot de passe :
1. Calculez le hash SHA-256 du nouveau mot de passe.
2. Dans Netlify : "Site settings" → "Environment variables" → ajoutez
   `ADMIN_PASSWORD_HASH` avec ce hash.
3. Dans `index.html`, remplacez la valeur de `ADMIN_HASH_SHA256` par le
   même hash (elle sert à déverrouiller l'interface côté navigateur).
4. Redéployez le site.

## Limite à connaître

Si le site est ouvert en local (double-clic sur `index.html` sans passer
par Netlify), la fonction serveur n'existe pas : l'app repasse alors en
mode localStorage classique (chaque navigateur a ses propres données),
comme avant. La synchro partagée ne fonctionne qu'une fois déployée sur
Netlify.
