import { useState, useMemo } from 'react'
import { Plus, Search, Trash2, Truck } from 'lucide-react'
import { UnitList } from '@/components/units/UnitList'
import { UnitForm } from '@/components/units/UnitForm'
import type { Unit } from '@/types'
import { unitService } from '@/services/unitService'
import { resetVehicleCatalog } from '@/services/vehicleService'
import { useEffect } from 'react'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'


export default function UnitsPage() {
    const [units, setUnits] = useState<Unit[]>([])
    const [loading, setLoading] = useState(true)
    const [isCreating, setIsCreating] = useState(false)
    const [editingUnit, setEditingUnit] = useState<Unit | undefined>(undefined)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

    const filteredUnits = useMemo(() => {
        return units.filter(unit =>
            unit.economic_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            unit.vin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            unit.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            unit.model?.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [units, searchTerm])

    const handleToggleSelect = (id: string) => {
        const newSelected = new Set(selectedIds)
        if (newSelected.has(id)) {
            newSelected.delete(id)
        } else {
            newSelected.add(id)
        }
        setSelectedIds(newSelected)
    }

    const handleToggleSelectAll = () => {
        if (selectedIds.size === filteredUnits.length && filteredUnits.length > 0) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(filteredUnits.map(u => u.unit_id)))
        }
    }

    const handleBulkDelete = async () => {
        if (!confirm(`¿Estás seguro de eliminar ${selectedIds.size} unidades?`)) return

        try {
            // Delete sequentially or via bulk API if available. 
            // unitService.deleteUnit is single. Loop for now.
            for (const id of selectedIds) {
                await unitService.deleteUnit(id)
            }
            resetVehicleCatalog()
            setSelectedIds(new Set())
            loadUnits()
        } catch (error) {
            console.error('Error deleting units:', error)
            alert('Error al eliminar unidades')
        }
    }

    useEffect(() => {
        loadUnits()
    }, [])

    const loadUnits = async () => {
        try {
            const data = await unitService.getUnits()
            setUnits(data)
        } catch (error) {
            console.error('Error loading units:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (data: any) => {
        try {
            // Hardcoded company_id for now as we don't have full auth company context connected yet
            // In real app, get from auth context
            await unitService.createUnit({ ...data, company_id: '00000000-0000-0000-0000-000000000000', current_odometer: 0 })
            resetVehicleCatalog()
            setIsCreating(false)
            loadUnits()
        } catch (error) {
            console.error('Error creating unit:', error)
            alert('Error al crear unidad')
        }
    }

    const handleUpdate = async (data: any) => {
        if (!editingUnit) return
        try {
            await unitService.updateUnit(editingUnit.unit_id, data)
            resetVehicleCatalog()
            setEditingUnit(undefined)
            loadUnits()
        } catch (error) {
            console.error('Error updating unit:', error)
            alert('Error al actualizar unidad')
        }
    }

    const handleDelete = async (unitId: string) => {
        if (!confirm('¿Estás seguro de eliminar esta unidad?')) return
        try {
            await unitService.deleteUnit(unitId)
            resetVehicleCatalog()
            loadUnits()
        } catch (error) {
            console.error('Error deleting unit:', error)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between sm:flex-row flex-col gap-4">
                    <h1 className="text-2xl font-bold text-gray-900">Gestión de Unidades</h1>
                    <div className="flex gap-2 w-full sm:w-auto">
                        {selectedIds.size > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 justify-center"
                            >
                                <Trash2 size={20} />
                                <span>Eliminar ({selectedIds.size})</span>
                            </button>
                        )}
                        <button
                            onClick={() => setIsCreating(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex-1 sm:flex-none justify-center"
                        >
                            <Plus size={20} />
                            <span>Nueva Unidad</span>
                        </button>
                    </div>
                </div>

                {!isCreating && !editingUnit && units.length > 0 && (
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Buscar por económico, VIN, marca o modelo..."
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                )}
            </div>

            {(isCreating || editingUnit) ? (
                <div className="bg-white p-6 rounded-lg shadow animate-in slide-in-from-top-4 duration-200">
                    <h2 className="text-lg font-medium mb-4">{isCreating ? 'Nueva Unidad' : 'Editar Unidad'}</h2>
                    <UnitForm
                        initialData={editingUnit}
                        onSubmit={isCreating ? handleCreate : handleUpdate}
                        onCancel={() => {
                            setIsCreating(false)
                            setEditingUnit(undefined)
                        }}
                    />
                </div>
            ) : (
                <>
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <LoadingSpinner text="Cargando unidades..." size={40} />
                        </div>
                    ) : units.length === 0 ? (
                        <EmptyState
                            title="No hay unidades registradas"
                            description="Comienza agregando unidades a tu flota para gestionar sus llantas."
                            icon={Truck}
                            action={
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setIsCreating(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                    >
                                        <Plus size={20} />
                                        <span>Crear primera unidad</span>
                                    </button>
                                    <button
                                        onClick={async () => {
                                            if (confirm('¿Importar catálogo inicial desde Excel?')) {
                                                const { seedUnitsFromExcel } = await import('@/services/seedService')
                                                await seedUnitsFromExcel()
                                                loadUnits()
                                            }
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                                    >
                                        <span>Importar Excel</span>
                                    </button>
                                </div>
                            }
                        />
                    ) : (
                        <UnitList
                            units={filteredUnits}
                            onEdit={setEditingUnit}
                            onDelete={handleDelete}
                            selectedIds={selectedIds}
                            onToggleSelect={handleToggleSelect}
                            onToggleSelectAll={handleToggleSelectAll}
                        />
                    )}
                </>
            )}
        </div>
    )
}
