import { useState } from 'react'
import { Link, useLocation, Outlet } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
    Truck,
    Disc,
    ClipboardList,
    BarChart3,
    Settings,
    Menu,
    LogOut,
    User,
    ArrowLeftRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
    isOpen: boolean
    setIsOpen: (isOpen: boolean) => void
}

function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
    const location = useLocation()

    const menuItems = [
        { icon: BarChart3, label: 'Dashboard', path: '/' },
        { icon: Truck, label: 'Unidades', path: '/units' },
        { icon: Disc, label: 'Llantas', path: '/tires' },
        { icon: ArrowLeftRight, label: 'Movimientos', path: '/movements' },
        { icon: ClipboardList, label: 'Eventos', path: '/events' },
        { icon: Settings, label: 'Configuración', path: '/settings' },
    ]

    return (
        <>
            {/* Mobile overlay */}
            <div
                className={cn(
                    "fixed inset-0 z-20 bg-black/50 transition-opacity lg:hidden",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsOpen(false)}
            />

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex h-16 items-center justify-center border-b border-slate-700">
                    <h1 className="text-xl font-bold tracking-wider">GESTIÓN LLANTAS</h1>
                </div>

                <nav className="mt-6 flex-1 px-4 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon
                        const isActive = location.pathname === item.path
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                                    isActive
                                        ? "bg-slate-700 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                )}
                                onClick={() => setIsOpen(false)}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-slate-700">
                    <div className="flex items-center gap-3 px-4 py-3 text-slate-400">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                            <User size={16} />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">Usuario</p>
                            <p className="text-xs truncate">Operador</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    )
}

function Header({ toggleSidebar }: { toggleSidebar: () => void }) {
    const { signOut } = useAuth()

    return (
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 lg:px-8">
            <button
                onClick={toggleSidebar}
                className="p-2 -ml-2 rounded-md lg:hidden hover:bg-gray-100"
            >
                <Menu size={24} />
            </button>

            <div className="ml-auto flex items-center gap-4">
                <button
                    onClick={signOut}
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600 transition-colors"
                >
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
            </div>
        </header>
    )
}



export function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <Header toggleSidebar={() => setSidebarOpen(true)} />

                <main className="flex-1 overflow-auto p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
