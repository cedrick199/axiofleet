const STORAGE_KEY_PARC = "parcDubzyTMS"; // vérifie si c'est bien cette clé

export function loadParc() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PARC);
    if (!data) return []; // Vide ou inexistant → tableau vide
    return JSON.parse(data);
  } catch (error) {
    console.error("Erreur lors du chargement du parc :", error);
    return []; // En cas d'erreur de parse → tableau vide
  }
}

export function saveParc(parc) {
  try {
    localStorage.setItem(STORAGE_KEY_PARC, JSON.stringify(parc));
  } catch (error) {
    console.error("Erreur lors de la sauvegarde du parc :", error);
  }
}
