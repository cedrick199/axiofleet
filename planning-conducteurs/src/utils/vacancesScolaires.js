// src/utils/vacancesScolaires.js

export function getVacancesScolaires(year, zone = "Zone C") {
  const base = {
    "Zone A": [
      { nom: "Hiver", debut: `${year}-02-10`, fin: `${year}-02-25` },
      { nom: "Printemps", debut: `${year}-04-10`, fin: `${year}-04-25` }
    ],
    "Zone B": [
      { nom: "Hiver", debut: `${year}-02-17`, fin: `${year}-03-04` },
      { nom: "Printemps", debut: `${year}-04-17`, fin: `${year}-05-02` }
    ],
    "Zone C": [
      { nom: "Hiver", debut: `${year}-02-24`, fin: `${year}-03-11` },
      { nom: "Printemps", debut: `${year}-04-24`, fin: `${year}-05-09` }
    ]
  };

  return [
    ...base[zone],
    { nom: "Été", debut: `${year}-07-08`, fin: `${year}-09-01` },
    { nom: "Toussaint", debut: `${year}-10-20`, fin: `${year}-11-05` },
    { nom: "Noël", debut: `${year}-12-22`, fin: `${year + 1}-01-07` }
  ];
}
