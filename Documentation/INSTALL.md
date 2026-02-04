# 🔧 Installation Complète - MyAirton Connect v2

Guide étape par étape pour installer et configurer l'application.

## ⏱️ Temps estimé: 15-20 minutes

---

## Prérequis

Avant de commencer, assurez-vous d'avoir:

- ✅ **Node.js 16+** - [Télécharger](https://nodejs.org/)
- ✅ **Git** - [Télécharger](https://git-scm.com/)
- ✅ **Compte Vercel gratuit** - [S'inscrire](https://vercel.com)
- ✅ **Compte Tuya Cloud** - [S'inscrire](https://iot.tuya.com)
- ✅ **Climatiseur Airton** avec Smart Life
- ✅ **Accès Internet** (bien sûr!)

---

## 📋 ÉTAPE 0: Obtenir les identifiants Tuya (5 min)

**C'est la partie la plus importante!**

### 1. Créer un Cloud Project sur Tuya

```
1. Aller sur https://iot.tuya.com/
2. S'identifier ou créer un compte
3. Cliquer "Cloud" → "Create Project"
4. Remplir:
   - Project Name: "MyAirton"
   - Data Center: "Central Europe Data Center" ⭐ IMPORTANT
5. Cliquer "Create"
```

### 2. Lier votre climatiseur

```
1. Onglet "Devices" → "Link Tuya App"
2. Sélectionner région: "China Data Center" (où est votre app)
3. Cliquer les autorisations pour Smart Life
4. Vérifier que votre climatiseur apparaît
```

### 3. Récupérer Access ID & Secret

```
1. Onglet "Overview"
2. Copier dans un fichier:
   - Access ID        = VOTRE_TUYA_ID
   - Secret           = VOTRE_TUYA_SECRET
```

### 4. Récupérer Device ID

```
1. Onglet "Devices"
2. Cliquer sur votre climatiseur
3. Copier: Device ID = VOTRE_DEVICE_ID
```

**✅ Vous devez avoir 3 codes maintenant!**

---

## 🚀 ÉTAPE 1: Cloner le projet (2 min)

### Option A: Via GitHub

```bash
# 1. Si vous avez forké le repo GitHub:
git clone https://github.com/VOTRE_USERNAME/myairton-connect-v2.git
cd myairton-connect-v2

# 2. Sinon, créer manuellement la structure:
mkdir myairton-connect-v2
cd myairton-connect-v2

# 3. Initialiser Git
git init

# (Les fichiers v2 seront créés aux étapes suivantes)
```

### Option B: Copier les fichiers

```bash
# Copier les fichiers fournis:
# - tuya-config.js
# - control.js  (vers pages/api/)
# - scheduler.js (vers pages/api/)
# - savehours.js (vers pages/api/)
# - index.html (vers public/)
# etc...

mkdir -p myairton-connect-v2/pages/api
mkdir -p myairton-connect-v2/public
cd myairton-connect-v2
```

---

## 📦 ÉTAPE 2: Installer les dépendances (3 min)

```bash
# Initialiser npm
npm init -y

# Installer les dépendances
npm install next react react-dom
npm install @tuya/tuya-connector-nodejs @vercel/kv
npm install --save-dev eslint prettier

# Vérifier l'installation
npm list
```

**Attendu:**
```
├── next@14.0.0
├── react@18.2.0
├── @tuya/tuya-connector-nodejs@1.13.0
├── @vercel/kv@0.2.4
└── ... (autres packages)
```

---

## 🔐 ÉTAPE 3: Configurer les variables d'environnement (2 min)

### Créer .env.local

```bash
# Créer le fichier
cat > .env.local << EOF
# Tuya Cloud Credentials (de l'ÉTAPE 0)
TUYA_ID=VOTRE_TUYA_ID
TUYA_SECRET=VOTRE_TUYA_SECRET
TUYA_DEVICE=VOTRE_DEVICE_ID

# Vercel KV (redis) - À ajouter après
KV_URL=redis://...
KV_REST_API_URL=https://...
KV_REST_API_TOKEN=...

# Mode debug
DEBUG=false
EOF
```

### Vérifier le fichier

```bash
# Afficher (masquer secrets)
cat .env.local | sed 's/=.*/=***/'
```

**⚠️ Sécurité:**
- Ne JAMAIS commiter `.env.local`
- Vérifier `.gitignore` contient `.env.local`
- Les seuls fichiers sensibles sont locaux

---

## 💾 ÉTAPE 4: Configurer Vercel KV (3 min)

### Sur le dashboard Vercel:

1. **Aller sur https://vercel.com/dashboard**
2. **Créer/sélectionner votre project**
3. **Storage** → **Create Database** → **KV**
4. **Connexion:**
   - Copier `KV_URL`
   - Copier `KV_REST_API_URL`
   - Copier `KV_REST_API_TOKEN`
5. **Ajouter à .env.local:**

```bash
# Ajouter à .env.local
echo "KV_URL=redis://..." >> .env.local
echo "KV_REST_API_URL=https://..." >> .env.local
echo "KV_REST_API_TOKEN=..." >> .env.local
```

---

## 🧪 ÉTAPE 5: Tester localement (5 min)

### Démarrer le serveur dev

```bash
# Terminal 1: Lancer le serveur
npm run dev

# Attendu:
# ▲ Next.js 14.0.0
# > Local: http://localhost:3000
```

### Ouvrir l'application

```bash
# Terminal 2: Ouvrir dans le navigateur
open http://localhost:3000
# ou: http://localhost:3000 (copier-coller dans le navigateur)
```

### Tester la configuration

1. **Page devrait charger**
2. **Cliquer ⚙️ (Paramètres)**
3. **Cliquer "🔧 Modifier Configuration"**
4. **Entrer vos 3 identifiants Tuya:**
   - TUYA_ID
   - TUYA_SECRET
   - TUYA_DEVICE
5. **Cliquer "Enregistrer & Tester"**
6. **Attendre** (quelques secondes)
7. **Résultat attendu:**
   - ✅ Interface principale se charge
   - ✅ Température apparaît
   - ✅ État du climatiseur affiché
   - ✅ Boutons fonctionnent

### Tester les commandes

```bash
# Dans le navigateur (DevTools F12):
1. Cliquer ON/OFF
2. Cliquer +/- pour température
3. Cliquer un mode (Froid, Chaud, etc)
4. Vérifier dans la console (F12 → Console)
```

### Dépannage local

```bash
# Si ça ne fonctionne pas:

# 1. Vérifier les logs
# F12 → Console → Voir les messages d'erreur

# 2. Vérifier .env.local
cat .env.local

# 3. Vérifier les identifiants
# Tester manuellement via curl:
curl -X POST https://openapi.tuyaeu.com/v1.0/devices/{DEVICE_ID}/status

# 4. Redémarrer le serveur dev
# Ctrl+C → npm run dev
```

---

## 🚀 ÉTAPE 6: Déployer sur Vercel (3 min)

### Option A: Via GitHub (Recommandé)

```bash
# 1. Créer un repo GitHub
git remote add origin https://github.com/USERNAME/myairton-connect-v2.git
git add .
git commit -m "Initial commit: MyAirton Connect v2"
git push -u origin main

# 2. Sur https://vercel.com
# - Cliquer "New Project"
# - Sélectionner le repo GitHub
# - Autoriser Vercel
# - Configurer les variables (voir ci-dessous)
# - Cliquer "Deploy"

# 3. Votre app est en ligne! 🎉
# https://myairton-connect-v2.vercel.app
```

### Option B: Vercel CLI (Direct)

```bash
# 1. Installer Vercel CLI
npm install -g vercel

# 2. Déployer
vercel

# Répondre aux questions:
# - Set up and deploy? Yes
# - Which scope? Votre compte
# - Project name? myairton-connect-v2
# - Framework preset? Next.js
# - Configure variables? Yes → Ajouter vos 6 variables

# 3. Attendre le déploiement
# Votre app est en ligne! 🎉
```

### Ajouter variables dans Vercel

**Sur le dashboard Vercel:**

1. **Settings** → **Environment Variables**
2. **Ajouter 6 variables:**

```
TUYA_ID = votre_id
TUYA_SECRET = votre_secret
TUYA_DEVICE = votre_device
KV_URL = votre_kv_url
KV_REST_API_URL = votre_kv_rest_url
KV_REST_API_TOKEN = votre_kv_token
```

3. **Redéployer** (automatique ou via "Redeploy")

---

## ✅ ÉTAPE 7: Valider en production (2 min)

### Ouvrir votre app en ligne

```
https://votre-project.vercel.app
```

### Tester les fonctionnalités

```bash
1. Page charge correctement
2. Cliquer ⚙️ → Configuration est pré-remplie? 
   (Si oui, c'est bon!)
3. Status se charge (température, mode, etc)
4. Tester une commande (ON/OFF ou temp)
5. Planning: définir horaires et sauvegarder
6. Attendre 10 secondes, actualiser (F5)
   → Horaires toujours là? ✅
```

### Logs en production

```bash
# Pour déboguer en production:
1. F12 → Console → Regarder les messages
2. F12 → Application → LocalStorage
   → Vérifier vos identifiants y sont
3. Vercel Dashboard → Deployments → Logs
```

---

## 📱 ÉTAPE 8: Installer comme PWA (1 min)

### Sur mobile (iPhone/Android)

```bash
1. Ouvrir votre URL dans le navigateur
2. Menu → "Ajouter à l'écran d'accueil"
3. ✅ Icône créée sur votre écran!
4. Cliquer l'icône = app ouvre instantanément
```

### Sur desktop (Chrome/Edge)

```bash
1. Cliquer l'icône "+" dans la barre d'adresse
2. "Installer MyAirton Connect"
3. ✅ App installer comme application
4. Lance comme app native (sans navigateur)
```

---

## 🎯 Post-installation

### Configurer le planificateur automatique

**Pour que la clim s'allume/éteigne automatiquement chaque jour:**

1. **Vérifier Cron Vercel**
   - Dashboard Vercel → Cron Jobs
   - Voir `/api/scheduler` configuré
   - ✅ Doit s'exécuter toutes les heures

2. **Configurer les horaires**
   - Aller dans votre app
   - Onglet **Planning**
   - Entrer heure d'allumage (ex: 7)
   - Entrer heure d'extinction (ex: 22)
   - Cliquer **💾 Sauvegarder**

3. **Vérifier**
   - À 7h demain: la clim s'allume tout seul ✅
   - À 22h: la clim s'éteint automatiquement ✅

### Paramètres recommandés

```
⚙️ Température
→ 22°C en hiver, 26°C en été

💨 Ventilation
→ AUTO pour confort automatique

🌙 Mode nuit
→ Activer pour dormir (moins bruyant)

🍃 Économies
→ Mode ÉCO pour -20% consommation
→ Ignorer 1-2°C d'écart
```

---

## 🐛 Dépannage installation

### "npm: command not found"
```bash
# Node.js n'est pas installé
# → Télécharger sur https://nodejs.org/
# → Redémarrer le terminal après installation
```

### "Cannot find module '@vercel/kv'"
```bash
# Manque une dépendance
npm install @vercel/kv @tuya/tuya-connector-nodejs
```

### "ENOENT: no such file or directory, .env.local"
```bash
# Fichier .env.local manquant
cat > .env.local << EOF
TUYA_ID=your_id
TUYA_SECRET=your_secret
TUYA_DEVICE=your_device
EOF
```

### "API Error: Invalid credentials"
```bash
# Vérifier vos identifiants Tuya:
# 1. Aller sur https://iot.tuya.com/
# 2. Overview → Copier Access ID et Secret
# 3. Devices → Copier Device ID
# 4. Vérifier pas d'espaces supplémentaires
# 5. Mettre à jour .env.local
```

### "KV database not found"
```bash
# Vercel KV non configuré
# 1. Dashboard Vercel → Storage
# 2. Create Database → KV
# 3. Copier variables
# 4. Ajouter à .env.local
# 5. Redéployer: vercel --prod
```

### "Port 3000 already in use"
```bash
# Serveur déjà en cours
# Option 1: Tuer le processus
lsof -i :3000  # Voir le PID
kill -9 <PID>

# Option 2: Utiliser un autre port
npm run dev -- -p 3001
```

---

## ✨ Installation réussie?

### Checklist finale

```
☑️ npm install → dépendances OK
☑️ .env.local → variables définies
☑️ npm run dev → serveur local OK
☑️ http://localhost:3000 → page charge
☑️ Identifiants Tuya → entré et testé
☑️ Status → température et mode affichent
☑️ Commande → ON/OFF fonctionne
☑️ Déployé sur Vercel → URL en ligne
☑️ Prod fonctionne → identifiants OK
☑️ PWA installée → icône sur écran
```

**Si tout ✅ → Félicitations! 🎉**

---

## 📞 Besoin d'aide?

1. **Lire la doc**
   - README.md (vue d'ensemble)
   - QUICKSTART.md (démarrage rapide)
   - MIGRATION.md (si venant de v1)

2. **Vérifier les logs**
   - F12 → Console (erreurs JavaScript)
   - Vercel → Logs (erreurs serveur)

3. **Signaler un bug**
   - GitHub Issues (avec logs)
   - Mentionner version, modèle, erreur exacte

---

**Merci d'utiliser MyAirton Connect v2! Profitez du confort 🌡️**
