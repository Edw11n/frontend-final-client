import Toast from '../components/Toast';
import '../notificaciones.css';
import { useState, FormEvent, ChangeEvent, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
// Importamos el hook de autenticación desde nuestro store
import { useAuth } from '../store/authStore' 

function Login() {
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [rememberMe, setRememberMe] = useState<boolean>(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Obtenemos la función para el inicio de sesión
  const { loginUser } = useAuth()
  // Obtenemos el hook de navegación para redirigir
  const navigate = useNavigate()

  // Cargar datos guardados al montar el componente
  useEffect(() => {
    const savedCredentials = localStorage.getItem('login-credentials');
    if (savedCredentials) {
      try {
        const { email: savedEmail, password: savedPassword } = JSON.parse(savedCredentials);
        setEmail(savedEmail);
        setPassword(savedPassword);
        setRememberMe(true);
      } catch (error) {
        console.error('Error al cargar credenciales guardadas:', error);
      }
    }
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()

    if (!email || !password) {
      setToast({ message: 'Por favor llena todos los campos', type: 'error' })
      return
    }

    try {
      // 1. Usamos la acción para el login.
      // Esta función valida las credenciales contra la lista de usuarios 
      // registrada en LocalStorage y, si es exitosa, guarda la sesión en LocalStorage.
      const result = await loginUser(email, password)
      if (result.success) {
        // Guardar credenciales si está marcado "Recordar"
        if (rememberMe) {
          localStorage.setItem('login-credentials', JSON.stringify({ email, password }));
        } else {
          localStorage.removeItem('login-credentials');
        }

        setToast({ message: '¡Bienvenido! Sesión iniciada.', type: 'success' })
        // Esperar a que el Toast se muestre antes de navegar
        setTimeout(() => {
          navigate('/dashboard')
        }, 1000)
      } else {
        setToast({ message: result.message || 'Error al iniciar sesión', type: 'error' })
      }
      
    } catch (error) {
      // Manejo de errores de ejecución de JavaScript, no de la simulación de credenciales.
      if (error instanceof Error) {
        console.error(error)
        setToast({ message: error.message, type: 'error' })
      } else {
        setToast({ message: 'Error inesperado al iniciar sesión', type: 'error' })
      }
    }
  }

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setEmail(e.target.value)
  }

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setPassword(e.target.value)
  }

  const handleClearCredentials = (): void => {
    localStorage.removeItem('login-credentials');
    setEmail('');
    setPassword('');
    setRememberMe(false);
    setToast({ message: 'Datos de inicio de sesión eliminados', type: 'success' });
  }


  return (
    <>
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
          {/* Logo */}
          <div className="flex flex-col items-center mb-6">
            <img src="/book-icon.svg" alt="Share Notes Logo" className="w-16 h-16 mb-2" />
            <h1 className="text-2xl font-bold text-primary">SHARE NOTES</h1>
          </div>

          <h2 className="text-xl font-semibold text-gray-800 mb-1">Inicio de Sesión</h2>
          <p className="text-gray-500 mb-6 text-center">Tu ayuda a organizar tus apuntes</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col">
              <label className="mb-1 text-gray-700">Correo</label>
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={handleEmailChange}
                required
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-gray-700">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="********"
                  value={password}
                  onChange={handlePasswordChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Checkbox para recordar contraseña */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-primary rounded focus:ring-primary"
              />
              <label htmlFor="rememberMe" className="text-sm text-gray-700">
                Recordar usuario y contraseña
              </label>
              {rememberMe && (
                <button
                  type="button"
                  onClick={handleClearCredentials}
                  className="ml-auto text-xs text-red-500 hover:text-red-700 underline"
                  title="Eliminar datos guardados"
                >
                  Limpiar
                </button>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-white py-2 rounded-md hover:bg-primary-dark transition"
            >
              Iniciar sesión
            </button>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 border border-gray-300 py-2 rounded-md hover:bg-gray-100 transition"
            >
              <img src="/google-icon.svg" alt="Google" className="w-5 h-5" />
              Sign in with Google
            </button>
          </form>

          <div className="flex justify-between mt-6 text-sm text-gray-500">
            <Link to="/forgot-password" className="hover:underline">¿Olvidaste tu contraseña?</Link>
            <Link to="/register" className="hover:underline">Registrarse</Link>
          </div>
        </div>
      </div>
    </>
  )
}

export default Login