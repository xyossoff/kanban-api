# Kanban API

![CI](https://github.com/xyossoff/kanban-api/actions/workflows/ci.yml/badge.svg)

API REST d'un tableau kanban à trois colonnes (« À faire », « En cours », « Terminé ») : on y crée, déplace et supprime des cartes. Les données sont sauvegardées dans un fichier JSON et survivent aux redémarrages.

Projet d'apprentissage de Node.js : Express, validation avec Zod, tests avec le test runner natif de Node, intégration continue avec GitHub Actions.

## Prérequis

- Node.js 24 ou plus récent

## Installation

```bash
git clone https://github.com/xyossoff/kanban-api.git
cd kanban-api
npm ci
```

## Lancement

```bash
npm run dev   # redémarre le serveur à chaque modification
npm start     # lancement simple
```

Le serveur écoute sur http://localhost:3000. Les cartes sont enregistrées dans `data/board.json`, créé automatiquement et non versionné.

## Routes

| Méthode | URL | Rôle | Statuts |
|---|---|---|---|
| GET | `/board` | Lire le tableau complet | 200 |
| POST | `/cards` | Créer une carte | 201, 400 |
| PATCH | `/cards/:id` | Déplacer une carte | 200, 400, 404 |
| DELETE | `/cards/:id` | Supprimer une carte | 204, 400, 404 |

- `POST /cards` attend `{ "column": "À faire", "title": "..." }`. Le titre est nettoyé (espaces retirés) et doit faire entre 1 et 100 caractères.
- `PATCH /cards/:id` attend `{ "to": "En cours" }`.
- L'identifiant doit être un entier positif : `12abc` ou `1.5` sont refusés avec une 400.
- Toute erreur renvoie `{ "error": "message" }`.

## Exemples

### Créer une carte

```http
POST /cards
Content-Type: application/json

{ "column": "À faire", "title": "Écrire le README" }
```

Réponse `201 Created` :

```json
{ "id": 1, "titre": "Écrire le README" }
```

### Titre invalide

```http
POST /cards
Content-Type: application/json

{ "column": "À faire", "title": "   " }
```

Réponse `400 Bad Request` :

```json
{ "error": "title : titre obligatoire" }
```

### Déplacer une carte

```http
PATCH /cards/1
Content-Type: application/json

{ "to": "En cours" }
```

Réponse `200 OK` : la carte déplacée.

### Carte inexistante

```http
PATCH /cards/999999
Content-Type: application/json

{ "to": "En cours" }
```

Réponse `404 Not Found` :

```json
{ "error": "Carte non trouvée : 999999" }
```

### Supprimer une carte

```http
DELETE /cards/1
```

Réponse `204 No Content`, sans corps.

## Tests et qualité

```bash
npm test              # tests unitaires et tests d'API
npm run lint          # ESLint
npm run format:check  # vérifie le formatage avec Prettier
```

La CI (GitHub Actions) lance ces vérifications à chaque push et à chaque pull request.

## Structure

```
src/
  app.js          routes Express et gestionnaire d'erreurs (createApp)
  board.js        logique du tableau (createBoard)
  error.js        ValidationError et NotFoundError
  storage.js      lecture et écriture du fichier JSON
  validation.js   schémas Zod et middleware validate
  server.js       point d'entrée
  *.test.js       tests
```

## Choix techniques

- **`createBoard()` et `createApp()` sont des fabriques** : chaque test obtient son propre tableau et sa propre API, sans état partagé.
- **Validation avant les routes** avec Zod. Un identifiant invalide est refusé plutôt que « corrigé » : nettoyer `12abc` en `12` agirait sur une autre carte que celle visée.
- **Erreurs centralisées** : les classes d'erreur sont traduites en codes HTTP à un seul endroit. Une erreur inattendue renvoie un message générique, et le détail reste dans les logs.
- **Persistance sûre** : l'écriture passe par un fichier temporaire puis un renommage, pour ne jamais laisser un fichier à moitié écrit. Un fichier corrompu empêche le démarrage au lieu d'être écrasé.
- **Identifiants jamais réutilisés** : le compteur `nextId` est sauvegardé avec les cartes.

## Limites connues

- Un seul tableau, sans authentification.
- Pas de route pour lire une carte seule (`GET /cards/:id`).

## Licence

Voir le fichier [LICENSE](LICENSE).