// Catálogo de daños para desmontaje (desde "Formato Desmontajes.xlsx" - Hoja "Causas Daño")
export const DAMAGE_CATALOG = [
    'Corte en Costado',
    'Daño de Carrocería',
    'Daño en Operación',
    'Desgaste Irregular',
    'Desgretamiento de Hombro',
    'Estallada',
    'Falla Mecánica',
    'Fatiga de Casco',
    'Fin de Vida',
    'Fractura de Casco',
    'Grieta en Costado',
    'Infiltacion por Penetracion',
    'Reparación Fuera de Límite',
    'Rodado Vacío',
    'Sedimento de Arreglo',
    'Separación de Banda',
    'Separación por Penetración',
    'Sin Banda de Rodamiento'
] as const

export type DamageType = typeof DAMAGE_CATALOG[number]

// Destinos posibles para una llanta desmontada (desde Excel)
export const DESTINATIONS = [
    'Pila Desecho',
    'Movimiento',
    'Garantia',
    'Venta'
] as const

export type DestinationType = typeof DESTINATIONS[number]

// Tipos de articulación
export const ARTICULATIONS = [
    'Tractor',
    'Dolly',
    'Remolque 1',
    'Remolque 2'
] as const

export type ArticulationType = typeof ARTICULATIONS[number]

// Registro de Desmontaje
export interface DismountRecord {
    id?: string
    fecha: Date
    unidad: string
    articulacion: string
    posicion: string
    folio: string
    dot: string
    marca?: string
    modelo?: string
    milimetraje: number
    dano1: DamageType
    dano2?: DamageType
    destino: DestinationType
    usuario: string
    fotoUrl?: string
}

// Tipos de llanta para montaje
export const TIRE_TYPES = [
    'Nueva',
    'Usada',
    'Sección'
] as const

export type TireType = typeof TIRE_TYPES[number]

// Alcance de montaje para llantas nuevas
export const MOUNT_SCOPES = [
    'Posición Específica',
    'Remolque Completo',
    'Por Eje'
] as const

export type MountScope = typeof MOUNT_SCOPES[number]

// Registro de Montaje
export interface MountRecord {
    id?: string
    fecha: Date
    unidad: string
    articulacion: string
    posicion: string
    folio?: string  // Solo requerido para posición específica
    dot?: string
    marca?: string
    modelo?: string  // También conocido como "Diseño"
    milimetraje?: number
    tipoLlanta: TireType
    alcanceMontaje?: MountScope  // Solo para llantas nuevas
    usuario?: string
}

// Estado de la unidad seleccionada
export interface SelectedUnit {
    economicNumber: string
    articulation: ArticulationType
    fullId: string // ej: "CA45D"
}

// Estado de la posición seleccionada
export interface SelectedPosition {
    position: string
    hasTire: boolean
    tireData?: {
        folio?: string
        dot?: string
        marca?: string
        modelo?: string
        milimetraje?: number
    }
}

// Acciones disponibles para el operador (definido al final del archivo con enllantado)

// Opciones de alcance para calibración
export const CALIBRATION_SCOPES = [
    'Full',           // Las 4 articulaciones (registra como Tractor)
    'Tractor',
    'Tonel 1',
    'Dolly',
    'Tonel 2',
    'Llanta Seleccionada'
] as const

export type CalibrationScope = typeof CALIBRATION_SCOPES[number]

// Insumos para reparación
export const REPAIR_SUPPLIES = [
    'Parche #10',
    'Parche #20',
    'Parche Cohete',
    'Parche Tip-Top',
    'Válvula',
    'Cambio Rin'
] as const

export type RepairSupply = typeof REPAIR_SUPPLIES[number]

// Registro de Calibración
export interface CalibrationRecord {
    id?: string
    fecha: Date
    unidad: string
    alcance: CalibrationScope
    articulacion: string  // 'Tractor' para Full, o la articulación específica
    posicion?: string // Solo si es "Llanta Específica"
    presionInicial?: number
    presionFinal: number
    usuario: string
}

// Registro de Reparación
export interface RepairRecord {
    id?: string
    fecha: Date
    unidad: string
    articulacion: string
    posicion: string
    folio: string
    marca?: string
    modelo?: string
    insumos: RepairSupply[]
    observaciones?: string
    usuario: string
}

// ===== ENLLANTADO (Montaje Masivo) =====

// Alcances de enllantado masivo
export const ENLLANTADO_SCOPES = [
    'Eje Delantero',      // Tractor: 2 llantas (posiciones 1-2)
    'Tracción',           // Tractor: 8 llantas (posiciones 3-10)
    'Tonel 1',            // 8 llantas (posiciones 11-18)
    'Dolly',              // 8 llantas (posiciones 19-26)
    'Tonel 2',            // 8 llantas (posiciones 27-34)
    'Full'                // 34 llantas (toda la unidad)
] as const

export type EnllantadoScope = typeof ENLLANTADO_SCOPES[number]

// Datos de una llanta individual para enllantado
export interface EnllantadoTireData {
    posicion: string
    folio: string
    dot: string
    marca: string
    modelo: string
    milimetraje: number
}

// Registro de Enllantado
export interface EnllantadoRecord {
    id?: string
    fecha: Date
    unidad: string
    alcance: EnllantadoScope
    llantas: EnllantadoTireData[]
    usuario: string
}

// Tipo de acción del operador (agregando enllantado)
export type OperatorAction = 'mount' | 'dismount' | 'repair' | 'calibration' | 'enllantado'
