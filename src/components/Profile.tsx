import { useNavigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import { useState } from 'react'
import ConfirmDialog from './ConfirmDialog'

interface ProfileProps {
  onClose: () => void
  onLogout?: (message: string) => void
}

function Profile({ onClose, onLogout }: ProfileProps) {
const navigate = useNavigate()
const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

// Obtener los datos del usuario logueado y la acción de logout
const { user, logout } = useAuth()

// Datos del usuario
const userName = user?.name || 'Usuario'
const userEmail = user?.email || 'email@desconocido.com'
const userAvatar = user?.avatar || '/profile.png'

const handleLogoutConfirm = () => {
    // 2. Ejecutar la acción 'logout'
    // Esto limpia: state.token, state.user, state.isLoggedIn y 
    // automáticamente limpia LocalStorage.
    logout()
    setShowLogoutConfirm(false)
    
    // Si existe callback del padre (Dashboard), usarlo para mostrar Toast
    if (onLogout) {
      onLogout('Has cerrado sesión correctamente')
      // No cerrar nada, dejar que Dashboard maneje todo
    }
}

const handleManageProfile = () => {
    navigate('/manage-profile')
    onClose()
}

const handleBackdropClick = (e: React.MouseEvent) => {
    // Solo cerrar si se hace clic en el backdrop, no en el contenido
    if (e.target === e.currentTarget) {
        onClose()
    }
}

// **Nota:** En una aplicación real, probablemente harías una comprobación para no 
// renderizar este componente si 'user' es null, pero asumimos que es un componente 
// que solo se muestra cuando el usuario está logueado.

return (
    <>
      <ConfirmDialog
        isOpen={showLogoutConfirm}
        title="Cerrar sesión"
        message="¿Estás seguro de que deseas cerrar tu sesión?"
        confirmText="Cerrar sesión"
        cancelText="Cancelar"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
      />
      <div 
          className="fixed inset-0 bg-black/50 flex items-start justify-end z-50 pt-16 pr-4"
          onClick={handleBackdropClick}
      >
        <div className="bg-white rounded-xl shadow-2xl p-6 w-80 animate-fadeIn">
            {/* Header con avatar y datos */}
            <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
                <img src={userAvatar} alt={userName} className="w-14 h-14 rounded-full object-cover ring-2 ring-gray-100" />
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-gray-800 truncate">{userName}</h3>
                    <p className="text-sm text-gray-500 truncate">{userEmail}</p>
                </div>
            </div>

            {/* Botones */}
            <div className="flex flex-col gap-3 pt-6">
                <button
                    className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                    onClick={handleManageProfile}
                >
                    Administrar Perfil
                </button>
                <button
                    className="w-full bg-red-600 text-white py-2.5 rounded-lg font-semibold hover:bg-red-700 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                    onClick={() => setShowLogoutConfirm(true)}
                >
                    Cerrar sesión
                </button>
            </div>

            {/* Hint */}
            <p className="text-xs text-gray-400 text-center mt-5">Haz clic fuera para cerrar</p>
        </div>
    </div>
    </>
)
}

export default Profile