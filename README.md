# Relance Canal+ — Lydy Shop

Application pour préparer les relances WhatsApp de tes abonnés Canal+ à
partir de l'export Sygalin. Elle fonctionne hors connexion une fois
installée, et toutes les données restent sur ton téléphone.

## Mise en ligne (à faire une seule fois)

1. Crée un compte GitHub si tu n'en as pas déjà un : https://github.com/signup
2. Crée un nouveau dépôt (bouton vert "New" sur https://github.com/new) :
   - Nom : `relance-canal-plus` (ou ce que tu veux)
   - Laisse-le "Public" (nécessaire pour GitHub Pages gratuit)
   - Ne coche aucune case (pas de README, pas de .gitignore : on a déjà tout)
3. GitHub affiche une adresse du type
   `https://github.com/TonNom/relance-canal-plus.git` — copie-la.
4. Ouvre un terminal dans ce dossier et tape, en remplaçant l'adresse par la tienne :

```powershell
git remote add origin https://github.com/TonNom/relance-canal-plus.git
git push -u origin main
```

5. Sur la page du dépôt GitHub : **Settings** → **Pages** (dans le menu de gauche)
   → sous "Build and deployment", choisis la branche `main` et le dossier `/ (root)` → **Save**.
6. Après une ou deux minutes, GitHub affiche l'adresse publique de ton
   application (quelque chose comme `https://tonnom.github.io/relance-canal-plus/`).

## Installer l'application sur ton téléphone

1. Sur ton téléphone Android, ouvre cette adresse dans **Chrome**.
2. Appuie sur le menu ⋮ (trois points en haut à droite) → **"Ajouter à
   l'écran d'accueil"**.
3. Une icône "Relance Canal+" apparaît sur ton écran d'accueil, comme une
   vraie application. Ouvre-la à partir de cette icône.
4. Teste qu'elle fonctionne même en coupant le wifi et les données
   mobiles : les écrans doivent continuer à s'afficher normalement.

## Utilisation au quotidien

1. Appuie sur **"Ouvrir Sygalin"** pour te connecter et exporter la liste
   des demandes de réabonnement traitées.
2. Reviens dans l'application, onglet **"Import"**, et sélectionne le
   fichier Excel téléchargé.
3. Va dans l'onglet **"Aujourd'hui"** : la liste des clients à relancer
   aujourd'hui s'affiche, triée par échéance la plus proche. Appuie sur
   **"Envoyer sur WhatsApp"** pour chaque client — le message est déjà
   rédigé, tu n'as plus qu'à appuyer sur envoyer dans WhatsApp.
4. Note le résultat de chaque relance (réabonné, promet de payer,
   injoignable, parti chez un concurrent) d'un seul geste.
5. Pense à faire une **sauvegarde** régulièrement (onglet "Sauvegarde") —
   l'application te le rappelle si tu oublies plus de 7 jours.

## Si une mise à jour du code est publiée plus tard

Un bandeau "Une mise à jour est disponible" apparaît en haut de l'écran.
Appuie dessus, l'application se met à jour automatiquement — tu n'as rien
d'autre à faire, et tes données restent intactes.
