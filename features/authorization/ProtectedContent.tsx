"use client";

import { ReactNode } from "react";
import { useAuthorization } from "./useAuthorization";
import { Permission } from "./role";

interface ProtectedContentProps {
  children: ReactNode;
  permission?: Permission | Permission[];
  permissions?: Permission | Permission[];
  requireAll?: boolean;
  fallback?: ReactNode;
}

export function ProtectedContent({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
}: ProtectedContentProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } =
    useAuthorization();

  const activePermissions = permissions || permission;

  if (!activePermissions) {
    return <>{children}</>;
  }

  let authorized = false;

  if (Array.isArray(activePermissions)) {
    if (requireAll) {
      authorized = hasAllPermissions(activePermissions);
    } else {
      authorized = hasAnyPermission(activePermissions);
    }
  } else {
    authorized = hasPermission(activePermissions);
  }

  if (!authorized) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
