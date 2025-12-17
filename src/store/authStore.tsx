// src/store/authStore.ts
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { API_URL, handleApiResponse } from '../config/api'

// --- Interfaces ---

interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoggedIn: boolean;
  isLoading?: boolean;
  registerUser: (name: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  loginUser: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

// --- Context ---

const AuthContext = createContext<AuthState | undefined>(undefined);

// --- Provider ---

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar datos desde localStorage al iniciar
  useEffect(() => {
    const storedData = localStorage.getItem('auth-data');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        if (parsed.state && parsed.state.token) {
          // Restaurar estado sin validación
          setToken(parsed.state.token);
          setUser(parsed.state.user);
          setIsLoggedIn(parsed.state.isLoggedIn);
        }
      } catch (error) {
        console.error('Error al restaurar sesión:', error);
      }
    }
    setIsLoading(false);
  }, []);

  // Guardar en localStorage cuando cambia el estado
  useEffect(() => {
    const authData = {
      state: { token, user, isLoggedIn },
      version: 0,
    };
    localStorage.setItem('auth-data', JSON.stringify(authData));
  }, [token, user, isLoggedIn]);

  const registerUser = async (name: string, email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await handleApiResponse(response);

      if (data.success) {
        return { success: true, message: data.message || 'Registro exitoso. Ahora puedes iniciar sesión.' };
      }

      return { success: false, message: data.message || 'Error en el registro' };
    } catch (error: any) {
      return { success: false, message: error.message || 'Error al conectar con el servidor' };
    }
  };

  const loginUser = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await handleApiResponse(response);

      if (data.success && data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        setIsLoggedIn(true);

        return { success: true, message: data.message || 'Inicio de sesión exitoso.' };
      }

      return { success: false, message: data.message || 'Error en el inicio de sesión' };
    } catch (error: any) {
      return { success: false, message: error.message || 'Error al conectar con el servidor' };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setIsLoggedIn(false);
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, isLoggedIn, isLoading, registerUser, loginUser, logout, updateUser }}>
      {!isLoading ? children : <div className="loadingScreen">Cargando sesión...</div>}
    </AuthContext.Provider>
  );
};

// --- Hook personalizado ---

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context ? { ...context, token: context.token } : context;
};

// Para compatibilidad con código existente que usa getState()
export const getAuthState = () => {
  const storedData = localStorage.getItem('auth-data');
  if (storedData) {
    try {
      const parsed = JSON.parse(storedData);
      return parsed.state || { token: null, user: null, isLoggedIn: false };
    } catch (error) {
      return { token: null, user: null, isLoggedIn: false };
    }
  }
  return { token: null, user: null, isLoggedIn: false };
};

// Alias para compatibilidad con código antiguo
export const useAuthStore = useAuth;