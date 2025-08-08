import dayjs from "dayjs";

export function isVehiculeDisponible(codeVehicule, date, operations) {
  const d = dayjs(date);
  return !operations.some(op =>
    op.codeVehicule === codeVehicule &&
    op.immobilisation?.debut &&
    op.immobilisation?.fin &&
    d.isBetween(op.immobilisation.debut, op.immobilisation.fin, null, '[]')
  );
}
