# TO DO API

Application de gestion de tâches avec une interface React et une API REST Node.js/Express. Les comptes et les tâches sont stockés dans MongoDB. L'API protège les tâches avec un jeton JWT : chaque utilisateur ne peut consulter et modifier que ses propres tâches.

## Fonctionnalités

- Création de compte avec nom, adresse e-mail et mot de passe.
- Connexion par e-mail et mot de passe.
- Mots de passe hachés avec `bcryptjs` avant leur enregistrement.
- Authentification des requêtes de tâches avec un jeton JWT, valable 1 jour.
- Création, consultation, modification et suppression de tâches.
- Statuts de tâche : `todo` (à faire), `in_progress` (en cours) et `completed` (terminée).
- Interface React/Vite qui appelle l'API avec Axios.

## Technologies

- **Frontend :** React, Vite et Axios.
- **Backend :** Node.js et Express.
- **Base de données :** MongoDB avec Mongoose (MongoDB Atlas en production).
- **Authentification :** bcryptjs et JSON Web Token.
- **Hébergement :** API sur Render Web Service et interface sur Render Static Site.

## Prérequis

- Node.js installé.
- Une base MongoDB accessible. En local, MongoDB Atlas peut être utilisé comme en production.
- Un utilisateur MongoDB Atlas, une adresse de connexion MongoDB et l'adresse IP de la machine autorisée dans **Network Access**. Si le VPN ou le réseau change l'adresse IP publique, il peut être nécessaire de mettre à jour cette autorisation.

## Configuration du backend

À la racine du projet, créer un fichier `.env` (ne jamais le publier ni le committer) :

```env
MONGO_URI=mongodb+srv://<utilisateur>:<mot_de_passe>@<cluster>/<nom_de_base>?retryWrites=true&w=majority
JWT_SECRET=<une_cle_longue_et_aleatoire>
PORT=5000
```

Remplacer les valeurs entre chevrons par celles de votre environnement. Encoder les caractères spéciaux du mot de passe dans l'URI MongoDB. `PORT` est facultatif : le serveur utilise `5000` par défaut en local et la valeur fournie par l'hébergeur en production. Le fichier `.gitignore` exclut déjà `.env`.

Dans Atlas, vérifier que l'utilisateur de base de données existe et que l'adresse IP de la machine est autorisée. Le serveur doit pouvoir joindre le cluster pour l'inscription, la connexion et les opérations sur les tâches.

## Lancer le projet en local

Depuis PowerShell, dans le dossier du projet :

```powershell
npm.cmd install
```

Lancer l'API dans une première fenêtre PowerShell :

```powershell
npm.cmd run dev:api
```

Lancer l'interface dans une deuxième fenêtre :

```powershell
npm.cmd run dev
```

Ouvrir l'adresse affichée par Vite, généralement <http://localhost:5173/>. L'API écoute par défaut sur <http://localhost:5000>.

Pour utiliser une API autre que celle configurée par défaut dans le frontend, définir `VITE_API_URL` dans un fichier `.env` à la racine, par exemple :

```env
VITE_API_URL=http://localhost:5000
```

Après avoir modifié cette valeur, redémarrer Vite.

## Routes de l'API

Les routes d'authentification sont publiques. Les routes de tâches nécessitent le jeton JWT reçu lors de la connexion.

| Méthode | Route | Accès | Fonction |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Créer un compte avec `{ "name", "email", "password" }` |
| `POST` | `/api/auth/login` | Public | Se connecter avec `{ "email", "password" }`; renvoie notamment `token` et `name` |
| `GET` | `/api/todos` | JWT requis | Lister les tâches de l'utilisateur connecté |
| `POST` | `/api/todos` | JWT requis | Créer une tâche avec `{ "title" }` |
| `PUT` | `/api/todos/:id` | JWT requis | Modifier le titre et/ou le statut d'une tâche |
| `DELETE` | `/api/todos/:id` | JWT requis | Supprimer une tâche appartenant à l'utilisateur connecté |

Pour les requêtes protégées, envoyer l'en-tête :

```http
Authorization: Bearer <token>
```

Pour modifier le statut avec `PUT /api/todos/:id`, envoyer par exemple :

```json
{
  "status": "in_progress"
}
```

Les valeurs admises sont `todo`, `in_progress` et `completed`. Le backend synchronise aussi le champ booléen `completed` avec le statut. Les identifiants de tâches sont les identifiants MongoDB renvoyés par l'API ; un nombre comme `6` ne fonctionne que s'il correspond réellement à un identifiant stocké.

### Exemple de test avec Postman

1. Envoyer `POST http://localhost:5000/api/auth/register` avec un corps JSON :
   ```json
   { "name": "Nelson", "email": "nelson@example.com", "password": "un-mot-de-passe" }
   ```
2. Envoyer `POST http://localhost:5000/api/auth/login` avec l'e-mail et le mot de passe. Copier la valeur `token` de la réponse.
3. Pour tester `/api/todos`, sélectionner **Authorization → Bearer Token** dans Postman et coller le jeton.
4. Créer une tâche avec `POST /api/todos`, puis tester `GET`, `PUT` et `DELETE` avec l'identifiant MongoDB de cette tâche.

Remplacer les exemples par des identifiants de test. Ne pas inclure de vrai mot de passe ou de jeton dans le dépôt.

## Déploiement sur Render

Le dépôt contient le frontend et le backend, mais ils sont hébergés comme deux services Render distincts :

### API (Web Service)

- **Build command :** `npm ci`
- **Start command :** `npm start`
- Variables d'environnement Render : `MONGO_URI`, `JWT_SECRET` et éventuellement `PORT` (Render fournit généralement le port du service).
- Autoriser l'accès réseau de Render à MongoDB Atlas dans les paramètres réseau du cluster.

### Interface (Static Site)

- **Build command :** `npm ci && npm run build`
- **Publish directory :** `dist`
- Variable d'environnement de build : `VITE_API_URL=https://nelson-ing-repo.onrender.com` (URL de l'API, sans chemin `/api`).

Après un changement de code, pousser la branche reliée aux services Render ; le déploiement automatique doit reconstruire les services si cette option est activée. Vérifier les journaux du service API et le statut du déploiement du site statique.

## Organisation du backend

- `index.js` : configure Express, CORS et JSON, connecte Mongoose à MongoDB et monte les routes `/api/auth` et `/api/todos`.
- `routes/authRoutes.js` et `controllers/authController.js` : inscription et connexion.
- `routes/todoRoutes.js` et `controllers/todoController` : endpoints CRUD des tâches et filtrage par utilisateur.
- `middleware/auth.js` : vérifie le jeton Bearer et identifie l'utilisateur connecté.
- `models/User.js` : modèle de compte et hachage du mot de passe.
- `models/Todo.js` : modèle de tâche, statut et propriétaire (`userId`).
- `src/` : interface React et appels Axios vers l'API.

## Note sur la page d'accueil de l'API

L'API n'a pas de route `GET /` qui sert une page web. Ouvrir seulement l'URL du backend dans un navigateur peut donc afficher `Cannot GET /`. Cela ne suffit pas à conclure que l'API est en panne : tester les routes `/api/auth/*` et `/api/todos` avec Postman ou l'interface frontend.

