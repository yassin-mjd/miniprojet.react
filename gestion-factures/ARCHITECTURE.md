# Architecture Technique - Application de Gestion des Factures

## Structure des Données

### Firebase Realtime Database

#### Structure `users`
```json
{
  "users": {
    "uid_utilisateur": {
      "email": "user@example.com",
      "displayName": "John Doe",
      "role": "user",           // "user" ou "admin"
      "createdAt": "2026-04-23T..."
    }
  }
}
```

#### Structure `clients`
```json
{
  "clients": {
    "uid_utilisateur": {
      "client_id_1": {
        "id": "client_id_1",
        "nom": "Client A",
        "email": "client@example.com",
        "tel": "123456789",
        "adresse": "123 Rue Test",
        "createdAt": "2026-04-23T..."
      }
    }
  }
}
```

#### Structure `factures`
```json
{
  "factures": {
    "uid_utilisateur": {
      "facture_id_1": {
        "id": "facture_id_1",
        "numero": "FAC-001",
        "date_creation": "2026-04-23T...",
        "client_id": "client_id_1",
        "articles": [
          {
            "article_id": 1,
            "designation": "Ordinateur",
            "quantity": 2,
            "prix_unitaire": 5000,
            "remise": 0
          }
        ],
        "total_ht": 10000,
        "tva": 2000,
        "total_ttc": 12000,
        "remise": 0,
        "remise_pourcentage": 0,
        "statut": "en_attente",    // en_attente, payée, rejetée
        "date_depot": null,
        "date_encaissement": null,
        "type_virement": null,
        "validated_by_admin": false,
        "notes": "",
        "createdAt": "2026-04-23T..."
      }
    }
  }
}
```

### JSON Server (db.json)

```json
{
  "articles": [
    {
      "id": 1,
      "designation": "Ordinateur",
      "prix_unitaire": 5000,
      "categorie_id": 1
    },
    {
      "id": 2,
      "designation": "Souris",
      "prix_unitaire": 150,
      "categorie_id": 1
    }
  ],
  "categories": [
    {
      "id": 1,
      "nom": "Informatique"
    },
    {
      "id": 2,
      "nom": "Mobilier"
    }
  ]
}
```

## Flux de l'Application

### 1. Authentification

```
Utilisateur
    ↓
[Connexion] ou [Inscription]
    ↓
Firebase Auth
    ↓
✓ Créer profil dans /users
✓ Sauvegarder rôle (user/admin)
    ↓
AuthContext
    ↓
Dashboard (selon le rôle)
```

### 2. Gestion des Clients

```
USER
  ↓
[Clients] → GET clients de l'utilisateur
  ↓
Afficher liste ou formulaire
  ↓
Ajouter/Modifier/Supprimer
  ↓
Sauvegarde dans Firebase
  ↓
Mise à jour affichage
```

### 3. Création de Facture

```
USER
  ↓
[Nouvelle Facture]
  ↓
Récupérer données :
  - Clients (Firebase)
  - Articles (JSON Server)
  - Catégories (JSON Server)
  ↓
Saisie dynamique des lignes
  ↓
Calcul automatique :
  Total HT = Σ(Qté × P.U. - Remise)
  Remise Globale = Total HT × %
  TVA = (Total HT - Remise Globale) × 20%
  Total TTC = Total HT - Remise + TVA
  ↓
Sauvegarde dans Firebase
  ↓
Redirection vers liste des factures
```

### 4. Génération PDF

```
USER visualisant une facture
  ↓
[Télécharger PDF]
  ↓
jsPDF commence
  ↓
Récupérer les données :
  - Infos facture
  - Détails client
  - Lignes articles
  ↓
Formater et placer dans PDF
  ↓
Télécharger le fichier
```

### 5. Dashboard Admin

```
ADMIN
  ↓
Charger :
  - Toutes les factures (getAllInvoices)
  - Tous les clients (getAllClients)
  ↓
Calculer KPIs :
  - Total factures
  - CA total
  - Total encaissé
  - Taux de paiement
  ↓
Générer graphiques :
  - Revenu par mois
  - Distribution statuts
  - Top 5 clients
  ↓
Afficher tableaux statistiques
```

## Architecture des Services

### Firebase Services

