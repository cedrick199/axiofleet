// src/Components/Planning/PlanningUtils.js

/**
 * Vérifie la validité d'une affectation conducteur/tournée/véhicule à une date donnée.
 * @param {object} params - Paramètres de l'affectation
 * @param {object} params.conducteur - Objet conducteur complet
 * @param {object} params.vehicule - Objet véhicule complet
 * @param {object} params.tournee - Objet tournée complet
 * @param {string|Date} params.date - Date de l'affectation (au format ISO ou Date JS)
 * @returns {{ valid: boolean, motif?: string, niveau?: string }}
 */
export function validateAffectation({ conducteur, vehicule, tournee, date }) {
  const dateRef = new Date(date);

  // 1. Permis conducteur compatible
  if (!conducteur.permis?.some(
    p => p.type === tournee.permisRequis && p.isValide && new Date(p.validite) >= dateRef
  )) {
    return { valid: false, motif: "Permis conducteur non compatible ou expiré." };
  }

  // 2. Véhicule compatible type tournée
  if (tournee.typeVehicule === "VL" && vehicule.type !== "VL") {
    return { valid: false, motif: "Véhicule incompatible (VL requis)." };
  }
  if (tournee.typeVehicule === "PL" && vehicule.type === "VL") {
    return { valid: false, motif: "Véhicule incompatible (PL requis)." };
  }

  // 3. Habilitations spécifiques (ADR, frigo, hayon…)
  if (tournee.adr && (!vehicule.adr || !conducteur.adr?.isValide || new Date(conducteur.adr?.validite) < dateRef)) {
    return { valid: false, motif: "ADR requis non valide (conducteur ou véhicule)." };
  }
  if (tournee.frigo && !vehicule.frigo) {
    return { valid: false, motif: "Véhicule non frigorifique requis." };
  }
  if (tournee.hayon && !vehicule.hayon) {
    return { valid: false, motif: "Véhicule sans hayon, hayon requis." };
  }

  // 4. Documents conducteur à jour (FIMO, FCO, VM…)
  if (conducteur.fimo && (!conducteur.fimo.isValide || new Date(conducteur.fimo.validite) < dateRef)) {
    return { valid: false, motif: "FIMO conducteur expirée." };
  }
  if (conducteur.fco && (!conducteur.fco.isValide || new Date(conducteur.fco.validite) < dateRef)) {
    return { valid: false, motif: "FCO conducteur expirée." };
  }
  if (conducteur.visitesMedicales && !conducteur.visitesMedicales.some(vm => vm.isValide && new Date(vm.validite) >= dateRef)) {
    return { valid: false, motif: "Visite médicale conducteur expirée." };
  }

  // 5. Documents véhicule à jour (CT, assurance…)
  if (vehicule.documents && !vehicule.documents.every(doc =>
    !doc.validite || new Date(doc.validite) >= dateRef
  )) {
    return { valid: false, motif: "Document véhicule expiré (CT, assurance…)." };
  }

  // 6. Disponibilité conducteur (absences, AT, etc.)
  if (conducteur.absences && conducteur.absences.some(abs =>
    new Date(abs.dateDebut) <= dateRef && new Date(abs.dateFin) >= dateRef
  )) {
    return { valid: false, motif: "Conducteur absent ou indisponible ce jour." };
  }

  // 7. Disponibilité véhicule (entretien, atelier, etc.)
  if (vehicule.disponibilite && vehicule.disponibilite.some(dispo =>
    new Date(dispo.dateDebut) <= dateRef && new Date(dispo.dateFin) >= dateRef
  )) {
    return { valid: false, motif: "Véhicule indisponible (atelier, sinistre…)." };
  }

  // 8. Connaissance tournée (compétence)
  if (conducteur.connaissancesTournees) {
    const connaissance = conducteur.connaissancesTournees.find(ct =>
      ct.idTournee === tournee.id
    );
    if (!connaissance || connaissance.niveau < 2) {
      return {
        valid: false,
        motif: "Conducteur non autonome sur cette tournée.",
        niveau: connaissance ? connaissance.niveau : 0
      };
    }
  }

  // 9. TODO : contrôle légal temps de travail/repos (via RegulationChecker.js)
  // Exemple futur : checkTempsDeTravail(conducteur, dateRef)

  // 10. TODO : blocage multi-affectation simultanée (planning croisé)
  // Exemple futur : checkCollisionAffectation(conducteur, dateRef)

  // 11. ✅ Si toutes les validations passent
  return { valid: true };
}
