import { PermissionGuard } from '@/components/auth/PermissionGuard'
import { OperatorView } from '@/components/operator/OperatorView'

export default function MovementsPage() {
    return (
        <PermissionGuard allowedRoles={['super_admin', 'supervisor']}>
            <OperatorView title="Gestión de Movimientos" />
        </PermissionGuard>
    )
}
