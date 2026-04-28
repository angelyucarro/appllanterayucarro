import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { UserRole } from '@/types'
import { useHasRole } from '@/hooks/usePermissions'

interface PermissionGuardProps {
    allowedRoles: UserRole[]
    children: ReactNode
    fallback?: ReactNode
    redirectTo?: string
}

/**
 * Component to guard routes and UI elements based on user role
 * 
 * Usage:
 * <PermissionGuard allowedRoles={['super_admin']}>
 *   <AdminPanel />
 * </PermissionGuard>
 */
export function PermissionGuard({
    allowedRoles,
    children,
    fallback,
    redirectTo = '/'
}: PermissionGuardProps) {
    const hasPermission = useHasRole(allowedRoles)

    if (!hasPermission) {
        if (fallback) {
            return <>{fallback}</>
        }
        return <Navigate to={redirectTo} replace />
    }

    return <>{children}</>
}

/**
 * Inline permission check component
 * 
 * Usage:
 * <Can do="manage_users">
 *   <button>Create User</button>
 * </Can>
 */
interface CanProps {
    do: 'manage_users' | 'manage_units' | 'manage_tires' | 'access_operator' | 'export_full_data'
    children: ReactNode
    fallback?: ReactNode
}

export function Can({ do: permission, children, fallback }: CanProps) {
    const roleMap: Record<string, UserRole[]> = {
        manage_users: ['super_admin'],
        manage_units: ['super_admin', 'supervisor'],
        manage_tires: ['super_admin', 'supervisor'],
        access_operator: ['super_admin', 'supervisor', 'operador'],
        export_full_data: ['super_admin', 'supervisor', 'operador']
    }

    const hasPermission = useHasRole(roleMap[permission] || [])

    if (!hasPermission) {
        return fallback ? <>{fallback}</> : null
    }

    return <>{children}</>
}
