import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { useNotesContext } from '../store/NotesContext';
import { API_URL } from '../config/api';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import CommentsModal from '../components/CommentsModal';

interface Note {
  id: number;
  title: string;
  preview: string;
  author: string;
  rating: number;
  downloads: number;
  category: string;
  isFavorite?: boolean;
  pdfUrl?: string | null;
}

interface ToastNotification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

function NotesView() {
  const { categoryId, categoryName } = useParams<{ categoryId: string; categoryName: string }>();
  const { user, token } = useAuth();
  const { notes, fetchNotes } = useNotesContext();
  const navigate = useNavigate();
  
  const [categoryNotes, setCategoryNotes] = useState<Note[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [formData, setFormData] = useState({ title: '', preview: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/', { replace: true });
    } else if (token && notes.length === 0) {
      fetchNotes(token);
    }
  }, [user, token, navigate, fetchNotes]);

  useEffect(() => {
    if (notes && categoryName) {
      const filtered = notes.filter(note => note.category === categoryName) as Note[];
      setCategoryNotes(filtered);
    }
  }, [notes, categoryName]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts([...toasts, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(toasts.filter(toast => toast.id !== id));
  };

  const handleAddNote = () => {
    setEditingNote(null);
    setFormData({ title: '', preview: '' });
    setError('');
    setShowModal(true);
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setFormData({ title: note.title, preview: note.preview });
    setError('');
    setShowModal(true);
  };

  const handleDeleteNote = async (noteId: number) => {
    setNoteToDelete(noteId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!token || noteToDelete === null) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/notes/${noteToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await fetchNotes(token);
        showToast('Nota eliminada correctamente', 'success');
      } else {
        showToast('No se pudo eliminar la nota', 'error');
      }
    } catch (err) {
      showToast('Error al eliminar la nota', 'error');
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
      setNoteToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setNoteToDelete(null);
  };

  const handleToggleFavorite = async (note: Note) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/favorites`, {
        method: note.isFavorite ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          noteId: note.id,
        }),
      });

      if (response.ok) {
        await fetchNotes(token);
        showToast(
          note.isFavorite ? 'Removido de favoritos' : 'Agregado a favoritos',
          'success'
        );
      } else {
        showToast('No se pudo actualizar el favorito', 'error');
      }
    } catch (err) {
      showToast('Error al actualizar favorito', 'error');
      console.error(err);
    }
  };

  const handleSaveNote = async () => {
    if (!formData.title.trim()) {
      setError('El título es obligatorio');
      return;
    }
    
    if (!formData.preview.trim()) {
      setError('La descripción es obligatoria');
      return;
    }
    
    setLoading(true);
    try {
      const method = editingNote ? 'PUT' : 'POST';
      const url = editingNote 
        ? `${API_URL}/notes/${editingNote.id}` 
        : `${API_URL}/notes`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          preview: formData.preview.trim(),
          categoryId: parseInt(categoryId as string),
        }),
      });

      if (response.ok) {
        await fetchNotes(token);
        setShowModal(false);
        setFormData({ title: '', preview: '' });
        setEditingNote(null);
        showToast(
          editingNote ? 'Nota actualizada correctamente' : 'Nota creada correctamente',
          'success'
        );
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'No se pudo guardar la nota', 'error');
      }
    } catch (err) {
      showToast('Error al guardar la nota', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="loadingScreen">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-light">
      <header className="bg-white flex items-center justify-between px-8 py-4 shadow-soft">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition font-semibold text-gray-700 border border-gray-300">
          ← Atrás
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{categoryName}</h1>
        <button
          onClick={handleAddNote}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition font-semibold"
        >
          ➕ Agregar nota
        </button>
      </header>

      <main className="px-8 py-10 max-w-6xl mx-auto">
        {categoryNotes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categoryNotes.map(note => (
              <div key={note.id} className="bg-white rounded-lg shadow-soft hover:shadow-lg transition overflow-hidden flex flex-col h-full">
                {/* Header con título y favorito */}
                <div className="p-6 pb-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-text-primary flex-1 pr-2">{note.title}</h3>
                    <button
                      onClick={() => handleToggleFavorite(note)}
                      className={`text-2xl transition-colors flex-shrink-0 ${note.isFavorite ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`}
                      title={note.isFavorite ? 'Remover de favoritos' : 'Agregar a favoritos'}
                    >
                      ★
                    </button>
                  </div>
                  <p className="text-text-secondary mb-1 text-sm">Por: {note.author}</p>
                  <p className="text-text-secondary mb-3 line-clamp-2 text-sm">{note.preview}</p>
                </div>

                {note.pdfUrl && (
                  <div className="px-6 pb-4 border-t border-gray-200">
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-lg flex items-center gap-3">
                      <span className="text-2xl">📄</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 truncate">PDF adjunto</p>
                        <p className="text-xs text-gray-500">Disponible para descargar</p>
                      </div>
                      <button
                        onClick={() => {
                          // Abre el PDF a través del endpoint backend (redirect a Cloudinary) con token
                          const pdfUrl = `${API_URL}/notes/${note.id}/pdf?token=${encodeURIComponent(token)}`;
                          window.open(pdfUrl, '_blank');
                        }}
                        className="flex-shrink-0 bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition text-sm font-medium"
                        title="Visualizar PDF"
                      >
                        👁️
                      </button>
                    </div>
                    <a
                      href={`${API_URL}/notes/${note.id}/pdf?token=${encodeURIComponent(token)}`}
                      download={`${note.title}.pdf`}
                      className="mt-2 w-full block text-center bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600 transition text-sm font-medium"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ⬇️ Descargar PDF
                    </a>
                  </div>
                )}

                {/* Sección de acciones */}
                <div className="p-6 pt-4 mt-auto border-t border-gray-200 flex gap-2 flex-wrap justify-end">
                  <button
                    onClick={() => {
                      setSelectedNote(note);
                      setShowCommentsModal(true);
                    }}
                    className="bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600 transition text-sm font-medium flex-1 min-w-max"
                  >
                    💬 Comentarios
                  </button>
                  <button
                    onClick={() => handleEditNote(note)}
                    className="bg-blue-500 text-white px-3 py-2 rounded-md hover:bg-blue-600 transition text-sm font-medium flex-1 min-w-max"
                  >
                    ✏️ Editar
                  </button>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 transition text-sm font-medium flex-1 min-w-max"
                    disabled={loading}
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-10">
            No hay notas en esta materia aún. Usa el botón "Agregar nota" para crear una.
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingNote ? 'Editar nota' : 'Agregar nueva nota'}
            </h3>
            <input
              type="text"
              className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-3"
              placeholder="Título de la nota"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
            <textarea
              className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-3 resize-none"
              rows={5}
              placeholder="Descripción/Preview de la nota"
              value={formData.preview}
              onChange={e => setFormData({ ...formData, preview: e.target.value })}
            />
            {error && <div className="text-red-600 mb-2 text-center">{error}</div>}
            <div className="flex gap-3 justify-end">
              <button
                className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                onClick={() => setShowModal(false)}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                className="bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50"
                onClick={handleSaveNote}
                disabled={loading}
              >
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Eliminar Nota"
        message="¿Estás seguro de que deseas eliminar esta nota? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        isDangerous={true}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      {selectedNote && (
        <CommentsModal
          isOpen={showCommentsModal}
          noteId={selectedNote.id}
          noteTitle={selectedNote.title}
          onClose={() => {
            setShowCommentsModal(false);
            setSelectedNote(null);
          }}
        />
      )}
    </div>
  );
}

export default NotesView;
