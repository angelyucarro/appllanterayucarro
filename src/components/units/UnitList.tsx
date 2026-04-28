import type { Unit } from '@/types'

import { Edit, Trash2 } from 'lucide-react'

interface UnitListProps {
    units: Unit[]
    onEdit: (unit: Unit) => void
    onDelete: (unitId: string) => void
    selectedIds: Set<string>
    onToggleSelect: (id: string) => void
    onToggleSelectAll: () => void
}

export function UnitList({ units, onEdit, onDelete, selectedIds, onToggleSelect, onToggleSelectAll }: UnitListProps) {
    const allSelected = units.length > 0 && units.every(u => selectedIds.has(u.unit_id))
    const someSelected = units.some(u => selectedIds.has(u.unit_id))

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
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Económico</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marca/Modelo</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Placas</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estatus</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {units.map((unit) => (
                        <tr key={unit.unit_id} className={selectedIds.has(unit.unit_id) ? 'bg-indigo-50' : ''}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                    type="checkbox"
                                    checked={selectedIds.has(unit.unit_id)}
                                    onChange={() => onToggleSelect(unit.unit_id)}
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="font-medium text-gray-900">{unit.economic_number}</div>
                                <div className="text-sm text-gray-500">{unit.vin}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{unit.brand} {unit.model}</div>
                                <div className="text-sm text-gray-500">{unit.year}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div>T: {unit.license_plate_tractor}</div>
                                <div>R1: {unit.license_plate_t1}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${unit.status === 'active' ? 'bg-green-100 text-green-800' :
                                    unit.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                    {unit.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                    onClick={() => onEdit(unit)}
                                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                                >
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => onDelete(unit.unit_id)}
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
