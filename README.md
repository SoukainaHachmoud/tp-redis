# TP Redis – API REST de gestion des produits

## Description

Ce projet consiste à développer une API REST avec Node.js et Express permettant de gérer des produits en utilisant MongoDB comme base de données et Redis comme système de cache.

Les produits sont récupérés depuis l'API publique [DummyJSON](https://dummyjson.com/products), puis enregistrés dans MongoDB.

Redis permet de mettre en cache les réponses de l'endpoint `/products` afin d'améliorer les performances.

## Technologies utilisées

- Node.js
- Express.js
- MongoDB
- Redis
- Axios
- Docker

## Installation

### 1. Cloner le projet

```bash
git clone URL_DU_DEPOT
cd "TP Redis"
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Créer un fichier `.env` :

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/productsDB
REDIS_URL=redis://127.0.0.1:6380
```

### 4. Démarrer MongoDB et Redis avec Docker

```bash
docker compose up -d
```

### 5. Démarrer l'application

```bash
npm run dev
```

L'API sera disponible sur :

`http://localhost:3000`

## Endpoints

### 1. Importer les produits

**POST** `/seed/products`

Récupère les produits depuis DummyJSON et les enregistre dans MongoDB uniquement s'ils n'existent pas déjà.

### 2. Récupérer les produits

**GET** `/products?limit=10&skip=0`

Permet de récupérer les produits depuis MongoDB avec pagination.

Paramètres :
- `limit` : nombre de produits à récupérer.
- `skip` : nombre de produits à ignorer.

## Système de cache Redis

Le cache est basé sur l'URL complète des requêtes commençant par `/products`.

Chaque réponse contient :

- `products` : liste des produits.
- `total` : nombre total de produits.
- `limit` : limite de récupération.
- `skip` : nombre de produits ignorés.
- `cache` : indique la provenance des données.
- `duration` : durée de traitement de la requête.

Valeurs du cache :

- **HIT** : les données proviennent du cache Redis.
- **MISS** : les données proviennent de MongoDB.

Les réponses sont conservées dans Redis pendant 60 secondes.

