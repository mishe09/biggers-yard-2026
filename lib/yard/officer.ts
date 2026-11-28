
import "server-only";

import {
  adminClient,
  currentOfficer,
} from "@/lib/yard/server";

export type OfficerRole =
  | "super_admin"
  | "registration"
  | "verification";

export async function officerSession(
  roles: OfficerRole[]
) {
  const user = await currentOfficer();

  if (!user) {
    return null;
  }

  const { data, error } = await adminClient()
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (
    error ||
    !data ||
    !roles.includes(data.role as OfficerRole)
  ) {
    return null;
  }

  return {
    id: user.id,
    email: user.email!,
    role: data.role as OfficerRole,
    name: data.full_name || user.email!,
  };
}

export function parseTicket(
  input: unknown
): string | null {
  if (typeof input !== "string") {
    return null;
  }

  const value = input.trim();

  if (!/^BY26:[a-f0-9]{64}$/i.test(value)) {
    return null;
  }

  return value.slice(5).toLowerCase();
}
