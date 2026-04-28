import { getDB } from '@/services/db'
import type { Unit } from '@/types'

const STORE_NAME = 'units'

export const unitService = {
    async getUnits(companyId?: string): Promise<Unit[]> {
        try {
            const db = await getDB()
            let units = await db.getAll(STORE_NAME) as Unit[]

            if (companyId && companyId !== '00000000-0000-0000-0000-000000000000') {
                units = units.filter(unit => unit.company_id === companyId)
            }
            return units
        } catch (error) {
            console.error('Error getting units:', error)
            return []
        }
    },

    async getUnitById(unitId: string): Promise<Unit | null> {
        try {
            const db = await getDB()
            return await db.get(STORE_NAME, unitId) as Unit || null
        } catch (error) {
            console.error('Error getting unit by ID:', error)
            return null
        }
    },

    async createUnit(unit: Omit<Unit, 'unit_id' | 'created_at'>): Promise<Unit> {
        try {
            const db = await getDB()
            // Generate UUID-like ID
            const unitId = crypto.randomUUID()

            const tractor_id = unit.economic_number
            const trailer1_id = `${unit.economic_number}T1`
            const dolly_id = `${unit.economic_number}D`
            const trailer2_id = `${unit.economic_number}T2`

            const unitWithIds: Unit = {
                ...unit,
                unit_id: unitId,
                tractor_id,
                trailer1_id,
                dolly_id,
                trailer2_id,
                created_at: new Date().toISOString()
            }

            await db.put(STORE_NAME, unitWithIds)
            return unitWithIds
        } catch (error) {
            console.error('Error creating unit:', error)
            throw error
        }
    },

    async updateUnit(unitId: string, updates: Partial<Unit>): Promise<Unit | null> {
        try {
            const db = await getDB()
            const existingUnit = await db.get(STORE_NAME, unitId)

            if (!existingUnit) throw new Error('Unit not found')

            const updatedUnit = { ...existingUnit, ...updates }
            await db.put(STORE_NAME, updatedUnit)
            return updatedUnit
        } catch (error) {
            console.error('Error updating unit:', error)
            return null
        }
    },

    async deleteUnit(unitId: string): Promise<void> {
        try {
            const db = await getDB()
            await db.delete(STORE_NAME, unitId)
        } catch (error) {
            console.error('Error deleting unit:', error)
            throw error
        }
    }
}
