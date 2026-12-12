// ALL demo content lives here. Every record is SAMPLE/DEMO data: fictional names,
// distances and timestamps. Replace with a real registry/alert feed (see README).
//
// Alert:   { id, level, headline, body, issuer, sourceUrl, issuedAt, simulated }
// Shelter: { id, name, type: 'cyclone'|'flood', distanceKm, address, source, sourceUrl,
//            updatedAt, accessibility: { wheelchairAccess, accessibleToilet, notes } }
//   accessibility values: true | false | null (null = "not listed", never assume).

export const DEMO_ALERT = {
  id: 'demo-alert-1',
  level: 'Sample cyclone watch',
  headline: 'Simulated cyclone watch for a fictional demo district',
  body: 'Placeholder text for demonstration only. This is not a real warning and contains no evacuation instructions.',
  issuer: 'Simulated District Disaster Authority (demo)',
  sourceUrl: 'https://example.org/simulated-alert',
  issuedAt: '2026-12-12T06:00:00+05:30',
  simulated: true,
};

const SRC = 'Simulated Shelter Registry (demo)';
export const DEMO_SHELTERS = [
  { id: 's1', name: 'Sample Shelter A', type: 'cyclone', block: 'Sample Block A', panchayat: 'Sample GP 1', distanceKm: 2.4, address: 'Sample address 1, Demo District',
    source: SRC, sourceUrl: 'https://example.org/simulated-registry/s1', updatedAt: '2026-12-12T05:30:00+05:30',
    accessibility: { wheelchairAccess: true, accessibleToilet: null, notes: 'Sample note: ramp at main entrance.' } },
  { id: 's2', name: 'Sample Shelter B', type: 'cyclone', block: 'Sample Block A', panchayat: 'Sample GP 2', distanceKm: 4.1, address: 'Sample address 2, Demo District',
    source: SRC, sourceUrl: 'https://example.org/simulated-registry/s2', updatedAt: '2026-12-11T18:00:00+05:30',
    accessibility: { wheelchairAccess: null, accessibleToilet: null, notes: '' } },
  { id: 's3', name: 'Sample Shelter C', type: 'flood', block: 'Sample Block B', panchayat: 'Sample GP 3', distanceKm: 6.8, address: 'Sample address 3, Demo District',
    source: SRC, sourceUrl: 'https://example.org/simulated-registry/s3', updatedAt: '2026-12-10T12:00:00+05:30',
    accessibility: { wheelchairAccess: false, accessibleToilet: false, notes: 'Sample note: stairs only.' } },
  { id: 's4', name: 'Sample Shelter D', type: 'flood', block: 'Sample Block B', panchayat: 'Sample GP 4', distanceKm: 5.2, address: 'Sample address 4, Demo District',
    source: SRC, sourceUrl: 'https://example.org/simulated-registry/s4', updatedAt: '2026-12-10T12:00:00+05:30',
    accessibility: { wheelchairAccess: true, accessibleToilet: null, notes: '' } },
  { id: 's5', name: 'Sample Shelter E', type: 'cyclone', block: 'Sample Block A', panchayat: 'Sample GP 1', distanceKm: 3.0, address: 'Sample address 5, Demo District',
    source: SRC, sourceUrl: 'https://example.org/simulated-registry/s5', updatedAt: '2026-12-12T05:30:00+05:30',
    accessibility: { wheelchairAccess: null, accessibleToilet: null, notes: '' } },
];

export const DEMO_CONTACTS = [
  { id: 'c1', name: 'Sample Contact 1' },
  { id: 'c2', name: 'Sample Contact 2' },
];
