import { useState, useEffect } from 'react'
import { Search, Loader2, CheckCircle, XCircle } from 'lucide-react'
import { validateVehicleNumber, getTractorSuggestions, normalizeVehicleNumber, loadVehicleCatalog } from '@/services/vehicleService'

interface UnitSearchInputProps {
    onUnitSelected: (economicNumber: string) => void
}

export function UnitSearchInput({ onUnitSelected }: UnitSearchInputProps) {
    const [input, setInput] = useState('')
    const [error, setError] = useState('')
    const [isValidating, setIsValidating] = useState(false)
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [catalogLoaded, setCatalogLoaded] = useState(false)

    // Cargar catálogo al montar
    useEffect(() => {
        loadVehicleCatalog().then(() => setCatalogLoaded(true))
    }, [])

    // Obtener sugerencias mientras escribe (solo tractores)
    useEffect(() => {
        if (input.length >= 2 && catalogLoaded) {
            getTractorSuggestions(input, 8).then(setSuggestions)
        } else {
            setSuggestions([])
        }
    }, [input, catalogLoaded])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const normalized = normalizeVehicleNumber(input)

        if (!normalized) {
            setError('Ingresa el número económico')
            return
        }

        setIsValidating(true)
        setError('')

        try {
            const result = await validateVehicleNumber(normalized)

            if (!result.isValid) {
                setError(`❌ La unidad "${normalized}" no está registrada en el catálogo de vehículos`)
                setIsValidating(false)
                return
            }

            // Usar el número base validado
            onUnitSelected(result.baseNumber)
        } catch {
            setError('Error validando la unidad')
        } finally {
            setIsValidating(false)
        }
    }

    const handleSuggestionClick = (suggestion: string) => {
        setInput(suggestion)
        setShowSuggestions(false)
        setSuggestions([])
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
                Número Económico de Unidad
                {catalogLoaded && (
                    <span className="ml-2 text-xs text-green-600">
                        <CheckCircle size={12} className="inline mr-1" />
                        Catálogo cargado
                    </span>
                )}
            </label>
            <div className="relative flex gap-2">
                <div className="relative flex-1">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => {
                            setInput(e.target.value)
                            setShowSuggestions(true)
                            setError('')
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        placeholder="Ej: CA45, CR-24, Y-145"
                        className={`w-full px-4 py-3 border rounded-lg text-lg font-mono uppercase focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${error ? 'border-red-500' : 'border-gray-300'
                            }`}
                    />

                    {/* Sugerencias de autocompletado */}
                    {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                            {suggestions.map((suggestion, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    className="w-full px-4 py-2 text-left font-mono hover:bg-indigo-50 focus:bg-indigo-50"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isValidating}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-medium disabled:bg-indigo-400"
                >
                    {isValidating ? (
                        <Loader2 size={20} className="animate-spin" />
                    ) : (
                        <Search size={20} />
                    )}
                    Buscar
                </button>
            </div>

            {error && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                    <XCircle size={16} />
                    {error}
                </p>
            )}

            <p className="text-xs text-gray-500">
                Ingresa el número base del vehículo. Se validará contra el catálogo de unidades.
                La articulación se detectará al seleccionar la posición.
            </p>
        </form>
    )
}
