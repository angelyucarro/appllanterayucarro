import { useState, useEffect } from 'react'
import { Package, X, Check } from 'lucide-react'
import type { EnllantadoScope, EnllantadoRecord, EnllantadoTireData } from '@/types/operatorTypes'
import { ENLLANTADO_SCOPES } from '@/types/operatorTypes'
import { getMarcas, getDisenosByMarca } from '@/services/catalogService'
import { validateFolio, validateDOT, validateMilimetraje } from '@/utils/tireValidations'

interface EnllantadoFormProps {
    unidad: string
    onSubmit: (data: EnllantadoRecord) => void
    onCancel: () => void
}

// Mapeo de alcances a posiciones
function getPositionsForScope(scope: EnllantadoScope): string[] {
    switch (scope) {
        case 'Eje Delantero':
            return ['1', '2']
        case 'Tracción':
            return ['3', '4', '5', '6', '7', '8', '9', '10']
        case 'Tonel 1':
            return ['11', '12', '13', '14', '15', '16', '17', '18']
        case 'Dolly':
            return ['19', '20', '21', '22', '23', '24', '25', '26']
        case 'Tonel 2':
            return ['27', '28', '29', '30', '31', '32', '33', '34']
        case 'Full':
            return Array.from({ length: 34 }, (_, i) => String(i + 1))
        default:
            return []
    }
}

