import { useState, useEffect } from 'react';
import { useAuth } from '../store/authStore';
import { API_URL } from '../config/api';
import Toast from './Toast';
import '../styles/comments-modal.css';

interface Comment {
  id: number;
  text: string;
  author: string;
  userId: number;
  createdAt: string;
}

interface CommentsViewModalProps {
  noteId: number;
  noteTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

const CommentsViewModal = ({ noteId, noteTitle, isOpen, onClose }: CommentsViewModalProps) => {
  const { token } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (isOpen && token) {
      fetchComments();
    }
  }, [isOpen, noteId, token]);

  const fetchComments = async () => {
    if (!token) return;
    
    setLoading(true);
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
      showToast('Error al cargar comentarios', 'error');
    } finally {
      setLoading(false);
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
            {/* Lista de comentarios - Solo lectura */}
            <div className="comments-list">
              {loading ? (
                <p className="no-comments">Cargando comentarios...</p>
              ) : comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="comment-item">
                    <div className="comment-header">
                      <strong>{comment.author}</strong>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                ))
              ) : (
                <p className="no-comments">No hay comentarios aún en esta nota.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CommentsViewModal;
