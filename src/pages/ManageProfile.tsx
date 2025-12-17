import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { API_URL } from '../config/api';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import AvatarUpload from '../components/AvatarUpload';

interface ToastNotification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

function ManageProfile() {
  const { user, token, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showDeleteAccountConfirm, setShowDeleteAccountConfirm] = useState(false);
  
  // Estados para acordeones
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    personal: true,
    password: false,
    security: false,
  });

  // Estados para visibilidad de contraseñas
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    if (!user || !token) {
      navigate('/', { replace: true });
    } else {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user, token, navigate]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts([...toasts, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(toasts.filter(toast => toast.id !== id));
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) return;

    if (!formData.name.trim()) {
      showToast('El nombre no puede estar vacío', 'error');
      return;
    }

    if (!formData.email.trim()) {
      showToast('El email no puede estar vacío', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/${user?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
        }),
      });

      if (response.ok) {
        showToast('Datos personales actualizados correctamente', 'success');
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'No se pudo actualizar el perfil', 'error');
      }
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      showToast('Error al actualizar el perfil', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) return;

    if (!passwordData.currentPassword) {
      showToast('Debes ingresa tu contraseña actual', 'error');
      return;
    }

    if (!passwordData.newPassword) {
      showToast('Debes ingresar una nueva contraseña', 'error');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showToast('La nueva contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/${user?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          password: passwordData.newPassword,
        }),
      });

      if (response.ok) {
        showToast('Contraseña actualizada correctamente', 'success');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setExpandedSections(prev => ({ ...prev, password: false }));
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'No se pudo actualizar la contraseña', 'error');
      }
    } catch (error) {
      console.error('Error actualizando contraseña:', error);
      showToast('Error al actualizar la contraseña', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Has cerrado sesión correctamente', 'success');
    setTimeout(() => navigate('/'), 1500);
  };

  const handleDeleteAccount = async () => {
    if (!token) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/${user?.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        showToast('Tu cuenta ha sido eliminada correctamente', 'success');
        logout();
        setTimeout(() => navigate('/'), 1500);
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'No se pudo eliminar la cuenta', 'error');
      }
    } catch (error) {
      console.error('Error eliminando cuenta:', error);
      showToast('Error al eliminar la cuenta', 'error');
    } finally {
      setLoading(false);
      setShowDeleteAccountConfirm(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Botón Volver */}
        <button
          onClick={() => navigate('/dashboard')}
          className="text-blue-600 hover:text-blue-700 font-semibold mb-8 flex items-center gap-2 transition-colors group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Volver al Dashboard
        </button>

        {/* Header Centrado */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-2xl">👤</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Administrar Perfil</h1>
          <p className="text-gray-600 text-lg">Gestiona tu cuenta y configuración de seguridad</p>
        </div>

        {/* Sección: Información Personal */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-4 overflow-hidden">
          <button
            onClick={() => toggleSection('personal')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-lg">👤</span>
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-800">Información Personal</h3>
                <p className="text-sm text-gray-500">Nombre y correo electrónico</p>
              </div>
            </div>
            <span className={`text-2xl text-gray-400 transition-transform ${expandedSections.personal ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedSections.personal && (
            <form onSubmit={handleUpdateProfile} className="px-6 py-6 border-t border-gray-100 space-y-6">
              {/* Avatar Upload */}
              <div className="flex justify-center pb-6 border-b border-gray-200">
                <AvatarUpload
                  currentAvatarUrl={user?.avatar}
                  onUploadSuccess={async (url) => {
                    try {
                      const response = await fetch(`${API_URL}/users/${user?.id}`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`,
                        },
                        body: JSON.stringify({ avatar: url }),
                      });

                      if (response.ok) {
                        // Actualizar el usuario en el authStore
                        updateUser({ avatar: url });
                        showToast('Foto de perfil actualizada correctamente', 'success');
                      } else {
                        showToast('Error al actualizar la foto de perfil', 'error');
                      }
                    } catch (error) {
                      showToast('Error al actualizar la foto de perfil', 'error');
                    }
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Tu nombre completo"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="tu@email.com"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                >
                  {loading ? 'Guardando...' : '✓ Guardar Cambios'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sección: Cambiar Contraseña */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-4 overflow-hidden">
          <button
            onClick={() => toggleSection('password')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <span className="text-lg">🔐</span>
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-800">Cambiar Contraseña</h3>
                <p className="text-sm text-gray-500">Actualiza tu contraseña de acceso</p>
              </div>
            </div>
            <span className={`text-2xl text-gray-400 transition-transform ${expandedSections.password ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedSections.password && (
            <form onSubmit={handleUpdatePassword} className="px-6 py-6 border-t border-gray-100 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Contraseña Actual
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? "text" : "password"}
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
                    placeholder="Ingresa tu contraseña actual"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  >
                    {showPasswords.current ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  >
                    {showPasswords.new ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Confirmar Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
                    placeholder="Confirma tu nueva contraseña"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  >
                    {showPasswords.confirm ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                >
                  {loading ? 'Actualizando...' : '✓ Actualizar Contraseña'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sección: Seguridad */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <button
            onClick={() => toggleSection('security')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-lg">🔒</span>
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-800">Seguridad de la Cuenta</h3>
                <p className="text-sm text-gray-500">Opciones de sesión y seguridad</p>
              </div>
            </div>
            <span className={`text-2xl text-gray-400 transition-transform ${expandedSections.security ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedSections.security && (
            <div className="px-6 py-6 border-t border-gray-100 space-y-4">
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-red-700 mb-4">
                  ⚠️ Al cerrar sesión, serás desconectado de tu cuenta en este dispositivo.
                </p>
              </div>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                🚪 Cerrar Sesión
              </button>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200 mb-4">
                  <p className="text-sm text-orange-700 font-semibold">
                    ⚠️ Zona de Peligro
                  </p>
                  <p className="text-sm text-orange-600 mt-2">
                    Esta acción es permanente y no se puede deshacer. Se eliminarán todos tus datos de la cuenta.
                  </p>
                </div>
                <button
                  onClick={() => setShowDeleteAccountConfirm(true)}
                  disabled={loading}
                  className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                >
                  🗑️ Eliminar Cuenta Permanentemente
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Toasts */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      {/* Confirm Logout Dialog */}
      <ConfirmDialog
        isOpen={showLogoutConfirm}
        title="Cerrar Sesión"
        message="¿Estás seguro de que deseas cerrar sesión?"
        confirmText="Cerrar Sesión"
        cancelText="Cancelar"
        isDangerous={true}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />

      {/* Confirm Delete Account Dialog */}
      <ConfirmDialog
        isOpen={showDeleteAccountConfirm}
        title="Eliminar Cuenta Permanentemente"
        message="¿Estás completamente seguro? Se eliminarán todos tus datos, notas, comentarios y favoritos. Esta acción NO se puede deshacer."
        confirmText="Sí, Eliminar Mi Cuenta"
        cancelText="Cancelar"
        isDangerous={true}
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteAccountConfirm(false)}
      />
    </div>
  );
}

export default ManageProfile;
