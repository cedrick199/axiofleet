// src/utils/joursFeries.js

function dateToISO(date) {
  // Retourne la date YYYY-MM-DD (locale, sans décalage UTC)
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getJoursFeries(year = new Date().getFullYear()) {
  // Jours fixes (mois = 0 à 11, jours = 1 à 31)
  const feries = [
    { month: 0, day: 1, label: "Jour de l’an" },
    { month: 4, day: 1, label: "Fête du Travail" },
    { month: 4, day: 8, label: "Victoire 1945" },
    { month: 6, day: 14, label: "Fête Nationale" },
    { month: 7, day: 15, label: "Assomption" },
    { month: 10, day: 1, label: "Toussaint" },
    { month: 10, day: 11, label: "Armistice" },
    { month: 11, day: 25, label: "Noël" }
  ];

  // Fêtes mobiles
  const easter = getEasterDate(year);
  const lundiPaques = new Date(easter); lundiPaques.setDate(lundiPaques.getDate() + 1);
  const ascension = new Date(easter);   ascension.setDate(ascension.getDate() + 39);
  const pentecote = new Date(easter);   pentecote.setDate(pentecote.getDate() + 50);

  return [
    ...feries.map(f => ({
      date: dateToISO(new Date(year, f.month, f.day)),
      nom: f.label
    })),
    { date: dateToISO(lundiPaques), nom: "Lundi de Pâques" },
    { date: dateToISO(ascension), nom: "Ascension" },
    { date: dateToISO(pentecote), nom: "Lundi de Pentecôte" }
  ];
}

// Algorithme de Pâques (Meeus)
function getEasterDate(year) {
  const f = Math.floor,
    G = year % 19,
    C = f(year / 100),
    H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30,
    I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11)),
    J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7,
    L = I - J,
    month = 3 + f((L + 40) / 44),
    day = L + 28 - 31 * f(month / 4);
  return new Date(year, month - 1, day);
}
