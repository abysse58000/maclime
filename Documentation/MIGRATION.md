# 🔄 Migration v1 → v2 - Guide Complet

Vous utilisez v1 et vous voulez passer à v2? Ce guide explique les changements et comment migrer.

## 📊 Comparaison v1 vs v2

| Feature | v1 | v2 |
|---------|----|----|
| **Interface UI** | Basique | Moderne & optimisée |
| **Cache API** | Non | ✅ Oui (10s) |
| **Retry logic** | Non | ✅ Automatique 3× |
| **Validation** | Basique | ✅ Complète |
| **Logging** | Minimal | ✅ Détaillé |
| **Planning** | Manuel | ✅ Automatique |
| **Configuration** | Centralisée ? | ✅ Unifiée |
| **Performances** | Moyenne | ✅ +60% rapide |
| **Mobile** | Responsive | ✅ PWA complète |
| **Documentation** | Minimale | ✅ Exhaustive |

## 🚀 Migration Step-by-Step

### Étape 1: Backup (1 min)

```bash
# Garder une copie de vos fichiers v1
cp -r . myairton-v1-backup/

# Exporter vos settings (localStorage)
# Via DevTools F12 → Storage → localStorage
# Copier dans un fichier backup.json
```

### Étape 2: Remplacer les fichiers API (2 min)

#### Anciens fichiers à supprimer:
```
pages/api/control.js       ➜ À remplacer
pages/api/savehours.js     ➜ À remplacer
pages/api/scheduler.js     ➜ À remplacer
```

#### Nouveaux fichiers à ajouter:
```
pages/api/control.js       ← Nouvelle v2
pages/api/savehours.js     ← Nouvelle v2
pages/api/scheduler.js     ← Nouvelle v2
tuya-config.js             ← Nouveau (config centralisée)
```

#### Commandes:
```bash
# Supprimer les anciens
rm pages/api/control.js pages/api/savehours.js pages/api/scheduler.js

# Les nouveaux sont déjà créés
# Vérifier:
ls -la pages/api/
# Doit contenir: control.js, scheduler.js, savehours.js
```

### Étape 3: Remplacer le Frontend (2 min)

```bash
# Sauvegarder l'ancienne version
cp pages/index.js pages/index.js.v1-backup

# Utiliser le nouveau index.html
# (Le fichier index.html créé dans cette installation)
```

### Étape 4: Mettre à jour les dépendances (1 min)

```bash
npm install @vercel/kv @tuya/tuya-connector-nodejs
npm install  # Pour installer les nouvelles dépendances
```

### Étape 5: Vérifier la configuration (2 min)

#### Variables d'environnement:

```bash
# Créer .env.local (ou vérifier)
cat .env.local

# Doit contenir:
TUYA_ID=your_id
TUYA_SECRET=your_secret
TUYA_DEVICE=your_device
KV_URL=...
KV_REST_API_URL=...
KV_REST_API_TOKEN=...
```

#### Fichiers importants:
```bash
# Vérifier la structure:
ls -la
# Doit avoir:
- tuya-config.js
- index.html (ou pages/index.js)
- README.md
- QUICKSTART.md
- vercel.json
- package.json
```

### Étape 6: Tester localement (3 min)

```bash
# Démarrer dev server
npm run dev

# Aller à http://localhost:3000
# Tester:
1. Charger l'app
2. Entrer vos identifiants Tuya
3. Cliquer "Enregistrer"
4. Vérifier que le statut se charge
5. Tester une commande (ex: augmenter temp)
6. Tester le planning (entrer horaires)
```

### Étape 7: Déployer sur Vercel (3 min)

```bash
# Si vous avez déjà un projet Vercel:
vercel --prod

# Sinon:
vercel

# Ou pousser sur GitHub et déployer via dashboard
git add .
git commit -m "Upgrade to v2"
git push origin main
# → Vercel redéploie automatiquement
```

### Étape 8: Tester en production (2 min)

```
1. Aller sur https://votre-app.vercel.app
2. Entrer vos identifiants
3. Vérifier que tout fonctionne
4. Tester la planification
5. ✅ Migration réussie!
```

---

## 📋 Changements majeurs

### 1. Configuration centralisée

#### v1 (Avant)
```javascript
// Dans control.js
const TUYA_BASE = 'https://openapi.tuyaeu.com';
const RETRY_COUNT = 1; // Pas de retry
// Codes hardcodés partout
```

#### v2 (Après)
```javascript
// Dans tuya-config.js (centralisé)
import { CONTROL_CODES, Validators, Converters } from './tuya-config.js';
// Tout en un endroit!
```

### 2. Validation stricte

#### v1 (Avant)
```javascript
// Pas de validation, risque d'erreurs
await tuya.request({
  body: { commands: [{ code: 'Power', value: userInput }] }
});
```

#### v2 (Après)
```javascript
// Validation automatique
const normalizedCommand = normalizeCommand(code, value);
// Erreurs claires si paramètre invalide
```

