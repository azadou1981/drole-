# MemeDrop Web

La même application que sur Android, en page web installable. Elle marche sur
**iPhone comme sur Android**, s'ajoute à l'écran d'accueil avec son icône, et
s'ouvre en plein écran sans barre d'adresse.

```
   TÉLÉPHONE          CLOUDFLARE         DISCORD            PC
   ┌────────┐        ┌──────────┐      ┌─────────┐    ┌───────────┐
   │ la page│───────►│  relais  │─────►│ #salon  │───►│  overlay  │
   └────────┘        └──────────┘      └─────────┘    └───────────┘
                      garde l'adresse
                      du salon
```

Le relais existe pour deux raisons : le navigateur refuse souvent d'appeler un
autre domaine directement, et surtout **l'adresse de ton salon reste sur le
serveur** — contrairement à l'APK Android, où elle est extractible du fichier.

---

## 1. Créer le relais (10 min)

1. Crée un compte gratuit sur [dash.cloudflare.com](https://dash.cloudflare.com)
2. Menu de gauche → **Workers & Pages** → **Create** → **Create Worker**
3. Nomme-le `memedrop-relais` → **Deploy**
4. **Edit code** → efface tout → colle le contenu de `worker.js` → **Deploy**
5. Retourne sur la page du Worker → onglet **Settings** → **Variables and
   Secrets** → **Add**
   - Type : **Secret**
   - Nom : `WEBHOOK_URL`
   - Valeur : ton URL de webhook Discord
   - **Deploy**

Note l'adresse du Worker, du type
`https://memedrop-relais.tonpseudo.workers.dev`.

### Vérifier avant d'aller plus loin

```bash
curl -F 'payload_json={"username":"Test relais","content":"ca marche"}' \
     -F "files[0]=@C:/Users/azadt/Pictures/test.png" \
     "https://memedrop-relais.tonpseudo.workers.dev"
```

Si le mème arrive sur ton PC, le relais fonctionne. **Ne continue pas tant que
ce test échoue** — tout le reste en dépend.

---

## 2. Renseigner l'adresse du relais

Dans `index.html`, cherche la ligne :

```js
const RELAY = 'COLLE_ICI_L_ADRESSE_DE_TON_RELAIS';
```

Remplace par l'adresse de ton Worker.

---

## 3. Publier la page

### Avec GitHub Pages

1. Crée un dépôt, pousse tous les fichiers à la racine
2. **Settings** → **Pages** → Source : *Deploy from a branch* → `main` / `root`
3. L'adresse apparaît après une minute :
   `https://tonpseudo.github.io/memedrop-web/`

### Avec Cloudflare Pages

**Workers & Pages** → **Create** → **Pages** → **Upload assets** → glisse le
dossier. Publié en trente secondes, même compte que le relais.

> ⚠️ **HTTPS obligatoire.** Sans lui, pas d'installation sur l'écran d'accueil,
> et l'appareil photo est bloqué. Les deux hébergeurs ci-dessus le fournissent
> automatiquement. Un fichier ouvert en local ne marchera pas.

---

## 4. Installer sur le téléphone

**Android (Chrome)** — ouvre l'adresse, une bannière *Installer* apparaît. Sinon
menu ⋮ → *Ajouter à l'écran d'accueil*.

**iPhone (Safari uniquement)** — ouvre l'adresse, bouton Partager (le carré avec
la flèche), puis *Sur l'écran d'accueil*. Depuis Chrome sur iPhone, l'option
n'existe pas : c'est une restriction d'Apple.

---

## Ce qui marche, et ce qui ne marche pas

| | Android | iPhone |
|---|---|---|
| Installation sur l'écran d'accueil | ✅ | ✅ Safari seulement |
| Galerie photo et vidéo | ✅ | ✅ |
| Appareil photo direct | ✅ | ✅ |
| Favoris | ✅ | ✅ |
| Apparaître dans le menu *Partager* | ✅ | ❌ Apple ne le permet pas |

---

## Utilisation

**Au premier lancement**, le panneau des réglages s'ouvre pour demander ton
prénom. C'est lui qui s'affiche sous le mème sur les PC.

**L'écran au centre** montre en permanence ce qui arrivera chez tes amis :
le mème à l'échelle qu'il occupera, avec le bandeau expéditeur exact. La légende
s'y met à jour pendant que tu tapes.

**Appui long sur l'écran** pour ajouter le mème courant aux favoris.
**Appui long sur un favori** pour le retirer.

**La photo de profil** est envoyée une fois dans le salon pour obtenir son
adresse — Discord n'accepte qu'une adresse web, jamais un fichier. Un message
« Photo de profil » apparaîtra une fois dans le salon, tu peux le supprimer.

---

## Modifier l'apparence

Tout le style est en haut d'`index.html`, dans le bloc `:root`. Change une
valeur, enregistre, rafraîchis la page — pas de compilation. C'est le principal
avantage sur Flutter.

```css
--drop:  #5B5BD6;   /* la couleur d'action */
--void:  #0B0D11;   /* le fond */
--ink:   #E9EDF4;   /* le texte */
```

---

## Limites connues

**9 Mo par envoi.** Limite de Discord sur un serveur non boosté. Les vidéos de
téléphone dépassent largement — c'est le même problème que sur l'application
Android, et il faudra une compression côté navigateur.

**Le relais est ouvert.** Si quelqu'un trouve son adresse, il peut poster dans
ton salon. Pour restreindre : ajoute une variable `ALLOWED_ORIGIN` dans les
réglages du Worker, avec l'adresse de ta page.
