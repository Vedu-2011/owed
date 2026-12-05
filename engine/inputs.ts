import type { Org, Property } from "../lib/schema";
import { normalize, normalizeName, splitDba } from "./normalize";

export type OwnerInput = Pick<Property, "id" | "ownerName" | "ownerCity" | "ownerZip" | "ownerStreet">;

export type OrganizationInput = Pick<Org, "ein" | "name" | "altName" | "city" | "zip" | "street"> & {
  statusWarning?: boolean;
};

export function normalizeOwner<T extends OwnerInput>(original: T) {
  const normalized = normalize({
    name: original.ownerName,
    city: original.ownerCity,
    zip: original.ownerZip,
    street: original.ownerStreet,
  });
  return { original, ...normalized, dba: splitDba(normalized.name) };
}

export function normalizeOrganization<T extends OrganizationInput>(original: T) {
  return {
    original,
    ...normalize(original),
    altName: normalizeName(original.altName),
  };
}

export type NormalizedOwner = ReturnType<typeof normalizeOwner>;
export type NormalizedOrganization = ReturnType<typeof normalizeOrganization>;
