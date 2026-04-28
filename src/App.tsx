import { Routes, Route } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import UnitDetailsPage from '@/pages/UnitDetailsPage'
import UnitsPage from '@/pages/UnitsPage'
import TiresPage from '@/pages/TiresPage'
import Dashboard from '@/pages/Dashboard'
import OperatorModule from '@/pages/OperatorModule'
import UserManagement from '@/pages/UserManagement'
import Settings from '@/pages/Settings'
import { useAuth } from '@/contexts/AuthContext'

import MovementsPage from '@/pages/MovementsPage'

// Placeholder components
const Login = () => <div className="flex h-screen items-center justify-center">Login Page</div>
const Events = () => <div className="text-2xl font-bold">Registro de Eventos</div>

// Mock PrivateRoute
const PublicRoute = ({ children }: { children: React.ReactNode }) => <>{children}</>

function App() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Cargando sistema...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Ruta del Módulo Operador - sin MainLayout para experiencia simplificada */}
      <Route path="/operator" element={<OperatorModule />} />
      <Route element={<MainLayout />}>
        <Route path="/" element={<PublicRoute><Dashboard /></PublicRoute>} />
        <Route path="/units" element={<PublicRoute><UnitsPage /></PublicRoute>} />
        <Route path="/units/:id" element={<PublicRoute><UnitDetailsPage /></PublicRoute>} />
        <Route path="/tires" element={<PublicRoute><TiresPage /></PublicRoute>} />
        <Route path="/movements" element={<PublicRoute><MovementsPage /></PublicRoute>} />
        <Route path="/events" element={<PublicRoute><Events /></PublicRoute>} />
        <Route path="/settings" element={<PublicRoute><Settings /></PublicRoute>} />
        <Route path="/settings/users" element={<PublicRoute><UserManagement /></PublicRoute>} />
      </Route>
    </Routes>
  )
}

export default App


