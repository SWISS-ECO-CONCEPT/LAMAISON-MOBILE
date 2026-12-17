# LAMAISON Mobile - Application React Native

[![Expo SDK](https://img.shields.io/badge/Expo-57-000020)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.86-61DAFB)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8+-blue)](https://www.typescriptlang.org/)
[![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF)](https://clerk.com/)

L'application mobile de LAMAISON est construite avec Expo et React Native, pour les deux profils de la plateforme immobilière : les **agents immobiliers** (publication et gestion d'annonces, suivi des demandes de rendez-vous) et les **prospects** (recherche, favoris, prise de rendez-vous, messagerie). Elle consomme la même API REST que le site web et le back-office admin (repo `LAMAISON-BACKEND`) : une seule source de vérité pour les données.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Navigation Layer                         │
│  ┌─────────────┐ ┌─────────────┐ ┌───────────────┐          │
│  │ expo-router │ │   (tabs)    │ │   (agent)     │          │
│  │  (fichiers) │ │  (prospect) │ │   (agent)     │          │
│  └─────────────┘ └─────────────┘ └───────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      State Layer                             │
│  ┌─────────────┐ ┌─────────────┐ ┌───────────────┐          │
│  │ AuthContext │ │  Favoris    │ │  i18next      │          │
│  │  (profil)   │ │  Context    │ │  (fr/en)      │          │
│  └─────────────┘ └─────────────┘ └───────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer                               │
│  ┌─────────────┐ ┌─────────────┐ ┌───────────────┐          │
│  │  Services   │ │    Clerk    │ │  AsyncStorage │          │
│  │  (fetch)    │ │   (auth)    │ │  (cache local)│          │
│  └─────────────┘ └─────────────┘ └───────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                   LAMAISON-BACKEND (API REST)
```

### Principes de conception

- **Un seul layout par rôle** : `(tabs)` pour le parcours prospect, `(agent)` pour le parcours agent — chacun avec sa propre barre d'onglets et ses propres écrans, le routage bascule de l'un à l'autre selon le rôle réel renvoyé par la base de données (pas un indicateur local).
- **Composants partagés entre les deux rôles** quand la fonctionnalité est identique : `RoleSwitcher`, `PreferencesCard`, `MessagesScreen` (un seul écran de messagerie, réutilisé par les deux parcours).
- **Resynchronisation automatique du profil** au lancement : si Clerk restaure une session déjà valide (l'app rouvre sans repasser par l'écran de connexion), le profil réel (nom, rôle, téléphone) est quand même récupéré depuis la base, pas seulement depuis le cache local.
- **Aucune donnée inventée** : chaque champ affiché correspond à une vraie colonne du modèle de données ; quand une fonctionnalité de la maquette n'a pas d'équivalent backend, elle est retirée plutôt que simulée (voir `ROADMAP.md` pour le détail des choix de ce type).

## Stack technique

- **Expo 57** + **expo-router** : navigation par fichiers, un fichier = une route
- **React Native 0.86** + **TypeScript** : typage strict
- **Clerk** (`@clerk/clerk-expo`) : authentification (connexion, inscription, réinitialisation de mot de passe), rôles `PROSPECT`/`AGENT`
- **react-i18next** : internationalisation complète français/anglais
- **expo-image-picker** : sélection de photos, uploadées vers le backend (`POST /images`)
- **AsyncStorage** : cache local du profil (affichage immédiat au lancement, pendant que le réseau répond)

## Fonctionnalités

### Pour les prospects
- Recherche d'annonces avec filtres avancés (prix, surface, chambres, douches, ville, quartier)
- Favoris
- Prise de rendez-vous, suivi (accepter/refuser une proposition de créneau, annuler)
- Messagerie avec l'agent
- Appel et partage natif depuis une fiche d'annonce

### Pour les agents immobiliers
- Publication d'annonce (upload de photos réel)
- Modification et suppression d'une annonce publiée
- Suivi des demandes de rendez-vous (accepter, refuser, proposer un autre créneau)
- Messagerie avec les prospects
- Tableau de bord (annonces actives, vues, demandes en attente)

### Transverses
- Authentification complète (connexion, inscription, réinitialisation de mot de passe)
- Édition de profil (prénom, téléphone)
- Internationalisation français/anglais

## Structure du projet

```
lamaison-mobile/
├── app/                      # Routes (expo-router, un fichier = un écran)
│   ├── (auth)/               # Connexion, inscription, vérification, mot de passe oublié
│   ├── (tabs)/               # Parcours prospect (accueil, recherche, RDV, messages, profil)
│   ├── (agent)/              # Parcours agent (accueil, annonces, demandes, messages, profil)
│   ├── annonce/[id].tsx      # Détail d'une annonce (public)
│   ├── conversation/[id].tsx # Fil de discussion
│   ├── publier-annonce.tsx   # Création d'annonce (agent)
│   ├── modifier-annonce/[id].tsx
│   ├── modifier-profil.tsx
│   ├── demande-rdv/[id].tsx
│   └── filtres.tsx
├── src/
│   ├── components/           # Composants partagés (ListingCard, RoleSwitcher...)
│   ├── context/               # AuthContext, FavorisContext
│   ├── services/               # Appels API (un fichier par ressource backend)
│   ├── i18n/                   # Configuration i18next + locales/{fr,en}.json
│   ├── data/                   # Mapping API -> modèle d'affichage, listes statiques (types de bien, villes)
│   └── lib/                     # Utilitaires (dialogues cross-plateforme, cache de token Clerk...)
└── ROADMAP.md                 # Feuille de route : état réel et étapes restantes
```

## Prérequis

- Node.js 18+
- Un compte Expo (pour `expo start`, pas obligatoire en local)
- Le backend `LAMAISON-BACKEND` lancé (local ou déployé) et accessible

## Installation

```bash
npm install
cp .env.example .env   # si le fichier n'existe pas encore
```

### Variables d'environnement

| Variable | Requis | Description |
|----------|--------|-------------|
| `EXPO_PUBLIC_API_URL` | oui | URL du backend (ex. `http://localhost:5000` en local) |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | oui | Clé publique Clerk |

## Développement local

```bash
npm start          # ouvre Expo Dev Tools (scanner le QR code avec Expo Go)
npm run ios        # simulateur iOS
npm run android    # émulateur Android
npm run web        # version web (react-native-web)
```

## Déploiement

Aucun build de production n'a encore été réalisé. Étapes restantes (détaillées dans `ROADMAP.md`) :

1. Backend déployé sur une URL publique HTTPS (actuellement local uniquement)
2. Identifiants d'application (`ios.bundleIdentifier`, `android.package`) dans `app.json`
3. Fichier `eas.json` (profils development / preview / production)
4. `EXPO_PUBLIC_API_URL` de production en variable d'environnement EAS
5. Clé Clerk de production
6. `eas build --platform ios|android --profile production`
7. Soumission App Store Connect / Google Play Console

## Documentation complémentaire

- `ROADMAP.md` : état réel du projet (vérifié dans le code) et feuille de route détaillée
