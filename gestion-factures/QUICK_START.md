# Guide de Démarrage Rapide

## Étape 1 : Préparation de l'environnement

### Installation des dépendances (déjà fait)
```bash
npm install
```

### Vérification de la structure
```
✅ Services configurés
✅ Composants créés
✅ Pages implémentées
✅ Routes configurées
✅ Authentification active
```

## Étape 2 : Lancer les serveurs

### Terminal 1 - JSON Server (pour les articles/catégories)
```bash
# Option 1 (recommandé - sans installation globale)
npx json-server --watch db.json --port 3000

# Option 2 (si json-server est installé globalement)
json-server --watch db.json --port 3000
```

Vous devriez voir :
```
Loading db.json
Done

Resources
  http://localhost:3000/articles
  http://localhost:3000/categories

Type s + enter at any time to create a snapshot of the database
```

### Terminal 2 - Application React
```bash
npm run dev
```

Vous devriez voir :
```
VITE v8.0.1  ready in 500 ms

➜  Local:   http://localhost:5173/
```

## Étape 3 : Accéder à l'application

### Ouvrir dans le navigateur
```
http://localhost:5173/
```

Vous arriverez sur la page de **Connexion**

## Étape 4 : Créer des comptes de test

### Créer un compte USER (comptable)
1. Cliquer sur "S'inscrire"
2. Email : `user@test.com`
3. Mot de passe : `password123` (minimum 6 caractères)
4. Confirmer le mot de passe
5. Cliquer sur "S'inscrire"
6. Vous serez redirigé vers le login
7. Se connecter avec le compte créé

### Créer un compte ADMIN (administrateur)
1. Répéter l'étape précédente avec :
   - Email : `admin@test.com`
   - Mot de passe : `admin123`
2. **Important** : Après l'inscription, aller dans **Firebase Console** :
   - https://console.firebase.google.com/
   - Sélectionner le projet "miniprojetauth-30397"
   - Aller à "Realtime Database"
   - Finder le nœud `users` > votre-uid-admin
   - Modifier le champ `role` de "user" à "admin"

## Étape 5 : Premiers tests

### Pour un USER (Comptable)
1. Connexion avec `user@test.com`
2. Vous verrez le **Dashboard USER**
3. Actions possibles :
   - 📋 Aller à "Gestion des Clients" pour ajouter un client
   - 📄 Créer une nouvelle facture
   - 📊 Voir le tableau de bord avec statistiques
   - 💾 Télécharger les factures en PDF

### Pour un ADMIN
1. Connexion avec `admin@test.com`
2. Vous verrez le **Dashboard ADMIN**
3. Actions possibles :
   - 📦 Gérer les articles
   - 🏷️ Gérer les catégories
   - 📊 Voir les statistiques globales
   - 👥 Voir tous les clients et factures

## Tests Recommandés

### Test 1 : Création de clients
1. Se connecter en tant que USER
2. Aller à "Gestion des Clients"
3. Cliquer sur "Ajouter un client"
4. Remplir les informations :
   - Nom : "Client Test"
   - Email : "client@test.com"
   - Téléphone : "123456789"
   - Adresse : "123 Rue Test"
5. Cliquer sur "Enregistrer"

### Test 2 : Création d'une facture
1. Cliquer sur "Nouvelle Facture"
2. Sélectionner le client créé précédemment
3. Entrer un numéro de facture : "FAC-001"
4. Ajouter des lignes d'articles
5. Vérifier le calcul automatique des totals
6. Cliquer sur "Créer la facture"

### Test 3 : Génération PDF
1. Aller à la liste des factures
2. Cliquer sur l'icône "Télécharger" d'une facture
3. Le PDF devrait se télécharger

### Test 4 : Gestion des articles (admin)
1. Se connecter en tant que ADMIN
2. Cliquer sur "Gérer les Articles"
3. Ajouter un nouvel article avec les champs requis
4. Voir l'article dans JSON Server

## Troubleshooting

### JSON Server ne démarre pas
```bash
# Vérifier le port 3000
netstat -ano | findstr :3000

# Tuer le processus (Windows)
taskkill /PID [PID] /F

# Relancer
npx json-server --watch db.json --port 3000
```

### Erreur Firebase : "auth/invalid-api-key"
- Vérifier les credentials dans `src/services/firebase.config.js`
- S'assurer que l'API Key Firebase est correcte
- Vérifier que Firebase Authentication est activée

### Les graphiques ne s'affichent pas
- Vérifier que Recharts est installé : `npm list recharts`
- Vérifier la console du navigateur pour les erreurs

### Impossible de modifier le rôle admin
- S'assurer que Realtime Database est activée dans Firebase
- Vérifier les règles de sécurité de Firebase
- Tester les permissions

## Raccourcis Utiles

### Routes principales
- Login/Register : `http://localhost:5173/login`
- Dashboard User : `http://localhost:5173/dashboard`
- Clients : `http://localhost:5173/clients`
- Factures : `http://localhost:5173/factures`
- Nouvelle Facture : `http://localhost:5173/factures/nouveau`
- Admin Dashboard : `http://localhost:5173/admin/dashboard`
- Gérer Articles : `http://localhost:5173/admin/articles`
- Gérer Catégories : `http://localhost:5173/admin/categories`

## Documentation Complète
Voir le fichier `SETUP_GUIDE.md` pour la documentation complète du projet.
