# Application de Gestion des Factures - React JS

Une application web complète de gestion des factures construite avec React, Firebase, Material UI et JSON Server.

## Fonctionnalités Implémentées

### ✅ Authentification et Autorisations
- Inscription et connexion avec Firebase
- Système de rôles (USER et ADMIN)
- Routes protégées selon les rôles
- Gestion des profils utilisateur

### ✅ Gestion des Clients
- CRUD complet pour les clients (Créer, Lire, Mettre à jour, Supprimer)
- Liste des clients avec recherche
- Dialog de formulaire pour ajouter/modifier des clients
- Validation des données avec Formik et Yup

### ✅ Gestion des Factures
- Création de factures avec saisie dynamique des articles
- Calcul automatique des totaux (HT, Remise, TVA, TTC)
- Support de remises par ligne et remise globale
- Modification et suppression de factures
- Suivi du statut (En attente, Payée, Rejetée)

### ✅ Gestion des Articles et Catégories (Admin)
- CRUD complet pour les articles
- CRUD complet pour les catégories
- Articles organisés par catégorie
- Gestion via JSON Server

### ✅ Génération PDF
- Génération de factures en PDF avec jsPDF
- Contenu : numéro, date, client, articles, totaux
- Téléchargement direct des factures

### ✅ Dashboards
- **Dashboard USER** : Vue personnelle avec KPIs, graphiques, historique
- **Dashboard ADMIN** : Vue globale avec statistiques avancées, top clients, distribution des statuts

### ✅ Graphiques et Visualisations
- Graphiques de revenu mensuel (LineChart)
- Distribution des statuts (PieChart)
- Top 5 clients (BarChart)
- KPIs clés : total factures, CA, taux de paiement

### ✅ Interface Responsive
- Adaptée à tous les appareils (mobile, tablet, desktop)
- Utilisation de Material UI pour une UI professionnelle

## Installation

### Prérequis
- Node.js (v14 ou plus)
- npm ou yarn
- Compte Firebase

### Étapes d'installation

1. **Cloner le projet**
```bash
cd c:\Users\acer\Documents\miniprojet.facturation\gestion-factures
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer Firebase**
- Vérifier les credentials dans `src/services/firebase.config.js`
- Assurez-vous que le projet Firebase est correct

4. **Démarrer JSON Server** (pour les articles et catégories)
```bash
npm install -g json-server
json-server --watch db.json --port 3000
```

**Alternative (sans installation globale)**:
```bash
npx json-server --watch db.json --port 3000
```

5. **Démarrer l'application React** (dans un autre terminal)
```bash
npm run dev
```

L'application sera disponible à `http://localhost:5173`

## Configuration

### Variables d'environnement (optionnel)
Créer un fichier `.env` à la racine du projet :
```
VITE_API_BASE_URL=http://localhost:3000
VITE_FIREBASE_PROJECT_ID=miniprojetauth-30397
```

### Configuration Firebase
- Database URL: `https://miniprojetauth-30397-default-rtdb.firebaseio.com`
- Vérifier que Realtime Database est activée
- Ajouter les règles de sécurité pour les tests

## Structure du Projet

```
src/
├── components/
│   ├── AdminRoute.jsx           # Protection des routes admin
│   ├── ProtectedRoute.jsx       # Protection des routes user
│   ├── ClientForm.jsx           # Formulaire client
│   ├── ClientsManager.jsx       # Gestion des clients (liste)
│   ├── ArticlesManager.jsx      # Gestion des articles (admin)
│   └── CategoriesManager.jsx    # Gestion des catégories (admin)
├── contexts/
│   └── AuthContext.jsx          # Contexte d'authentification avec rôles
├── pages/
│   ├── Dashboard.jsx            # Tableau de bord user
│   ├── AdminDashboard.jsx       # Tableau de bord admin
│   ├── Loginpage.jsx            # Page de connexion
│   ├── Registerpage.jsx         # Page d'inscription
│   ├── InvoiceCreator.jsx       # Création de factures
│   ├── InvoicesList.jsx         # Liste des factures
│   └── InvoiceDetails.jsx       # Détails d'une facture
├── services/
│   ├── authservice.js           # Services d'authentification Firebase
│   ├── firebase.js              # Configuration Firebase
│   ├── firebase.config.js       # Credentials Firebase
│   ├── userService.js           # Gestion des profils utilisateur
│   ├── clientService.js         # CRUD clients (Firebase)
│   ├── invoiceService.js        # CRUD factures (Firebase)
│   └── jsonService.js           # CRUD articles/catégories (JSON Server)
├── App.jsx                      # Routing principal
└── main.jsx                     # Point d'entrée
```

## Flux de l'Application

### Pour un Utilisateur (USER)
1. Inscription/Connexion
2. Création/gestion de clients
3. Création de factures (dynamique avec calcul automatique)
4. Téléchargement des factures en PDF
5. Suivi des paiements (modification du statut)
6. Visualisation du dashboard personnel

### Pour un Administrateur (ADMIN)
1. Accès au dashboard admin avec statistiques globales
2. Gestion des articles (CRUD via JSON Server)
3. Gestion des catégories
4. Vue globale de toutes les factures
5. Validation des factures

## Technologies Utilisées

- **Frontend** : React JS 19
- **Routing** : React Router 7
- **UI Components** : Material UI 7
- **Authentification** : Firebase Authentication
- **Database** : Firebase Realtime Database + JSON Server
- **Validation** : Formik + Yup
- **Graphiques** : Recharts
- **PDF** : jsPDF + jspdf-autotable
- **HTTP Client** : Axios
- **Build Tool** : Vite 8

## Fonctionnalités Futures

- [ ] Export Excel des factures
- [ ] Envoi de factures par email
- [ ] Gestion multi-devise
- [ ] Multi-société
- [ ] Signature électronique
- [ ] Archivage des factures
- [ ] Notifications en temps réel
- [ ] Intégration de paiement
- [ ] Rapport analytique avancé
- [ ] Import de clients en masse

## Calcul des Factures

### Formule utilisée
```
1. Calcul par ligne :
   Total ligne = (Quantité × Prix Unitaire) - Remise ligne

2. Total HT = Somme des totaux de lignes

3. Remise Globale = Total HT × Remise Pourcentage %

4. Total HT Après Remise = Total HT - Remise Globale

5. TVA (20%) = Total HT Après Remise × 0.20

6. Total TTC = Total HT Après Remise + TVA
```

## Règles de Sécurité Firebase (à configurer)

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        ".write": "$uid === auth.uid"
      }
    },
    "clients": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "factures": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

## Dépannage

### JSON Server ne démarre pas
- Vérifier que le port 3000 n'est pas utilisé
- Vérifier que db.json existe dans le répertoire

### Erreur de connexion Firebase
- Vérifier les credentials dans firebase.config.js
- Vérifier la connexion internet
- Vérifier que Firebase Realtime Database est activée

### Formulaires ne valident pas
- Vérifier la console du navigateur pour les erreurs
- Assurez-vous que tous les champs requis sont remplis

## Commandes Disponibles

```bash
# Démarrer l'application en développement
npm run dev

# Compiler pour la production
npm run build

# Prévisualiser la build de production
npm run preview

# Linter
npm run lint
```

## Contribution

Les contributions sont les bienvenues ! Veuillez créer une branche pour toute modification.

## Support

Pour toute question ou problème, veuillez ouvrir une issue ou contacter l'équipe de développement.

## Licence

Ce projet est licencié sous la licence MIT.
