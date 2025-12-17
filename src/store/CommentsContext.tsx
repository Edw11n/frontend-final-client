import React, { createContext, useContext, useState, useCallback } from 'react'
import { API_URL } from '../config/api'

interface Comment {
  id: number
  author: string
  date: string
  text: string
  noteId?: number
}

interface CommentsContextType {
  comments: { [noteId: number]: Comment[] }
  loading: boolean
  fetchComments: (noteId: number) => Promise<void>
  addCommentToNote: (noteId: number, text: string) => Promise<{ success: boolean; message: string }>
  deleteCommentFromNote: (commentId: number, noteId: number) => Promise<void>
}

const CommentsContext = createContext<CommentsContextType | undefined>(undefined)

export const CommentsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [comments, setComments] = useState<{ [noteId: number]: Comment[] }>({})
  const [loading, setLoading] = useState(false)

  const fetchComments = useCallback(async (noteId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/comments/${noteId}`)
      if (response.ok) {
        const data = await response.json()
        setComments(prev => ({ ...prev, [noteId]: data }))
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const addCommentToNote = useCallback(async (noteId: number, text: string) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId, text })
      })
      
      if (response.ok) {
        await fetchComments(noteId)
        return { success: true, message: 'Comentario agregado' }
      }
      return { success: false, message: 'Error al agregar comentario' }
    } catch (error) {
      console.error('Error adding comment:', error)
      return { success: false, message: 'Error al agregar comentario' }
    } finally {
      setLoading(false)
    }
  }, [fetchComments])

  const deleteCommentFromNote = useCallback(async (commentId: number, noteId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/comments/${commentId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await fetchComments(noteId)
      }
    } catch (error) {
      console.error('Error deleting comment:', error)
    } finally {
      setLoading(false)
    }
  }, [fetchComments])

  return (
    <CommentsContext.Provider value={{ 
      comments, 
      loading, 
      fetchComments, 
      addCommentToNote, 
      deleteCommentFromNote 
    }}>
      {children}
    </CommentsContext.Provider>
  )
}

export const useCommentsContext = () => {
  const context = useContext(CommentsContext)
  if (!context) {
    throw new Error('useCommentsContext debe usarse dentro de CommentsProvider')
  }
  return context
}
