import { unitService } from './unitService'

// Cache para el catálogo de vehículos
let vehicleCatalog: string[] | null = null

export function resetVehicleCatalog() {
    vehicleCatalog = null
}

/**
 * Carga el catálogo de vehículos desde la base de datos (unitService)
 * Extrae los números económicos de las unidades activas
 */
export async function loadVehicleCatalog(forceRefresh = false): Promise<string[]> {
    if (vehicleCatalog && !forceRefresh) return vehicleCatalog

    try {
        const units = await unitService.getUnits()

        // Extraer números económicos y normalizar
        vehicleCatalog = units
            .map(unit => normalizeVehicleNumber(unit.economic_number))
            .filter(Boolean)

        console.log(`[VehicleService] Catálogo cargado: ${vehicleCatalog.length} vehículos desde DB`)
        return vehicleCatalog
    } catch (error) {
        console.error('[VehicleService] Error cargando catálogo:', error)
        return []
    }
}

/**
 * Normaliza un número económico (mayúsculas, sin espacios)
 */
export function normalizeVehicleNumber(input: string): string {
    return input
        .toUpperCase()
        .replace(/\s+/g, '')
        .replace(/-/g, '')
}

/**
 * Extrae el número base de una unidad (sin sufijos T1, T2, D)
 * Ej: "CA45T1" -> "CA45", "CR09D" -> "CR09"
 */
export function extractBaseNumber(fullNumber: string): string {
    const normalized = normalizeVehicleNumber(fullNumber)
    // Remover sufijos comunes: T1, T2, D (al final)
    return normalized.replace(/(T[12]|D)$/, '')
}

/**
 * Valida si un número económico existe en el catálogo
 * Busca tanto el número exacto como variantes con sufijos
 */
export async function validateVehicleNumber(input: string): Promise<{
    isValid: boolean
    matches: string[]
    baseNumber: string
}> {
    const catalog = await loadVehicleCatalog()
    const normalized = normalizeVehicleNumber(input)
    const baseNumber = extractBaseNumber(normalized)

    // Buscar coincidencias exactas o que empiecen con el número base
    const matches = catalog.filter(num => {
        const numBase = extractBaseNumber(num)
        return num === normalized ||
            numBase === baseNumber ||
            num.startsWith(baseNumber)
    })

    return {
        isValid: matches.length > 0,
        matches,
        baseNumber
    }
}

/**
 * Verifica si una unidad es de tipo Tractor
 * Los tractores no tienen sufijo o tienen sufijos numéricos
 */
export function isTractorUnit(vehicleNumber: string): boolean {
    const normalized = normalizeVehicleNumber(vehicleNumber)
    // Tractores no terminan en T1, T2, D
    return !/(T[12]|D)$/.test(normalized)
}

/**
 * Obtiene todas las articulaciones relacionadas a una unidad base
 */
export async function getRelatedArticulations(baseNumber: string): Promise<string[]> {
    const catalog = await loadVehicleCatalog()
    const normalizedBase = extractBaseNumber(normalizeVehicleNumber(baseNumber))

    return catalog.filter(num => {
        const numBase = extractBaseNumber(num)
        return numBase === normalizedBase
    })
}

/**
 * Obtiene sugerencias de autocompletado para un número parcial
 */
export async function getAutocompleteSuggestions(partialInput: string, limit = 10): Promise<string[]> {
    const catalog = await loadVehicleCatalog()
    const normalized = normalizeVehicleNumber(partialInput)

    if (!normalized) return []

    return catalog
        .filter(num => num.startsWith(normalized) || extractBaseNumber(num).startsWith(normalized))
        .slice(0, limit)
}

/**
 * Obtiene sugerencias de autocompletado SOLO para tractores (sin sufijos T1, T2, D)
 * Esto es para el Paso 1 donde el usuario ingresa solo el número del tractor
 */
export async function getTractorSuggestions(partialInput: string, limit = 10): Promise<string[]> {
    const catalog = await loadVehicleCatalog()
    const normalized = normalizeVehicleNumber(partialInput)

    if (!normalized) return []

    // Filtrar solo tractores (sin sufijos T1, T2, D)
    const tractors = catalog.filter(num => isTractorUnit(num))

    return tractors
        .filter(num => num.startsWith(normalized))
        .slice(0, limit)
}

