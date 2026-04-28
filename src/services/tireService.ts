import { getDB } from '@/services/db'
import type { Tire } from '@/types'

const STORE_NAME = 'tires'

export const tireService = {
    async getTires(companyId?: string): Promise<Tire[]> {
        try {
            const db = await getDB()
            let tires = await db.getAll(STORE_NAME) as Tire[]

            if (companyId) {
                tires = tires.filter(tire => tire.company_id === companyId)
            }
            return tires
        } catch (error) {
            console.error('Error getting tires:', error)
            return []
        }
    },

    async getTireById(tireId: string): Promise<Tire | null> {
        try {
            const db = await getDB()
            return await db.get(STORE_NAME, tireId) as Tire || null
        } catch (error) {
            console.error('Error getting tire by ID:', error)
            return null
        }
    },

    async createTire(tire: Omit<Tire, 'tire_id' | 'created_at'>): Promise<Tire> {
        try {
            const db = await getDB()
            const tireId = crypto.randomUUID()

            const newTire: Tire = {
                ...tire,
                tire_id: tireId,
                created_at: new Date().toISOString()
            }

            await db.put(STORE_NAME, newTire)
            return newTire
        } catch (error) {
            console.error('Error creating tire:', error)
            throw error
        }
    },

    async updateTire(tireId: string, updates: Partial<Tire>): Promise<Tire | null> {
        try {
            const db = await getDB()
            const existingTire = await db.get(STORE_NAME, tireId)

            if (!existingTire) throw new Error('Tire not found')

            const updatedTire = { ...existingTire, ...updates }
            await db.put(STORE_NAME, updatedTire)
            return updatedTire
        } catch (error) {
            console.error('Error updating tire:', error)
            return null
        }
    },

    async deleteTire(tireId: string): Promise<void> {
        try {
            const db = await getDB()
            await db.delete(STORE_NAME, tireId)
        } catch (error) {
            console.error('Error deleting tire:', error)
            throw error
        }
    },

    async getTiresByUnit(unitId: string): Promise<Tire[]> {
        try {
            const db = await getDB()
            const index = db.transaction(STORE_NAME).store.index('current_unit_id')
            return await index.getAll(unitId) as Tire[]
        } catch (error) {
            console.error('Error getting tires by unit:', error)
            return []
        }
    },

    async getTireBySerial(serialNumber: string): Promise<Tire | null> {
        try {
            const db = await getDB()
            const index = db.transaction(STORE_NAME).store.index('serial_number')
            // normalized serial search? For now exact match on index
            return await index.get(serialNumber) as Tire || null
        } catch (error) {
            console.error('Error getting tire by serial:', error)
            return null
        }
    },

    async searchTires(query: string, status?: string): Promise<Tire[]> {
        if (!query || query.length < 2) return []
        try {
            const db = await getDB()
            const tires = await db.getAll(STORE_NAME) as Tire[]
            const lowerQuery = query.trim().toLowerCase()

            return tires
                .filter(t =>
                    t.serial_number &&
                    String(t.serial_number).toLowerCase().includes(lowerQuery) &&
                    (!status || t.current_status === status)
                )
                .slice(0, 5)
        } catch (error) {
            console.error('Error searching tires:', error)
            return []
        }
    }
}
