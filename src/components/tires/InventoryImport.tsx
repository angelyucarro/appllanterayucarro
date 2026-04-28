import { useState, useRef } from 'react'
import * as XLSX from 'xlsx'
import { Upload, X } from 'lucide-react'
import { tireService } from '@/services/tireService'
import type { Tire } from '@/types'

interface InventoryImportProps {
    onImportComplete: () => void
}

export function InventoryImport({ onImportComplete }: InventoryImportProps) {
    const [isProcessing, setIsProcessing] = useState(false)
    const [importStats, setImportStats] = useState<{ total: number, success: number, errors: string[] } | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsProcessing(true)
        setImportStats(null)

        const reader = new FileReader()
        reader.onload = async (evt) => {
            try {
                const bstr = evt.target?.result
                const wb = XLSX.read(bstr, { type: 'binary' })
                const wsname = wb.SheetNames[0]
                const ws = wb.Sheets[wsname]
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const data: any[] = XLSX.utils.sheet_to_json(ws)

                await processImport(data)
            } catch (error) {
                console.error('Error reading file:', error)
                setImportStats({ total: 0, success: 0, errors: ['Error al leer el archivo'] })
                setIsProcessing(false)
            } finally {
                if (fileInputRef.current) {
                    fileInputRef.current.value = ''
                }
            }
        }
        reader.readAsBinaryString(file)
    }

    const processImport = async (data: any[]) => {
        let successCount = 0
        const errors: string[] = []

        for (const [index, row] of data.entries()) {
            try {
                // Validate required fields
                if (!row.TyreSerialNumber || !row.TyreMakeName) {
                    errors.push(`Fila ${index + 2}: Falta Número de Serie o Marca`)
                    continue
                }

                // Map CSV columns to Tire model
                const tireData: Partial<Tire> = {
                    serial_number: String(row.TyreSerialNumber),
                    brand: String(row.TyreMakeName),
                    model: row.TyrePattern ? String(row.TyrePattern) : undefined,
                    pattern: row.TyrePattern ? String(row.TyrePattern) : undefined,
                    dot_code: row.TyreDotCode ? String(row.TyreDotCode) : undefined,
                    current_status: 'storage', // Default to storage
                    remaining_tread_depth: row.TreadDepth ? Number(row.TreadDepth) : undefined,
                    purchase_price: row.Cost ? Number(row.Cost) : undefined,
                    total_mileage: 0,
                    retreaded: false,
                    retread_count: 0
                }

                // Check for duplicates (simple check, improved by DB unique constraint)
                const existing = await tireService.getTireBySerial(tireData.serial_number!)
                if (existing) {
                    errors.push(`Fila ${index + 2}: Serie ${tireData.serial_number} ya existe`)
                    continue
                }

                await tireService.createTire(tireData as any)
                successCount++
            } catch (error: any) {
                console.error(`Error importing row ${index}:`, error)
                errors.push(`Fila ${index + 2} (${row.TyreSerialNumber || 'Desconocido'}): ${error.message || 'Error desconocido'}`)
            }
        }

        setImportStats({
            total: data.length,
            success: successCount,
            errors: errors
        })
        setIsProcessing(false)
        if (successCount > 0) {
            onImportComplete()
        }
    }

    return (
        <div className="p-4 border rounded-lg bg-gray-50">
            <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Upload size={20} />
                Importar Inventario
            </h3>

            {!isProcessing && !importStats && (
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Formato esperado CSV/Excel con columnas:
                        <span className="font-mono text-xs bg-gray-200 p-1 rounded ml-1">TyreSerialNumber, TyreMakeName, TyrePattern, TyreDotCode</span>
                    </p>
                    <input
                        type="file"
                        accept=".csv, .xlsx, .xls"
                        onChange={handleFileUpload}
                        ref={fileInputRef}
                        className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-indigo-50 file:text-indigo-700
                hover:file:bg-indigo-100"
                    />
                </div>
            )}

            {isProcessing && (
                <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <span className="ml-3 text-indigo-600">Procesando archivo...</span>
                </div>
            )}

            {importStats && (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 p-3 rounded-md border border-green-200">
                            <p className="text-xs text-green-600 uppercase font-bold">Importados</p>
                            <p className="text-2xl font-bold text-green-800">{importStats.success} / {importStats.total}</p>
                        </div>
                        <div className="bg-red-50 p-3 rounded-md border border-red-200">
                            <p className="text-xs text-red-600 uppercase font-bold">Errores</p>
                            <p className="text-2xl font-bold text-red-800">{importStats.errors.length}</p>
                        </div>
                    </div>

                    {importStats.errors.length > 0 && (
                        <div className="max-h-40 overflow-y-auto bg-white border rounded p-2 text-xs text-red-600 space-y-1">
                            {importStats.errors.map((err, idx) => (
                                <div key={idx} className="flex items-start gap-1">
                                    <X size={12} className="mt-0.5 flex-shrink-0" />
                                    <span>{err}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    <button
                        onClick={() => setImportStats(null)}
                        className="text-sm text-indigo-600 hover:text-indigo-800 underline"
                    >
                        Importar otro archivo
                    </button>
                </div>
            )}
        </div>
    )
}
