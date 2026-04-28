import { useState, useEffect, useMemo } from 'react'
import { Plus, Upload, Download, Search, Trash2 } from 'lucide-react'
import { TireList } from '@/components/tires/TireList'
import { TireForm } from '@/components/tires/TireForm'
import { InventoryImport } from '@/components/tires/InventoryImport'
import type { Tire } from '@/types'
import { tireService } from '@/services/tireService'
import { excelService } from '@/services/excelService'

import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { PackageOpen } from 'lucide-react'

export default function TiresPage() {
    const [tires, setTires] = useState<Tire[]>([])
    const [loading, setLoading] = useState(true)
    const [isCreating, setIsCreating] = useState(false)
    const [isImporting, setIsImporting] = useState(false)
    const [editingTire, setEditingTire] = useState<Tire | undefined>(undefined)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

    const filteredTires = useMemo(() => {
        return tires.filter(tire =>
            tire.serial_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tire.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tire.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tire.dot_code?.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [tires, searchTerm])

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
        if (selectedIds.size === filteredTires.length && filteredTires.length > 0) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(filteredTires.map(t => t.tire_id)))
        }
    }

    const handleBulkDelete = async () => {
        if (!confirm(`¿Estás seguro de eliminar ${selectedIds.size} llantas?`)) return

        try {
            for (const id of selectedIds) {
                await tireService.deleteTire(id)
            }
            setSelectedIds(new Set())
            loadTires()
        } catch (error) {
            console.error('Error deleting tires:', error)
            alert('Error al eliminar llantas')
        }
    }

    useEffect(() => {
        loadTires()
    }, [])

    const loadTires = async () => {
        try {
            const data = await tireService.getTires()
            setTires(data)
        } catch (error) {
            console.error('Error loading tires:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (data: any) => {
        try {
            await tireService.createTire({
                ...data,
                // Default values for fields not in form
                total_mileage: 0,
                retreaded: false,
                retread_count: 0
            })
            setIsCreating(false)
            loadTires()
        } catch (error) {
            console.error('Error creating tire:', error)
            alert('Error al crear llanta')
        }
    }

    const handleUpdate = async (data: any) => {
        if (!editingTire) return
        try {
            await tireService.updateTire(editingTire.tire_id, data)
            setEditingTire(undefined)
            loadTires()
        } catch (error) {
            console.error('Error updating tire:', error)
            alert('Error al actualizar llanta')
        }
    }

    const handleDelete = async (tireId: string) => {
        if (!confirm('¿Estás seguro de eliminar esta llanta?')) return
        try {
            await tireService.deleteTire(tireId)
            loadTires()
        } catch (error) {
            console.error('Error deleting tire:', error)
        }
    }

    // Added handleExport function
    const handleExport = () => {
        // Format data for export
        const exportData = tires.map(t => ({
            ID: t.serial_number,
            Marca: t.brand,
            Modelo: t.model,
            Posición: t.current_position || 'Almacén',
            Unidad: t.current_unit_id || 'N/A',
            Estatus: t.current_status,
            Profundidad: t.remaining_tread_depth,
            Costo: t.purchase_price
        }))
        excelService.exportToExcel(exportData, 'Inventario_Llantas')
    }


    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center sm:flex-row flex-col gap-4">
                    <h1 className="text-2xl font-bold text-gray-900">Inventario de Llantas</h1>
                    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
                        {selectedIds.size > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 whitespace-nowrap"
                            >
                                <Trash2 size={20} />
                                <span>Eliminar ({selectedIds.size})</span>
                            </button>
                        )}
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-md hover:bg-gray-50 whitespace-nowrap"
                        >
                            <Download size={20} />
                            <span className="hidden sm:inline">Exportar Excel</span>
                        </button>
                        <button
                            onClick={() => setIsImporting(!isImporting)}
                            className={`flex items-center gap-2 px-4 py-2 border rounded-md whitespace-nowrap ${isImporting ? 'bg-gray-100 border-gray-400' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
                        >
                            <Upload size={20} />
                            <span className="hidden sm:inline">{isImporting ? 'Cancelar' : 'Importar'}</span>
                        </button>
                        <button
                            onClick={() => setIsCreating(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 whitespace-nowrap"
                        >
                            <Plus size={20} />
                            <span>Nueva Llanta</span>
                        </button>
                    </div>
                </div>

                {!isImporting && !isCreating && !editingTire && tires.length > 0 && (
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Buscar por serie, marca, diseño o DOT..."
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                )}
            </div>

            {isImporting ? (
                <div className="bg-white p-6 rounded-lg shadow mb-6 animate-in slide-in-from-top-4 duration-200">
                    <h2 className="text-lg font-medium mb-4">Importar Inventario</h2>
                    <InventoryImport onImportComplete={() => {
                        setIsImporting(false)
                        loadTires()
                    }} />
                </div>
            ) : (isCreating || editingTire) ? (
                <div className="bg-white p-6 rounded-lg shadow animate-in slide-in-from-top-4 duration-200">
                    <h2 className="text-lg font-medium mb-4">{isCreating ? 'Nueva Llanta' : 'Editar Llanta'}</h2>
                    <TireForm
                        initialData={editingTire}
                        onSubmit={isCreating ? handleCreate : handleUpdate}
                        onCancel={() => {
                            setIsCreating(false)
                            setEditingTire(undefined)
                        }}
                    />
                </div>
            ) : (
                <>
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <LoadingSpinner text="Cargando inventario..." size={40} />
                        </div>
                    ) : tires.length === 0 ? (
                        <EmptyState
                            title="No hay llantas registradas"
                            description="Comienza agregando llantas manualmente o importa tu inventario desde un archivo Excel."
                            icon={PackageOpen}
                            action={
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setIsCreating(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                    >
                                        <Plus size={20} />
                                        <span>Crear primera llanta</span>
                                    </button>
                                    <button
                                        onClick={async () => {
                                            if (confirm('¿Cargar inventario inicial desde Inventario.xlsx?')) {
                                                const { seedTiresFromExcel } = await import('@/services/seedService')
                                                await seedTiresFromExcel()
                                                loadTires()
                                            }
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                                    >
                                        <span>Cargar Inventario Inicial</span>
                                    </button>
                                </div>
                            }
                        />
                    ) : (
                        <TireList
                            tires={filteredTires}
                            onEdit={setEditingTire}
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
