import { useState, useEffect, useRef } from 'react'
import { DAMAGE_CATALOG, DESTINATIONS, type DismountRecord } from '@/types/operatorTypes'
import { PhotoCapture } from './PhotoCapture'
import { X, Save } from 'lucide-react'
import { getMarcas, getDisenosByMarca, getTipoByMarcaDiseno, fuzzyMatchCatalog } from '@/services/catalogService'
import { validateFolio, validateDOT, validateMilimetraje, getMaxMilimetraje } from '@/utils/tireValidations'
import { tireService } from '@/services/tireService'
import type { Tire } from '@/types'

interface DismountFormProps {
    unidad: string
    articulacion: string
    posicion: string
    onSubmit: (data: DismountRecord) => void
    onCancel: () => void
}

export function DismountForm({ unidad, articulacion, posicion, onSubmit, onCancel }: DismountFormProps) {
    const [folio, setFolio] = useState('')
    const [dot, setDot] = useState('')
    const [marca, setMarca] = useState('')
    const [modelo, setModelo] = useState('')
    const [milimetraje, setMilimetraje] = useState('')
    const [dano1, setDano1] = useState<typeof DAMAGE_CATALOG[number]>('Infiltacion por Penetracion')
    const [dano2, setDano2] = useState<typeof DAMAGE_CATALOG[number] | ''>('')
    const [destino, setDestino] = useState<typeof DESTINATIONS[number]>(DESTINATIONS[0])
    const [fotoUrl, setFotoUrl] = useState<string | null>(null)
    const [errors, setErrors] = useState<Record<string, string>>({})

    // Autocomplete de folio
    const [folioSuggestions, setFolioSuggestions] = useState<Tire[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const suggestionsRef = useRef<HTMLDivElement>(null)

    // Catálogo cargado dinámicamente
    const [marcasList, setMarcasList] = useState<string[]>([])
    const [disenosList, setDisenosList] = useState<string[]>([])
    const [loadingCatalog, setLoadingCatalog] = useState(true)
    const [tipoLlanta, setTipoLlanta] = useState('')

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
        setTipoLlanta('')
    }, [marca])

    // Obtener tipo cuando cambia marca o modelo
    useEffect(() => {
        if (marca && modelo) {
            getTipoByMarcaDiseno(marca, modelo).then(setTipoLlanta)
        } else {
            setTipoLlanta('')
        }
    }, [marca, modelo])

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

        // Validar Folio
        const folioResult = validateFolio(folio)
        if (!folioResult.valid) newErrors.folio = folioResult.error!

        // Validar DOT
        const dotResult = validateDOT(dot)
        if (!dotResult.valid) newErrors.dot = dotResult.error!

        // Validar Marca y Modelo
        if (!marca) newErrors.marca = 'Marca requerida'
        if (!modelo) newErrors.modelo = 'Diseño requerido'

        // Validar Milimetraje con límite según tipo
        const milResult = validateMilimetraje(milimetraje, tipoLlanta)
        if (!milResult.valid) newErrors.milimetraje = milResult.error!

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // Validación en tiempo real (onBlur)
    const handleFolioBlur = () => {
        const folioResult = validateFolio(folio)
        if (!folioResult.valid) {
            setErrors(prev => ({ ...prev, folio: folioResult.error! }))
        } else {
            setErrors(prev => {
                const { folio, ...rest } = prev
                return rest
            })
        }
    }

    const handleDOTBlur = () => {
        const dotResult = validateDOT(dot)
        if (!dotResult.valid) {
            setErrors(prev => ({ ...prev, dot: dotResult.error! }))
        } else {
            setErrors(prev => {
                const { dot, ...rest } = prev
                return rest
            })
        }
    }

    const handleMarcaBlur = () => {
        if (!marca) {
            setErrors(prev => ({ ...prev, marca: 'Marca requerida' }))
        } else {
            setErrors(prev => {
                const { marca, ...rest } = prev
                return rest
            })
        }
    }

    const handleModeloBlur = () => {
        if (!modelo) {
            setErrors(prev => ({ ...prev, modelo: 'Diseño requerido' }))
        } else {
            setErrors(prev => {
                const { modelo, ...rest } = prev
                return rest
            })
        }
    }

    const handleMilimetrajeBlur = () => {
        const milResult = validateMilimetraje(milimetraje, tipoLlanta)
        if (!milResult.valid) {
            setErrors(prev => ({ ...prev, milimetraje: milResult.error! }))
        } else {
            setErrors(prev => {
                const { milimetraje, ...rest } = prev
                return rest
            })
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!validate()) return

        const record: DismountRecord = {
            fecha: new Date(),
            unidad,
            articulacion,
            posicion,
            folio: folio.trim().toUpperCase(),
            dot: dot.trim(),
            marca: marca || undefined,
            modelo: modelo || undefined,
            milimetraje: Number(milimetraje),
            dano1,
            dano2: dano2 || undefined,
            destino,
            usuario: 'Operador',
            fotoUrl: fotoUrl || undefined
        }

        onSubmit(record)
    }

    const maxMil = tipoLlanta ? getMaxMilimetraje(tipoLlanta) : 25

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-red-600 text-white px-6 py-4 flex items-center justify-between rounded-t-xl">
                    <h2 className="text-xl font-bold">Desmontaje de Llanta</h2>
                    <button onClick={onCancel} className="p-1 hover:bg-red-700 rounded">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Info de ubicación */}
                    <div className="bg-gray-100 rounded-lg p-3 text-sm">
                        <p><strong>Unidad:</strong> {unidad}</p>
                        <p><strong>Articulación:</strong> {articulacion}</p>
                        <p><strong>Posición:</strong> {posicion}</p>
                    </div>

                    {/* Datos de la llanta */}
                    <div className="grid grid-cols-2 gap-4">
                        <div ref={suggestionsRef}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Folio <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={folio}
                                    onChange={(e) => setFolio(e.target.value.toUpperCase())}
                                    onBlur={handleFolioBlur}
                                    onFocus={() => { if (folioSuggestions.length > 0) setShowSuggestions(true) }}
                                    className={`w-full px-3 py-2 border rounded-lg ${errors.folio ? 'border-red-500' : 'border-gray-300'}`}
                                    placeholder="Buscar folio en inventario..."
                                    autoComplete="off"
                                />
                                {isSearching && (
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                        <div className="animate-spin h-4 w-4 border-2 border-indigo-500 border-t-transparent rounded-full" />
                                    </div>
                                )}
                                {showSuggestions && folioSuggestions.length > 0 && (
                                    <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                        {folioSuggestions.map(tire => (
                                            <button
                                                key={tire.tire_id}
                                                type="button"
                                                className="w-full text-left px-3 py-2 hover:bg-indigo-50 border-b last:border-b-0 transition-colors"
                                                onMouseDown={(e) => e.preventDefault()}
                                                onClick={() => handleSelectTire(tire)}
                                            >
                                                <span className="font-semibold text-gray-900">{String(tire.serial_number)}</span>
                                                <span className="text-xs text-gray-500 ml-2">
                                                    {tire.brand} {tire.model}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {showSuggestions && folioSuggestions.length === 0 && !isSearching && folio.length >= 2 && (
                                    <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 p-2 text-sm text-gray-500 italic">
                                        No se encontró en inventario. Ingresa datos manualmente.
                                    </div>
                                )}
                            </div>
                            {errors.folio && <p className="text-red-500 text-xs mt-1">{errors.folio}</p>}
                            <p className="text-gray-400 text-xs mt-1">4-7 dígitos o R+números</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                DOT <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={dot}
                                onChange={(e) => setDot(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                onBlur={handleDOTBlur}
                                className={`w-full px-3 py-2 border rounded-lg ${errors.dot ? 'border-red-500' : 'border-gray-300'}`}
                                placeholder="Ej: 2024"
                                maxLength={4}
                            />
                            {errors.dot && <p className="text-red-500 text-xs mt-1">{errors.dot}</p>}
                            <p className="text-gray-400 text-xs mt-1">4 dígitos</p>
                        </div>
                    </div>

                    {/* Marca y Diseño con selectores */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Marca <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={marca}
                                onChange={(e) => setMarca(e.target.value)}
                                onBlur={handleMarcaBlur}
                                disabled={loadingCatalog}
                                className={`w-full px-3 py-2 border rounded-lg ${errors.marca ? 'border-red-500' : 'border-gray-300'} ${loadingCatalog ? 'bg-gray-100' : ''}`}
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
                                onBlur={handleModeloBlur}
                                disabled={!marca || disenosList.length === 0}
                                className={`w-full px-3 py-2 border rounded-lg ${errors.modelo ? 'border-red-500' : 'border-gray-300'} ${!marca ? 'bg-gray-100' : ''}`}
                            >
                                <option value="">-- {marca ? 'Seleccionar' : 'Primero selecciona marca'} --</option>
                                {disenosList.map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                            {errors.modelo && <p className="text-red-500 text-xs mt-1">{errors.modelo}</p>}
                        </div>
                    </div>

                    {/* Tipo detectado */}
                    {tipoLlanta && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-sm text-blue-700">
                            <strong>Tipo detectado:</strong> {tipoLlanta} (máx {maxMil}mm)
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Milimetraje <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            value={milimetraje}
                            onChange={(e) => setMilimetraje(e.target.value)}
                            onBlur={handleMilimetrajeBlur}
                            className={`w-full px-3 py-2 border rounded-lg ${errors.milimetraje ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder={`Máx: ${maxMil}mm`}
                            step="1"
                            min="0"
                            max={maxMil}
                        />
                        {errors.milimetraje && <p className="text-red-500 text-xs mt-1">{errors.milimetraje}</p>}
                    </div>

                    {/* Daños */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Daño 1 <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={dano1}
                                onChange={(e) => setDano1(e.target.value as typeof DAMAGE_CATALOG[number])}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            >
                                {DAMAGE_CATALOG.map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Daño 2</label>
                            <select
                                value={dano2}
                                onChange={(e) => setDano2(e.target.value as typeof DAMAGE_CATALOG[number] | '')}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            >
                                <option value="">-- Ninguno --</option>
                                {DAMAGE_CATALOG.map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Destino - Radio Buttons */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Destino <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {DESTINATIONS.map(d => (
                                <label
                                    key={d}
                                    className={`flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${destino === d
                                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                        : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="destino"
                                        value={d}
                                        checked={destino === d}
                                        onChange={(e) => setDestino(e.target.value as typeof DESTINATIONS[number])}
                                        className="w-4 h-4 text-indigo-600"
                                    />
                                    <span className="text-sm font-medium">{d}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Foto */}
                    <PhotoCapture onPhotoCapture={setFotoUrl} currentPhoto={fotoUrl} />

                    {/* Botones */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                        >
                            <Save size={20} />
                            Registrar Desmontaje
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
