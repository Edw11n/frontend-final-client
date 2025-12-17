// src/components/ProtectedRoute.tsx
import { ReactElement } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'

interface ProtectedRouteProps {
// `children` es el componente que se va a proteger (ej: Dashboard, NotesView)
children: ReactElement
}

/**
 * Componente de ruta protegida.
 * Redirige al usuario al login si no está autenticado.
 */
function ProtectedRoute({ children }: ProtectedRouteProps): ReactElement {
// 1. Obtenemos el estado de autenticación de nuestro store persistente
const { isLoggedIn, token, isLoading } = useAuth()

// 2. Si está cargando, mostrar pantalla de carga
if (isLoading) {
  return <div className="loadingScreen">Cargando sesión...</div>
}

// 3. Verificación de seguridad
if (!isLoggedIn || !token) {
    // Si no está logueado, redirige a la ruta principal (login)
    console.log('🔒 No autenticado, redirigiendo a login');
    return <Navigate to="/" replace />
}

// 4. Si está logueado, renderiza los componentes hijos
console.log('✅ Usuario autenticado, permitiendo acceso');
return children
}

export default ProtectedRoute