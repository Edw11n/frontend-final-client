import { useEffect, useState } from 'react';
// src/components/FavoritesView.tsx
import { useNavigate } from 'react-router-dom';
import { useNotesContext } from '../store/NotesContext';
import CommentsViewModal from './CommentsViewModal';

interface Note {
id: number
title: string
author: string
rating: number
downloads: number
preview: string
category?: string
}

function FavoritesView() {
    const navigate = useNavigate();
    const { favoriteNotes, fetchFavoriteNotes, loading } = useNotesContext();
    const [showCommentsModal, setShowCommentsModal] = useState(false);
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);

    useEffect(() => {
        fetchFavoriteNotes();
    }, [fetchFavoriteNotes]);

    const handleShowComments = (note: Note) => {
        setSelectedNote(note);
        setShowCommentsModal(true);
    };

    if (loading) return <p className="loading-text">Cargando favoritos...</p>;

    return (
        <div className="min-h-screen bg-gray-light">
            {/* Header */}
            <header className="flex items-center justify-between px-8 py-4 bg-white shadow-soft">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition font-semibold text-gray-700 border border-gray-300"
                >
                    ← Atrás
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Mis Favoritos</h1>
                <div></div>
            </header>

            {/* Contenido */}
            <main className="px-8 py-10 max-w-5xl mx-auto">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Notas Favoritas</h2>

                {favoriteNotes.length === 0 ? (
                    <p className="text-gray-500 text-center">Aún no has añadido notas a tus favoritos. ¡Empieza a explorar!</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {favoriteNotes.map((note) => (
                            <div
                                key={note.id}
                                className="bg-white p-6 rounded-lg shadow-soft hover:shadow-lg transition"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-semibold text-gray-800">{note.title}</h3>
                                    <div className="text-2xl text-yellow-500">⭐</div>
                                </div>
                                <p className="text-gray-600 text-sm mb-2">Por: {note.author}</p>
                                <p className="text-gray-600 mb-4 line-clamp-3 text-sm">{note.preview}</p>
                                <div className="flex gap-2 justify-end">
                                    <button
                                        onClick={() => handleShowComments(note)}
                                        className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 transition text-sm"
                                    >
                                        💬 Comentarios
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {selectedNote && (
                <CommentsViewModal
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

export default FavoritesView;