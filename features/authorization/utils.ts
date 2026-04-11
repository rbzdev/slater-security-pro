import { User } from '@/lib/types/user';
import { RoleEnum, rolePermissions, Permission } from './role';

/**
 * Utilitaires pour les vérifications d'autorisation côté serveur/utilitaires
 */

export const getUserPermissions = (user: User | null): Permission[] => {
  if (!user) return [];
  
  const role = user.role as RoleEnum;
  return rolePermissions[role] || [];
};

export const userHasPermission = (user: User | null, permission: Permission): boolean => {
  if (!user) return false;
  
  const permissions = getUserPermissions(user);
  return permissions.includes(permission);
};

export const userHasAnyPermission = (user: User | null, permissions: Permission[]): boolean => {
  return permissions.some(permission => userHasPermission(user, permission));
};

export const userHasAllPermissions = (user: User | null, permissions: Permission[]): boolean => {
  return permissions.every(permission => userHasPermission(user, permission));
};

export const isAdminUser = (user: User | null): boolean => {
  if (!user) return false;
  return user.role === RoleEnum.ADMIN_CENTRAL || user.role === RoleEnum.ADMIN_ENTREPRISE;
};

export const isSuperAdminUser = (user: User | null): boolean => {
  if (!user) return false;
  return user.role === RoleEnum.ADMIN_CENTRAL;
};

export const getUserRole = (user: User | null): RoleEnum | null => {
  if (!user) return null;
  return user.role as RoleEnum;
};
