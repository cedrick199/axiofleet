# DubzyTMS – Module Planning & IA  
**README – v1.0 – 25/07/2025**

---

## 📑 Table des matières
1. [Objectif du module](#objectif-du-module)
2. [Architecture du dossier Planning](#architecture-du-dossier)
3. [Rôle de chaque composant](#rôle-de-chaque-composant)
4. [Flux de données & logique](#flux-de-données--logique)
5. [Fonctionnalités IA – Points d’injection](#fonctionnalités-ia--points-dinjection)
6. [Cas d’usage métier](#cas-dusage-métier)
7. [Convention de développement](#convention-de-développement)
8. [Roadmap & extension](#roadmap--extension)
9. [Contacts & support](#contacts--support)

---

## 1️⃣ Objectif du module

Le module **Planning** est le cœur du TMS DubzyTMS : il centralise l’affectation croisée des conducteurs, véhicules et tournées, en intégrant :
- Drag & drop natif,
- Contrôle réglementaire automatique (IA),
- Suggestions d’optimisation (IA),
- Gestion des absences, alertes, conflits,
- Exports PDF/Excel.

L’objectif est de garantir :  
- **Conformité réglementaire** (TRM France/UE, CCN 3085),
- **Robustesse terrain** (exploitants, PME, atelier),
- **Ouverture IA/automatisation** (analytique, optimisation, prédiction).

---

## 2️⃣ Architecture du dossier

```plaintext
/Planning
  /AI
    ├── PlanningAIContext.js      # Context provider pour injection des fonctions IA
    ├── PlanningOptimizer.js      # Algorithme d’optimisation des affectations
    ├── RegulationChecker.js      # Contrôle conformité réglementaire live
    ├── SuggestionEngine.js       # Suggestions intelligentes d’affectation
    ├── usePlanningAI.js          # Hook central pour consommer l’IA planning
  AbsenceDialog.jsx               # Gestion/modification absences depuis le planning
  AffectationDialog.jsx           # Affectation/modification conducteur/véhicule/tournée
  ConflictAlert.jsx               # Alertes conflits réglementaires
  ExportMenu.jsx                  # Exports planning (PDF, Excel)
  PlanningBoard.jsx               # Vue principale planning (semaine/jour, drag & drop)
  PlanningCell.jsx                # Cellule individuelle (affectation, statut, alertes)
  planningConstants.js            # Enums, statuts, couleurs, typologies
  PlanningDay.jsx                 # Vue détail jour (édition fine, drag & drop)
  PlanningHeader.jsx              # Filtres, sélection période, navigation rapide
  PlanningSidebar.jsx             # Liste conducteurs/dispo/absences à glisser/affecter
  PlanningUtils.js                # Fonctions utilitaires spécifiques planning
  PlanningWeek.jsx                # Vue semaine (tableau croisé, grille)
  README.md                       # Documentation module planning (ce fichier)
  usePlanningData.js              # Hook d’accès/croisement des données (conducteurs, tournées, parc, absences)
