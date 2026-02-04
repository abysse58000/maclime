# 📁 Structure du Projet MyAirton Connect v2

```
myairton-connect-v2/
│
├── 📄 Configuration & Documentation
│   ├── package.json                 # Dépendances npm et scripts
│   ├── vercel.json                  # Configuration Vercel (Cron, env)
│   ├── .env.example                 # Variables d'environnement (template)
│   ├── .env.local                   # Variables d'environnement (local, à ignorer)
│   ├── .gitignore                   # Fichiers à ignorer
│   │
│   ├── README.md                    # 📚 Documentation complète
│   ├── QUICKSTART.md                # 🚀 Guide démarrage rapide
│   ├── MIGRATION.md                 # 🔄 Guide migration v1→v2
│   ├── STRUCTURE.md                 # 📁 Ce fichier
│   └── CHANGELOG.md                 # 📝 Historique des versions
│
├── 🔧 Code Backend (API Vercel)
│   │
│   ├── pages/api/
│   │   ├── control.js               # 🎮 API contrôle/statut climatiseur
│   │   │                            #    GET status + SEND commands
│   │   │                            #    Cache (10s), Retry, Validation
│   │   │
│   │   ├── scheduler.js             # ⏰ Planificateur automatique
│   │   │                            #    Allumage/extinction à heures fixes
│   │   │                            #    Vérification d'état, Logging
│   │   │
│   │   └── savehours.js             # 💾 Gestion des horaires
│   │                                #    GET/POST planning
│   │                                #    Sauvegarde Redis/KV
│   │
│   └── tuya-config.js               # ⚙️ Configuration centralisée
│                                    #    CONTROL_CODES, STATUS_CODES
│                                    #    Validators, Converters
│                                    #    Logger, ErrorHandler
│
├── 🎨 Code Frontend
│   │
│   ├── public/
│   │   ├── index.html               # 📱 Interface PWA principale
│   │   │                            #    Responsive design
│   │   │                            #    Contrôles climatiseur
│   │   │                            #    Planning & Configuration
│   │   │
│   │   ├── manifest.json            # 📋 PWA manifest
│   │   │                            #    Métadonnées app
│   │   │                            #    Icons, couleurs, description
│   │   │
│   │   ├── sw.js                    # 🔄 Service Worker
│   │   │                            #    Cache offline
│   │   │                            #    Synchronisation background
│   │   │
│   │   └── icon.png                 # 🎯 Icône PWA (192x192)
│   │
│   └── styles/                      # (Optional) SASS/CSS séparé
│       └── main.css
│
├── 🧪 Tests & Validation
│   │
│   ├── test-api.js                  # 🧪 Tests des APIs
│   │                                #    GET status, SEND command
│   │                                #    SAVE/GET hours, Scheduler
│   │
│   └── __tests__/                   # (Optional) Tests Jest
│       ├── control.test.js
│       ├── scheduler.test.js
│       └── savehours.test.js
│
└── 📚 Dossiers optionnels
    │
    ├── docs/                        # Documentation additionnelle
    │   ├── api-reference.md         # Référence API détaillée
    │   ├── tuya-codes.md            # Liste complète codes Tuya
    │   ├── troubleshooting.md       # Dépannage avancé
    │   └── examples.md              # Exemples d'utilisation
    │
    ├── scripts/                     # Scripts utilitaires
    │   ├── setup.js                 # Setup initial
    │   ├── migrate-v1-to-v2.js      # Migration données v1
    │   └── backup-config.js         # Backup configuration
    │
    └── .github/
        └── workflows/               # GitHub Actions
            ├── test.yml             # CI/CD tests
            └── deploy.yml           # Auto-deploy sur Vercel

```

---

## 📊 Détails par fichier

### Configuration

| Fichier | Rôle | Usage |
|---------|------|-------|
| `package.json` | Dépendances & scripts | `npm install`, `npm run dev` |
| `vercel.json` | Config Vercel | Cron, env, routes |
| `.env.example` | Template variables | Copier → `.env.local` |
| `.env.local` | Variables réelles | 🔐 LOCAL ONLY |
| `.gitignore` | Fichiers ignorés | Node modules, env, etc |

### Backend APIs

