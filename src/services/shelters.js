// Kendrapara DDMP records include village/block/GP and the source category only.
export function findShelters(shelters, { block = '', panchayat = '' } = {}) {
  return shelters.filter((s) => (!block || s.block === block) && (!panchayat || s.panchayat === panchayat));
}
