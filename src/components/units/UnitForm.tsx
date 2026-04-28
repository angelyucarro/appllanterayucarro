import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import type { Unit } from '@/types'
import { useEffect } from 'react'

const unitSchema = z.object({
    economic_number: z.string().min(1, 'Número económico requerido'),
    brand: z.string().optional(),
    model: z.string().optional(),
    year: z.coerce.number().optional(),
    vin: z.string().optional(),
    license_plate_tractor: z.string().optional(),
    status: z.enum(['active', 'maintenance', 'inactive']),
})

type UnitFormData = z.infer<typeof unitSchema>

interface UnitFormProps {
    initialData?: Unit
    onSubmit: (data: UnitFormData) => void
    onCancel: () => void
}

export function UnitForm({ initialData, onSubmit, onCancel }: UnitFormProps) {
    const { register, handleSubmit, formState: { errors }, reset } = useForm<UnitFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(unitSchema) as any,
        defaultValues: {
            status: 'active',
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
                    <label className="block text-sm font-medium text-gray-700">Número Económico</label>
                    <input
                        {...register('economic_number')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                    {errors.economic_number && <p className="text-red-500 text-xs mt-1">{errors.economic_number.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Estatus</label>
                    <select
                        {...register('status')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    >
                        <option value="active">Activo</option>
                        <option value="maintenance">Mantenimiento</option>
                        <option value="inactive">Inactivo</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Marca</label>
                    <input
                        {...register('brand')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Modelo</label>
                    <input
                        {...register('model')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Año</label>
                    <input
                        type="number"
                        {...register('year')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">VIN</label>
                    <input
                        {...register('vin')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Placa Tractor</label>
                    <input
                        {...register('license_plate_tractor')}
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
