const STORAGE_KEY = "planningDubzyTMS";

export function loadPlanning() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
}

export function savePlanning(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
