import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { TruckVisualizer } from '@/components/truck/TruckVisualizer'
import { unitService } from '@/services/unitService'
import { tireService } from '@/services/tireService'
import type { Unit, Tire } from '@/types'
import { ArrowLeft } from 'lucide-react'
import { TireModal } from '@/components/modals/TireModal'
import { EventHistory } from '@/components/events/EventHistory'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export default function UnitDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [unit, setUnit] = useState<Unit | null>(null)
    const [tires, setTires] = useState<Tire[]>([])
    const [loading, setLoading] = useState(true)

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedPosition, setSelectedPosition] = useState<string | null>(null)

    useEffect(() => {
        if (id) {
            loadData(id)
        }
    }, [id])

    const loadData = async (unitId: string) => {
        try {
            setLoading(true)
            const [unitData, tiresData] = await Promise.all([
                unitService.getUnitById(unitId),
                tireService.getTiresByUnit(unitId)
            ])
            setUnit(unitData)
            setTires(tiresData || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleTireClick = (position: string) => {
        setSelectedPosition(position)
        setIsModalOpen(true)
    }

    const getTireOnPosition = (pos: string) => tires.find(t => t.current_position === pos)

    // Map tires to visualizer data format
    const visualizerData = tires.reduce((acc, tire) => {
        if (tire.current_position) {
            let status = 'good'
            // Logic for status based on depth or condition (if available)
            if (tire.remaining_tread_depth !== undefined) {
                if (tire.remaining_tread_depth < 3) status = 'critical'
                else if (tire.remaining_tread_depth < 6) status = 'fair'
            }
            // Overwrite with explict condition if exists ?? (not in current model yet, but event service uses it)

            acc[tire.current_position] = {
                status: status,
                depth: tire.remaining_tread_depth || 0,
                serial: tire.serial_number
            }
        }
        return acc
    }, {} as Record<string, any>)


    if (loading) return (
        <div className="flex justify-center py-12">
            <LoadingSpinner text="Cargando detalles de unidad..." size={40} />
        </div>
    )
    if (!unit) return <div className="p-8 text-center text-red-600">Unidad no encontrada</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/units')}
                    className="p-2 hover:bg-gray-100 rounded-full"
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Unidad {unit.economic_number}</h1>
                    <p className="text-gray-500 text-sm">VIN: {unit.vin} | Placas: {unit.license_plate_tractor}</p>
                </div>
                <div className="ml-auto">
                    <span className={`px - 3 py - 1 rounded - full text - sm font - medium ${unit.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'} `}>
                        {unit.status.toUpperCase()}
                    </span>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow overflow-x-auto">
                <h2 className="text-lg font-medium mb-4">Estado de Llantas</h2>
                <div className="flex justify-center bg-gray-50 rounded-xl border border-gray-100 py-8">
                    <TruckVisualizer
                        onTireClick={handleTireClick}
                        tireData={visualizerData}
                    />
                </div>
                <div className="mt-4 flex gap-4 text-sm text-gray-600 justify-center">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-sm"></div> Bueno
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-yellow-400 rounded-sm"></div> Regular
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500 rounded-sm"></div> Crítico
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-gray-200 rounded-sm"></div> Vacío
                    </div>
                </div>
            </div>

            <EventHistory unitId={unit.unit_id} refreshTrigger={tires.length} />

            {selectedPosition && isModalOpen && (
                <TireModal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false)
                        setSelectedPosition(null)
                    }}
                    unit={unit}
                    position={selectedPosition}
                    currentTire={getTireOnPosition(selectedPosition)}
                    onUpdate={() => id && loadData(id)}
                />
            )}
        </div>
    )
}
