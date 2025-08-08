const STORAGE_KEY = "rentabiliteDubzyTMS";

export function loadRapportsRentabilite() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveRapportsRentabilite(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
