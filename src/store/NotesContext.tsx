import { createContext, useContext, useState, useCallback, ReactNode, FC } from 'react';
import { API_URL, getAuthHeaders, handleApiResponse } from '../config/api';
import { getAuthState } from './authStore';

export interface Note {
  id: number;
  title: string;
  author: string;
  rating: number;
  downloads: number;
  preview: string;
  category?: string;
  pdfUrl?: string | null;
}

export interface Category {
  id: number;
  name: string;
  count: number;
}

interface NotesContextType {
  notes: Note[];
  categories: Category[];
  favoriteNotes: Note[];
  loading: boolean;
  fetchCategories: (token?: string | null) => Promise<void>;
  fetchNotes: (token?: string | null) => Promise<void>;
  fetchNotesByCategory: (categoryName: string) => Promise<Note[]>;
  fetchNoteById: (noteId: number) => Promise<Note | null>;
  fetchFavoriteNotes: () => Promise<void>;
  addNote: (categoryName: string, title: string, preview: string, pdfUrl?: string | null) => Promise<{ success: boolean; message: string }>;
  toggleFavorite: (noteId: number) => Promise<void>;
  searchNotesByTitle: (query: string) => Promise<Note[]>;
  getCategories: () => Category[];
  getNotesByCategory: (categoryName: string) => Note[];
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [favoriteNotes, setFavoriteNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCategories = useCallback(async (token: string | null = null) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/categories`, {
        headers: getAuthHeaders(token),
      });
      const data = await handleApiResponse(response);
      setCategories(data);
    } catch (error) {
      console.error('Error al obtener categorías:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNotes = useCallback(async (token: string | null = null) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/notes`, {
        headers: getAuthHeaders(token),
      });
      const data = await handleApiResponse(response);
      setNotes(data);
    } catch (error) {
      console.error('Error al obtener notas:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNotesByCategory = useCallback(async (categoryName: string): Promise<Note[]> => {
    try {
      const response = await fetch(`${API_URL}/notes/category/${categoryName}`);
      const data = await handleApiResponse(response);
      return data;
    } catch (error) {
      console.error('Error al obtener notas por categoría:', error);
      return [];
    }
  }, []);

  const fetchNoteById = useCallback(async (noteId: number): Promise<Note | null> => {
    try {
      const response = await fetch(`${API_URL}/notes/${noteId}`);
      const data = await handleApiResponse(response);
      return data;
    } catch (error) {
      console.error('Error al obtener nota:', error);
      return null;
    }
  }, []);

  const fetchFavoriteNotes = useCallback(async () => {
    try {
      const token = getAuthState().token;
      if (!token) return;
      setLoading(true);
      const response = await fetch(`${API_URL}/notes/favorites`, {
        headers: getAuthHeaders(token),
      });
      const data = await handleApiResponse(response);
      setFavoriteNotes(data);
    } catch (error) {
      console.error('Error al obtener favoritos:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleFavorite = useCallback(async (noteId: number) => {
    try {
      const token = getAuthState().token;
      if (!token) return;
      const response = await fetch(`${API_URL}/notes/${noteId}/favorite`, {
        method: 'POST',
        headers: getAuthHeaders(token),
      });
      await handleApiResponse(response);
      await fetchFavoriteNotes();
    } catch (error) {
      console.error('Error al alternar favorito:', error);
    }
  }, [fetchFavoriteNotes]);

  const addNote = useCallback(async (
    categoryName: string,
    title: string,
    preview: string,
    pdfUrl?: string | null
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const token = getAuthState().token;
      if (!token) {
        return { success: false, message: 'Debes iniciar sesión' };
      }
      const response = await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ categoryName, title, preview, pdfUrl }),
      });
      const data = await handleApiResponse(response);
      if (data.success) {
        await fetchNotes();
        await fetchCategories();
        return { success: true, message: data.message || 'Material subido correctamente' };
      }
      return { success: false, message: data.message || 'Error al subir material' };
    } catch (error: any) {
      return { success: false, message: error.message || 'Error al conectar con el servidor' };
    }
  }, [fetchNotes, fetchCategories]);

  const searchNotesByTitle = useCallback(async (query: string): Promise<Note[]> => {
    if (!query) return [];
    try {
      const response = await fetch(`${API_URL}/notes/search?query=${encodeURIComponent(query)}`);
      const data = await handleApiResponse(response);
      return data;
    } catch (error) {
      console.error('Error al buscar notas:', error);
      return [];
    }
  }, []);

  const getCategories = useCallback(() => categories, [categories]);
  const getNotesByCategory = useCallback((categoryName: string) => {
    return notes.filter(note => note.category === categoryName);
  }, [notes]);

  return (
    <NotesContext.Provider
      value={{
        notes,
        categories,
        favoriteNotes,
        loading,
        fetchCategories,
        fetchNotes,
        fetchNotesByCategory,
        fetchNoteById,
        fetchFavoriteNotes,
        addNote,
        toggleFavorite,
        searchNotesByTitle,
        getCategories,
        getNotesByCategory,
      }}
    >
      {children}
    </NotesContext.Provider>
  );
};

export const useNotesContext = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotesContext debe usarse dentro de NotesProvider');
  }
  return context;
};
