import { Wrench, ArrowDownToLine, ArrowUpFromLine, Gauge } from 'lucide-react'
import type { OperatorAction } from '@/types/operatorTypes'

interface TireActionPanelProps {
    position: string
    hasTire: boolean
    onActionSelect: (action: OperatorAction) => void
}

export function TireActionPanel({ position, hasTire, onActionSelect }: TireActionPanelProps) {
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Posición: <span className="text-indigo-600 font-mono">{position}</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
                {/* Desmontaje - solo si hay llanta */}
                <button
                    onClick={() => onActionSelect('dismount')}
                    disabled={!hasTire}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${hasTire
                            ? 'border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer'
                            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    <ArrowDownToLine size={28} />
                    <span className="font-medium">Desmontaje</span>
                </button>

                {/* Montaje - solo si NO hay llanta */}
                <button
                    onClick={() => onActionSelect('mount')}
                    disabled={hasTire}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${!hasTire
                            ? 'border-green-200 bg-green-50 hover:bg-green-100 text-green-700 cursor-pointer'
                            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    <ArrowUpFromLine size={28} />
                    <span className="font-medium">Montaje</span>
                </button>

                {/* Reparación - solo si hay llanta */}
                <button
                    onClick={() => onActionSelect('repair')}
                    disabled={!hasTire}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${hasTire
                            ? 'border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 cursor-pointer'
                            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    <Wrench size={28} />
                    <span className="font-medium">Reparación</span>
                </button>

                {/* Calibración - solo si hay llanta */}
                <button
                    onClick={() => onActionSelect('calibration')}
                    disabled={!hasTire}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${hasTire
                            ? 'border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer'
                            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    <Gauge size={28} />
                    <span className="font-medium">Calibración</span>
                </button>
            </div>

            <p className="text-xs text-gray-500 mt-4 text-center">
                {hasTire
                    ? 'Llanta instalada. Disponible: Desmontaje, Reparación, Calibración'
                    : 'Sin llanta. Disponible: Montaje'}
            </p>
        </div>
    )
}
