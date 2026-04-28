import { useState, useEffect, useRef } from 'react'
import type { MountRecord, TireType } from '@/types/operatorTypes'
import { TIRE_TYPES } from '@/types/operatorTypes'
import { Package, Wrench, X, Check } from 'lucide-react'
import { getMarcas, getDisenosByMarca, getTipoByMarcaDiseno, fuzzyMatchCatalog } from '@/services/catalogService'
import { validateFolio, validateDOT, validateMilimetraje, getMaxMilimetraje } from '@/utils/tireValidations'
import { tireService } from '@/services/tireService'
import type { Tire } from '@/types'

interface MountFormProps {
    unidad: string
    articulacion: string
    posicion: string
    onSubmit: (data: MountRecord) => void
    onCancel: () => void
}

export function MountForm({ unidad, articulacion, posicion, onSubmit, onCancel }: MountFormProps) {
    // Tipo de llanta
    const [tipoLlanta, setTipoLlanta] = useState<TireType | null>(null)

    // Datos de llanta
    const [folio, setFolio] = useState('')
    const [dot, setDot] = useState('')
    const [marca, setMarca] = useState('')
    const [modelo, setModelo] = useState('')
    const [milimetraje, setMilimetraje] = useState('')

    const [errors, setErrors] = useState<Record<string, string>>({})

    // Catálogo cargado dinámicamente
    const [marcasList, setMarcasList] = useState<string[]>([])
    const [disenosList, setDisenosList] = useState<string[]>([])
    const [loadingCatalog, setLoadingCatalog] = useState(true)
    const [tipoLlantaCatalog, setTipoLlantaCatalog] = useState('')

    // Autocomplete de folio
    const [folioSuggestions, setFolioSuggestions] = useState<Tire[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const suggestionsRef = useRef<HTMLDivElement>(null)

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
        setTipoLlantaCatalog('')
    }, [marca])

    // Búsqueda de folio en inventario (debounced)
    useEffect(() => {
        if (folio.length < 2) {
            setFolioSuggestions([])
            setShowSuggestions(false)
            return
        }

        const timeoutId = setTimeout(async () => {
            setIsSearching(true)
            try {
                const results = await tireService.searchTires(folio)
                setFolioSuggestions(results)
                setShowSuggestions(true)
            } catch (error) {
                console.error('Error buscando llantas:', error)
                setFolioSuggestions([])
            } finally {
                setIsSearching(false)
            }
        }, 300)

        return () => clearTimeout(timeoutId)
    }, [folio])

    // Cerrar sugerencias al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
                setShowSuggestions(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleSelectTire = (tire: Tire) => {
        setFolio(String(tire.serial_number))
        setShowSuggestions(false)
        setFolioSuggestions([])

        // Auto-rellenar marca y diseño (fuzzy match contra catálogo)
        if (tire.brand) {
            const matchedMarca = fuzzyMatchCatalog(tire.brand, marcasList) || tire.brand
            setMarca(matchedMarca)
            getDisenosByMarca(matchedMarca).then(disenos => {
                setDisenosList(disenos)
                if (tire.model) {
                    const matchedModelo = fuzzyMatchCatalog(tire.model, disenos) || tire.model
                    setModelo(matchedModelo)
                    // Auto-detectar tipo
                    getTipoByMarcaDiseno(matchedMarca, matchedModelo).then(tipo => {
                        setTipoLlantaCatalog(tipo)
                    })
                }
            })
        }

        // Limpiar errores del folio
        setErrors(prev => {
            const { folio, ...rest } = prev
            return rest
        })
    }

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {}

        if (!tipoLlanta) {
            newErrors.tipoLlanta = 'Selecciona el tipo de llanta'
            setErrors(newErrors)
            return false
        }

        // Folio obligatorio para todos los tipos
        if (!folio.trim()) {
            newErrors.folio = 'Folio requerido'
        } else {
            const folioValidation = validateFolio(folio, tipoLlanta === 'Nueva' || tipoLlanta === 'Usada')
            if (!folioValidation.valid) {
                newErrors.folio = folioValidation.error!
            }
        }

        // DOT obligatorio para todos los tipos
        if (!dot.trim()) {
            newErrors.dot = 'DOT requerido'
        } else {
            const dotValidation = validateDOT(dot)
            if (!dotValidation.valid) {
                newErrors.dot = dotValidation.error!
            }
        }

        // Marca y Diseño obligatorios solo para Usada y Sección
        if (tipoLlanta === 'Usada' || tipoLlanta === 'Sección') {
            if (!marca) {
                newErrors.marca = 'Marca requerida'
            }

            if (!modelo) {
                newErrors.modelo = 'Diseño requerido'
            }

            // Milimetraje obligatorio
            if (!milimetraje.trim()) {
                newErrors.milimetraje = 'Milimetraje requerido'
            } else {
                const maxMil = getMaxMilimetraje(tipoLlantaCatalog)
                const milValidation = validateMilimetraje(milimetraje, maxMil.toString())
                if (!milValidation.valid) {
                    newErrors.milimetraje = milValidation.error!
                }
            }
        }

        // Para Nueva: Marca, Diseño y Milimetraje son opcionales pero si se llenan deben ser válidos
        if (tipoLlanta === 'Nueva') {
            if (milimetraje.trim()) {
                const maxMil = getMaxMilimetraje(tipoLlantaCatalog)
                const milValidation = validateMilimetraje(milimetraje, maxMil.toString())
                if (!milValidation.valid) {
                    newErrors.milimetraje = milValidation.error!
                }
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (!validate()) {
            return
        }

        // Crear registro de montaje para la posición seleccionada
        const mountRecord: MountRecord = {
            id: crypto.randomUUID(),
            fecha: new Date(),
            unidad,
            articulacion,
            posicion,
            tipoLlanta: tipoLlanta!,
            folio: folio.trim() || undefined,
            dot: dot.trim() || undefined,
            marca: marca || undefined,
            modelo: modelo || undefined,
            milimetraje: milimetraje.trim() ? parseInt(milimetraje, 10) : undefined
        }

        onSubmit(mountRecord)
    }

    const getIconForType = (type: TireType) => {
        if (type === 'Nueva') return <Package size={24} />
        if (type === 'Usada') return <Wrench size={24} />
        return <Wrench size={24} />
    }

    const getColorForType = (type: TireType, isSelected: boolean) => {
        if (type === 'Nueva') {
            return isSelected
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-200 hover:border-green-300'
        }
        if (type === 'Usada') {
            return isSelected
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-blue-300'
        }
        return isSelected
            ? 'border-purple-500 bg-purple-50 text-purple-700'
            : 'border-gray-200 hover:border-purple-300'
    }

    const maxMil = getMaxMilimetraje(tipoLlantaCatalog)

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-green-600 text-white px-6 py-4 flex items-center justify-between rounded-t-xl">
                    <div className="flex items-center gap-2">
                        <Package size={24} />
                        <h2 className="text-xl font-bold">Montaje de Llanta</h2>
                    </div>
                    <button onClick={onCancel} className="p-1 hover:bg-green-700 rounded">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Info de unidad y posición */}
                    <div className="bg-gray-100 rounded-lg p-3 text-sm">
                        <p><strong>Unidad:</strong> {unidad} ({articulacion})</p>
                        <p><strong>Posición:</strong> {posicion}</p>
                    </div>

                    {/* Paso 1: Selección de Tipo de Llanta */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tipo de Llanta <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            {TIRE_TYPES.map((tipo) => (
                                <button
                                    key={tipo}
                                    type="button"
                                    onClick={() => setTipoLlanta(tipo)}
                                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${getColorForType(tipo, tipoLlanta === tipo)}`}
                                >
                                    {getIconForType(tipo)}
                                    <span className="font-medium">{tipo}</span>
                                </button>
                            ))}
                        </div>
                        {errors.tipoLlanta && <p className="text-red-500 text-sm mt-1">{errors.tipoLlanta}</p>}
                    </div>

                    {/* Paso 2: Datos de la llanta */}
                    {tipoLlanta && (
                        <div className="border-t pt-6 space-y-4">
                            <h3 className="text-lg font-semibold">
                                Datos de la Llanta {tipoLlanta}
                            </h3>

                            {/* Folio */}
                            <div ref={suggestionsRef}>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Folio <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={folio}
                                        onChange={(e) => setFolio(e.target.value.toUpperCase())}
                                        onFocus={() => { if (folioSuggestions.length > 0) setShowSuggestions(true) }}
                                        className={`w-full px-3 py-2 border rounded-lg ${errors.folio ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Buscar folio en inventario..."
                                        autoComplete="off"
                                    />
                                    {isSearching && (
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                            <div className="animate-spin h-4 w-4 border-2 border-green-500 border-t-transparent rounded-full" />
                                        </div>
                                    )}
                                    {showSuggestions && folioSuggestions.length > 0 && (
                                        <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                            {folioSuggestions.map(tire => (
                                                <button
                                                    key={tire.tire_id}
                                                    type="button"
                                                    className="w-full text-left px-3 py-2 hover:bg-green-50 border-b last:border-b-0 transition-colors"
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    onClick={() => handleSelectTire(tire)}
                                                >
                                                    <span className="font-semibold text-gray-900 font-mono">{String(tire.serial_number)}</span>
                                                    <span className="text-xs text-gray-500 ml-2">
                                                        {tire.brand} {tire.model}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    {showSuggestions && folioSuggestions.length === 0 && !isSearching && folio.length >= 2 && (
                                        <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 p-2 text-sm text-gray-500 italic">
                                            No se encontró en inventario. Ingresa el folio manualmente.
                                        </div>
                                    )}
                                </div>
                                {errors.folio && <p className="text-red-500 text-sm mt-1">{errors.folio}</p>}
                            </div>

                            {/* DOT */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    DOT <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={dot}
                                    onChange={(e) => setDot(e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg ${errors.dot ? 'border-red-500' : 'border-gray-300'}`}
                                    placeholder="Ej: 2424 (semana 24, año 2024)"
                                    maxLength={4}
                                />
                                {errors.dot && <p className="text-red-500 text-sm mt-1">{errors.dot}</p>}
                            </div>

                            {/* Marca y Diseño */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Marca {(tipoLlanta === 'Usada' || tipoLlanta === 'Sección') && <span className="text-red-500">*</span>}
                                        {tipoLlanta === 'Nueva' && <span className="text-gray-500 text-xs ml-1">(Opcional)</span>}
                                    </label>
                                    <select
                                        value={marca}
                                        onChange={(e) => setMarca(e.target.value)}
                                        className={`w-full px-3 py-2 border rounded-lg ${errors.marca ? 'border-red-500' : 'border-gray-300'}`}
                                        disabled={loadingCatalog}
                                    >
                                        <option value="">Selecciona...</option>
                                        {marcasList.map((m) => (
                                            <option key={m} value={m}>{m}</option>
                                        ))}
                                    </select>
                                    {errors.marca && <p className="text-red-500 text-sm mt-1">{errors.marca}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Diseño {(tipoLlanta === 'Usada' || tipoLlanta === 'Sección') && <span className="text-red-500">*</span>}
                                        {tipoLlanta === 'Nueva' && <span className="text-gray-500 text-xs ml-1">(Opcional)</span>}
                                    </label>
                                    <select
                                        value={modelo}
                                        onChange={(e) => {
                                            setModelo(e.target.value)
                                            // Auto-detectar tipo de llanta desde catálogo
                                            if (marca && e.target.value) {
                                                import('@/services/catalogService').then(({ getTipoByMarcaDiseno }) => {
                                                    getTipoByMarcaDiseno(marca, e.target.value).then(tipo => {
                                                        setTipoLlantaCatalog(tipo)
                                                    })
                                                })
                                            }
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg ${errors.modelo ? 'border-red-500' : 'border-gray-300'}`}
                                        disabled={!marca}
                                    >
                                        <option value="">Selecciona...</option>
                                        {disenosList.map((d) => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                    {errors.modelo && <p className="text-red-500 text-sm mt-1">{errors.modelo}</p>}
                                </div>
                            </div>

                            {/* Milimetraje */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Milimetraje {(tipoLlanta === 'Usada' || tipoLlanta === 'Sección') && <span className="text-red-500">*</span>}
                                    {tipoLlanta === 'Nueva' && <span className="text-gray-500 text-xs ml-1">(Opcional)</span>}
                                </label>
                                <input
                                    type="number"
                                    value={milimetraje}
                                    onChange={(e) => setMilimetraje(e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg ${errors.milimetraje ? 'border-red-500' : 'border-gray-300'}`}
                                    placeholder={`Máx: ${maxMil}mm`}
                                    step="1"
                                    min="0"
                                    max={maxMil}
                                />
                                {errors.milimetraje && <p className="text-red-500 text-sm mt-1">{errors.milimetraje}</p>}
                            </div>

                            {/* Tipo detectado */}
                            {tipoLlantaCatalog && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                                    <p className="text-blue-800">
                                        <strong>Tipo detectado:</strong> {tipoLlantaCatalog}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Botones */}
                    <div className="flex gap-3 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={!tipoLlanta}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            <Check size={20} />
                            Registrar Montaje
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
