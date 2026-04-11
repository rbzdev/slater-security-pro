# Système d'Autorisation - Guide d'utilisation

## Vue d'ensemble

Le système d'autorisation permet de contrôler l'accès aux pages et aux fonctionnalités en fonction du rôle de l'utilisateur.

### Rôles disponibles

- **ADMIN_CENTRAL**: Accès complet à toutes les fonctionnalités (super administrateur). Peut gérer les entreprises, départements, agents, drones et missions.
- **ADMIN_ENTREPRISE**: Accès à la gestion des agents, drones, missions et analytics au niveau de son entreprise.
- **OPERATEUR_SURVEILLANCE**: Accès au dashboard, monitoring, création de missions et analytics.
- **PILOTE_DRONE**: Accès à la gestion des drones et aux missions.
- **SUPERVISOR**: Accès en lecture au dashboard et monitoring.

## Utilisation

### 1. Hook `useAuthorization()`

Le hook fournit des méthodes pour vérifier les permissions.

```tsx
import { useAuthorization } from "@/features/authorization";

export const MyComponent = () => {
  const {
    hasPermission, // Vérifie une permission unique
    hasAnyPermission, // Vérifie si l'utilisateur a au moins une permission
    hasAllPermissions, // Vérifie si l'utilisateur a toutes les permissions
    canAccessPage, // Vérifie l'accès à une page
    getUserRole, // Retourne le rôle de l'utilisateur
    isAdmin, // Vérifie si admin
    isSuperAdmin, // Vérifie si super admin
    user, // Données de l'utilisateur
  } = useAuthorization();

  return (
    <>
      {hasPermission("MANAGE_AGENTS") && <div>Gérer les agents</div>}

      {isAdmin() && <button>Action admin</button>}

      {canAccessPage("/dashboard/companies") && <div>Page accessible</div>}
    </>
  );
};
```

### 2. Composants de Protection de Contenu

#### ProtectedContent

Affiche/masque du contenu en fonction des permissions.

```tsx
import { ProtectedContent } from '@/features/authorization';

<ProtectedContent
  permission="MANAGE_AGENTS"
  fallback={<p>Accès refusé</p>}
>
  <div>Seuls les utilisateurs avec MANAGE_AGENTS peuvent voir ceci</div>
</ProtectedContent>

// Avec plusieurs permissions (au moins une)
<ProtectedContent
  permissions={['MANAGE_AGENTS', 'MANAGE_DRONES']}
>
  <div>Accès si au moins une permission</div>
</ProtectedContent>

// Avec plusieurs permissions (toutes requises)
<ProtectedContent
  permissions={['MANAGE_AGENTS', 'MANAGE_USERS']}
  requireAll={true}
>
  <div>Accès si toutes les permissions</div>
</ProtectedContent>
```

#### ProtectedPage

Protège une page entière - redirige vers /login si non authentifié.

```tsx
import { ProtectedPage } from "@/features/authorization";

export default function AgentsPage() {
  return (
    <ProtectedPage requiredPath="/dashboard/agents">
      <div>Contenu sécurisé</div>
    </ProtectedPage>
  );
}
```

### 3. Composants de Rendu Conditionnel

#### IfHasPermission

```tsx
import { IfHasPermission } from '@/features/authorization';

<IfHasPermission permission="MANAGE_AGENTS">
  <button>Créer un agent</button>
</IfHasPermission>

// Avec plusieurs permissions
<IfHasPermission permissions={['MANAGE_AGENTS', 'MANAGE_USERS']} requireAll={true}>
  <button>Action spéciale</button>
</IfHasPermission>
```

#### IfHasRole

```tsx
import { IfHasRole } from '@/features/authorization';
import { RoleEnum } from '@/features/authorization/types';

<IfHasRole role={RoleEnum.ADMIN_CENTRAL}>
  <div>Contenu réservé aux super admins</div>
</IfHasRole>

// Avec plusieurs rôles
<IfHasRole role={[RoleEnum.ADMIN_CENTRAL, RoleEnum.ADMIN_ENTREPRISE]}>
  <div>Contenu pour les admins</div>
</IfHasRole>

// Avec les nouveaux rôles
<IfHasRole role={[RoleEnum.PILOTE_DRONE, RoleEnum.OPERATEUR_SURVEILLANCE]}>
  <div>Accès pour les pilotes et opérateurs</div>
</IfHasRole>
```

#### IfIsAdmin

```tsx
import { IfIsAdmin } from "@/features/authorization";

<IfIsAdmin>
  <button>Panel d'administration</button>
</IfIsAdmin>;
```

#### IfIsSuperAdmin

```tsx
import { IfIsSuperAdmin } from "@/features/authorization";

<IfIsSuperAdmin>
  <button>Configuration système</button>
</IfIsSuperAdmin>;
```

## Exemple complet d'une page

