export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  username?: string;
  date_joined: string;

}

/** Libellé pour l’UI quand first_name/last_name sont vides (ex. Admin central avec matricule uniquement). */
export function getUserDisplayName(
  user: User | null | undefined,
  fallback = "Utilisateur"
): string {
  if (!user) return fallback;
  const full = [user.first_name, user.last_name]
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter(Boolean)
    .join(" ");
  if (full) return full;
  if (user.username?.trim()) return user.username.trim();
  const local = user.email?.split("@")[0]?.trim();
  if (local) return local;
  return fallback;
}

export interface UserSession {
  userId: string;
  token: string;
  role?: string;
}