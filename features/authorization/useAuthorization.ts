"use client";

// import { useUser } from "@/components/UserProvider";
import { useUser } from "@/components/UserProvider";


import { useCallback } from "react";
import { Permission, RoleEnum, accessiblePages } from "./role";
import { 
  userHasPermission, 
  userHasAnyPermission, 
  userHasAllPermissions, 
  isAdminUser, 
  isSuperAdminUser, 
  getUserRole 
} from "./utils";

export function useAuthorization() {
  const { user } = useUser();

  const hasPermission = useCallback((permission: Permission) => {
    return userHasPermission(user, permission);
  }, [user]);

  const hasAnyPermission = useCallback((permissions: Permission[]) => {
    return userHasAnyPermission(user, permissions);
  }, [user]);

  const hasAllPermissions = useCallback((permissions: Permission[]) => {
    return userHasAllPermissions(user, permissions);
  }, [user]);

  const isAdmin = useCallback(() => {
    return isAdminUser(user);
  }, [user]);

  const isSuperAdmin = useCallback(() => {
    return isSuperAdminUser(user);
  }, [user]);

  const getRole = useCallback(() => {
    return getUserRole(user);
  }, [user]);

  const canAccessPage = useCallback((path: string) => {
    if (!user) return false;
    const role = user.role as RoleEnum;
    
    // Admin Central has full access
    if (role === RoleEnum.ADMIN_CENTRAL) return true;

    // Check strict page access
    const pages = accessiblePages[role] || [];
    return pages.includes(path);
  }, [user]);

  return {
    user,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    isSuperAdmin,
    getUserRole: getRole,
    canAccessPage
  };
}