```tsx
"use client";

import { ProtectedPage } from "@/features/authorization";
import { IfHasPermission, IfIsAdmin } from "@/features/authorization";
import { useAuthorization } from "@/features/authorization";

export default function AgentsPage() {
  const { hasPermission, isAdmin } = useAuthorization();

  return (
    <ProtectedPage requiredPath="/dashboard/agents">
      <div className="p-6">
        <h1>Gestion des Agents</h1>

        {/* Afficher le bouton créer agent si permission */}
        <IfHasPermission permission="MANAGE_AGENTS">
          <button className="btn btn-primary">Créer un agent</button>
        </IfHasPermission>

        {/* Afficher les stats si admin */}
        <IfIsAdmin>
          <div className="stats">{/* Statistiques */}</div>
        </IfIsAdmin>

        {/* Afficher les agents */}
        <div className="agents-list">{/* Liste des agents */}</div>

        {/* Actions conditionnelles */}
        {isAdmin() && <button>Actions avancées</button>}
      </div>
    </ProtectedPage>
  );
}
```

## Ajouter de nouvelles permissions

1. Ajouter le type de permission dans [features/authorization/types.ts](features/authorization/types.ts):

```typescript
export type Permission =
  | 'VIEW_DASHBOARD'
  | 'MANAGE_AGENTS'
  | 'MANAGE_USERS'
  | 'MANAGE_DRONES'
  | 'VIEW_ANALYTICS'
  | 'CREATE_MISSION'
  | 'VIEW_MONITORING'
  | 'VIEW_DEPARTMENTS';
```

2. Ajouter la permission aux rôles appropriés:

```typescript
export const rolePermissions: Record<RoleEnum, Permission[]> = {
  [RoleEnum.ADMIN_CENTRAL]: [
    'VIEW_DASHBOARD', 'VIEW_DEPARTMENTS', 'MANAGE_AGENTS', 'MANAGE_USERS', 
    'MANAGE_DRONES', 'VIEW_ANALYTICS', 'CREATE_MISSION', 'VIEW_MONITORING'
  ],
  ...
};
```

## Ajouter une nouvelle page accessible

1. Ajouter le chemin dans [types.ts](../features/authorization/types.ts):

```typescript
export const accessiblePages: Record<RoleEnum, string[]> = {
  [RoleEnum.ADMIN_CENTRAL]: [
    '/dashboard/agents', '/dashboard/companies', '/dashboard/drones', 
    '/dashboard/departments', '/dashboard/missions'
  ],
  [RoleEnum.ADMIN_ENTREPRISE]: ['/dashboard/agents', '/dashboard/drones', '/dashboard/missions'],
  ...
};
```

2. Protéger la page:

```tsx
"use client";

import { ProtectedPage } from "@/features/authorization";

export default function NewPage() {
  return (
    <ProtectedPage requiredPath="/dashboard/new-page">
      <div>Contenu protégé</div>
    </ProtectedPage>
  );
}
```

## Bonnes pratiques

1.  **Ajoutez `'use client'`** en haut des fichiers de composants qui utilisent les hooks ou composants d'autorisation.
2.  **Utiliser `IfHasPermission` ou `IfHasRole`** pour les éléments d'interface.
3.  **Vérifier les permissions côté backend également** - ce système est pour l'UI uniquement.
4.  **Garder la matrice de permissions à jour** dans [features/authorization/role.ts](features/authorization/role.ts).
5.  **Utiliser les noms de permissions explicites** (MANAGE_X, VIEW_X, CREATE_X, etc.).
6.  **Toujours inclure le rôle utilisateur dans les réponses backend** pour synchronisation.

## Structure des fichiers

- `features/authorization/role.ts`: Définition des rôles, permissions et matrice d'accès
- `features/authorization/useAuthorization.ts`: Hook pour vérifier les permissions dans les composants
- `features/authorization/ProtectedContent.tsx`: Wrapper pour masquer du contenu UI
- `features/authorization/ProtectedPage.tsx`: Wrapper pour protéger l'accès aux pages
- `features/authorization/ConditionalRendering.tsx`: Composants `IfHasPermission`, `IfHasRole`, etc.
- `components/UserProvider.tsx`: Fournisseur du contexte utilisateur global

## Flux d'authentification et d'autorisation

1. **Login** → [app/login/page.tsx](app/login/page.tsx) : Authentification et création de session.
2. **Session** → [lib/session.ts](lib/session.ts) : Stockage sécurisé du JWT.
3. **User Provider** → [components/UserProvider.tsx](components/UserProvider.tsx) : Récupère l'utilisateur au chargement (SSR) et le distribue.
4. **Vérification** → [features/authorization/useAuthorization.ts](features/authorization/useAuthorization.ts) : Calcule les droits basés sur `role.ts`.
5. **Rendu** → Utilisation des composants de protection pour l'affichage final.
```
