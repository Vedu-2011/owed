// THE ONE SWITCH for /how: the real matching engine (engine/, Owed 4). Nothing else in components/how/ imports the matcher directly.
export { decide, normalize, score } from "@/engine";
export type { OrganizationInput, OwnerInput } from "@/engine";
