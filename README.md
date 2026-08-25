# 📝 To-Do List Pro — Suite Complète de Gestion de Tâches & Productivité

Une application web moderne, réactive, installable hors-ligne (PWA) et hautement ergonomique conçue en JavaScript vanilla. Elle intègre un système multi-projets, des sous-tâches, un minuteur Pomodoro, la dictée vocale, des statistiques de productivité avec système de séries (streaks 🔥), et l'export/import de données.

---

## ✨ Fonctionnalités & Modules

### 📁 1. Multi-projets & Listes Personnalisées
- Basculez instantanément entre différentes listes (**Général**, **Travail**, **Personnel** ou vos listes créées sur mesure).
- Compteur de tâches actives par projet.
- Création rapide de listes avec attribution aléatoire d'un emoji représentatif.

### ☑️ 2. Gestion de Tâches & Sous-tâches Imbriquées
- **Priorités visuelles** : 🔴 Haute, 🟡 Moyenne, 🟢 Basse.
- **Checklists / Sous-tâches** : Ajoutez des sous-étapes à une tâche avec une mini-jauge de complétion interactive.
- **Édition « Inline »** : Double-cliquez sur n'importe quel intitulé ou cliquez sur l'icône ✏️ pour modifier directement le texte (*Entrée* pour valider, *Échap* pour annuler).
- **Glisser-Déposer (Drag & Drop)** : Réorganisez l'ordre de vos tâches en toute simplicité avec sauvegarde automatique.

### 🍅 3. Minuteur Pomodoro Intégré
- Modes : **Focus Travail (25m)**, **Pause courte (5m)**, **Pause longue (15m)**.
- Compte à rebours dynamique dans la barre supérieure.
- Alerte sonore (synthèse audio Web Audio API) et confettis à la fin de session.

### 🎙️ 4. Saisie Vocale (Speech-to-Text)
- Bouton microphone 🎙️ exploitant la `Web Speech API` pour dicter directement vos tâches sans taper au clavier.

### 🔍 5. Recherche en Direct & Filtres
- **Recherche instantanée** via la barre de recherche (raccourci `/`).
- **Filtres par statut** : *Toutes*, *Actives*, *Complétées*.
- **Filtres par étiquette** : *Tous les tags*, *💼 Travail*, *🏠 Personnel*, *⚠️ Urgent*.
- **Tri par urgence** : Priorité haute et dates imminentes / en retard en haut de liste.

### 📊 6. Statistiques & Système de Série (Streaks 🔥)
- Décompte du nombre de jours consécutifs de complétion (*Streaks*).
- Historique graphique des 7 derniers jours.
- Taux d'accomplissement global.

### 💾 7. Sauvegarde, Export & Import
- **Export JSON** : Sauvegarde complète de tous les projets et statistiques.
- **Export CSV** : Compatible tableurs (Excel, Google Sheets).
- **Export Markdown** : Formaté pour Obsidian, Notion ou vos notes personnelles.
- **Import JSON** : Restaurez ou transférez vos données d'un appareil à l'autre en un clic.

### 🔔 8. Notifications & Mode Impression
- **Notifications Web** : Alertes pour les tâches à accomplir aujourd'hui.
- **Mode Impression (`@media print`)** : Imprimez une to-do list épurée et sans boutons d'interface.

### 📱 9. PWA & Fonctionnement 100% Hors-ligne
- `manifest.json` pour l'installation sur smartphone (Android / iOS) ou ordinateur (Chrome / Edge).
- `sw.js` (Service Worker) pour le fonctionnement continu, même sans connexion Internet.

---

## ⌨️ Raccourcis Clavier

| Raccourci | Action |
| :--- | :--- |
| <kbd>/</kbd> | Activer la barre de recherche instantanée |
| <kbd>N</kbd> | Créer une nouvelle tâche |
| <kbd>P</kbd> | Ouvrir / Fermer le minuteur Pomodoro |
| <kbd>S</kbd> | Ouvrir le tableau de bord des statistiques |
| <kbd>?</kbd> | Afficher l'aide des raccourcis clavier |
| <kbd>Échap</kbd> | Fermer les modales ouvertes |

---

## 📂 Structure du Projet

```text
To do/
│
├── index.html       # Structure HTML sémantique, modales et accessibilité ARIA
├── style.css        # Styles CSS modernes (Variables, Glassmorphism, Thème Clair/Sombre, @media print)
├── app.js           # Moteur complet (Multi-listes, Sous-tâches, Pomodoro, Speech API, Stats, Export)
├── manifest.json    # Manifeste PWA pour installation native
├── sw.js            # Service Worker pour la mise en cache et le mode hors-ligne
└── README.md        # Documentation du projet
```

---

## 🚀 Utilisation

1. Ouvrez simplement `index.html` dans votre navigateur web.
2. Pour l'installer comme application native, cliquez sur le bouton **📲 Installer** dans la barre supérieure ou utilisez le menu d'installation de votre navigateur.
