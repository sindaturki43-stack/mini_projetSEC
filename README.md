
# NextJs — Application Web

Application web développée avec Next.js dans le cadre d'un projet en ingénierie informatique.

Le projet intègre un système d'authentification des utilisateurs, la gestion des sessions et un tableau de bord sécurisé.

## Fonctionnalités

- Inscription des utilisateurs
- Connexion et déconnexion
- Gestion des sessions utilisateur
- Authentification sécurisée
- Validation des données
- Tableau de bord
- Gestion de la base de données

## Technologies utilisées

- Next.js
- React
- TypeScript
- Prisma ORM
- SQLite
- CSS

## Prérequis

Avant de lancer le projet, assurez-vous d'avoir installé :

- Node.js
- npm
- Git

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/sindaturki43-stack/nextJs.git
cd nextJs
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'environnement

Configurez les variables d'environnement nécessaires au projet, notamment le secret de session si celui-ci est utilisé.

Ne publiez jamais vos secrets ou vos fichiers contenant des informations sensibles.

### 4. Préparer la base de données

Vérifiez la configuration Prisma et exécutez les migrations nécessaires :

```bash
npx prisma migrate deploy
```

### 5. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrez ensuite votre navigateur à l'adresse suivante :

http://localhost:3000

## Structure du projet

```text
nextJs/
├── app/
│   ├── api/
│   │   └── auth/
│   ├── dashboard/
│   ├── login/
│   ├── register/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AuthForm.tsx
│   └── LogoutButton.tsx
├── lib/
│   ├── prisma.ts
│   ├── session.ts
│   └── validation.ts
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── package.json
└── README.md
```

## Commandes utiles

Lancer le serveur de développement :

```bash
npm run dev
```

Vérifier le code avec ESLint :

```bash
npm run lint
```

## Auteur

Projet réalisé dans le cadre des études en ingénierie informatique.

## Licence

Projet académique.
