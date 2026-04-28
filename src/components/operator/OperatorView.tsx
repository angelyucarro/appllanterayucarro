import { useState, useMemo } from 'react'
import { UnitSearchInput } from '@/components/operator/UnitSearchInput'
import { TireActionPanel } from '@/components/operator/TireActionPanel'
import { DismountForm } from '@/components/operator/DismountForm'
import { MountForm } from '@/components/operator/MountForm'
import { CalibrationForm } from '@/components/operator/CalibrationForm'
import { RepairForm } from '@/components/operator/RepairForm'
import { EnllantadoForm } from '@/components/operator/EnllantadoForm'
import { TruckVisualizer } from '@/components/truck/TruckVisualizer'
import {
    saveDismountRecord,
    saveMountRecord,
    saveCalibrationRecord,
    saveRepairRecord,
    saveEnllantadoRecord,
    exportMovimientosDiarios,
    getTotalMovementsCount
} from '@/services/operatorService'
import type { OperatorAction, DismountRecord, MountRecord, CalibrationRecord, RepairRecord, EnllantadoRecord } from '@/types/operatorTypes'
import { Download, FileSpreadsheet, ArrowLeft, CheckCircle, Package } from 'lucide-react'

// Helper function moved outside component
function getArticulationFromPosition(position: string): { articulation: string; suffix: string } {
    const pos = parseInt(position, 10)

    // Tractor: posiciones 1-10
    if (pos >= 1 && pos <= 10) {
        return { articulation: 'Tractor', suffix: '' }
    }
    // Tonel 1: posiciones 11-18 y refacción 35
    if ((pos >= 11 && pos <= 18) || pos === 35) {
        return { articulation: 'Tonel 1', suffix: 'T1' }
    }
    // Dolly: posiciones 19-26
    if (pos >= 19 && pos <= 26) {
        return { articulation: 'Dolly', suffix: 'D' }
    }
    // Tonel 2: posiciones 27-34 y refacción 36
    if ((pos >= 27 && pos <= 34) || pos === 36) {
        return { articulation: 'Tonel 2', suffix: 'T2' }
    }

    // Default: Tractor
    return { articulation: 'Tractor', suffix: '' }
}

interface OperatorViewProps {
    title?: string
    showExportButton?: boolean
}

