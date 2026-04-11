<<<<<<< HEAD
# main (placeholder)
=======
# Slater Security - Frontend Dashboard

Slater Security est une plateforme unifiée de gestion de sécurité permettant de piloter des flottes de drones, de gérer des agents de terrain, de planifier des missions et de superviser des flottes d'entreprises.

## 🚀 Fonctionnement du Projet

Le projet est basé sur **Next.js 15+** (App Router) et offre une interface moderne, réactive et sécurisée.

### Caractéristiques principales :
- **Tableau de bord dynamique** : Vue d'ensemble en temps réel des activités.
- **Gestion des Missions** : Planification, exécution (Lancement formel, Fin formelle) et suivi en direct.
- **Pilotage de Drones** : Monitoring de l'état des drones et assignation aux entreprises.
- **Gestion des Agents** : Administration des rôles (Pilotes, Opérateurs, Superviseurs).
- **Système RBAC Granulaire** : Contrôle d'accès basé sur les rôles et permissions.

### Architecture d'Autorisation :
Le projet utilise un système de permissions centralisé défini dans `features/authorization/role.ts`. Les rôles inclus :
- `ADMIN_CENTRAL` : Contrôle total sur la plateforme.
- `ADMIN_ENTREPRISE` : Gestion au niveau d'une entreprise spécifique.
- `OPERATEUR_SURVEILLANCE` : Monitoring et gestion opérationnelle des missions.
- `PILOTE_DRONE` : Accès aux drones et exécution des missions de terrain.
- `SUPERVISOR` : Vue de supervision en lecture seule.

## 🔌 Interaction avec le Backend

Le frontend communique avec le backend via une **API REST**.
- **Protocole** : JSON via HTTP/HTTPS.
- **Authentification** : Gestion des sessions via JWT sécurisés (stockés côté serveur avec `jose`).
- **Endpoints** : Configurés via la variable `NEXT_PUBLIC_API_URL`.
- **Temps Réel** : Intégration possible via MQTT pour les flux de données drones.

## 🛠️ Stack Technique

- **Framework** : [Next.js](https://nextjs.org/) (App Router)
- **Langage** : TypeScript
- **Style** : Tailwind CSS 4 & Shadcn/UI
- **Gestion d'état** : Zustand
- **Icônes** : Iconify & Lucide
- **Cartographie** : Leaflet (React-Leaflet)
- **Graphiques** : ApexCharts

## 📥 Installation

```bash
# Installation des dépendances
pnpm install

# Lancement en mode développement
pnpm dev
```

## ⚙️ Variables d'environnement (.env)

Créez un fichier `.env.local` (développement) ou `.env` (production) à la racine :

```env
# Secret pour le chiffrement des sessions (générer une clé robuste)
SESSION_SECRET=votre_secret_ici

# URL de base de l'API Backend
NEXT_PUBLIC_API_URL=http://votre-api.com/api/v1

# Identifiants SDK Drones (si applicable)
APP_ID=173121
LICENCE=votre_licence_sdk
APP_KEY=votre_app_key
```

## 🌐 Déploiement sur un VPS

Pour déployer Slater Security sur un serveur VPS (Ubuntu/Debian), suivez ces étapes :

### 1. Prérequis
Assurez-vous que **Node.js (v20+)** et **pnpm** sont installés sur le serveur.
```bash
npm install -g pnpm
```

### 2. Cloner le projet
```bash
# Cloner le repository
git clone https://github.com/INVERSE-NUMERIQUE-ET-TECHNOLOGIE/slatersecurity-frontend.git
cd slatersecurity-frontend
```

### 3. Configurer les variables d'environnement (.env)
Il est essentiel de configurer les variables avant de compiler le projet.
```bash
# Créez le fichier .env de production
nano .env
```
Copiez et collez le contenu suivant dans l'éditeur **nano**, puis sauvegardez (`CTRL+O` + `Entrée`) et quittez (`CTRL+X`) :

```env
SESSION_SECRET=un_secret_tres_long_et_securise
NEXT_PUBLIC_API_URL=https://votre-api-backend.com/api/v1
APP_ID=173121
LICENCE=votre_licence_sdk
APP_KEY=votre_app_key
```

### 4. Installation et Build
```bash
# Installer les dépendances
pnpm install

# Compiler le projet
pnpm build
```

### 5. Lancer avec PM2
Il est recommandé d'utiliser **PM2** pour maintenir l'application en ligne.
```bash
# Installer PM2 globalement
npm install -g pm2

# Lancer l'application next
pm2 start "pnpm start" --name slater-frontend

# Sauvegarder la configuration pour le redémarrage du serveur
pm2 save
pm2 startup
```

---

## 🐋 Déploiement avec Docker

Le projet est entièrement "Dockerisé" pour faciliter le déploiement via des outils DevOps ou sur des serveurs supportant Docker.

### 1. Prérequis
- Docker installé.
- Docker Compose installé.

### 2. Lancer l'application avec Docker Compose
Le fichier `docker-compose.yml` simplifie la configuration :

```bash
# S'assurer qu'un fichier .env existe avec les bonnes variables
# Lancer le build et démarrer le conteneur
docker compose up -d --build
```

L'application sera accessible sur le port **3000**.

### 3. Build manuel (Dockerfile)
Si vous souhaitez construire l'image manuellement :

```bash
docker build -t slater-security-frontend .
docker run -p 3000:3000 --env-file .env slater-security-frontend
```

### 4. Optimisation
Le `Dockerfile` utilise un **multi-stage build** et la fonctionnalité **standalone** de Next.js pour garantir une image légère, sécurisée et performante.
>>>>>>> origin/dev