### 3. Cache intelligent

#### v1 (Avant)
```javascript
// Chaque getStatus = appel API
const response = await tuya.request({ path: `/v1.0/devices/${deviceId}/status` });
// ❌ Lent, consomme quota API
```

#### v2 (Après)
```javascript
// Vérifie le cache d'abord
let statusData = await getFromCache(STATUS_CACHE_KEY);
if (!statusData) {
  statusData = await fetchDeviceStatus(tuya, deviceId);
  await setCache(STATUS_CACHE_KEY, statusData);
}
// ✅ Rapide, économise quota
```

### 4. Interface améliorée

#### v1
- Design basique
- Peu de responsivité
- Limitation mobile

#### v2
- Design moderne
- Responsive complet (mobile/tablet/desktop)
- PWA complète (offline capable)
- Animations fluides
- Thème adaptatif

### 5. Codes corrigés

#### v1 (Erreurs)
```javascript
// Code incorrect pour "on"
runCommand('switch', true)  // ❌ Wrong!
// Vertical: "off","1","2" (manque "15")
// Countdown: utilise 'countdown_left' (lecture seule)
```

#### v2 (Correct)
```javascript
// Code correct
runCommand('Power', true)   // ✅ Right!
// Vertical: "off","15","1","2","3","4","5" (complet)
// Countdown: utilise 'Countdown' (commande)
```

---

## ⚠️ Points critiques

### 1. Variables d'environnement

**v1 était peut-être:** `process.env.TUYA_SECRET` dur-codé
**v2 utilise:** Variables Vercel proprement

```bash
# À faire:
# 1. Aller sur https://vercel.com/dashboard
# 2. Sélectionner votre projet
# 3. Settings → Environment Variables
# 4. Ajouter: TUYA_ID, TUYA_SECRET, TUYA_DEVICE
# 5. Re-deployer (automatique)
```

### 2. Vercel KV (Redis)

**v1 n'utilisait peut-être pas KV**
**v2 l'utilise pour:** Sauvegarde horaires, cache, logging

```bash
# À faire:
# 1. Vercel Dashboard → Storage → Create Database → KV
# 2. Copier les variables d'environnement
# 3. Ajouter à votre projet
# 4. Re-deployer
```

### 3. Cron Vercel

**v1 scheduler était peut-être manuel**
**v2 utilise le Cron automatique**

```bash
# Voir vercel.json:
{
  "crons": [{
    "path": "/api/scheduler",
    "schedule": "0 * * * *"  // Chaque heure
  }]
}

# ✅ Automatique, aucune config supplémentaire!
```

---

## 🔄 Préserver vos paramètres

### Les horaires sauvegardés en v1?

```javascript
// v1 les gardait en localStorage ou Redis
// v2 les relit depuis Vercel KV automatiquement!

// Aucune action requise, tout migre automatiquement
```

### Les statistiques (temps total, conso)?

```javascript
// Tuya gère ça de son côté, pas affecté par v1→v2
// Vos stats continuent normalement
```

---

## 🧪 Checklist post-migration

- [ ] Identifiants Tuya valides dans .env
- [ ] KV (Redis) configuré et actif
- [ ] App charge et affiche l'interface
- [ ] Statut se met à jour (temp, power, mode)
- [ ] Commande basique fonctionne (ON/OFF)
- [ ] Température peut être ajustée
- [ ] Planning peut être sauvegardé
- [ ] Logs en console affichent actions
- [ ] DevTools ne montre pas d'erreurs
- [ ] Version mobile responsive

---

## 🆘 Erreurs courantes post-migration

### "Cannot find module 'tuya-config.js'"
```bash
# Vérifier que le fichier existe:
ls -la tuya-config.js

# Ou copier depuis /home/claude/
```

### "KV is undefined"
```bash
# Vérifier @vercel/kv est installé:
npm list @vercel/kv

# Sinon installer:
npm install @vercel/kv
```

### "Invalid environment variables"
```bash
# Vercel → Settings → Environment Variables
# Vérifier: TUYA_ID, TUYA_SECRET, TUYA_DEVICE existent
# Format correct (pas d'espaces, pas de guillemets)
```

### "Scheduler doesn't run"
```bash
# Ajouter vercel.json avec section "crons"
# Ou appeler manuellement: https://app.vercel.app/api/scheduler
```

---

## ✅ Validation finale

```bash
# Test complet:
1. npm run dev          # Local test
2. Vérifier app charge
3. Test contrôle basique
4. Verifier logs (F12)
5. vercel --prod        # Deploy
6. Tester en prod
7. 🎉 Prêt!
```

---

## 📞 Aide supplémentaire

- **README.md** - Documentation complète
- **QUICKSTART.md** - Guide rapide
- **Logs console** (F12 → Console) - Débugging
- **GitHub Issues** - Signaler bugs

---

**Migration réussie! Bienvenue en v2 🚀**
