// Made-up pairs for tests. Every name, city, id and ZIP is invented.
export function madeUpPairsFile() {
  return {
    version: 1 as number,
    madeUp: true,
    createdAt: "2026-12-05T15:30:00-08:00",
    pairs: [
      {
        id: "T001",
        owner: { name: "The Pebble Lark Parent Teacher Association", city: "Hazel Brook", zip: "00041" },
        org: { id: "FIC-T001", name: "Pebble Lark PTA", sortName: null, city: "Hazel Brook", zip: "00041" },
      },
      {
        id: "T002",
        owner: { name: "Fiddlehead Arts Council", city: "Mapleglen", zip: "" },
        org: { id: "FIC-T002", name: "Fiddlehead Arts Council", sortName: null, city: "Mapleglen", zip: "00062" },
      },
      {
        id: "T003",
        owner: { name: "Kestrel Kids Soccer League", city: "Brightwater Bend", zip: "00058" },
        org: { id: "FIC-T003", name: "Kestrel Adult Soccer League", sortName: null, city: "Brightwater Bend", zip: "00058" },
      },
    ],
  };
}
