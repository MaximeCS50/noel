# Projet « Noël » — consignes pour Claude

## Qui est l'utilisateur
- Maxime, technicien systèmes et réseaux, **débutant en développement**.
- Toujours **expliquer simplement chaque étape** (quoi, pourquoi, comment vérifier), en français.
- Éviter le jargon ; quand un terme technique est nécessaire, le définir en une phrase.

## Le projet
Deux petits jeux web, offerts en cadeau de Noël, **jouables sur téléphone** (commandes tactiles).

1. **Jeu pour sa copine** — un petit personnage se balade de salle en salle, vue du dessus,
   dans un style très simplifié inspiré des jeux d'exploration de donjons (salles reliées par des portes).
   **Aucun combat.** Les décors de chaque salle racontent leur histoire de couple.
   Graphismes et personnages originaux (ne pas copier un jeu existant).
2. **Jeu pour son père** — mini-jeu à définir avec Maxime, qui se termine par la
   **révélation du cadeau : une paire de chaussures**.

## Règles de travail
- **Proposer un plan par petites étapes avant d'écrire du code**, et attendre l'accord de Maxime.
- Avancer par petites étapes testables ; à la fin de chaque étape, dire comment la tester.
- Mettre à jour `PROGRESS.md` à chaque étape terminée.
- Ne pas committer ni pousser sur GitHub sans l'accord de Maxime.

## Choix techniques
- HTML + CSS + JavaScript « pur » (pas de framework, pas d'outil de build) : simple à comprendre.
- Pensé d'abord pour mobile en mode portrait : écran tactile, joystick/boutons à l'écran,
  pas de zoom accidentel, tient dans l'écran sans défiler.
- Chaque jeu dans son propre dossier : `jeu-copine/` et `jeu-papa/`.
- Hébergement prévu : GitHub Pages (gratuit, un lien à envoyer par message).
- Dépôt : https://github.com/MaximeCS50/noel (public : ne rien y mettre de trop privé).
