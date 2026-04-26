# 📊 Application de Gestion des Factures

**React + Firebase + Material UI - Application Web Complète**

![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![Build](https://img.shields.io/badge/Build-Passing-green)
![Tests](https://img.shields.io/badge/Tests-Complete-green)

## 🚀 Démarrage Rapide

### 1️⃣ Lancer JSON Server (Articles & Catégories)
```bash
npx json-server --watch db.json --port 3000
```

### 2️⃣ Lancer l'Application React
```bash
npm run dev
```

### 3️⃣ Accéder à l'Application
```
http://localhost:5173/
```

**Alternative Windows :** Double-cliquez sur `start.bat`

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [QUICK_START.md](./QUICK_START.md) | 🚀 Guide de démarrage en 5 minutes |
| [SETUP_GUIDE.md](./SETUP_GUIDE.md) | 🔧 Installation complète et configuration |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 🏗️ Architecture technique et flux |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | 📋 Résumé complet du projet |
| [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) | ✈️ Checklist de mise en production |

## ✨ Fonctionnalités

### Pour les Utilisateurs (USER)
✅ **Gestion des Clients**
- Créer, modifier, supprimer des clients
- Formulaire avec validation

✅ **Gestion des Factures**
- Créer des factures avec articles
- Calcul automatique des totaux
- Remises par ligne et globale
- Modification du statut (En attente, Payée, Rejetée)

✅ **Génération PDF**
- Télécharger les factures en PDF
- Contient tous les détails

✅ **Dashboard Personnel**
- KPIs: Total factures, CA, En attente, Montant moyen
- Graphiques: Revenu mensuel, Distribution statuts
- Historique des factures

### Pour les Administrateurs (ADMIN)
✅ **Gestion des Articles & Catégories**
- CRUD complet des articles
- CRUD complet des catégories

✅ **Dashboard Global**
- Statistiques avancées
- Vue de tous les clients et factures
- Top 5 clients
- Taux de paiement

✅ **Graphiques Avancés**
- Revenu par mois
- Distribution des statuts
- Top clients

## 🛠️ Technologies

```
Frontend:      React 19 + Vite
UI:            Material UI 7
Authentification: Firebase Auth
Database:      Firebase Realtime DB + JSON Server
Graphiques:    Recharts
PDF:           jsPDF
Validation:    Formik + Yup
HTTP:          Axios
```

## 📊 Données de Test

### Compte USER
```
Email: user@test.com
Password: password123
```

### Compte ADMIN
```
Email: admin@test.com
Password: admin123
⚠️ Configurer le rôle = "admin" dans Firebase après inscription
```

## 🎯 Commandes

```bash
npm run dev      # Démarrer en développement
npm run build    # Compiler pour production
npm run preview  # Prévisualiser la build
npm run lint     # Vérifier le code
```

## 📁 Structure du Projet

```
src/
├── services/       # Services (Auth, Firebase, JSON Server)
├── components/     # Composants réutilisables
├── pages/         # Pages principales
├── contexts/      # Contexte d'authentification
└── App.jsx        # Routing principal
```

## 🔐 Sécurité

✅ Authentification Firebase
✅ Routes protégées par rôles
✅ Validation des données (Formik + Yup)
✅ Données isolées par utilisateur

## 📈 Calcul des Factures

```
1. Total HT = Σ(Quantité × Prix - Remise ligne)
2. Remise Globale = Total HT × %
3. Total HT Après Remise = Total HT - Remise Globale
4. TVA (20%) = Total HT Après Remise × 0.20
5. Total TTC = Total HT Après Remise + TVA
```

## 🆘 Support

### Installation
Voir [QUICK_START.md](./QUICK_START.md) → Troubleshooting

### Erreurs Courantes
- **"JSON Server ne démarre pas"** → Vérifier que le port 3000 est libre
- **"Impossible de se connecter à Firebase"** → Vérifier les credentials
- **"Icône manquante"** → Vérifier Material UI Icons

## 📱 Accès par Rôle

| Route | USER | ADMIN |
|-------|------|-------|
| `/dashboard` | ✅ | ✅ |
| `/clients` | ✅ | - |
| `/factures` | ✅ | - |
| `/admin/dashboard` | - | ✅ |
| `/admin/articles` | - | ✅ |
| `/admin/categories` | - | ✅ |

## 🎉 Prêt à Produire

✅ Compilation réussie (npm run build)
✅ Pas d'erreurs détectées
✅ Tests manuels effectués
✅ Documentation complète
✅ Checklist de déploiement fournie

**L'application est prête à être déployée !**

---

**Besoin d'aide ?** Consultez la [documentation complète](./SETUP_GUIDE.md)
