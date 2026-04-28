import { unitService } from '@/services/unitService'
import { tireService } from '@/services/tireService'
import * as XLSX from 'xlsx'
import { normalizeVehicleNumber } from '@/services/vehicleService'

export async function seedUnitsFromExcel() {
    try {
        const units = await unitService.getUnits()
        if (units.length > 0) return // Already seeded

        console.log('[SeedService] Seeding units from Excel...')
        const response = await fetch('/Vehiculos.xlsx')
        const arrayBuffer = await response.arrayBuffer()
        const wb = XLSX.read(arrayBuffer, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws)

        let count = 0
        for (const row of data) {
            const rawEco = String(row['VehicleRegistrationNumber'] || '').trim()
            if (!rawEco) continue

            const eco = normalizeVehicleNumber(rawEco)

            // Skip duplicates (should be handled by unique constraint or check)
            // But we check existence via getUnits (which is getAll).
            // Since getAll returns [], we just insert.

            // Map row to Unit
            await unitService.createUnit({
                economic_number: eco,
                company_id: '00000000-0000-0000-0000-000000000000',
                status: 'active',
                current_odometer: 0,
                brand: String(row['Brand'] || ''),
                model: String(row['Model'] || ''),
                year: Number(row['ModelYear']) || undefined,
                vin: String(row['VIN'] || ''),
                license_plate_tractor: String(row['Plates'] || ''),
                // Other fields if available
                tractor_id: '', // Will be set by createUnit
                trailer1_id: '',
                dolly_id: '',
                trailer2_id: ''
            })
            count++
        }
        console.log(`[SeedService] Seeded ${count} units.`)
        return count
    } catch (error) {
        console.error('[SeedService] Error seeding units:', error)
        throw error
    }
}

export async function seedTiresFromExcel() {
    try {
        const tires = await tireService.getTires()
        if (tires.length > 0) return // Already seeded

        console.log('[SeedService] Seeding tires from Excel...')
        const response = await fetch('/Inventario.xlsx')
        if (!response.ok) {
            console.error('Inventario.xlsx not found')
            return
        }
        const arrayBuffer = await response.arrayBuffer()
        const wb = XLSX.read(arrayBuffer, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws)

        let count = 0
        for (const row of data) {
            // Mapping based on user feedback:
            // Folio (A) -> Serial
            // Marca (B) -> Brand
            // Modelo (C) -> Pattern (Design)
            // DOT (G) -> DOT Code

            const serial = String(row['Folio'] || row['Matrícula del neumático'] || row['TyreSerialNumber'] || '').trim()
            if (!serial) continue

            const brand = String(row['Marca'] || row['Marca del neumático'] || row['TyreMakeName'] || '').trim()
            const model = String(row['Modelo'] || row['Dibujo del neumático'] || row['TyrePattern'] || '').trim()
            const dot = String(row['DOT'] || row['Código DOT del neumático'] || row['TyreDotCode'] || '').trim()

            // Other fields might need mapping or default
            const size = String(row['Medida'] || row['TyreSize'] || '').trim() // Guessing 'Medida' column name

            // Basic mapping
            await tireService.createTire({
                serial_number: serial, // A
                brand: brand,          // B
                model: model,          // C
                pattern: model,        // C (Using model as pattern/design)
                size: size,
                remaining_tread_depth: Number(row['TyreAverageTreadDepth']) || 0, // Keep fallback
                dot_code: dot,         // G
                purchase_price: Number(row['TyrePurchasePrice']) || 0,
                current_status: 'storage',
                total_mileage: 0,
                retreaded: false,
                retread_count: 0
            })
            count++
        }
        console.log(`[SeedService] Seeded ${count} tires.`)
        return count
    } catch (error) {
        console.error('[SeedService] Error seeding tires:', error)
        throw error
    }
}

