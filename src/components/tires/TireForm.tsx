import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import type { Tire } from '@/types'
import { useEffect } from 'react'
const tireSchema = z.object({
    serial_number: z.string().min(1, 'Número de serie requerido'),
    brand: z.string().min(1, 'Marca requerida'),
    model: z.string().optional(),
    pattern: z.string().optional(),
    dot_code: z.string().optional(),
    current_status: z.enum(['mounted', 'storage', 'repair', 'damaged', 'scrap']),
    remaining_tread_depth: z.coerce.number().optional(),
    purchase_price: z.coerce.number().optional()
})

type TireFormData = z.infer<typeof tireSchema>

interface TireFormProps {
    initialData?: Tire
    onSubmit: (data: TireFormData) => void
    onCancel: () => void
}

export function TireForm({ initialData, onSubmit, onCancel }: TireFormProps) {
    const { register, handleSubmit, formState: { errors }, reset } = useForm<TireFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(tireSchema) as any,
        defaultValues: {
            current_status: 'storage',
            ...initialData
        }
    })

    useEffect(() => {
        if (initialData) {
            reset(initialData)
        }
    }, [initialData, reset])

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Número de Serie</label>
                    <input
                        {...register('serial_number')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                    {errors.serial_number && <p className="text-red-500 text-xs mt-1">{errors.serial_number.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Estatus</label>
                    <select
                        {...register('current_status')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    >
                        <option value="storage">Almacén</option>
                        <option value="mounted">Montada</option>
                        <option value="repair">Reparación</option>
                        <option value="damaged">Dañada</option>
                        <option value="scrap">Scrap</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Marca</label>
                    <input
                        {...register('brand')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                    {errors.brand && <p className="text-red-500 text-xs mt-1">{errors.brand.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Modelo</label>
                    <input
                        {...register('model')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Diseño (Patrón)</label>
                    <input
                        {...register('pattern')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">DOT</label>
                    <input
                        {...register('dot_code')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Profundidad (mm)</label>
                    <input
                        type="number"
                        step="0.1"
                        {...register('remaining_tread_depth')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Costo de Compra</label>
                    <input
                        type="number"
                        {...register('purchase_price')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                >
                    Guardar
                </button>
            </div>
        </form>
    )
}
