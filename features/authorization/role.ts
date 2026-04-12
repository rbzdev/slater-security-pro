
export enum RoleEnum {
  ADMIN_CENTRAL = 'ADMIN_CENTRAL',
  ADMIN_ENTREPRISE = 'ADMIN_ENTREPRISE',
  OPERATEUR_SURVEILLANCE = 'OPERATEUR_SURVEILLANCE',
  PILOTE_DRONE = 'PILOTE_DRONE',
  SUPERVISOR = 'SUPERVISOR',
}

export type Permission =
  // General Dashboard
  | 'VIEW_DASHBOARD'
  | 'VIEW_ANALYTICS'
  | 'VIEW_MONITORING'
  | 'EXPORT_DATA'
  | 'MANAGE_AGENTS'
  | 'MANAGE_USERS'
  | 'MANAGE_TENANT'
  | 'MANAGE_DEPARTMENTS'

  | 'MANAGE_DRONES'
  | 'VIEW_DRONES'
  | 'UPDATE_DRONES'
  | 'DELETE_DRONES'
  | 'ASSIGN_DRONES'
  | 'UNASSIGN_DRONES'
  | 'CREATE_DRONES'

  // Zones
  | 'MANAGE_ZONES'
  | 'EXPLORE_ZONES'
  | 'VIEW_ZONES'
  | 'VIEW_ANALYTIC' // Keeping existing typo/dup for safety but organizing

  // Reports
  | 'ADD_REPORT' // General report permission, maybe deprecate in favor of specific ones?

  // Missions (New Granular Permissions)
  | 'CREATE_MISSION'
  | 'VIEW_MISSION'
  | 'UPDATE_MISSION'
  | 'DELETE_MISSION'
  | 'FORMAL_START_MISSION'
  | 'FORMAL_END_MISSION'
  | 'START_MISSION'
  | 'STOP_MISSION'
  | 'ABORT_MISSION'
  | 'ADD_MISSION_REPORT'
  | 'VIEW_MISSION_REPORT'
  | 'VIEW_MISSION_VIDEO' // Real-time video
  | 'VIEW_MISSION_PLAYBACK' // Recorded video
  | 'VIEW_MISSION_LOGS'
  | 'VIEW_MISSION_HISTORY'
  | 'VIEW_SYSTEM_LOGS';


