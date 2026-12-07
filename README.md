# 🎸 Entraînement Guitare — Théorie & Manche

Application web d'entraînement à la théorie musicale appliquée au manche de guitare :
intervalle, cycle des quintes et harmonisation, entièrement en notation latine (Do Ré Mi).

## Lancer l'application

Aucune installation ni dépendance : ouvrir simplement `index.html` dans un navigateur
(double-clic), ou servir le dossier localement :

```bash
cd guitare-trainer
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Fonctionnalités

- **Manche interactif** : on répond en cliquant directement sur les cases du manche.
- **Thèmes d'exercices** (ou mode aléatoire) :
  - *Notes & manche* — trouver une note sur une corde donnée ; cliquer toutes les notes d'une gamme majeure sur une corde.
  - *Intervalles* — tierce, quinte, quarte… sur la même corde ou n'importe où sur le manche, avec note de départ marquée en bleu.
  - *Cycle des quintes* — tonalité suivante (quinte juste), précédente (quarte juste), relative mineure.
  - *Harmonisation* — degrés de la gamme majeure (I à vii°), fondamentales, tierces/quintes de triades, accords de septième (7, maj7, m7, m7b5).
- **Niveaux progressifs** : Débutant (frettes 0–5), Intermédiaire (0–9), Avancé (0–12) — le niveau détermine l'étendue du manche et la difficulté des exercices.
- **Multi-accordages** : Standard, Drop D, DADGAD, Open G, demi-ton bas.
- **Aide-mémoire** intégré (cycle des quintes, harmonisation, intervalles, construction d'une gamme majeure).
- Option « Afficher les noms des notes » pour débuter, à désactiver pour se tester.
- Correction immédiate avec explication (notes de l'accord, demi-tons de l'intervalle, etc.).

## Structure

| Fichier         | Rôle                                                        |
|-----------------|-------------------------------------------------------------|
| `index.html`    | Page unique (interface)                                     |
| `style.css`     | Thème sombre, rendu du manche                               |
| `theory.js`     | Logique musicale : notes, gammes, intervalles, harmonisation|
| `exercises.js`  | Générateurs d'exercices par thème et par niveau             |
| `app.js`        | Interface : manche, clics, feedback, enchaînement           |
| `test.js`       | Tests de la logique (`node test.js`)                        |

## Tests

```bash
node test.js
```

Valide la théorie (gammes, harmonisation de Do majeur, cycle des quintes) et génère
3000 exercices aléatoires en vérifiant leurs invariants (cibles dans l'étendue du niveau,
questions et explications non vides, cohérence des modes simple/multiple).
