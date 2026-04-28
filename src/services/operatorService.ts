import * as XLSX from 'xlsx'
import type { DismountRecord, MountRecord, CalibrationRecord, RepairRecord, EnllantadoRecord } from '@/types/operatorTypes'
import { DAMAGE_CATALOG, DESTINATIONS, CALIBRATION_SCOPES, REPAIR_SUPPLIES } from '@/types/operatorTypes'
import { getTipoByMarcaDiseno } from './catalogService'
import { tireService } from './tireService'

const STORAGE_KEY_DISMOUNTS = 'operator_dismounts'
const STORAGE_KEY_MOUNTS = 'operator_mounts'
const STORAGE_KEY_CALIBRATIONS = 'operator_calibrations'
const STORAGE_KEY_REPAIRS = 'operator_repairs'
const STORAGE_KEY_ENLLANTADOS = 'operator_enllantados'

// ============ DESMONTAJE ============

export function getDismountRecords(): DismountRecord[] {
    const data = localStorage.getItem(STORAGE_KEY_DISMOUNTS)
    if (!data) return []
    try {
        return JSON.parse(data).map((r: DismountRecord) => ({
            ...r,
            fecha: new Date(r.fecha)
        }))
    } catch {
        return []
    }
}

export function saveDismountRecord(record: DismountRecord): void {
    const records = getDismountRecords()
    records.push({
        ...record,
        id: crypto.randomUUID()
    })
    localStorage.setItem(STORAGE_KEY_DISMOUNTS, JSON.stringify(records))
}

// ============ MONTAJE ============

export function getMountRecords(): MountRecord[] {
    const data = localStorage.getItem(STORAGE_KEY_MOUNTS)
    if (!data) return []
    try {
        return JSON.parse(data).map((r: MountRecord) => ({
            ...r,
            fecha: new Date(r.fecha)
        }))
    } catch {
        return []
    }
}

export function saveMountRecord(record: MountRecord): void {
    const records = getMountRecords()
    records.push({
        ...record,
        id: crypto.randomUUID()
    })
    localStorage.setItem(STORAGE_KEY_MOUNTS, JSON.stringify(records))
}

// ============ CALIBRACIÓN ============

export function getCalibrationRecords(): CalibrationRecord[] {
    const data = localStorage.getItem(STORAGE_KEY_CALIBRATIONS)
    if (!data) return []
    try {
        return JSON.parse(data).map((r: CalibrationRecord) => ({
            ...r,
            fecha: new Date(r.fecha)
        }))
    } catch {
        return []
    }
}

export function saveCalibrationRecord(record: CalibrationRecord): void {
    const records = getCalibrationRecords()
    records.push({
        ...record,
        id: crypto.randomUUID()
    })
    localStorage.setItem(STORAGE_KEY_CALIBRATIONS, JSON.stringify(records))
}

// ============ REPARACIÓN ============

export function getRepairRecords(): RepairRecord[] {
    const data = localStorage.getItem(STORAGE_KEY_REPAIRS)
    if (!data) return []
    try {
        return JSON.parse(data).map((r: RepairRecord) => ({
            ...r,
            fecha: new Date(r.fecha)
        }))
    } catch {
        return []
    }
}

export function saveRepairRecord(record: RepairRecord): void {
    const records = getRepairRecords()
    records.push({
        ...record,
        id: crypto.randomUUID()
    })
    localStorage.setItem(STORAGE_KEY_REPAIRS, JSON.stringify(records))
}

// ============ CONTADORES ============

export function getTotalMovementsCount(): number {
    return getDismountRecords().length +
        getMountRecords().length +
        getCalibrationRecords().length +
        getRepairRecords().length
}

// ============ EXPORTACIÓN UNIFICADA A EXCEL ============

interface MovementRow {
    Evento: string
    Fecha: string
    Unidad: string
    Articulacion: string
    Posicion: string
    'Folio ': string
    DOT: string
    Marca: string
    Modelo: string
    Tipo: string  // Calculado de Marca + Modelo
    Milimetraje: number | string
    'Daño 1': string
    'Daño 2': string
    Destino: string
    Insumos: string
    Observaciones: string
    Usuario: string
}

/**
 * Exporta todos los movimientos (desmontajes, montajes, calibraciones, reparaciones)
 * en un solo archivo "Movimientos Diarios.xlsx" con una columna "Evento"
 */
