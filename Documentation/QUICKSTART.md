# 🚀 Démarrage Rapide - MyAirton Connect v2

Prêt à commencer en 5 minutes? Suivez ce guide simple.

## ✅ Checklist pré-installation

- [ ] Vous avez un compte Vercel (gratuit)
- [ ] Vous avez un compte Tuya Cloud
- [ ] Votre climatiseur Airton est sur Smart Life
- [ ] Vous avez Node.js 16+ installé

---

## 1️⃣ Obtenir vos identifiants Tuya (5 min)

### Aller sur https://iot.tuya.com/

1. **Créer un compte** ou se connecter
2. **Cloud** → **Create Project**
   - Region: **Central Europe Data Center**
   - Nom: "MyAirton"
3. **Devices** → **Link Tuya App**
   - Choisir China Data Center
   - Autoriser votre app Smart Life
4. **Copier les infos** (garder onglet ouvert):
   - **Overview** → Copier: **Access ID** et **Secret**
   - **Devices** → Cliquer votre clim → Copier: **Device ID**

✅ Vous devez avoir 3 codes maintenant!

---

## 2️⃣ Déployer sur Vercel (3 min)

### Option A: Via GitHub (Recommandé)

```bash
# 1. Fork le repo GitHub (si applicable)
# ou créer un nouveau repo local:

git init
git remote add origin https://github.com/VOTRE_USERNAME/myairton-connect-v2.git

# 2. Pousser le code
git add .
git commit -m "Initial commit"
git push -u origin main

# 3. Aller sur https://vercel.com
# - Importer le repo GitHub
# - Ajouter variables d'environnement (voir étape 3)
# - Deploy!
```

### Option B: Vercel CLI (Direct)

```bash
npm install -g vercel
vercel

# Pendant le déploiement, entrer:
# - Project name: myairton-connect-v2
# - Framework: Next.js
# - Variables d'environnement (voir étape 3)
```

---

## 3️⃣ Ajouter les variables d'environnement

### Sur le dashboard Vercel:

1. **Aller dans:** Settings → Environment Variables
2. **Ajouter 3 variables:**

| Clé | Valeur |
|-----|--------|
| `TUYA_ID` | Votre Access ID (copié à l'étape 1) |
| `TUYA_SECRET` | Votre Secret (copié à l'étape 1) |
| `TUYA_DEVICE` | Votre Device ID (copié à l'étape 1) |

3. **Re-déployer** pour appliquer les changements

---

## 4️⃣ Configurer KV (Redis)

### Sur Vercel:

1. **Storage** → **Create Database** → **KV**
2. **Connexion** → Copier les variables
3. **Environment Variables** → Ajouter:
   - `KV_URL`
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`

---

## 5️⃣ Utiliser l'application

### Accéder à votre app:

```
https://myairton-connect-v2.vercel.app
```

### Premier lancement:

1. **Cliquer ⚙️** (paramètres)
2. **Cliquer 🔧 "Modifier Configuration"**
3. **Coller vos identifiants** Tuya
4. **Cliquer "Enregistrer & Tester"**
5. ✅ **C'est prêt!**

---

## 🎮 Utilisation de base

### Contrôler la clim:
- **+/−** → Augmenter/diminuer la température
- **ON/OFF** → Allumer/éteindre
- **Modes** → Froid, Chaud, Sec, Ventilation
- **Ventilation** → Mute (silencieux) à Turbo

### Planifier l'allumage/extinction:
1. **Entrer les heures** (ex: 7h à 22h)
2. **Cliquer 💾 Sauvegarder**
3. ✅ **Chaque jour**, ça s'allume/éteint automatiquement

---

## ⚡ Dépannage rapide

### "Erreur de connexion"
→ Vérifier vos identifiants Tuya (CTRL+K → F12 → Console)

### "La clim ne répond pas"
→ Vérifier que la clim est en ligne sur Smart Life

### "Le planning ne fonctionne pas"
→ Ajouter le Cron Vercel (voir vercel.json)

### "Impossible de sauvegarder les horaires"
→ Vérifier que KV est bien configuré

---

## 📱 Installer comme App (PWA)

### Sur mobile:
1. **Ouvrir** l'URL dans votre navigateur
2. **Menu** → **Ajouter à l'écran d'accueil**
3. ✅ **Icône créée!**

### Sur desktop:
1. **URL** → **Installer cette app**
2. ✅ **Raccourci créé!**

---

## 🔒 Sécurité

### Vos identifiants:
- ✅ Stockés **localement** (localStorage de votre navigateur)
- ✅ **Jamais** envoyés à nos serveurs
- ✅ **Jamais** visible dans l'historique cloud

### À faire:
1. **Chiffrer votre appareil** (PIN, Face ID, etc.)
2. **Ne pas partager** vos identifiants
3. **Utiliser HTTPS** (vercel.app = HTTPS par défaut)

---

## 📊 Cas d'usage courants

### Économies d'énergie
```
Planifier: 7h ➜ 22h
Utiliser mode ÉCO
Réduire de 2-3°C
= -30% de consommation
```

### Confort maximal
```
Turbo + 3D oscillation
Mode AUTO
Mode Santé = Ioniseur ON
= Confort optimal
```

### Silencieux la nuit
```
Mode MUTE (ventilation silencieuse)
Mode NUIT
Temp = 22°C
= Sommeil tranquille
```

---

## 🎯 Prochaines étapes

- [ ] Ajouter Cron Vercel (planification auto)
- [ ] Configurer les logs
- [ ] Ajouter intégration IFTTT (optionnel)
- [ ] Activer notifications (optionnel)

---

## 💬 Besoin d'aide?

1. **Lire le README.md** complet
2. **Vérifier les logs** (F12 → Console)
3. **Signaler un bug** sur GitHub

---

**Bon confort! 🌡️❄️**
