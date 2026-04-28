import { getDB } from '@/services/db'
import type { User, UserRole } from '@/types'

const STORE_NAME = 'users'

interface UserData extends Omit<User, 'user_id' | 'created_at'> {
    email: string
    password_hash?: string // For future authentication
}

export interface UserWithEmail extends User {
    email: string
}


/**
 * Get all users from the database
 */
export async function getAllUsers(): Promise<UserWithEmail[]> {
    try {
        const db = await getDB()
        const users = await db.getAll(STORE_NAME)
        return users as UserWithEmail[]
    } catch (error) {
        console.error('Error getting all users:', error)
        return []
    }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<UserWithEmail | null> {
    try {
        const db = await getDB()
        const user = await db.get(STORE_NAME, userId)
        return user as UserWithEmail || null
    } catch (error) {
        console.error('Error getting user by ID:', error)
        return null
    }
}

/**
 * Get users by company
 */
export async function getUsersByCompany(companyId: string): Promise<UserWithEmail[]> {
    try {
        const allUsers = await getAllUsers()
        return allUsers.filter(user => user.company_id === companyId)
    } catch (error) {
        console.error('Error getting users by company:', error)
        return []
    }
}

/**
 * Get users by role
 */
export async function getUsersByRole(role: UserRole): Promise<UserWithEmail[]> {
    try {
        const allUsers = await getAllUsers()
        return allUsers.filter(user => user.role === role)
    } catch (error) {
        console.error('Error getting users by role:', error)
        return []
    }
}

/**
 * Create a new user
 */
export async function createUser(userData: UserData): Promise<UserWithEmail> {
    try {
        const db = await getDB()
        const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

        const newUser: UserWithEmail = {
            user_id: userId,
            company_id: userData.company_id,
            role: userData.role,
            full_name: userData.full_name,
            email: userData.email,
            phone: userData.phone,
            active: userData.active ?? true,
            created_at: new Date().toISOString()
        }

        await db.put(STORE_NAME, newUser)
        return newUser
    } catch (error) {
        console.error('Error creating user:', error)
        throw error
    }
}

/**
 * Update an existing user
 */
export async function updateUser(userId: string, userData: Partial<UserData>): Promise<UserWithEmail | null> {
    try {
        const db = await getDB()
        const existingUser = await getUserById(userId)

        if (!existingUser) {
            throw new Error('User not found')
        }

        const updatedUser: UserWithEmail = {
            ...existingUser,
            ...userData,
            user_id: userId, // Ensure ID doesn't change
            created_at: existingUser.created_at // Preserve creation date
        }

        await db.put(STORE_NAME, updatedUser)
        return updatedUser
    } catch (error) {
        console.error('Error updating user:', error)
        return null
    }
}

/**
 * Delete a user
 */
export async function deleteUser(userId: string): Promise<boolean> {
    try {
        const db = await getDB()
        await db.delete(STORE_NAME, userId)
        return true
    } catch (error) {
        console.error('Error deleting user:', error)
        return false
    }
}

/**
 * Toggle user active status
 */
export async function toggleUserStatus(userId: string): Promise<UserWithEmail | null> {
    try {
        const user = await getUserById(userId)
        if (!user) {
            throw new Error('User not found')
        }

        return await updateUser(userId, { active: !user.active })
    } catch (error) {
        console.error('Error toggling user status:', error)
        return null
    }
}

/**
 * Search users by name or email
 */
export async function searchUsers(query: string): Promise<UserWithEmail[]> {
    try {
        const allUsers = await getAllUsers()
        const lowerQuery = query.toLowerCase()

        return allUsers.filter(user =>
            user.full_name?.toLowerCase().includes(lowerQuery) ||
            user.email.toLowerCase().includes(lowerQuery)
        )
    } catch (error) {
        console.error('Error searching users:', error)
        return []
    }
}

/**
 * Get user statistics
 */
export async function getUserStats(): Promise<{
    total: number
    active: number
    inactive: number
    byRole: Record<UserRole, number>
}> {
    try {
        const allUsers = await getAllUsers()

        const stats = {
            total: allUsers.length,
            active: allUsers.filter(u => u.active).length,
            inactive: allUsers.filter(u => !u.active).length,
            byRole: {
                super_admin: allUsers.filter(u => u.role === 'super_admin').length,
                supervisor: allUsers.filter(u => u.role === 'supervisor').length,
                operador: allUsers.filter(u => u.role === 'operador').length,
                viewer: allUsers.filter(u => u.role === 'viewer').length
            } as Record<UserRole, number>
        }

        return stats
    } catch (error) {
        console.error('Error getting user stats:', error)
        return {
            total: 0,
            active: 0,
            inactive: 0,
            byRole: { super_admin: 0, supervisor: 0, operador: 0, viewer: 0 }
        }
    }
}
