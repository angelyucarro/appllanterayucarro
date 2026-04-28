import { useState, useEffect, useRef } from 'react'
import { X, Wrench, Check } from 'lucide-react'
import { REPAIR_SUPPLIES, type RepairSupply, type RepairRecord } from '@/types/operatorTypes'
import { validateFolio } from '@/utils/tireValidations'
import { tireService } from '@/services/tireService'
import type { Tire } from '@/types'

interface RepairFormProps {
    unidad: string
    articulacion: string
    posicion: string
    onSubmit: (data: RepairRecord) => void
    onCancel: () => void
}

export function RepairForm({ unidad, articulacion, posicion, onSubmit, onCancel }: RepairFormProps) {
    const [folio, setFolio] = useState('')
    const [insumos, setInsumos] = useState<RepairSupply[]>([])
    const [observaciones, setObservaciones] = useState('')
    const [errors, setErrors] = useState<Record<string, string>>({})

    // Marca y modelo capturados al seleccionar folio (no visibles en UI, pero registrados en el record)
    const [selectedMarca, setSelectedMarca] = useState('')
    const [selectedModelo, setSelectedModelo] = useState('')

    // Autocomplete de folio
    const [folioSuggestions, setFolioSuggestions] = useState<Tire[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const suggestionsRef = useRef<HTMLDivElement>(null)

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
        // Capturar marca y modelo para el registro (no se muestran en UI)
        setSelectedMarca(tire.brand || '')
        setSelectedModelo(tire.model || '')
        setErrors(prev => {
            const { folio, ...rest } = prev
            return rest
        })
    }

    const toggleInsumo = (insumo: RepairSupply) => {
        setInsumos(prev =>
            prev.includes(insumo)
                ? prev.filter(i => i !== insumo)
                : [...prev, insumo]
        )
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const newErrors: Record<string, string> = {}

        const folioResult = validateFolio(folio)
        if (!folioResult.valid) {
            newErrors.folio = folioResult.error!
        }
        if (insumos.length === 0) {
            newErrors.insumos = 'Selecciona al menos un insumo'
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        const record: RepairRecord = {
            fecha: new Date(),
            unidad,
            articulacion,
            posicion,
            folio: folio.trim(),
            marca: selectedMarca || undefined,
            modelo: selectedModelo || undefined,
            insumos,
            observaciones: observaciones.trim() || undefined,
            usuario: 'Operador' // En producción vendría del contexto de auth
        }

        onSubmit(record)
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

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-orange-600 text-white p-4 rounded-t-xl flex items-center justify-between sticky top-0">
                    <div className="flex items-center gap-2">
                        <Wrench size={24} />
                        <span className="text-lg font-bold">Reparación</span>
                    </div>
                    <button onClick={onCancel} className="p-1 hover:bg-orange-700 rounded">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Info de Unidad y Posición */}
                    <div className="bg-gray-50 p-3 rounded-lg grid grid-cols-3 gap-2">
                        <div>
                            <p className="text-xs text-gray-500">Unidad</p>
                            <p className="font-bold text-gray-800">{unidad}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Articulación</p>
                            <p className="font-medium text-gray-700">{articulacion}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Posición</p>
                            <p className="font-bold text-orange-600">{posicion}</p>
                        </div>
                    </div>

                    {/* Folio de la Llanta */}
                    <div ref={suggestionsRef}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Folio de la Llanta *
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={folio}
                                onChange={(e) => setFolio(e.target.value.toUpperCase())}
                                onBlur={handleFolioBlur}
                                onFocus={() => { if (folioSuggestions.length > 0) setShowSuggestions(true) }}
                                placeholder="Buscar folio en inventario..."
                                autoComplete="off"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-mono"
                            />
                            {isSearching && (
                                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                    <div className="animate-spin h-4 w-4 border-2 border-orange-500 border-t-transparent rounded-full" />
                                </div>
                            )}
                            {showSuggestions && folioSuggestions.length > 0 && (
                                <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                    {folioSuggestions.map(tire => (
                                        <button
                                            key={tire.tire_id}
                                            type="button"
                                            className="w-full text-left px-3 py-2 hover:bg-orange-50 border-b last:border-b-0 transition-colors"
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

                    {/* Insumos a Utilizar */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Insumos a Utilizar *
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {REPAIR_SUPPLIES.map((supply) => (
                                <button
                                    key={supply}
                                    type="button"
                                    onClick={() => toggleInsumo(supply)}
                                    className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors text-left ${insumos.includes(supply)
                                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                                        : 'border-gray-200 hover:border-orange-300'
                                        }`}
                                >
                                    <span className="mr-2">
                                        {insumos.includes(supply) ? '✓' : '○'}
                                    </span>
                                    {supply}
                                </button>
                            ))}
                        </div>
                        {errors.insumos && <p className="text-red-500 text-sm mt-1">{errors.insumos}</p>}
                        {insumos.length > 0 && (
                            <p className="text-sm text-gray-500 mt-2">
                                Seleccionados: {insumos.join(', ')}
                            </p>
                        )}
                    </div>

                    {/* Observaciones */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Observaciones <span className="text-gray-400">- Opcional</span>
                        </label>
                        <textarea
                            value={observaciones}
                            onChange={(e) => setObservaciones(e.target.value)}
                            placeholder="Notas adicionales sobre la reparación..."
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                        />
                    </div>

                    {/* Botones */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 px-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center justify-center gap-2"
                        >
                            <Check size={20} />
                            Registrar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