| Fichier | Entrée | Sortie | Use Case |
|---------|--------|--------|----------|
| `control.js` | `getStatus`, `sendCommand` | JSON status/result | Contrôle réel-time |
| `scheduler.js` | (Cron hourly) | Action ON/OFF | Auto-planification |
| `savehours.js` | `hourOn`, `hourOff` | Save/Get | Gestion planning |
| `tuya-config.js` | - | Config unifiée | Import dans APIs |

### Frontend

| Fichier | Type | Rôle |
|---------|------|------|
| `index.html` | HTML/CSS/JS | Interface complète |
| `manifest.json` | JSON | PWA metadata |
| `sw.js` | JavaScript | Offline cache |
| `icon.png` | Image | App icon |

### Tests

| Fichier | Test | Commande |
|---------|------|----------|
| `test-api.js` | Endpoints API | `node test-api.js` |

---

## 🔄 Flux de données

```
Frontend (index.html)
    ↓
POST /api/control (getStatus)
    ↓
tuya-config.js (validation)
    ↓
Vercel KV Cache (check)
    ↓
Tuya Cloud API (if cache miss)
    ↓
Cache result
    ↓
Response back to Frontend
    ↓
Update UI (states, buttons, temps)
```

---

## 📦 Installation des fichiers

### Après git clone:

```bash
git clone <repo>
cd myairton-connect-v2

# Structure créée automatiquement:
# ✅ pages/api/control.js
# ✅ pages/api/scheduler.js
# ✅ pages/api/savehours.js
# ✅ tuya-config.js
# ✅ public/index.html
# (autres fichiers selon template)

npm install
npm run dev
```

---

## 🎯 Où modifier quoi?

| Besoin | Fichier | Ligne approx |
|--------|---------|--------------|
| Ajouter nouveau code Tuya | `tuya-config.js` | 30-100 |
| Modifier validation temp | `tuya-config.js` | ~150 |
| Changer cache TTL | `control.js` | ~15 |
| Modifier UI layout | `index.html` | Styles: ~200 |
| Ajouter nouveau mode | `index.html` | Buttons: ~500 |
| Changer couleurs theme | `index.html` | CSS vars: ~30 |
| Modifier scheduler logic | `scheduler.js` | ~150 |
| Ajouter logs | Tous les `.js` | Logger.log() |

---

## 🔐 Fichiers sensibles

### À IGNORER (jamais commit)
```
.env.local              ← Identifiants Tuya
node_modules/           ← Dépendances
.DS_Store               ← macOS
*.log                   ← Logs
```

### À PROTÉGER
```
tuya-config.js          ← Logique validation
control.js              ← Authentification API
scheduler.js            ← Accès database
```

### À DOCUMENTER
```
README.md               ← Vue d'ensemble
QUICKSTART.md           ← Démarrage
API-REFERENCE.md        ← Endpoints
```

---

## 📈 Évolution future

### Si vous ajoutez des features:

```
├── pages/api/
│   ├── history.js           # 📊 Historique consommation
│   ├── notifications.js     # 🔔 Alertes
│   ├── automation.js        # 🤖 Automations avancées
│   └── analytics.js         # 📈 Analytics
│
├── public/
│   ├── pages/
│   │   ├── dashboard.html   # Dashboard principal
│   │   ├── settings.html    # Paramètres avancés
│   │   └── history.html     # Historique
│   └── assets/
│       ├── icons/           # Icons supplémentaires
│       └── fonts/           # Fonts
│
├── lib/                     # Logique réutilisable
│   ├── api-client.js        # HTTP client
│   ├── db-client.js         # Database client
│   └── auth.js              # Authentification
│
└── migrations/              # Migrations database
    ├── 001-initial.js
    └── 002-add-history.js
```

---

## ✅ Checklist déploiement

```bash
# Avant de déployer:
□ npm install                        # Dépendances OK?
□ npm run test                       # Tests passent?
□ npm run build                      # Build OK?
□ Vérifier .env.local               # Variables définies?
□ Vérifier .gitignore               # Sens secrets non commités?
□ npm run lint                       # Code clean?
□ Local test: npm run dev           # Fonctionne localement?
□ Test production: vercel --prod    # Déploiement OK?
```

---

**Structure cohérente = code maintenable! 🏗️**
