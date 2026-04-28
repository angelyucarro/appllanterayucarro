import { useState, useEffect } from 'react'
import { UserPlus, Search, Filter, CheckCircle, XCircle, Edit2, Trash2 } from 'lucide-react'
import { UserForm, type UserFormData } from '@/components/users/UserForm'
import { PermissionGuard } from '@/components/auth/PermissionGuard'
import { getRoleDisplayName, getRoleColor } from '@/hooks/usePermissions'
import {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    searchUsers,
    type UserWithEmail
} from '@/services/userService'
import type { UserRole } from '@/types'

export default function UserManagement() {
    const [users, setUsers] = useState<UserWithEmail[]>([])
    const [filteredUsers, setFilteredUsers] = useState<UserWithEmail[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all')
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
    const [showForm, setShowForm] = useState(false)
    const [editingUser, setEditingUser] = useState<UserWithEmail | undefined>()
    const [loading, setLoading] = useState(true)

    // Load users
    useEffect(() => {
        loadUsers()
    }, [])

    // Apply filters
    useEffect(() => {
        applyFilters()
    }, [users, searchQuery, roleFilter, statusFilter])

    const loadUsers = async () => {
        setLoading(true)
        const allUsers = await getAllUsers()
        setUsers(allUsers)
        setLoading(false)
    }

    const applyFilters = async () => {
        let filtered = users

        // Search filter
        if (searchQuery.trim()) {
            filtered = await searchUsers(searchQuery)
        }

        // Role filter
        if (roleFilter !== 'all') {
            filtered = filtered.filter(u => u.role === roleFilter)
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(u =>
                statusFilter === 'active' ? u.active : !u.active
            )
        }

        setFilteredUsers(filtered)
    }

    const handleCreateUser = async (userData: UserFormData) => {
        try {
            await createUser(userData)
            await loadUsers()
            setShowForm(false)
        } catch (error) {
            console.error('Error creating user (FULL DETAILS):', error)
            alert(`Error al crear usuario: ${error instanceof Error ? error.message : String(error)}`)
        }
    }

    const handleUpdateUser = async (userData: UserFormData) => {
        if (!editingUser) return

        try {
            await updateUser(editingUser.user_id, userData)
            await loadUsers()
            setShowForm(false)
            setEditingUser(undefined)
        } catch (error) {
            console.error('Error updating user:', error)
            alert('Error al actualizar usuario')
        }
    }

    const handleToggleStatus = async (userId: string) => {
        try {
            await toggleUserStatus(userId)
            await loadUsers()
        } catch (error) {
            console.error('Error toggling user status:', error)
            alert('Error al cambiar estado del usuario')
        }
    }

    const handleDeleteUser = async (userId: string, userName: string) => {
        if (!confirm(`¿Estás seguro de eliminar al usuario "${userName}"?`)) {
            return
        }

        try {
            await deleteUser(userId)
            await loadUsers()
        } catch (error) {
            console.error('Error deleting user:', error)
            alert('Error al eliminar usuario')
        }
    }

    const handleEditUser = (user: UserWithEmail) => {
        setEditingUser(user)
        setShowForm(true)
    }

    const handleCancelForm = () => {
        setShowForm(false)
        setEditingUser(undefined)
    }

    return (
        <PermissionGuard allowedRoles={['super_admin']}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
                        <p className="text-gray-600 mt-1">Administra los usuarios del sistema</p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <UserPlus size={20} />
                        Crear Usuario
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-sm p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Buscar por nombre o email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>

                        {/* Role Filter */}
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none"
                            >
                                <option value="all">Todos los roles</option>
                                <option value="super_admin">Super Administrador</option>
                                <option value="supervisor">Supervisor</option>
                                <option value="operador">Operador</option>
                                <option value="viewer">Visualizador</option>
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none"
                            >
                                <option value="all">Todos los estados</option>
                                <option value="active">Activos</option>
                                <option value="inactive">Inactivos</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Cargando usuarios...</div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No se encontraron usuarios
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Usuario
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Email
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Teléfono
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Rol
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Estado
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Acciones
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.user_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900">
                                                    {user.full_name || 'Sin nombre'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {user.email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {user.phone || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                                                    {getRoleDisplayName(user.role)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => handleToggleStatus(user.user_id)}
                                                    className="flex items-center gap-2"
                                                >
                                                    {user.active ? (
                                                        <>
                                                            <CheckCircle size={18} className="text-green-500" />
                                                            <span className="text-sm text-green-700">Activo</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <XCircle size={18} className="text-red-500" />
                                                            <span className="text-sm text-red-700">Inactivo</span>
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleEditUser(user)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                        title="Editar"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteUser(user.user_id, user.full_name || user.email)}
                                                        className="text-red-600 hover:text-red-900"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <div className="text-sm text-gray-600">Total Usuarios</div>
                        <div className="text-2xl font-bold text-gray-900">{users.length}</div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <div className="text-sm text-gray-600">Activos</div>
                        <div className="text-2xl font-bold text-green-600">
                            {users.filter(u => u.active).length}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <div className="text-sm text-gray-600">Inactivos</div>
                        <div className="text-2xl font-bold text-red-600">
                            {users.filter(u => !u.active).length}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <div className="text-sm text-gray-600">Operadores</div>
                        <div className="text-2xl font-bold text-blue-600">
                            {users.filter(u => u.role === 'operador').length}
                        </div>
                    </div>
                </div>

                {/* User Form Modal */}
                {showForm && (
                    <UserForm
                        user={editingUser}
                        onSubmit={editingUser ? handleUpdateUser : handleCreateUser}
                        onCancel={handleCancelForm}
                    />
                )}
            </div>
        </PermissionGuard>
    )
}
