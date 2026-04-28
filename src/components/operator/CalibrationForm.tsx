import { useState } from 'react'
import { X, Target, Check } from 'lucide-react'
import { CALIBRATION_SCOPES, type CalibrationScope, type CalibrationRecord } from '@/types/operatorTypes'

interface CalibrationFormProps {
    unidad: string
    posicion?: string
    articulacion?: string  // Articulación de la llanta seleccionada
    onSubmit: (data: CalibrationRecord) => void
    onCancel: () => void
}

export function CalibrationForm({ unidad, posicion, articulacion, onSubmit, onCancel }: CalibrationFormProps) {
    const [alcance, setAlcance] = useState<CalibrationScope | ''>('')
    const [errors, setErrors] = useState<Record<string, string>>({})

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const newErrors: Record<string, string> = {}

        if (!alcance) {
            newErrors.alcance = 'Selecciona el alcance de calibración'
        }
        if (alcance === 'Llanta Seleccionada' && !posicion) {
            newErrors.posicion = 'Debes seleccionar una posición específica'
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        // Determinar articulación según el alcance:
        // - Full o Tractor: siempre registra como "Tractor"
        // - Llanta Seleccionada: usa la articulación de la posición seleccionada
        // - Otros (Tonel 1, Dolly, Tonel 2): usa el alcance como articulación
        let registroArticulacion: string
        if (alcance === 'Full' || alcance === 'Tractor') {
            registroArticulacion = 'Tractor'
        } else if (alcance === 'Llanta Seleccionada') {
            registroArticulacion = articulacion || 'Tractor'  // Fallback a Tractor si no hay articulación
        } else {
            registroArticulacion = alcance
        }

        const record: CalibrationRecord = {
            fecha: new Date(),
            unidad,
            alcance: alcance as CalibrationScope,
            posicion: alcance === 'Llanta Seleccionada' ? posicion : undefined,
            articulacion: registroArticulacion,
            presionFinal: 0,
            usuario: 'Operador'
        }


        onSubmit(record)
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-purple-600 text-white p-4 rounded-t-xl flex items-center justify-between sticky top-0">
                    <div className="flex items-center gap-2">
                        <Target size={24} />
                        <span className="text-lg font-bold">Calibración</span>
                    </div>
                    <button onClick={onCancel} className="p-1 hover:bg-purple-700 rounded">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Info de Unidad */}
                    <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-500">Unidad</p>
                        <p className="text-xl font-bold text-gray-800">{unidad}</p>
                        {posicion && (
                            <p className="text-sm text-gray-600">Posición seleccionada: {posicion}</p>
                        )}
                    </div>

                    {/* Alcance de Calibración */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Alcance de Calibración *
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {CALIBRATION_SCOPES.map((scope) => (
                                <button
                                    key={scope}
                                    type="button"
                                    onClick={() => setAlcance(scope)}
                                    className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${alcance === scope
                                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                                        : 'border-gray-200 hover:border-purple-300'
                                        }`}
                                >
                                    {scope === 'Full' && '🔄 '}
                                    {scope}
                                </button>
                            ))}
                        </div>
                        {errors.alcance && <p className="text-red-500 text-sm mt-1">{errors.alcance}</p>}
                        {alcance === 'Llanta Seleccionada' && !posicion && (
                            <p className="text-amber-600 text-sm mt-1">
                                ⚠️ Para calibrar una llanta seleccionada, primero selecciona la posición en el diagrama
                            </p>
                        )}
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
                            className="flex-1 py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2"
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
