"use client";

import { ReactNode } from "react";
import { useAuthorization } from "./useAuthorization";
import { Permission, RoleEnum } from "./role";

interface IfHasPermissionProps {
  children: ReactNode;
  permission?: Permission | Permission[];
  permissions?: Permission | Permission[];
  requireAll?: boolean;
}

export function IfHasPermission({
  children,
  permission,
  permissions,
  requireAll = false,
}: IfHasPermissionProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } =
    useAuthorization();
  let authorized = false;

  const activePermissions = permissions || permission;

  if (!activePermissions) return null;

  if (Array.isArray(activePermissions)) {
    authorized = requireAll
      ? hasAllPermissions(activePermissions)
      : hasAnyPermission(activePermissions);
  } else {
    authorized = hasPermission(activePermissions);
  }

  if (!authorized) return null;
  return <>{children}</>;
}

interface IfHasRoleProps {
  children: ReactNode;
  role: RoleEnum | RoleEnum[];
}

export function IfHasRole({ children, role }: IfHasRoleProps) {
  const { getUserRole } = useAuthorization();
  const currentRole = getUserRole();

  if (!currentRole) return null;

  if (Array.isArray(role)) {
    if (!role.includes(currentRole)) return null;
  } else {
    if (currentRole !== role) return null;
  }

  return <>{children}</>;
}

export function IfIsAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuthorization();
  if (!isAdmin()) return null;
  return <>{children}</>;
}

export function IfIsSuperAdmin({ children }: { children: ReactNode }) {
  const { isSuperAdmin } = useAuthorization();
  if (!isSuperAdmin()) return null;
  return <>{children}</>;
}