export async function exportMovimientosDiarios(): Promise<void> {
    const allMovements: MovementRow[] = []

    // Desmontajes
    for (const r of getDismountRecords()) {
        const tipo = await getTipoByMarcaDiseno(r.marca || '', r.modelo || '')
        allMovements.push({
            Evento: 'Desmontaje',
            Fecha: r.fecha.toLocaleDateString('es-MX'),
            Unidad: r.unidad,
            Articulacion: r.articulacion,
            Posicion: r.posicion,
            'Folio ': r.folio,
            DOT: r.dot,
            Marca: r.marca || '',
            Modelo: r.modelo || '',
            Tipo: tipo,
            Milimetraje: r.milimetraje,
            'Daño 1': r.dano1,
            'Daño 2': r.dano2 || '',
            Destino: r.destino,
            Insumos: '',
            Observaciones: '',
            Usuario: r.usuario
        })
    }

    // Montajes
    for (const r of getMountRecords()) {
        const tipoObs = r.tipoLlanta === 'Nueva'
            ? (r.alcanceMontaje === 'Remolque Completo' ? 'Llanta Nueva (Remolque Completo)' : 'Llanta Nueva')
            : `Llanta ${r.tipoLlanta}`
        const tipo = await getTipoByMarcaDiseno(r.marca || '', r.modelo || '')

        allMovements.push({
            Evento: 'Montaje',
            Fecha: r.fecha.toLocaleDateString('es-MX'),
            Unidad: r.unidad,
            Articulacion: r.articulacion,
            Posicion: r.posicion,
            'Folio ': r.folio || '',
            DOT: r.dot || '',
            Marca: r.marca || '',
            Modelo: r.modelo || '',
            Tipo: tipo,
            Milimetraje: r.milimetraje || '',
            'Daño 1': '',
            'Daño 2': '',
            Destino: '',
            Insumos: '',
            Observaciones: tipoObs,
            Usuario: r.usuario || ''
        })
    }

    // Calibraciones
    for (const r of getCalibrationRecords()) {
        allMovements.push({
            Evento: 'Calibracion',
            Fecha: r.fecha.toLocaleDateString('es-MX'),
            Unidad: r.unidad,
            Articulacion: r.articulacion || 'Tractor',
            Posicion: r.posicion || 'N/A',
            'Folio ': '',
            DOT: '',
            Marca: '',
            Modelo: '',
            Tipo: '',
            Milimetraje: '',
            'Daño 1': '',
            'Daño 2': '',
            Destino: '',
            Insumos: '',
            Observaciones: `Alcance: ${r.alcance}`,
            Usuario: r.usuario
        })
    }

    // Reparaciones
    for (const r of getRepairRecords()) {
        // Usar marca/modelo del registro, o intentar buscar por folio en inventario
        let marca = r.marca || ''
        let modelo = r.modelo || ''

        if (!marca && r.folio) {
            try {
                const tires = await tireService.searchTires(r.folio)
                const match = tires.find(t => String(t.serial_number) === r.folio)
                if (match) {
                    marca = match.brand || ''
                    modelo = match.model || ''
                }
            } catch { /* silenciar - datos no críticos */ }
        }

        const tipo = (marca && modelo) ? await getTipoByMarcaDiseno(marca, modelo) : ''

        allMovements.push({
            Evento: 'Reparacion',
            Fecha: r.fecha.toLocaleDateString('es-MX'),
            Unidad: r.unidad,
            Articulacion: r.articulacion,
            Posicion: r.posicion,
            'Folio ': r.folio,
            DOT: '',
            Marca: marca,
            Modelo: modelo,
            Tipo: tipo,
            Milimetraje: '',
            'Daño 1': '',
            'Daño 2': '',
            Destino: '',
            Insumos: r.insumos.join(', '),
            Observaciones: r.observaciones || '',
            Usuario: r.usuario
        })
    }

    // Ordenar por fecha (más reciente primero)
    allMovements.sort((a, b) => {
        const dateA = new Date(a.Fecha.split('/').reverse().join('-'))
        const dateB = new Date(b.Fecha.split('/').reverse().join('-'))
        return dateB.getTime() - dateA.getTime()
    })

    // Crear hoja principal "Movimientos"
    const wsMovimientos = XLSX.utils.json_to_sheet(allMovements)

    // Crear hoja "Opciones" con los catálogos
    const opcionesData = []
    const maxRows = Math.max(
        DAMAGE_CATALOG.length,
        DESTINATIONS.length,
        CALIBRATION_SCOPES.length,
        REPAIR_SUPPLIES.length,
        4 // Eventos
    )

    const eventos = ['Calibracion', 'Desmontaje', 'Montaje', 'Reparacion']

    for (let i = 0; i < maxRows; i++) {
        opcionesData.push({
            '#': i + 1,
            'Causas': DAMAGE_CATALOG[i] || '',
            '': '',
            'Destino': DESTINATIONS[i] || '',
            ' ': '',
            'Evento': eventos[i] || '',
            '  ': '',
            'Insumos': REPAIR_SUPPLIES[i] || '',
            '   ': '',
            'Alcance Calibración': CALIBRATION_SCOPES[i] || ''
        })
    }

    const wsOpciones = XLSX.utils.json_to_sheet(opcionesData)

    // Crear libro
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, wsMovimientos, 'Movimientos')
    XLSX.utils.book_append_sheet(wb, wsOpciones, 'Opciones')

    // Exportar usando XLSX.writeFile (maneja nombre y extensión correctamente en todos los navegadores)
    const fileName = `Movimientos_Diarios_${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(wb, fileName)
}

// Funciones legacy (mantenidas para compatibilidad)
export function exportDismountsToExcel(): void {
    exportMovimientosDiarios()
}

export function exportMountsToExcel(): void {
    exportMovimientosDiarios()
}

// Limpiar todos los registros
export function clearAllRecords(): void {
    localStorage.removeItem(STORAGE_KEY_DISMOUNTS)
    localStorage.removeItem(STORAGE_KEY_MOUNTS)
    localStorage.removeItem(STORAGE_KEY_CALIBRATIONS)
    localStorage.removeItem(STORAGE_KEY_REPAIRS)
    localStorage.removeItem(STORAGE_KEY_ENLLANTADOS)
}

// ============ ENLLANTADO (Montaje Masivo) ============

export function getEnllantadoRecords(): EnllantadoRecord[] {
    const data = localStorage.getItem(STORAGE_KEY_ENLLANTADOS)
    if (!data) return []
    try {
        return JSON.parse(data).map((r: EnllantadoRecord) => ({
            ...r,
            fecha: new Date(r.fecha)
        }))
    } catch {
        return []
    }
}

export function saveEnllantadoRecord(record: EnllantadoRecord): void {
    const records = getEnllantadoRecords()
    records.push({
        ...record,
        id: crypto.randomUUID()
    })
    localStorage.setItem(STORAGE_KEY_ENLLANTADOS, JSON.stringify(records))
}
