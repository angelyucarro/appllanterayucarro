import { useEffect, useState, useMemo } from 'react'
import { tireService } from '@/services/tireService'
import type { Tire } from '@/types'
import {
    getDismountRecords,
    getMountRecords,
    getCalibrationRecords,
    getRepairRecords
} from '@/services/operatorService'
import type { DismountRecord, MountRecord, CalibrationRecord, RepairRecord } from '@/types/operatorTypes'
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts'
import {
    ArrowDownCircle,
    ArrowUpCircle,
    Wrench,
    Gauge,
    Disc,
    Activity,
    AlertTriangle,
    TrendingUp,
    Clock,
    FileSpreadsheet
} from 'lucide-react'
import { exportMovimientosDiarios } from '@/services/operatorService'

// ─── Tipos internos ───────────────────────────────────────
interface ActivityItem {
    id: string
    tipo: 'Desmontaje' | 'Montaje' | 'Reparación' | 'Calibración'
    fecha: Date
    unidad: string
    posicion: string
    folio?: string
    detalle: string
}

// ─── Helpers ──────────────────────────────────────────────
function formatDate(date: Date): string {
    try {
        return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
    } catch {
        return '—'
    }
}

function formatTime(date: Date): string {
    try {
        return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    } catch {
        return ''
    }
}

function getWeekLabel(date: Date): string {
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    if (diff === 0) return 'Hoy'
    if (diff === 1) return 'Ayer'
    if (diff < 7) return `Hace ${diff}d`
    return formatDate(date)
}

