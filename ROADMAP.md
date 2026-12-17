# Feuille de route — LAMAISON Mobile

> Dernière mise à jour : 17 décembre 2026. À relire avant de reprendre le travail — cocher au fur et à mesure, pas en bloc à la fin.

## Déjà fait (vérifié dans le code, pas supposé)

- [x] Auth : login / signup / vérification + reset de mot de passe, tout en i18n
- [x] i18n complet (fr/en)
- [x] Parcours annonces : liste, filtres avancés, détail, favoris
- [x] Publication d'annonce (vraie sélection/upload de photos, vrai `POST /annonces`)
- [x] Favoris (durci : anti-race-condition, anti-double-clic)
- [x] Messagerie unifiée (`MessagesScreen` partagé prospect/agent)
- [x] RDV : créer, lister, accepter/refuser/proposer, annuler (les deux côtés)
- [x] Écrans agent : accueil, mes annonces, demandes
- [x] Profils : nom/rôle réels, resynchro automatique au lancement

## Reste à faire

### 1. CRUD annonces (agent) — ✅ fait le 17/12
- [x] `annonceService.ts` : `updateAnnonce(id, payload, token)` → `PUT /annonces/:id`
- [x] `annonceService.ts` : `deleteAnnonce(id, token)` → `DELETE /annonces/:id`
- [x] Écran d'édition (`app/modifier-annonce/[id].tsx`, préremplie depuis `GET /annonces/:id`)
- [x] Bouton modifier + supprimer (avec confirmation) sur `(agent)/annonces.tsx`
- Note : pas de champ `quartier` dans l'édition — `updateAnnonce` côté backend ne lit pas ce champ dans son objet de mise à jour (contrairement à la création), l'envoyer n'aurait aucun effet.

### 2. Édition de profil — ✅ fait le 17/12
- [x] Route backend ajoutée : `PUT /auth/update-profile` n'existait pas (seul `/auth/update-role` existait). Poussée sur la branche `feat/update-profile-endpoint` du repo backend (pas mergée dans `master` — à faire).
- [x] Écran `app/modifier-profil.tsx` : prénom, téléphone (seuls champs modifiables du modèle `User`)
- [x] Crayon branché sur `(tabs)/profil.tsx` **et** `(agent)/profil.tsx` (même écran, même backend — ajouté aux deux par cohérence, l'agent n'avait même pas de crayon avant)

### 3. Déploiement du backend (bloquant pour tout le reste)
- [ ] Fusionner/finaliser `feat/lamaison-docker-deploy` dans `master`
- [ ] Choisir un hébergeur (Railway / Render / Fly…) et déployer réellement
- [ ] Obtenir une URL publique HTTPS stable

### 4. Préparation EAS
- [ ] `app.json` : `ios.bundleIdentifier` + `android.package`
- [ ] Créer `eas.json` (profils development / preview / production)
- [ ] `EXPO_PUBLIC_API_URL` de prod en variable d'env EAS (jamais en dur) → pointant sur l'étape 3
- [ ] Clé Clerk de production (actuellement `pk_test_...`)
- [ ] `eas login` + `eas init` (nécessite le compte Expo de l'utilisateur)

### 5. Build + soumission
- [ ] `eas build --platform ios --profile production`
- [ ] `eas build --platform android --profile production`
- [ ] Soumission App Store Connect / Google Play Console

## Notes connues (ne pas re-découvrir à chaque fois)

- **Sécurité backend repérée, pas corrigée** : `GET /rdvs` ne vérifie pas que `prospectClerkId`/`agentClerkId` correspond à l'appelant (contrairement à `/favoris` et `/messages` qui le font).
- **Hors scope volontairement** : bouton notifications (aucun système de notifications n'existe nulle part, front ou back) ; bouton partage/call/more-vert sur certains écrans sans donnée disponible pour les faire marcher.
- **Workflow git** : deux personnes poussent sur les mêmes branches en parallèle — fetch/merge avant d'éditer, jamais de `--force` sur une branche partagée, PR courtes et fréquentes plutôt qu'une seule branche qui grossit indéfiniment.
