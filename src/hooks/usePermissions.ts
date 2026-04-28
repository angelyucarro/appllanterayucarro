import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'
import type { UserRole } from '@/types'

interface PermissionsState {
    currentUser: User | null
    currentRole: UserRole | null
    setCurrentUser: (user: User | null, role: UserRole | null) => void

    // Permission checks
    canAccessUserManagement: () => boolean
    canCreateUser: () => boolean
    canEditUser: () => boolean
    canDeleteUser: () => boolean
    canAccessSettings: () => boolean
    canManageUnits: () => boolean
    canManageTires: () => boolean
    canAccessOperatorModule: () => boolean
    canExportFullData: () => boolean
    canExportSanitizedData: () => boolean
}

export const usePermissions = create<PermissionsState>((set, get) => ({
    currentUser: null,
    currentRole: null,

    setCurrentUser: (user, role) => set({ currentUser: user, currentRole: role }),

    // User Management Permissions
    canAccessUserManagement: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin'
    },

    canCreateUser: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin'
    },

    canEditUser: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin'
    },

    canDeleteUser: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin'
    },

    // Settings Permissions
    canAccessSettings: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin' || currentRole === 'supervisor'
    },

    // Data Management Permissions
    canManageUnits: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin' || currentRole === 'supervisor'
    },

    canManageTires: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin' || currentRole === 'supervisor'
    },

    // Operator Module Permissions
    canAccessOperatorModule: () => {
        const { currentRole } = get()
        return currentRole !== 'viewer' // All except viewer
    },

    // Export Permissions
    canExportFullData: () => {
        const { currentRole } = get()
        return currentRole === 'super_admin' || currentRole === 'supervisor' || currentRole === 'operador'
    },

    canExportSanitizedData: () => {
        const { currentRole } = get()
        return currentRole === 'viewer'
    }
}))

/**
 * Hook to check if user has specific role
 */
export function useHasRole(allowedRoles: UserRole[]): boolean {
    const currentRole = usePermissions(state => state.currentRole)
    return currentRole ? allowedRoles.includes(currentRole) : false
}

/**
 * Get role display name in Spanish
 */
export function getRoleDisplayName(role: UserRole): string {
    const roleNames: Record<UserRole, string> = {
        super_admin: 'Super Administrador',
        supervisor: 'Supervisor',
        operador: 'Operador',
        viewer: 'Visualizador'
    }
    return roleNames[role]
}

/**
 * Get role color for UI
 */
export function getRoleColor(role: UserRole): string {
    const roleColors: Record<UserRole, string> = {
        super_admin: 'bg-purple-100 text-purple-800',
        supervisor: 'bg-blue-100 text-blue-800',
        operador: 'bg-green-100 text-green-800',
        viewer: 'bg-gray-100 text-gray-800'
    }
    return roleColors[role]
}
