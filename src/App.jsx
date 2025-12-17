import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './store/authStore'
import { NotesProvider } from './store/NotesContext'
import { CommentsProvider } from './store/CommentsContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NotesView from './pages/NotesView'
import NoteDetail from './pages/NoteDetail'
import ManageProfile from './pages/ManageProfile'
import UploadMaterial from './components/UploadMaterial'
import SearchNotes from './components/SearchNotes'
import FavoritesView from './components/FavoritesView'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <NotesProvider>
        <CommentsProvider>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/manage-profile" 
              element={
                <ProtectedRoute>
                  <ManageProfile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/notes/:categoryId/:categoryName" 
              element={
                <ProtectedRoute>
                  <NotesView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/note/:id" 
              element={
                <ProtectedRoute>
                  <NoteDetail />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/upload" 
              element={
                <ProtectedRoute>
                  <UploadMaterial />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/search" 
              element={
                <ProtectedRoute>
                  <SearchNotes />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/favorites" 
              element={
                <ProtectedRoute>
                  <FavoritesView />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </CommentsProvider>
      </NotesProvider>
    </AuthProvider>
  )
}

export default App
