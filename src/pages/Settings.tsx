import { Link } from 'react-router-dom'
import { Users, Building2, Settings as SettingsIcon } from 'lucide-react'
import { PermissionGuard, Can } from '@/components/auth/PermissionGuard'

export default function Settings() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
                <p className="text-gray-600 mt-1">Administra la configuración del sistema</p>
            </div>

            {/* Settings Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* User Management - Only for super_admin */}
                <Can do="manage_users">
                    <Link
                        to="/settings/users"
                        className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow border-2 border-transparent hover:border-indigo-500"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-indigo-100 rounded-lg">
                                <Users className="text-indigo-600" size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Usuarios</h3>
                                <p className="text-sm text-gray-600">Gestionar usuarios y permisos</p>
                            </div>
                        </div>
                    </Link>
                </Can>

                {/* Company Management - Only for super_admin */}
                <PermissionGuard allowedRoles={['super_admin']} fallback={null}>
                    <div className="bg-white rounded-xl shadow-sm p-6 opacity-50 cursor-not-allowed border-2 border-gray-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gray-100 rounded-lg">
                                <Building2 className="text-gray-400" size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Empresas</h3>
                                <p className="text-sm text-gray-600">Próximamente</p>
                            </div>
                        </div>
                    </div>
                </PermissionGuard>

                {/* General Settings - All users */}
                <div className="bg-white rounded-xl shadow-sm p-6 opacity-50 cursor-not-allowed border-2 border-gray-200">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gray-100 rounded-lg">
                            <SettingsIcon className="text-gray-400" size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">General</h3>
                            <p className="text-sm text-gray-600">Próximamente</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Info Section */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">ℹ️ Información</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                    <li>• <strong>Gestión de Usuarios:</strong> Solo accesible para Super Administradores</li>
                    <li>• <strong>Gestión de Empresas:</strong> Próximamente disponible</li>
                    <li>• <strong>Configuración General:</strong> Próximamente disponible</li>
                </ul>
            </div>
        </div>
    )
}
