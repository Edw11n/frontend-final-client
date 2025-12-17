// src/components/UploadMaterial.tsx
import { useState, useEffect, FormEvent, ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotesContext, Category } from '../store/NotesContext'
import { getAuthState } from '../store/authStore'
import { cloudinaryService } from '../services/cloudinaryService'
import { API_URL } from '../config/api'
import Toast from './Toast'
// Importamos la interfaz Category del store

interface ToastMessage {
  message: string
  type: 'success' | 'error' | 'info'
}

function UploadMaterial() {
const navigate = useNavigate()

// Obtenemos la acción de añadir nota, que es estable
const { addNote, getCategories } = useNotesContext()

// Estado local para mantener la lista de categorías de forma segura
const [categoriesList, setCategoriesList] = useState<Category[]>(getCategories())

// Estado local para el formulario
const [categoryName, setCategoryName] = useState('')
const [title, setTitle] = useState('')
const [preview, setPreview] = useState('')
const [pdfFile, setPdfFile] = useState<File | null>(null)
const [isUploading, setIsUploading] = useState(false)
const [toast, setToast] = useState<ToastMessage | null>(null)
// Obtenemos el usuario del estado de autenticación
const user = getAuthState().user; // Usamos getAuthState() para obtener el estado

const showToast = (message: string, type: 'success' | 'error' | 'info') => {
  setToast({ message, type })
}

const author = user?.name || 'Usuario Anónimo'; 

// --- Manejo de la Suscripción a Zustand para las Categorías ---
useEffect(() => {
    setCategoriesList(getCategories())
}, [getCategories])

// --- Lógica del Formulario ---

const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!categoryName.trim() || !title.trim() || !preview.trim()) {
    alert('Por favor, completa todos los campos requeridos.')
    return
    }

        try {
            setIsUploading(true)
            
            // Subir PDF al backend (que lo sube a AWS S3) si se seleccionó uno
            let pdfUrl: string | null = null
            if (pdfFile) {
                // Convertir archivo a base64
                const reader = new FileReader()
                const pdfBase64 = await new Promise<string>((resolve, reject) => {
                  reader.onload = () => {
                    const result = reader.result as string
                    const base64 = result.split(',')[1] // Obtener solo la parte base64
                    resolve(base64)
                  }
                  reader.onerror = reject
                  reader.readAsDataURL(pdfFile)
                })

                // Enviar al backend
                const token = getAuthState().token
                const response = await fetch(`${API_URL}/upload-pdf`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    pdfBase64,
                    fileName: pdfFile.name,
                  }),
                })

                if (response.ok) {
                  const data = await response.json()
                  pdfUrl = data.url
                  showToast('PDF subido a AWS S3 correctamente', 'success')
                } else {
                  const error = await response.json()
                  throw new Error(error.message || 'Error al subir PDF')
                }
            }
            
            // Usamos la acción addNote del contexto (async)
            const { success, message } = await addNote(categoryName, title, preview, pdfUrl);
            if (success) {
                showToast(message, 'success');
                setTimeout(() => navigate('/dashboard'), 1500);
            } else {
                showToast(message, 'error');
            }
        } catch (error: any) {
            showToast(error.message || 'Error inesperado al subir material.', 'error');
            console.error(error);
        } finally {
            setIsUploading(false)
        }
}

// Si el usuario selecciona una categoría existente en el dropdown, actualizamos el estado.
const handleCategorySelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setCategoryName(value)
}

// Manejo de selección de archivo PDF
const handlePdfChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type === 'application/pdf') {
        setPdfFile(file)
    } else if (file) {
        showToast('Por favor, selecciona un archivo PDF válido.', 'error')
        e.target.value = ''
    }
}

return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    {toast && (
        <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
        />
    )}
    <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">Subir Nuevo Material</h2>
        <p className="text-gray-600 mb-4 text-center">Autor: **{author}**</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Campo de Selección/Creación de Categoría */}
        <div className="flex flex-col">
            <label className="mb-1 text-gray-700">Seleccionar Categoría Existente:</label>
            <select
            onChange={handleCategorySelect}
            // Si la categoría actual está en la lista, la seleccionamos
            value={categoriesList.some(c => c.name === categoryName) ? categoryName : ''}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
            <option value="" disabled>-- Selecciona una materia --</option>
            {categoriesList.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name} ({cat.count})</option>
            ))}
            </select>
            
            <p className="text-sm text-gray-500 mt-2">O</p>
            
            <label className="mb-1 text-gray-700">Escribe una **Nueva Categoría**:</label>
            <input
            type="text"
            placeholder="Ej: Matemáticas Discretas"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            required
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
        </div>

        {/* Campo de Título */}
        <div className="flex flex-col">
            <label className="mb-1 text-gray-700">Título del Apunte</label>
            <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
        </div>

        {/* Campo de Vista Previa (Preview) */}
        <div className="flex flex-col">
            <label className="mb-1 text-gray-700">Vista Previa / Resumen Breve</label>
            <textarea
            placeholder="Escribe un resumen de lo que contiene el material..."
            value={preview}
            onChange={(e) => setPreview(e.target.value)}
            required
            rows={3}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
        </div>

        {/* Campo de Archivo PDF */}
        <div className="flex flex-col">
            <label className="mb-1 text-gray-700">Archivo PDF (Opcional)</label>
            <input
            type="file"
            accept="application/pdf"
            onChange={handlePdfChange}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            {pdfFile && (
                <p className="text-sm text-green-600 mt-2">✓ Archivo seleccionado: {pdfFile.name}</p>
            )}
        </div>

        <button
            type="submit"
            disabled={isUploading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
            {isUploading ? 'Subiendo...' : 'Subir Material'}
        </button>
        </form>
        
        <button
        onClick={() => navigate('/dashboard')}
        className="w-full mt-4 border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
        >
        Cancelar
        </button>
    </div>
    </div>
)
}

export default UploadMaterial