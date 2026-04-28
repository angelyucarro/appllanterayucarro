import { useState, useEffect } from 'react'
import { X, Search, AlertTriangle } from 'lucide-react'
import type { Tire, Unit } from '@/types'
import { tireService } from '@/services/tireService'
import { eventService } from '@/services/eventService'

interface TireModalProps {
    isOpen: boolean
    onClose: () => void
    unit: Unit
    position: string
    currentTire?: Tire // Tire currently in this position (if any)
    onUpdate: () => void
}

type ActionType = 'inspect' | 'mount' | 'dismount' | 'rotate' | 'damage'

export function TireModal({ isOpen, onClose, unit, position, currentTire, onUpdate }: TireModalProps) {
    const [action, setAction] = useState<ActionType>(currentTire ? 'inspect' : 'mount')
    const [loading, setLoading] = useState(false)

    // Mount state
    const [tireOrigin, setTireOrigin] = useState<'inventory' | 'new'>('inventory')
    const [serialSearch, setSerialSearch] = useState('')
    const [foundTire, setFoundTire] = useState<Tire | null>(null)
    const [suggestions, setSuggestions] = useState<Tire[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)

    // New Tire Form State
    const [newTireData, setNewTireData] = useState({
        serial_number: '',
        brand: '',
        model: '',
        size: '',
        dot_code: '',
        remaining_tread_depth: 10,
        purchase_price: 0
    })

    // Inspection state
    const [treadDepth, setTreadDepth] = useState<number>(currentTire?.remaining_tread_depth || 10)
    const [pressure, setPressure] = useState<number>(100)
    const [condition, setCondition] = useState<'good' | 'fair' | 'poor' | 'critical'>('good')

    useEffect(() => {
        // Reset state on open
        setAction(currentTire ? 'inspect' : 'mount')
        setTireOrigin('inventory')
        setIsSearching(false)

        if (currentTire) {
            setSerialSearch(currentTire.serial_number)
            setFoundTire(currentTire)
        } else {
            setSerialSearch('')
            setFoundTire(null)
        }

        setNewTireData({
            serial_number: '',
            brand: '',
            model: '',
            size: '',
            dot_code: '',
            remaining_tread_depth: 10,
            purchase_price: 0
        })
        setSuggestions([])
        setTreadDepth(currentTire?.remaining_tread_depth || 10)
    }, [isOpen, currentTire])

    useEffect(() => {
        const search = async () => {
            if (serialSearch.length >= 2) {
                // If serial matches foundTire, don't search?
                if (foundTire && foundTire.serial_number === serialSearch) {
                    setSuggestions([])
                    return
                }

                // Status filter: only 'storage' for Mount (Inventory). All for others.
                const status = (action === 'mount' && tireOrigin === 'inventory') ? 'storage' : undefined

                setIsSearching(true)
                try {
                    const results = await tireService.searchTires(serialSearch, status)
                    setSuggestions(results)
                    setShowSuggestions(true) // Always show, even if empty, to show "No results"
                } finally {
                    setIsSearching(false)
                }
            } else {
                setSuggestions([])
                setShowSuggestions(false)
            }
        }
        const timeoutId = setTimeout(search, 300)
        return () => clearTimeout(timeoutId)
    }, [serialSearch, foundTire, action, tireOrigin])

    const selectTire = (tire: Tire) => {
        setFoundTire(tire)
        setSerialSearch(tire.serial_number)
        setShowSuggestions(false)
    }

    const handleSearchTire = async () => {
        setLoading(true)
        try {
            // TODO: Implement fuzzy search or list of storage tires
            // For now, exact match by serial
            const tire = await tireService.getTireBySerial(serialSearch)
            setFoundTire(tire)
            if (!tire) alert('Llanta no encontrada')
            else if (tire.current_status !== 'storage') alert(`Precaución: La llanta está en estatus ${tire.current_status}`)
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        setLoading(true)
        try {
            if (action === 'mount') {
                let tireId = ''
                let currentDepth = 0

                if (tireOrigin === 'inventory') {
                    if (!foundTire) return alert('Debes seleccionar una llanta del inventario')
                    tireId = foundTire.tire_id
                    currentDepth = foundTire.remaining_tread_depth || 0
                } else {
                    // Create new tire
                    if (!newTireData.serial_number || !newTireData.brand) return alert('Folio y Marca son obligatorios')

                    const newTire = await tireService.createTire({
                        ...newTireData,
                        current_status: 'storage', // Created in storage then mounted? Or directly mounted?
                        // Service updates status to Mounted but creates as... whatever we pass.
                        // Actually event service handles status update? 
                        // eventService.createEvent -> mount -> updates tire status.
                        total_mileage: 0,
                        retreaded: false,
                        retread_count: 0
                    })
                    tireId = newTire.tire_id
                    currentDepth = newTireData.remaining_tread_depth
                }

                await eventService.createEvent({
                    event_type: 'mount',
                    tire_id: tireId,
                    unit_id: unit.unit_id,
                    position: position,
                    tread_depth: currentDepth,
                    company_id: unit.company_id
                })
            } else if (action === 'dismount') {
                if (!foundTire) return alert('Debes identificar la llanta')
                await eventService.createEvent({
                    event_type: 'dismount',
                    tire_id: foundTire.tire_id,
                    unit_id: unit.unit_id,
                    position: position,
                    tread_depth: treadDepth, // Record depth at dismount
                    company_id: unit.company_id
                })
            } else if (action === 'inspect') {
                if (!foundTire) return alert('Debes identificar la llanta')
                await eventService.createEvent({
                    event_type: 'inspection',
                    tire_id: foundTire.tire_id,
                    unit_id: unit.unit_id,
                    position: position,
                    tread_depth: treadDepth,
                    tire_pressure: pressure,
                    condition: condition,
                    company_id: unit.company_id
                })
            }

            onUpdate()
            onClose()
        } catch (error) {
            console.error(error)
            alert('Error al guardar evento')
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-lg">
                    <h3 className="font-bold text-lg">
                        Posición {position}
                        {currentTire && <span className="ml-2 text-sm font-normal text-gray-500">({currentTire.serial_number})</span>}
                    </h3>
                    <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 space-y-4">
                    {/* Action Tabs */}
                    <div className="flex border rounded-md overflow-hidden">
                        {currentTire ? (
                            <>
                                <button
                                    className={`flex-1 py-2 text-sm font-medium ${action === 'inspect' ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                                    onClick={() => setAction('inspect')}
                                >
                                    Inspección
                                </button>
                                <button
                                    className={`flex-1 py-2 text-sm font-medium ${action === 'dismount' ? 'bg-red-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                                    onClick={() => setAction('dismount')}
                                >
                                    Desmontar
                                </button>
                            </>
                        ) : (
                            <button
                                className={`flex-1 py-2 text-sm font-medium ${action === 'mount' ? 'bg-green-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                                onClick={() => setAction('mount')}
                            >
                                Montar Llanta
                            </button>
                        )}
                    </div>

                    {/* Mount Content */}
                    {action === 'mount' && (
                        <div className="space-y-3">
                            <div className="flex rounded-md shadow-sm" role="group">
                                <button
                                    type="button"
                                    className={`flex-1 px-4 py-2 text-sm font-medium border border-gray-200 rounded-l-lg ${tireOrigin === 'inventory' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                                    onClick={() => setTireOrigin('inventory')}
                                >
                                    Usada (Inventario)
                                </button>
                                <button
                                    type="button"
                                    className={`flex-1 px-4 py-2 text-sm font-medium border border-gray-200 rounded-r-lg ${tireOrigin === 'new' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                                    onClick={() => setTireOrigin('new')}
                                >
                                    Nueva
                                </button>
                            </div>

                            {tireOrigin === 'inventory' ? (
                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-gray-700">Buscar Llanta (Folio)</label>
                                    <div className="relative">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                className="flex-1 border rounded-md p-2 text-sm uppercase"
                                                value={serialSearch}
                                                onChange={(e) => {
                                                    setSerialSearch(e.target.value)
                                                    setFoundTire(null)
                                                }}
                                                placeholder="Ingrese folio..."
                                                onFocus={() => {
                                                    if (serialSearch.length >= 2) setShowSuggestions(true)
                                                }}
                                            />
                                            <button
                                                onClick={handleSearchTire}
                                                className="p-2 bg-gray-100 border rounded-md hover:bg-gray-200"
                                            >
                                                <Search size={20} />
                                            </button>
                                        </div>
                                        {isSearching && <p className="text-xs text-gray-500">Buscando...</p>}
                                        {showSuggestions && suggestions.length > 0 && (
                                            <div className="absolute z-50 w-full bg-white border rounded-md shadow-lg mt-1 max-h-40 overflow-y-auto">
                                                {suggestions.map(tire => (
                                                    <div
                                                        key={tire.tire_id}
                                                        className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                        onClick={() => selectTire(tire)}
                                                    >
                                                        <div className="font-bold">{tire.serial_number}</div>
                                                        <div className="text-xs text-gray-500">{tire.brand} {tire.model} - {tire.remaining_tread_depth}mm</div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {showSuggestions && suggestions.length === 0 && !isSearching && serialSearch.length >= 2 && (
                                            <div className="absolute z-50 w-full bg-white border rounded-md shadow-lg mt-1 p-2 text-sm text-gray-500 italic">
                                                No se encontraron llantas.
                                            </div>
                                        )}
                                    </div>
                                    {foundTire && (
                                        <div className="p-3 bg-green-50 border border-green-200 rounded-md text-sm">
                                            <p className="font-bold text-green-800">{foundTire.brand} {foundTire.model}</p>
                                            <p className="text-green-700">Profundidad: {foundTire.remaining_tread_depth}mm</p>
                                            <p className="text-green-700 uppercase">Estatus: {foundTire.current_status}</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-60 overflow-y-auto px-1">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">Folio *</label>
                                            <input
                                                type="text"
                                                className="w-full border rounded-md p-1.5 text-sm uppercase"
                                                value={newTireData.serial_number}
                                                onChange={e => setNewTireData({ ...newTireData, serial_number: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">Marca *</label>
                                            <input
                                                type="text"
                                                className="w-full border rounded-md p-1.5 text-sm"
                                                value={newTireData.brand}
                                                onChange={e => setNewTireData({ ...newTireData, brand: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">Modelo</label>
                                            <input
                                                type="text"
                                                className="w-full border rounded-md p-1.5 text-sm"
                                                value={newTireData.model}
                                                onChange={e => setNewTireData({ ...newTireData, model: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">Medida</label>
                                            <input
                                                type="text"
                                                className="w-full border rounded-md p-1.5 text-sm"
                                                value={newTireData.size}
                                                onChange={e => setNewTireData({ ...newTireData, size: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">DOT</label>
                                            <input
                                                type="text"
                                                className="w-full border rounded-md p-1.5 text-sm uppercase"
                                                value={newTireData.dot_code}
                                                onChange={e => setNewTireData({ ...newTireData, dot_code: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">Profundidad (mm)</label>
                                            <input
                                                type="number"
                                                className="w-full border rounded-md p-1.5 text-sm"
                                                value={newTireData.remaining_tread_depth}
                                                onChange={e => setNewTireData({ ...newTireData, remaining_tread_depth: Number(e.target.value) })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700">Costo ($)</label>
                                            <input
                                                type="number"
                                                className="w-full border rounded-md p-1.5 text-sm"
                                                value={newTireData.purchase_price}
                                                onChange={e => setNewTireData({ ...newTireData, purchase_price: Number(e.target.value) })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Inspection / Dismount Content */}
                    {(action === 'inspect' || action === 'dismount') && (
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Llanta (Folio)</label>

                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full border rounded-md p-2 text-sm font-mono bg-gray-50"
                                        value={serialSearch}
                                        onChange={(e) => {
                                            setSerialSearch(e.target.value)
                                            setFoundTire(null)
                                        }}
                                        onFocus={() => {
                                            if (serialSearch.length >= 2) setShowSuggestions(true)
                                        }}
                                    />
                                    {isSearching && (
                                        <div className="absolute right-2 top-2">
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                                        </div>
                                    )}
                                    {showSuggestions && suggestions.length > 0 && (
                                        <div className="absolute z-50 w-full bg-white border rounded-md shadow-lg mt-1 max-h-40 overflow-y-auto">
                                            {suggestions.map(tire => (
                                                <div
                                                    key={tire.tire_id}
                                                    className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => selectTire(tire)}
                                                >
                                                    <div className="font-bold">{tire.serial_number}</div>
                                                    <div className="text-xs text-gray-500 uppercase">{tire.current_status} - {tire.brand}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {showSuggestions && suggestions.length === 0 && !isSearching && serialSearch.length >= 2 && (
                                        <div className="absolute z-50 w-full bg-white border rounded-md shadow-lg mt-1 p-2 text-sm text-gray-500 italic">
                                            No se encontraron llantas.
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Profundidad (mm)</label>
                                <input
                                    type="number" step="0.1"
                                    className="w-full border rounded-md p-2"
                                    value={treadDepth}
                                    onChange={(e) => setTreadDepth(Number(e.target.value))}
                                />
                            </div>
                            {action === 'inspect' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Presión (PSI)</label>
                                        <input
                                            type="number"
                                            className="w-full border rounded-md p-2"
                                            value={pressure}
                                            onChange={(e) => setPressure(Number(e.target.value))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Condición</label>
                                        <select
                                            className="w-full border rounded-md p-2"
                                            value={condition}
                                            onChange={(e) => setCondition(e.target.value as any)}
                                        >
                                            <option value="good">Buena</option>
                                            <option value="fair">Regular</option>
                                            <option value="poor">Mala</option>
                                            <option value="critical">Crítica</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            {action === 'dismount' && (
                                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md flex gap-2 text-yellow-800 text-sm">
                                    <AlertTriangle size={18} />
                                    <span>La llanta será enviada a "Storage" y desvinculada de esta unidad.</span>
                                </div>
                            )}
                        </div>
                    )}

                </div>

                <div className="p-4 border-t flex justify-end gap-2 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {loading ? 'Guardando...' : 'Confirmar'}
                    </button>
                </div>
            </div>
        </div >
    )
}
