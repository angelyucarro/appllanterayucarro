import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { eventService } from '@/services/eventService'
import { Activity, ArrowRightLeft, PenTool, AlertTriangle, FileText } from 'lucide-react'

interface EventHistoryProps {
    unitId: string
    refreshTrigger?: number // Simple way to trigger refresh
}

export function EventHistory({ unitId, refreshTrigger }: EventHistoryProps) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [events, setEvents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadEvents()
    }, [refreshTrigger]) // eslint-disable-line react-hooks/exhaustive-deps

    const loadEvents = async () => {
        try {
            const data = await eventService.getEventsByUnit(unitId)
            setEvents(data || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getEventIcon = (type: any) => {
        switch (type) {
            case 'mount': return <Activity className="text-green-500" />
            case 'dismount': return <ArrowRightLeft className="text-red-500" />
            case 'inspection': return <PenTool className="text-blue-500" />
            case 'damage': return <AlertTriangle className="text-orange-500" />
            default: return <FileText className="text-gray-500" />
        }
    }

    const getEventTitle = (type: string) => {
        const titles: Record<string, string> = {
            mount: 'Montaje de Llanta',
            dismount: 'Desmontaje de Llanta',
            inspection: 'Inspección',
            damage: 'Reporte de Daño',
            rotation: 'Rotación',
            repair: 'Reparación',
            scrap: 'Desecho'
        }
        return titles[type] || type
    }

    if (loading) return <div className="text-sm text-gray-500 p-4">Cargando historial...</div>

    return (
        <div className="space-y-4">
            <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <FileText size={20} />
                Historial de Eventos
            </h3>

            {events.length === 0 ? (
                <p className="text-sm text-gray-500 italic p-4 bg-gray-50 rounded-lg">No hay eventos registrados.</p>
            ) : (
                <div className="space-y-3">
                    {events.map((event) => (
                        <div key={event.event_id} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                            <div className="bg-gray-50 p-2 rounded-full h-fit">
                                {getEventIcon(event.event_type)}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-gray-800">{getEventTitle(event.event_type)}</h4>
                                        <p className="text-sm text-gray-600">
                                            Posición: <span className="font-bold">{event.position}</span> •
                                            Serie: <span className="font-mono bg-gray-100 px-1 rounded">{event.tires?.serial_number || 'N/A'}</span>
                                        </p>
                                    </div>
                                    <span className="text-xs text-gray-400 capitalize">
                                        {format(new Date(event.created_at), "d MMM yyyy, HH:mm", { locale: es })}
                                    </span>
                                </div>

                                {/* Details */}
                                <div className="mt-2 text-sm text-gray-600 grid grid-cols-2 gap-2">
                                    {event.tread_depth && (
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-400">Profundidad:</span>
                                            <span>{event.tread_depth}mm</span>
                                        </div>
                                    )}
                                    {event.tire_pressure && (
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-400">Presión:</span>
                                            <span>{event.tire_pressure} PSI</span>
                                        </div>
                                    )}
                                    {event.condition && (
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-400">Condición:</span>
                                            <span className={`capitalize ${event.condition === 'good' ? 'text-green-600' : event.condition === 'critical' ? 'text-red-600' : 'text-yellow-600'}`}>
                                                {event.condition}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