export const rolePermissions: Record<RoleEnum, Permission[]> = {
  [RoleEnum.ADMIN_CENTRAL]: [
    'VIEW_DASHBOARD',
    'VIEW_ANALYTICS',
    'VIEW_MONITORING',
    'EXPORT_DATA',

    'MANAGE_AGENTS',
    'MANAGE_USERS',
    'MANAGE_DRONES',
    'CREATE_DRONES',
    'VIEW_DRONES',
    'UPDATE_DRONES',
    'DELETE_DRONES',
    'ASSIGN_DRONES',
    'UNASSIGN_DRONES',
    'MANAGE_TENANT',
    'MANAGE_DEPARTMENTS',
    // 'ADD_REPORT', // General reports

    'MANAGE_ZONES',
    'EXPLORE_ZONES',
    'VIEW_ZONES',
    'VIEW_ANALYTIC',

    // Mission Permissions: Create, View, Update, Real-time Video.
    // 'CREATE_MISSION',
    'VIEW_MISSION',
    'VIEW_MISSION_REPORT',
    // 'UPDATE_MISSION',
    // 'DELETE_MISSION', // Usually admin can delete
    'VIEW_MISSION_VIDEO',
    'VIEW_MISSION_PLAYBACK',
    // 'FORMAL_START_MISSION',
    // 'START_MISSION',
    // 'STOP_MISSION',
    // 'ABORT_MISSION',
    'VIEW_MISSION_LOGS',
    'VIEW_MISSION_HISTORY',
    'VIEW_SYSTEM_LOGS',
  ],

  [RoleEnum.ADMIN_ENTREPRISE]: [
    'VIEW_DASHBOARD',
    'VIEW_ANALYTICS',
    'EXPORT_DATA',
    'ADD_REPORT',

    'VIEW_DRONES',
    // 'UPDATE_DRONES',
    // 'ASSIGN_DRONES',
    // 'UNASSIGN_DRONES',
    'MANAGE_ZONES', // Assuming they manage their own zones
    'EXPLORE_ZONES',
    'VIEW_ZONES',
    'VIEW_ANALYTIC',

    // Mission Permissions: Create, Modify, Abort, Add Report, Real-time Video
    'CREATE_MISSION',
    'VIEW_MISSION',
    'UPDATE_MISSION',
    'FORMAL_START_MISSION',
    'FORMAL_END_MISSION',
    'START_MISSION',
    'STOP_MISSION',
    'ABORT_MISSION',
    'VIEW_MISSION_REPORT',
    'VIEW_MISSION_VIDEO',
    'VIEW_MISSION_PLAYBACK',
    'VIEW_MISSION_LOGS',
    'VIEW_MISSION_HISTORY',
  ],

  [RoleEnum.PILOTE_DRONE]: [
    'VIEW_DASHBOARD',
    // 'MANAGE_DRONES', // Usually pilots don't manage the fleet inventory, just use them? Removing unless specific request.
    'EXPLORE_ZONES',
    'VIEW_ZONES',
    'VIEW_DRONES',

    // Mission Permissions: View, Start, Add Report
    'VIEW_MISSION',
    'START_MISSION',
    'STOP_MISSION', // Usually goes with start
    'ADD_MISSION_REPORT',
    'VIEW_MISSION_VIDEO',
  ],

  [RoleEnum.SUPERVISOR]: [
    'VIEW_DASHBOARD',
    'VIEW_MONITORING',
    'EXPLORE_ZONES',
    'VIEW_ZONES',
    'VIEW_DRONES',

    // Mission Permissions: Just View, report lecture, Real-time Video
    'VIEW_MISSION',
    'VIEW_MISSION_REPORT',
    'VIEW_MISSION_VIDEO',
    'VIEW_MISSION_PLAYBACK',
  ],

  [RoleEnum.OPERATEUR_SURVEILLANCE]: [
    'VIEW_DASHBOARD',
    'VIEW_MONITORING',
    'EXPLORE_ZONES',
    'VIEW_ZONES',
    'VIEW_DRONES',

    // Mission Permissions: View, maybe real-time? Keeping minimal based on context
    'FORMAL_START_MISSION',
    'FORMAL_END_MISSION',
    'STOP_MISSION',
    'ABORT_MISSION',
    'VIEW_MISSION',
    'VIEW_MISSION_VIDEO',
    // 'VIEW_MISSION_PLAYBACK',
    'ADD_MISSION_REPORT',
    'VIEW_MISSION_REPORT',
  ],
};

export const accessiblePages: Record<RoleEnum, string[]> = {
  [RoleEnum.ADMIN_CENTRAL]: [
    '/dashboard/agents',
    '/dashboard/companies',
    '/dashboard/drones',
    '/dashboard/missions',
    '/dashboard/monitoring',
    '/dashboard/logs'
  ],
  [RoleEnum.ADMIN_ENTREPRISE]: [
    '/dashboard/agents',
    '/dashboard/drones',
    '/dashboard/missions',
    '/dashboard/zones',
    '/dashboard/monitoring' // Often need monitoring for realtime video
  ],
  [RoleEnum.OPERATEUR_SURVEILLANCE]: [
    '/dashboard/missions',
    '/dashboard/zones',
    '/dashboard/monitoring'
  ],
  [RoleEnum.PILOTE_DRONE]: [
    // '/dashboard/drones',
    '/dashboard/missions',
    '/dashboard/zones'
  ],
  [RoleEnum.SUPERVISOR]: [
    '/dashboard/monitoring',
    '/dashboard/zones',
    '/dashboard/missions'
  ]
};