// ─── Componente Dashboard ─────────────────────────────────
export default function Dashboard() {
    const [tires, setTires] = useState<Tire[]>([])
    const [loading, setLoading] = useState(true)
    const [dismounts, setDismounts] = useState<DismountRecord[]>([])
    const [mounts, setMounts] = useState<MountRecord[]>([])
    const [calibrations, setCalibrations] = useState<CalibrationRecord[]>([])
    const [repairs, setRepairs] = useState<RepairRecord[]>([])

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [tiresData] = await Promise.all([
                tireService.getTires()
            ])
            setTires(tiresData || [])
            setDismounts(getDismountRecords())
            setMounts(getMountRecords())
            setCalibrations(getCalibrationRecords())
            setRepairs(getRepairRecords())
        } catch (error) {
            console.error('Error cargando dashboard:', error)
        } finally {
            setLoading(false)
        }
    }

    // ─── KPIs de Inventario ───────────────────────────────
    const totalTires = tires.length
    const criticalTires = tires.filter(t => (t.remaining_tread_depth || 0) < 3).length
    const mountedTires = tires.filter(t => t.current_status === 'mounted').length

    // ─── KPIs de Actividades ──────────────────────────────
    const totalDismounts = dismounts.length
    const totalMounts = mounts.length
    const totalCalibrations = calibrations.length
    const totalRepairs = repairs.length
    const totalMovimientos = totalDismounts + totalMounts + totalCalibrations + totalRepairs

    // ─── Filtrar actividades de hoy ───────────────────────
    const today = useMemo(() => {
        const d = new Date()
        d.setHours(0, 0, 0, 0)
        return d
    }, [])

    const todayDismounts = dismounts.filter(r => new Date(r.fecha) >= today).length
    const todayMounts = mounts.filter(r => new Date(r.fecha) >= today).length
    const todayCalibrations = calibrations.filter(r => new Date(r.fecha) >= today).length
    const todayRepairs = repairs.filter(r => new Date(r.fecha) >= today).length
    const todayTotal = todayDismounts + todayMounts + todayCalibrations + todayRepairs

    // ─── Datos para gráfico de barras (por tipo) ──────────
    const barData = [
        { name: 'Desmontajes', total: totalDismounts, hoy: todayDismounts, fill: '#EF4444' },
        { name: 'Montajes', total: totalMounts, hoy: todayMounts, fill: '#22C55E' },
        { name: 'Reparaciones', total: totalRepairs, hoy: todayRepairs, fill: '#F97316' },
        { name: 'Calibraciones', total: totalCalibrations, hoy: todayCalibrations, fill: '#3B82F6' },
    ]

    // ─── Datos para pie chart de distribución ─────────────
    const pieData = [
        { name: 'Desmontajes', value: totalDismounts },
        { name: 'Montajes', value: totalMounts },
        { name: 'Reparaciones', value: totalRepairs },
        { name: 'Calibraciones', value: totalCalibrations },
    ].filter(d => d.value > 0)

    const PIE_COLORS = ['#EF4444', '#22C55E', '#F97316', '#3B82F6']

    // ─── Top causas de daño (desmontajes) ─────────────────
    const damageCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        for (const d of dismounts) {
            if (d.dano1) counts[d.dano1] = (counts[d.dano1] || 0) + 1
            if (d.dano2) counts[d.dano2] = (counts[d.dano2] || 0) + 1
        }
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([name, value]) => ({ name: name.length > 22 ? name.slice(0, 20) + '…' : name, value }))
    }, [dismounts])

    // ─── Top insumos usados (reparaciones) ────────────────
    const supplyCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        for (const r of repairs) {
            for (const insumo of r.insumos) {
                counts[insumo] = (counts[insumo] || 0) + 1
            }
        }
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
    }, [repairs])

    // ─── Actividad reciente (últimas 10) ──────────────────
    const recentActivity: ActivityItem[] = useMemo(() => {
        const items: ActivityItem[] = []

        for (const r of dismounts) {
            items.push({
                id: r.id || crypto.randomUUID(),
                tipo: 'Desmontaje',
                fecha: new Date(r.fecha),
                unidad: r.unidad,
                posicion: r.posicion,
                folio: r.folio,
                detalle: `${r.dano1}${r.destino ? ' → ' + r.destino : ''}`
            })
        }
        for (const r of mounts) {
            items.push({
                id: r.id || crypto.randomUUID(),
                tipo: 'Montaje',
                fecha: new Date(r.fecha),
                unidad: r.unidad,
                posicion: r.posicion,
                folio: r.folio,
                detalle: `Llanta ${r.tipoLlanta}${r.marca ? ' · ' + r.marca : ''}`
            })
        }
        for (const r of repairs) {
            items.push({
                id: r.id || crypto.randomUUID(),
                tipo: 'Reparación',
                fecha: new Date(r.fecha),
                unidad: r.unidad,
                posicion: r.posicion,
                folio: r.folio,
                detalle: r.insumos.join(', ')
            })
        }
        for (const r of calibrations) {
            items.push({
                id: r.id || crypto.randomUUID(),
                tipo: 'Calibración',
                fecha: new Date(r.fecha),
                unidad: r.unidad,
                posicion: r.posicion || 'N/A',
                detalle: `Alcance: ${r.alcance} · ${r.presionFinal} PSI`
            })
        }

        return items
            .sort((a, b) => b.fecha.getTime() - a.fecha.getTime())
            .slice(0, 12)
    }, [dismounts, mounts, repairs, calibrations])

    // ─── Unidades más activas ─────────────────────────────
    const topUnits = useMemo(() => {
        const counts: Record<string, number> = {}
        const allRecords = [...dismounts, ...mounts, ...repairs, ...calibrations]
        for (const r of allRecords) {
            counts[r.unidad] = (counts[r.unidad] || 0) + 1
        }
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
    }, [dismounts, mounts, repairs, calibrations])

    const getActivityIcon = (tipo: string) => {
        switch (tipo) {
            case 'Desmontaje': return <ArrowDownCircle size={16} className="text-red-500" />
            case 'Montaje': return <ArrowUpCircle size={16} className="text-green-500" />
            case 'Reparación': return <Wrench size={16} className="text-orange-500" />
            case 'Calibración': return <Gauge size={16} className="text-blue-500" />
            default: return <Activity size={16} className="text-gray-500" />
        }
    }

    const getActivityBadge = (tipo: string) => {
        const styles: Record<string, string> = {
            'Desmontaje': 'bg-red-100 text-red-700',
            'Montaje': 'bg-green-100 text-green-700',
            'Reparación': 'bg-orange-100 text-orange-700',
            'Calibración': 'bg-blue-100 text-blue-700',
        }
        return styles[tipo] || 'bg-gray-100 text-gray-700'
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* ─── Header ─────────────────────────────────── */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Operativo</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Resumen de actividades · {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <button
                    onClick={exportMovimientosDiarios}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                >
                    <FileSpreadsheet size={18} />
                    Exportar Excel
                </button>
            </div>

            {/* ─── KPI Cards: Actividades del Día ─────────── */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {/* Total hoy */}
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-5 rounded-xl shadow-lg col-span-2 md:col-span-4 lg:col-span-1">
                    <div className="flex items-center gap-2 mb-2 opacity-90">
                        <TrendingUp size={18} />
                        <span className="text-sm font-medium">Hoy</span>
                    </div>
                    <h3 className="text-4xl font-bold">{todayTotal}</h3>
                    <p className="text-sm opacity-80 mt-1">movimientos</p>
                    <div className="mt-3 pt-3 border-t border-white/20 text-xs opacity-75">
                        Total acumulado: {totalMovimientos}
                    </div>
                </div>

                {/* Desmontajes */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2 bg-red-50 text-red-500 rounded-lg">
                            <ArrowDownCircle size={20} />
                        </div>
                        <span className="text-xs font-medium text-red-500 bg-red-50 px-2 py-1 rounded-full">
                            Hoy: {todayDismounts}
                        </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{totalDismounts}</h3>
                    <p className="text-sm text-gray-500">Desmontajes</p>
                </div>

                {/* Montajes */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2 bg-green-50 text-green-500 rounded-lg">
                            <ArrowUpCircle size={20} />
                        </div>
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            Hoy: {todayMounts}
                        </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{totalMounts}</h3>
                    <p className="text-sm text-gray-500">Montajes</p>
                </div>

                {/* Reparaciones */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
                            <Wrench size={20} />
                        </div>
                        <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                            Hoy: {todayRepairs}
                        </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{totalRepairs}</h3>
                    <p className="text-sm text-gray-500">Reparaciones</p>
                </div>

                {/* Calibraciones */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                            <Gauge size={20} />
                        </div>
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                            Hoy: {todayCalibrations}
                        </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{totalCalibrations}</h3>
                    <p className="text-sm text-gray-500">Calibraciones</p>
                </div>
            </div>

            {/* ─── Inventario summary strip ────────────────── */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                        <Disc size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Total Inventario</p>
                        <h4 className="text-xl font-bold text-gray-900">{totalTires}</h4>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-2.5 bg-green-50 text-green-600 rounded-lg">
                        <Activity size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">En Uso (Montadas)</p>
                        <h4 className="text-xl font-bold text-gray-900">{mountedTires}</h4>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-2.5 bg-red-50 text-red-600 rounded-lg">
                        <AlertTriangle size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Estado Crítico (&lt;3mm)</p>
                        <h4 className="text-xl font-bold text-red-600">{criticalTires}</h4>
                    </div>
                </div>
            </div>

            {/* ─── Fila de gráficos ────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Barras: Total vs Hoy por tipo */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <TrendingUp size={18} className="text-indigo-500" />
                        Movimientos por Tipo
                    </h3>
                    {totalMovimientos === 0 ? (
                        <div className="flex items-center justify-center h-56 text-gray-400 text-sm">
                            Sin datos registrados aún
                        </div>
                    ) : (
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} barCategoryGap="20%">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                                    />
                                    <Bar dataKey="total" name="Total" radius={[4, 4, 0, 0]}>
                                        {barData.map((entry, index) => (
                                            <Cell key={`bar-${index}`} fill={entry.fill} fillOpacity={0.8} />
                                        ))}
                                    </Bar>
                                    <Bar dataKey="hoy" name="Hoy" radius={[4, 4, 0, 0]}>
                                        {barData.map((entry, index) => (
                                            <Cell key={`bar-today-${index}`} fill={entry.fill} fillOpacity={0.3} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Pie: Distribución de movimientos */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Activity size={18} className="text-indigo-500" />
                        Distribución de Actividades
                    </h3>
                    {pieData.length === 0 ? (
                        <div className="flex items-center justify-center h-56 text-gray-400 text-sm">
                            Sin datos registrados aún
                        </div>
                    ) : (
                        <div className="h-56 flex items-center">
                            <div className="w-1/2 h-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={45}
                                            outerRadius={75}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {pieData.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="w-1/2 space-y-2">
                                {pieData.map((d, i) => (
                                    <div key={d.name} className="flex items-center gap-2 text-sm">
                                        <div
                                            className="w-3 h-3 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                                        />
                                        <span className="text-gray-600">{d.name}</span>
                                        <span className="font-bold text-gray-900 ml-auto">{d.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Fila inferior: Actividad + Rankings ─────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Actividad Reciente */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-indigo-500" />
                        Actividad Reciente
                    </h3>
                    {recentActivity.length === 0 ? (
                        <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                            Sin actividades registradas
                        </div>
                    ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                            {recentActivity.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
                                >
                                    {getActivityIcon(item.tipo)}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getActivityBadge(item.tipo)}`}>
                                                {item.tipo}
                                            </span>
                                            <span className="font-semibold text-gray-900 text-sm">{item.unidad}</span>
                                            <span className="text-xs text-gray-400">Pos. {item.posicion}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 truncate mt-0.5">
                                            {item.folio && <span className="font-mono text-gray-600">#{item.folio} </span>}
                                            {item.detalle}
                                        </p>
                                    </div>
                                    <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
                                        {getWeekLabel(item.fecha)}
                                        <br />
                                        <span className="text-gray-300">{formatTime(item.fecha)}</span>
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Panel lateral: Rankings */}
                <div className="space-y-6">
                    {/* Top Unidades */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                        <h4 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-2">
                            🚛 Unidades con más movimientos
                        </h4>
                        {topUnits.length === 0 ? (
                            <p className="text-xs text-gray-400 italic">Sin datos</p>
                        ) : (
                            <div className="space-y-2">
                                {topUnits.map(([unit, count], i) => (
                                    <div key={unit} className="flex items-center gap-2">
                                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-100 text-yellow-700' :
                                            i === 1 ? 'bg-gray-100 text-gray-600' :
                                                'bg-orange-50 text-orange-500'
                                            }`}>
                                            {i + 1}
                                        </span>
                                        <span className="font-mono font-semibold text-sm text-gray-800 flex-1">{unit}</span>
                                        <span className="text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full">{count}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Top Causas de Daño */}
                    {damageCounts.length > 0 && (
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                            <h4 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-2">
                                ⚠️ Top Causas de Daño
                            </h4>
                            <div className="space-y-2">
                                {damageCounts.map(({ name, value }) => (
                                    <div key={name} className="flex items-center gap-2">
                                        <div className="flex-1">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-gray-600">{name}</span>
                                                <span className="font-bold text-gray-900">{value}</span>
                                            </div>
                                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-red-400 rounded-full transition-all"
                                                    style={{ width: `${Math.min(100, (value / (damageCounts[0]?.value || 1)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Top Insumos */}
                    {supplyCounts.length > 0 && (
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                            <h4 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-2">
                                🔧 Insumos más usados
                            </h4>
                            <div className="space-y-2">
                                {supplyCounts.map(([name, count]) => (
                                    <div key={name} className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">{name}</span>
                                        <span className="font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full text-xs">{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
