import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../store/authStore';
import { API_URL } from '../config/api';
import Toast from './Toast';
import ConfirmDialog from './ConfirmDialog';
import '../styles/comments-modal.css';

interface Comment {
  id: number;
  text: string;
  author: string;
  userId: number;
  createdAt: string;
}

interface CommentsModalProps {
  noteId: number;
  noteTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

const CommentsModal = ({ noteId, noteTitle, isOpen, onClose }: CommentsModalProps) => {
  const { user, token } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<number | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchComments = useCallback(async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`${API_URL}/comments/note/${noteId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (err) {
      console.error('Error al obtener comentarios:', err);
    }
  }, [token, noteId]);

  useEffect(() => {
    if (isOpen && token) {
      fetchComments();
    }
  }, [isOpen, token, fetchComments]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newComment.trim()) {
      showToast('El comentario no puede estar vacío', 'error');
      return;
    }

    if (!token) {
      showToast('No autenticado', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: newComment.trim(),
          noteId,
        }),
      });

      if (response.ok) {
        setNewComment('');
        await fetchComments();
        showToast('Comentario agregado correctamente', 'success');
      } else {
        showToast('No se pudo agregar el comentario', 'error');
      }
    } catch (err) {
      showToast('Error al agregar comentario', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditComment = async (commentId: number) => {
    if (!editingText.trim()) {
      showToast('El comentario no puede estar vacío', 'error');
      return;
    }

    if (!token) {
      showToast('No autenticado', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: editingText.trim(),
        }),
      });

      if (response.ok) {
        setEditingId(null);
        setEditingText('');
        await fetchComments();
        showToast('Comentario actualizado correctamente', 'success');
      } else {
        showToast('No se pudo actualizar el comentario', 'error');
      }
    } catch (err) {
      showToast('Error al actualizar comentario', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async () => {
    if (!commentToDelete || !token) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/comments/${commentToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await fetchComments();
        showToast('Comentario eliminado correctamente', 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error al eliminar:', response.status, errorData);
        showToast(errorData.message || 'No se pudo eliminar el comentario', 'error');
      }
    } catch (err) {
      showToast('Error al eliminar comentario', 'error');
      console.error('Error de red:', err);
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
      setCommentToDelete(null);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <div className="comments-modal-overlay" onClick={onClose}>
        <div className="comments-modal" onClick={(e) => e.stopPropagation()}>
          <div className="comments-modal-header">
            <h2>Comentarios en "{noteTitle}"</h2>
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>

          <div className="comments-modal-content">
            {/* Formulario para agregar comentario */}
            {user && (
              <form onSubmit={handleAddComment} className="comment-form">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Agregar un comentario..."
                  rows={3}
                  className="comment-textarea"
                  disabled={loading}
                />
                <button
                  type="submit"
                  className="btn-add-comment"
                  disabled={loading || !newComment.trim()}
                >
                  {loading ? 'Enviando...' : 'Enviar Comentario'}
                </button>
              </form>
            )}

            {/* Lista de comentarios */}
            <div className="comments-list">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="comment-item">
                    <div className="comment-header">
                      <strong>{comment.author}</strong>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {editingId === comment.id ? (
                      <div className="comment-edit">
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="comment-textarea"
                          rows={2}
                        />
                        <div className="edit-buttons">
                          <button
                            onClick={() => handleEditComment(comment.id)}
                            className="btn-save"
                            disabled={loading}
                          >
                            Guardar
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(null);
                              setEditingText('');
                            }}
                            className="btn-cancel"
                            disabled={loading}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="comment-text">{comment.text}</p>
                    )}

                    {user && user.id === comment.userId && editingId !== comment.id && (
                      <div className="comment-actions">
                        <button
                          onClick={() => {
                            setEditingId(comment.id);
                            setEditingText(comment.text);
                          }}
                          className="btn-edit"
                          disabled={loading}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => {
                            setCommentToDelete(comment.id);
                            setShowDeleteConfirm(true);
                          }}
                          className="btn-delete"
                          disabled={loading}
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="no-comments">No hay comentarios aún. ¡Sé el primero en comentar!</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <ConfirmDialog
          isOpen={true}
          title="Eliminar Comentario"
          message="¿Estás seguro de que deseas eliminar este comentario?"
          confirmText="Eliminar"
          cancelText="Cancelar"
          isDangerous={true}
          onConfirm={handleDeleteComment}
          onCancel={() => {
            setShowDeleteConfirm(false);
            setCommentToDelete(null);
          }}
        />
      )}
    </>
  );
};

export default CommentsModal;