#### `authservice.js`
- `registerUser(email, password, displayName)` → Inscription
- `loginUser(email, password)` → Connexion
- `logoutUser()` → Déconnexion
- `getCurrentUser()` → Utilisateur actuel
- `onAuthStateChange(callback)` → Écoute les changements

#### `userService.js`
- `createUserProfile(userId, userData)` → Créer profil avec rôle
- `getUserProfile(userId)` → Récupérer le profil
- `updateUserRole(userId, role)` → Mettre à jour le rôle (admin)
- `getAllUsers()` → Tous les utilisateurs (admin)

#### `clientService.js`
- `addClient(userId, clientData)` → Ajouter client
- `getClients(userId)` → Lister les clients
- `getClient(userId, clientId)` → Client spécifique
- `updateClient(userId, clientId, data)` → Modifier
- `deleteClient(userId, clientId)` → Supprimer

#### `invoiceService.js`
- `addInvoice(userId, invoiceData)` → Créer facture
- `getInvoices(userId)` → Lister les factures
- `getInvoice(userId, invoiceId)` → Facture spécifique
- `updateInvoice(userId, invoiceId, data)` → Modifier
- `deleteInvoice(userId, invoiceId)` → Supprimer
- `updateInvoiceStatus(userId, invoiceId, status)` → Changer le statut
- `getAllInvoices()` → Toutes les factures (admin)
- `getAllClients()` → Tous les clients (admin)

### JSON Server Services

#### `jsonService.js`
**Articles :**
- `getArticles()` → Liste articles
- `getArticle(id)` → Article spécifique
- `addArticle(data)` → Créer article
- `updateArticle(id, data)` → Modifier
- `deleteArticle(id)` → Supprimer

**Catégories :**
- `getCategories()` → Liste catégories
- `getCategory(id)` → Catégorie spécifique
- `addCategory(data)` → Créer catégorie
- `updateCategory(id, data)` → Modifier
- `deleteCategory(id)` → Supprimer

## Hiérarchie des Composants

```
App
├── Router
│   ├── Routes publiques
│   │   ├── /login → LoginPage
│   │   └── /register → RegisterPage
│   ├── ProtectedRoute
│   │   ├── /dashboard → Dashboard
│   │   ├── /clients → ClientsManager
│   │   │   └── ClientForm (modal)
│   │   ├── /factures → InvoicesList
│   │   ├── /factures/nouveau → InvoiceCreator
│   │   └── /factures/:id → InvoiceDetails
│   └── AdminRoute
│       ├── /admin/dashboard → AdminDashboard
│       ├── /admin/articles → ArticlesManager
│       └── /admin/categories → CategoriesManager
└── AuthProvider
    └── AuthContext
        ├── currentUser
        ├── userRole
        ├── loading
        ├── error
        └── isAdmin
```

## Workflows Clés

### Workflow : Créer une facture et générer PDF

1. **Saisie** : Utilisateur sélectionne client et articles
2. **Calcul** : Totaux calculés automatiquement
3. **Sauvegarde** : Données envoyées à Firebase
4. **Affichage** : Facture listée dans l'historique
5. **Export** : Utilisateur télécharge le PDF
   - jsPDF formate les données
   - Crée un document PDF
   - Télécharge le fichier

### Workflow : Suivi du paiement

1. **Création** : Facture créée avec statut "en_attente"
2. **Tracking** : Admin ou User modifie le statut
3. **Notifications** : Dashboard mis à jour en temps réel
4. **Reporting** : Graphiques mis à jour automatiquement

## Sécurité

### Authentification
- Firebase Authentication (email/password)
- JWT automatique géré par Firebase
- Session managée par le contexte React

### Autorisations
- **USER** : Accès à ses propres données
- **ADMIN** : Accès à toutes les données
- Routes protégées avec `ProtectedRoute` et `AdminRoute`

### Validation
- Frontend : Formik + Yup
- Backend : Règles Firebase (à configurer)

## Performance

### Optimisations implémentées
- Lazy loading des composants
- Pagination des listes (à implémenter)
- Caching des requêtes (à améliorer)
- Graphiques optimisés avec Recharts

### Recommandations futures
- Implémenter les indices Firebase
- Ajouter la pagination
- Implémenter le virtual scrolling pour les grandes listes
- Utiliser React.memo pour les composants coûteux