export function EnllantadoForm({ unidad, onSubmit, onCancel }: EnllantadoFormProps) {
    // Paso 1: Selección de alcance
    const [alcance, setAlcance] = useState<EnllantadoScope | null>(null)

    // Datos comunes para todas las llantas
    const [marca, setMarca] = useState('')
    const [modelo, setModelo] = useState('')
    const [dot, setDot] = useState('')
    const [milimetraje, setMilimetraje] = useState('')

    // Folio base para auto-generación
    const [folioBase, setFolioBase] = useState('')

    // Catálogo
    const [marcasList, setMarcasList] = useState<string[]>([])
    const [disenosList, setDisenosList] = useState<string[]>([])
    const [loadingCatalog, setLoadingCatalog] = useState(true)

    const [errors, setErrors] = useState<Record<string, string>>({})

    // Cargar marcas al inicio
    useEffect(() => {
        getMarcas().then(marcas => {
            setMarcasList(marcas)
            setLoadingCatalog(false)
        })
    }, [])

    // Cargar diseños cuando cambia la marca
    useEffect(() => {
        if (marca) {
            getDisenosByMarca(marca).then(setDisenosList)
        } else {
            setDisenosList([])
        }
        setModelo('')
    }, [marca])

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {}

        if (!alcance) {
            newErrors.alcance = 'Selecciona un alcance'
        }

        // Validar folio base
        const folioResult = validateFolio(folioBase, true)
        if (!folioResult.valid) {
            newErrors.folioBase = folioResult.error!
        }

        // Validar DOT
        const dotResult = validateDOT(dot)
        if (!dotResult.valid) {
            newErrors.dot = dotResult.error!
        }

        // Validar marca y modelo
        if (!marca) newErrors.marca = 'Marca requerida'
        if (!modelo) newErrors.modelo = 'Diseño requerido'

        // Validar milimetraje
        const milResult = validateMilimetraje(milimetraje, 'Tracción') // Asumimos tracción como default
        if (!milResult.valid) {
            newErrors.milimetraje = milResult.error!
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!validate() || !alcance) return

        const positions = getPositionsForScope(alcance)
        const baseFolio = parseInt(folioBase, 10)

        // Generar datos para cada llanta
        const llantas: EnllantadoTireData[] = positions.map((pos, index) => ({
            posicion: pos,
            folio: String(baseFolio + index).padStart(folioBase.length, '0'),
            dot: dot.trim(),
            marca,
            modelo,
            milimetraje: Number(milimetraje)
        }))

        const record: EnllantadoRecord = {
            fecha: new Date(),
            unidad,
            alcance,
            llantas,
            usuario: 'Operador'
        }

        onSubmit(record)
    }

    const positionCount = alcance ? getPositionsForScope(alcance).length : 0

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-indigo-600 text-white px-6 py-4 flex items-center justify-between rounded-t-xl">
                    <div className="flex items-center gap-2">
                        <Package size={24} />
                        <h2 className="text-xl font-bold">Enllantado Masivo</h2>
                    </div>
                    <button onClick={onCancel} className="p-1 hover:bg-indigo-700 rounded">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Info de unidad */}
                    <div className="bg-gray-100 rounded-lg p-3 text-sm">
                        <p><strong>Unidad:</strong> {unidad}</p>
                    </div>

                    {/* Paso 1: Selección de Alcance */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Alcance de Enllantado <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {ENLLANTADO_SCOPES.map((scope) => {
                                const count = getPositionsForScope(scope).length
                                return (
                                    <button
                                        key={scope}
                                        type="button"
                                        onClick={() => setAlcance(scope)}
                                        className={`p-4 rounded-lg border-2 text-left transition-colors ${alcance === scope
                                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                                : 'border-gray-200 hover:border-indigo-300'
                                            }`}
                                    >
                                        <div className="font-medium">{scope}</div>
                                        <div className="text-sm text-gray-500">{count} llantas</div>
                                    </button>
                                )
                            })}
                        </div>
                        {errors.alcance && <p className="text-red-500 text-sm mt-1">{errors.alcance}</p>}
                    </div>

                    {/* Paso 2: Datos comunes (solo si hay alcance seleccionado) */}
                    {alcance && (
                        <>
                            <div className="border-t pt-6">
                                <h3 className="text-lg font-semibold mb-4">
                                    Datos Comunes ({positionCount} llantas)
                                </h3>
                                <p className="text-sm text-gray-600 mb-4">
                                    Los siguientes datos se aplicarán a todas las llantas. Los folios se generarán automáticamente de forma secuencial.
                                </p>

                                {/* Folio Base */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Folio Base <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={folioBase}
                                        onChange={(e) => setFolioBase(e.target.value.toUpperCase())}
                                        className={`w-full px-3 py-2 border rounded-lg ${errors.folioBase ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Ej: 2601001"
                                        maxLength={7}
                                    />
                                    {errors.folioBase && <p className="text-red-500 text-xs mt-1">{errors.folioBase}</p>}
                                    <p className="text-gray-400 text-xs mt-1">
                                        Se generarán folios: {folioBase || '?'}, {folioBase ? String(parseInt(folioBase) + 1) : '?'}, ...
                                    </p>
                                </div>

                                {/* DOT, Marca, Modelo, Milimetraje */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            DOT <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={dot}
                                            onChange={(e) => setDot(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                            className={`w-full px-3 py-2 border rounded-lg ${errors.dot ? 'border-red-500' : 'border-gray-300'}`}
                                            placeholder="Ej: 2024"
                                            maxLength={4}
                                        />
                                        {errors.dot && <p className="text-red-500 text-xs mt-1">{errors.dot}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Milimetraje <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            value={milimetraje}
                                            onChange={(e) => setMilimetraje(e.target.value)}
                                            className={`w-full px-3 py-2 border rounded-lg ${errors.milimetraje ? 'border-red-500' : 'border-gray-300'}`}
                                            placeholder="Máx: 25mm"
                                            step="1"
                                            min="0"
                                            max="25"
                                        />
                                        {errors.milimetraje && <p className="text-red-500 text-xs mt-1">{errors.milimetraje}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Marca <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={marca}
                                            onChange={(e) => setMarca(e.target.value)}
                                            disabled={loadingCatalog}
                                            className={`w-full px-3 py-2 border rounded-lg ${errors.marca ? 'border-red-500' : 'border-gray-300'}`}
                                        >
                                            <option value="">-- Seleccionar --</option>
                                            {marcasList.map(m => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                        {errors.marca && <p className="text-red-500 text-xs mt-1">{errors.marca}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Diseño <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={modelo}
                                            onChange={(e) => setModelo(e.target.value)}
                                            disabled={!marca || disenosList.length === 0}
                                            className={`w-full px-3 py-2 border rounded-lg ${errors.modelo ? 'border-red-500' : 'border-gray-300'}`}
                                        >
                                            <option value="">-- {marca ? 'Seleccionar' : 'Primero selecciona marca'} --</option>
                                            {disenosList.map(d => (
                                                <option key={d} value={d}>{d}</option>
                                            ))}
                                        </select>
                                        {errors.modelo && <p className="text-red-500 text-xs mt-1">{errors.modelo}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Preview de llantas */}
                            <div className="bg-indigo-50 rounded-lg p-4">
                                <h4 className="font-medium text-indigo-900 mb-2">Vista Previa</h4>
                                <p className="text-sm text-indigo-700">
                                    Se registrarán <strong>{positionCount} llantas</strong> en las posiciones:{' '}
                                    <span className="font-mono">{getPositionsForScope(alcance).join(', ')}</span>
                                </p>
                            </div>
                        </>
                    )}

                    {/* Botones */}
                    <div className="flex gap-3 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={!alcance}
                            className="flex-1 py-3 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <Check size={20} />
                            Registrar {positionCount > 0 && `(${positionCount})`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