export function OperatorView({
    title = "🔧 Módulo Operador",
    showExportButton = true
}: OperatorViewProps) {
    const [baseEconomicNumber, setBaseEconomicNumber] = useState<string | null>(null)
    const [selectedPosition, setSelectedPosition] = useState<string | null>(null)
    const [currentAction, setCurrentAction] = useState<OperatorAction | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const [showEnllantadoForm, setShowEnllantadoForm] = useState(false)

    // Calcula la articulación y número económico completo basado en la posición seleccionada
    const { fullEconomicNumber, articulation, suffix } = useMemo(() => {
        if (!baseEconomicNumber) {
            return { fullEconomicNumber: '', articulation: 'Tractor', suffix: '' }
        }
        if (!selectedPosition) {
            return { fullEconomicNumber: baseEconomicNumber, articulation: 'Tractor', suffix: '' }
        }

        const { articulation, suffix } = getArticulationFromPosition(selectedPosition)
        const fullEconomicNumber = baseEconomicNumber + suffix

        return { fullEconomicNumber, articulation, suffix }
    }, [baseEconomicNumber, selectedPosition])

    // Para este ejemplo, simulamos que todas las posiciones tienen llanta
    const hasTireAtPosition = (_position: string): boolean => {
        return true
    }

    const handleUnitSelected = (economicNumber: string) => {
        setBaseEconomicNumber(economicNumber)
        setSelectedPosition(null)
        setCurrentAction(null)
    }

    const handleTireClick = (position: string) => {
        setSelectedPosition(position)
        setCurrentAction(null)
    }

    const handleActionSelect = (action: OperatorAction) => {
        setCurrentAction(action)
    }

    const handleDismountSubmit = (data: DismountRecord) => {
        saveDismountRecord(data)
        // Flujo automático: Después de desmontaje → abrir montaje en la misma posición
        // Lógica: No puede haber llantas vacías en la unidad
        setCurrentAction('mount')
        showSuccess('Desmontaje registrado. Ahora registra el montaje en esta posición.')
    }

    const handleMountSubmit = (data: MountRecord) => {
        saveMountRecord(data)
        setCurrentAction(null)
        setSelectedPosition(null)
        showSuccess('Montaje registrado exitosamente')
    }

    const handleCalibrationSubmit = (data: CalibrationRecord) => {
        saveCalibrationRecord(data)
        setCurrentAction(null)
        setSelectedPosition(null)
        showSuccess('Calibración registrada exitosamente')
    }

    const handleRepairSubmit = (data: RepairRecord) => {
        saveRepairRecord(data)
        setCurrentAction(null)
        setSelectedPosition(null)
        showSuccess('Reparación registrada exitosamente')
    }

    const handleEnllantadoSubmit = (data: EnllantadoRecord) => {
        saveEnllantadoRecord(data)
        setShowEnllantadoForm(false)
        showSuccess(`Enllantado registrado: ${data.llantas.length} llantas en ${data.alcance}`)
    }

    const showSuccess = (message: string) => {
        setSuccessMessage(message)
        setTimeout(() => setSuccessMessage(null), 3000)
    }

    const handleReset = () => {
        setBaseEconomicNumber(null)
        setSelectedPosition(null)
        setCurrentAction(null)
    }

    const totalMovements = getTotalMovementsCount()

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-indigo-600 text-white p-4 shadow-lg">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <h1 className="text-xl font-bold">{title}</h1>
                    <div className="flex gap-2">
                        {/* Botón Enllantado */}
                        <button
                            onClick={() => setShowEnllantadoForm(true)}
                            disabled={!baseEconomicNumber}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-500 rounded-lg text-sm font-medium hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                            title="Enllantado Masivo"
                        >
                            <Package size={18} />
                            Enllantado
                        </button>
                        {/* Botón Exportar */}
                        {showExportButton && (
                            <button
                                onClick={exportMovimientosDiarios}
                                disabled={totalMovements === 0}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 rounded-lg text-sm font-medium hover:bg-emerald-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                                title="Exportar Movimientos Diarios"
                            >
                                <Download size={18} />
                                Movimientos Diarios ({totalMovements})
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Success Toast */}
            {successMessage && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-bounce">
                    <CheckCircle size={20} />
                    {successMessage}
                </div>
            )}

            <main className="max-w-4xl mx-auto p-4 space-y-6">
                {/* Paso 1: Buscar Unidad */}
                {!baseEconomicNumber ? (
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">
                            Paso 1: Ingresa el número económico de la unidad
                        </h2>
                        <UnitSearchInput onUnitSelected={handleUnitSelected} />
                    </div>
                ) : (
                    <>
                        {/* Info de unidad seleccionada - con reclasificación automática */}
                        <div className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Unidad</p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-2xl font-bold text-indigo-600 font-mono">
                                        {fullEconomicNumber}
                                    </span>
                                    <span className="text-gray-500 text-sm">
                                        ({articulation})
                                    </span>
                                </div>
                                {suffix && selectedPosition && (
                                    <p className="text-xs text-green-600 mt-1">
                                        ↳ Reclasificado automáticamente por posición {selectedPosition}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={handleReset}
                                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                <ArrowLeft size={20} />
                                Cambiar unidad
                            </button>
                        </div>

                        {/* Paso 2: Diagrama de posiciones */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                Paso 2: Selecciona la posición de la llanta
                            </h2>
                            <TruckVisualizer
                                onTireClick={handleTireClick}
                                selectedPosition={selectedPosition}
                            />
                        </div>

                        {/* Paso 3: Panel de acciones */}
                        {selectedPosition && (
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                    Paso 3: Selecciona la acción a realizar
                                </h2>
                                <TireActionPanel
                                    position={selectedPosition}
                                    hasTire={hasTireAtPosition(selectedPosition)}
                                    onActionSelect={handleActionSelect}
                                />
                            </div>
                        )}
                    </>
                )}

                {/* Info de exportación */}
                {showExportButton && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                        <FileSpreadsheet className="text-blue-500 flex-shrink-0" size={24} />
                        <div className="text-sm text-blue-700">
                            <p className="font-medium">Exportación de datos</p>
                            <p>Todos los movimientos (desmontajes, montajes, calibraciones, reparaciones) se exportan en un solo archivo <strong>"Movimientos Diarios.xlsx"</strong> con una columna "Evento" que identifica cada tipo de acción.</p>
                        </div>
                    </div>
                )}
            </main>

            {/* Modales de formularios */}
            {currentAction === 'dismount' && baseEconomicNumber && selectedPosition && (
                <DismountForm
                    unidad={fullEconomicNumber}
                    articulacion={articulation}
                    posicion={selectedPosition}
                    onSubmit={handleDismountSubmit}
                    onCancel={() => setCurrentAction(null)}
                />
            )}

            {currentAction === 'mount' && baseEconomicNumber && selectedPosition && (
                <MountForm
                    unidad={fullEconomicNumber}
                    articulacion={articulation}
                    posicion={selectedPosition}
                    onSubmit={handleMountSubmit}
                    onCancel={() => setCurrentAction(null)}
                />
            )}

            {currentAction === 'calibration' && baseEconomicNumber && (
                <CalibrationForm
                    unidad={fullEconomicNumber}
                    posicion={selectedPosition || undefined}
                    articulacion={articulation}
                    onSubmit={handleCalibrationSubmit}
                    onCancel={() => setCurrentAction(null)}
                />
            )}

            {currentAction === 'repair' && baseEconomicNumber && selectedPosition && (
                <RepairForm
                    unidad={fullEconomicNumber}
                    articulacion={articulation}
                    posicion={selectedPosition}
                    onSubmit={handleRepairSubmit}
                    onCancel={() => setCurrentAction(null)}
                />
            )}

            {/* Enllantado Form */}
            {showEnllantadoForm && baseEconomicNumber && (
                <EnllantadoForm
                    unidad={baseEconomicNumber}
                    onSubmit={handleEnllantadoSubmit}
                    onCancel={() => setShowEnllantadoForm(false)}
                />
            )}
        </div>
    )
}
