// Shelter search over already-loaded records. Distances are sample values, not computed.
export function findShelters(shelters, { type = 'all', accessibleOnly = false } = {}) {
  return shelters
    .filter((s) => type === 'all' || s.type === type)
    .filter((s) => !accessibleOnly || s.accessibility.wheelchairAccess === true)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
export const nearest = (shelters, opts) => findShelters(shelters, opts)[0] ?? null;

export function accessibilitySummary(a) {
  const v = (x) => (x === true ? 'yes' : x === false ? 'no' : 'not listed');
  return `Wheelchair access: ${v(a.wheelchairAccess)}. Accessible toilet: ${v(a.accessibleToilet)}.${a.notes ? ' ' + a.notes : ''}`;
}
