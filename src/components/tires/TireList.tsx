import type { Tire } from '@/types'
import { Edit, Trash2 } from 'lucide-react'

interface TireListProps {
    tires: Tire[]
    onEdit: (tire: Tire) => void
    onDelete: (tireId: string) => void
    selectedIds: Set<string>
    onToggleSelect: (id: string) => void
    onToggleSelectAll: () => void
}

export function TireList({ tires, onEdit, onDelete, selectedIds, onToggleSelect, onToggleSelectAll }: TireListProps) {
    const allSelected = tires.length > 0 && tires.every(t => selectedIds.has(t.tire_id))
    const someSelected = tires.some(t => selectedIds.has(t.tire_id))


    return (
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left">
                            <input
                                type="checkbox"
                                checked={allSelected}
                                ref={input => { if (input) input.indeterminate = someSelected && !allSelected }}
                                onChange={onToggleSelectAll}
                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Serie</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marca/Modelo</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DOT</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estatus</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profundidad</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {tires.map((tire) => (
                        <tr key={tire.tire_id} className={selectedIds.has(tire.tire_id) ? 'bg-indigo-50' : ''}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                    type="checkbox"
                                    checked={selectedIds.has(tire.tire_id)}
                                    onChange={() => onToggleSelect(tire.tire_id)}
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                                {tire.serial_number}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{tire.brand}</div>
                                <div className="text-sm text-gray-500">{tire.model}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {tire.dot_code}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${tire.current_status === 'mounted' ? 'bg-green-100 text-green-800' :
                                    tire.current_status === 'storage' ? 'bg-blue-100 text-blue-800' :
                                        tire.current_status === 'damaged' ? 'bg-red-100 text-red-800' :
                                            'bg-gray-100 text-gray-800'
                                    }`}>
                                    {tire.current_status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {tire.remaining_tread_depth} mm
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                    onClick={() => onEdit(tire)}
                                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                                >
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => onDelete(tire.tire_id)}
                                    className="text-red-600 hover:text-red-900"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
