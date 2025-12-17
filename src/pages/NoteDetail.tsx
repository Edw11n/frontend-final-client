import { useNotesContext } from '../store/NotesContext'
import { useCommentsContext } from '../store/CommentsContext'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import { API_URL } from '../config/api'

interface Note {
  id: number
  title: string
  author: string
  rating: number
  downloads: number
  preview: string
  pdfUrl?: string
}

interface Comment {
  id: number
  author: string
  date: string
  text: string
  noteId?: number
}

function NoteDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { token } = useAuth()
  const [note, setNote] = useState<Note | null>(null)
  const [commentsList, setCommentsList] = useState<Comment[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { favoriteNotes, toggleFavorite, notes } = useNotesContext()

  useEffect(() => {
    if (!id) return
    
    const noteId = parseInt(id)
    
    // Buscar la nota en el contexto global
    const foundNote = notes.find(n => n.id === noteId)
    
    if (foundNote) {
      setNote(foundNote as Note)
      setError(null)
    } else {
      setError('Nota no encontrada')
    }
    
    setLoading(false)
  }, [id, notes])

  if (loading) return <div className="loading">Cargando...</div>

  const noteId = note?.id || 0
  const isFavorite = favoriteNotes.some(n => n.id === noteId)

  return (
    <div className="min-h-screen bg-gray-light">
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-soft">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition font-semibold text-gray-700 border border-gray-300">
          ← Atrás
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Detalles del Apunte</h1>
        <div></div>
      </header>

      {note ? (
        <main className="px-8 py-10 max-w-4xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-soft">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">{note.title}</h2>
            <p className="text-gray-600 mb-3">Por: {note.author}</p>
            <div className="flex items-center mb-3">
              {Array.from({ length: note.rating }).map((_, i) => (
                <span key={i} className="text-yellow-400 text-lg"></span>
              ))}
            </div>
            <p className="text-gray-500 mb-3">{note.downloads} descargas</p>
            <p className="text-gray-700 mb-4">{note.preview}</p>

            <div className="flex gap-4 mb-6">
              {note.pdfUrl && (
                <a 
                  href={note.pdfUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition flex items-center gap-2"
                >
                  📄 Ver PDF
                </a>
              )}
              <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition">
                Descargar
              </button>
              <button className="border border-primary text-primary px-4 py-2 rounded-md hover:bg-primary/10 transition">
                Comentar
              </button>
              <button 
                onClick={() => toggleFavorite(noteId)}
                className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-100 transition"
              >
                <span className="text-xl">{isFavorite ? '' : ''}</span>
                {isFavorite ? 'Quitar de Favoritos' : 'Añadir a Favoritos'}
              </button>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Comentarios</h3>
              {commentsList.length > 0 ? (
                <div className="space-y-4">
                  {commentsList.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 p-3 rounded-md shadow-inner">
                      <div className="flex justify-between text-gray-600 text-sm mb-1">
                        <span>{comment.author}</span>
                        <span>{comment.date}</span>
                      </div>
                      <p className="text-gray-700">{comment.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No hay comentarios aún.</p>
              )}
            </div>
          </div>
        </main>
      ) : (
        <div className="text-center text-gray-500 mt-10">No se encontró la nota seleccionada.</div>
      )}
    </div>
  )
}

export default NoteDetail
