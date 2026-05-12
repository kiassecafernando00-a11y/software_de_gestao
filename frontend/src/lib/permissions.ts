export const ROLES = {
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    CASHIER: 'CASHIER'
} as const;

export type UserRole = keyof typeof ROLES;

export const PERMISSIONS = {
    VIEW_FINANCIALS: ['ADMIN', 'MANAGER'],
    MANAGE_SETTINGS: ['ADMIN'],
    EXPORT_REPORTS: ['ADMIN', 'MANAGER'],
    MANAGE_USERS: ['ADMIN'],
    EDIT_HISTORY: ['ADMIN'],
    DELETE_RECORDS: ['ADMIN'],
    VIEW_ALERTS: ['ADMIN', 'MANAGER', 'CASHIER'],
    MAKE_SALES: ['ADMIN', 'MANAGER', 'CASHIER']
} as const;

export function hasPermission(role: string, permission: keyof typeof PERMISSIONS): boolean {
    const allowedRoles = PERMISSIONS[permission] as readonly string[];
    return allowedRoles.includes(role);
}

export function canViewFinancials(role: string) {
    return hasPermission(role, 'VIEW_FINANCIALS');
}

export function canExportReports(role: string) {
    return hasPermission(role, 'EXPORT_REPORTS');
}

export function canManageSettings(role: string) {
    return hasPermission(role, 'MANAGE_SETTINGS');
}
