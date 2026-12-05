import { normalize, normalizeName } from "./normalize";

export interface OwnerInput {
  id: string;
  ownerName: string;
  ownerCity: string | null;
  ownerZip: string | null;
  ownerStreet: string | null;
}

export interface OrganizationInput {
  ein: string;
  name: string;
  altName: string | null;
  city: string | null;
  zip: string | null;
  street: string | null;
  statusWarning?: boolean;
}

export function normalizeOwner<T extends OwnerInput>(original: T) {
  return {
    original,
    ...normalize({
      name: original.ownerName,
      city: original.ownerCity,
      zip: original.ownerZip,
      street: original.ownerStreet,
    }),
  };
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
