/**
 * Validaciones específicas para campos de llantas
 */

// Tipos de llanta y sus milimetrajes máximos
export const MILIMETRAJE_MAXIMO: Record<string, number> = {
    'TRACCION': 25,
    'TODA POSICION': 16,
    'ARRASTRE': 16  // Default para arrastre
}

/**
 * Valida el formato del folio
 * Reglas:
 * - Solo números: 4-7 dígitos
 * - O: R + números (ej: R01, R120) = llanta refacción
 * 
 * Reglas adicionales para llanta NUEVA (si se pasa isNewTire=true):
 * - Folios de 7 dígitos deben coincidir con Año/Mes actual (YYMM)
 * - Folios antiguos (empiezan con 1, 4-5 dígitos) son permitidos
 */
export function validateFolio(folio: string, isNewTire: boolean = false): { valid: boolean; error?: string } {
    const trimmed = folio.trim().toUpperCase()

    if (!trimmed) {
        return { valid: false, error: 'Folio requerido' }
    }

    // Patrón: R seguido de 1-6 dígitos (R + hasta 6 números = max 7 caracteres)
    const refaccionPattern = /^R\d{1,6}$/

    // Patrón: Solo números, 4-7 dígitos
    const numericoPattern = /^\d{4,7}$/

    // 1. Validar formato básico
    if (refaccionPattern.test(trimmed)) {
        return { valid: true }
    }

    if (!numericoPattern.test(trimmed)) {
        return {
            valid: false,
            error: 'Folio: 4-7 dígitos numéricos, o R + números'
        }
    }

    // 2. Validar folios de 7 dígitos (formato YYMM) - SIEMPRE, para cualquier tipo de llanta
    if (trimmed.length === 7) {
        const now = new Date()
        const currentYear = parseInt(now.getFullYear().toString().slice(-2), 10) // 26
        const currentMonth = now.getMonth() + 1 // 2 (Feb)

        const folioYear = parseInt(trimmed.substring(0, 2), 10)
        const folioMonth = parseInt(trimmed.substring(2, 4), 10)

        // Validar que el mes sea válido (01-12)
        if (folioMonth < 1 || folioMonth > 12) {
            return {
                valid: false,
                error: 'Folio: Mes inválido (01-12)'
            }
        }

        // Rechazar fechas futuras
        if (folioYear > currentYear || (folioYear === currentYear && folioMonth > currentMonth)) {
            return {
                valid: false,
                error: `Folio: No se permiten fechas futuras (actual: ${currentYear.toString().padStart(2, '0')}${currentMonth.toString().padStart(2, '0')})`
            }
        }
    }

    // 3. Validaciones específicas para llanta NUEVA
    if (isNewTire) {
        // Permitir folios antiguos: 4 o 5 dígitos que empiezan con 1
        const oldFolioPattern = /^1\d{3,4}$/
        if (oldFolioPattern.test(trimmed)) {
            return { valid: true }
        }
        // Los folios de 7 dígitos ya fueron validados arriba
    }

    return { valid: true }
}

/**
 * Valida el formato del DOT
 * Reglas: Exactamente 4 dígitos numéricos
 */
export function validateDOT(dot: string): { valid: boolean; error?: string } {
    const trimmed = dot.trim()

    if (!trimmed) {
        return { valid: false, error: 'DOT requerido' }
    }

    const dotPattern = /^\d{4}$/

    if (!dotPattern.test(trimmed)) {
        return { valid: false, error: 'DOT: Exactamente 4 dígitos numéricos' }
    }

    // Validar semana (01-52) y año (17-Actual)
    const week = parseInt(trimmed.substring(0, 2), 10)
    const year = parseInt(trimmed.substring(2, 4), 10)
    const currentYear = Number(new Date().getFullYear().toString().slice(-2))

    if (week < 1 || week > 52) {
        return { valid: false, error: 'DOT: Semana inválida (01-52)' }
    }

    if (year < 17 || year > currentYear) {
        return { valid: false, error: `DOT: Año inválido (17-${currentYear})` }
    }

    return { valid: true }
}

/**
 * Valida el milimetraje según el tipo de llanta
 * Reglas:
 * - Tracción: máximo 25 mm
 * - Toda Posición: máximo 16 mm
 * - Solo valores enteros
 */
export function validateMilimetraje(
    milimetraje: string,
    tipoLlanta?: string
): { valid: boolean; error?: string; maxValue?: number } {
    const trimmed = milimetraje.trim()

    if (!trimmed) {
        return { valid: false, error: 'Milimetraje requerido' }
    }

    const value = Number(trimmed)

    if (isNaN(value) || value < 0) {
        return { valid: false, error: 'Milimetraje inválido' }
    }

    if (!Number.isInteger(value)) {
        return { valid: false, error: 'Solo valores enteros' }
    }

    // Validar máximo según tipo
    if (tipoLlanta) {
        const tipoUpper = tipoLlanta.toUpperCase()
        const maxValue = MILIMETRAJE_MAXIMO[tipoUpper] || 25 // Default 25mm

        if (value > maxValue) {
            return {
                valid: false,
                error: `Máximo ${maxValue}mm para ${tipoLlanta}`,
                maxValue
            }
        }
    }

    return { valid: true }
}

/**
 * Obtiene el milimetraje máximo para un tipo de llanta
 */
export function getMaxMilimetraje(tipoLlanta: string): number {
    const tipoUpper = tipoLlanta.toUpperCase()
    return MILIMETRAJE_MAXIMO[tipoUpper] || 25
}
