// THE ONE SWITCH for /how. When BOARD says "engine on next": merge next, then change the line below to
//   export { decide, normalize, score } from "@/engine";
// (and the type line to `from "@/engine"`). Nothing else in components/how/ imports the matcher directly.
export { decide, normalize, score } from "./spec-standin";
export type { OrganizationInput, OwnerInput } from "./spec-standin";
