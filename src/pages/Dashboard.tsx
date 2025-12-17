import '../notificaciones.css';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Profile from '../components/Profile';
import CategoryImageUpload from '../components/CategoryImageUpload';
import EditCategoryImageModal from '../components/EditCategoryImageModal';
import { useAuth } from '../store/authStore';
import { useNotesContext } from '../store/NotesContext';
import { API_URL } from '../config/api';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';

function Dashboard() {
  const { user, token } = useAuth();
  const { categories, fetchCategories, fetchNotes, loading } = useNotesContext();
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const profilePhoto = user?.avatar || '/profile.png';
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryImage, setNewCategoryImage] = useState<string | null>(null);
  const [useDefaultIconForNewCategory, setUseDefaultIconForNewCategory] = useState(true);
  const [addError, setAddError] = useState('');
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; type: 'success' | 'error' | 'info' }>>([]);
  const [showDeleteCategoryConfirm, setShowDeleteCategoryConfirm] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: number; name: string } | null>(null);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [showEditCategoryImage, setShowEditCategoryImage] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<{ id: number; name: string; image?: string | null } | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/', { replace: true });
    } else if (token) {
      fetchCategories(token);
      fetchNotes(token);
    }
  }, [user, token, navigate, fetchCategories, fetchNotes]);

  if (!user) {
    return <div className="loadingScreen">Cargando perfil...</div>;
  }

  const addCategory = async (name: string, image?: string | null) => {
    if (!token || !name) return;
    try {
      const response = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name, image: image || null }),
      });
      const data = await response.json();
      if (data.id) {
        await fetchCategories(token);
      }
      return data;
    } catch (error) {
      return { message: 'No se pudo conectar con el servidor. Intenta nuevamente.' };
    }
  };

  const handleCategoryClick = (categoryId: number, categoryName: string) => {
    navigate(`/notes/${categoryId}/${categoryName}`);
  };

  const handleUploadClick = () => {
    navigate('/upload');
  };

  const handleSearchClick = () => {
    navigate('/search');
  };

  const handleFavoritesClick = () => {
    navigate('/favorites');
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts([...toasts, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(toasts.filter(toast => toast.id !== id));
  };

  const handleDeleteCategory = (categoryId: number, categoryName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCategoryToDelete({ id: categoryId, name: categoryName });
    setShowDeleteCategoryConfirm(true);
  };

  const confirmDeleteCategory = async () => {
    if (!token || !categoryToDelete) return;

    setLoadingDelete(true);
    try {
      const response = await fetch(`${API_URL}/categories/${categoryToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await fetchCategories(token);
        await fetchNotes(token);
        showToast(`Materia "${categoryToDelete.name}", sus notas y comentarios fueron eliminados correctamente`, 'success');
      } else {
        const errorData = await response.json();
        console.error('Error eliminando categor�a:', errorData);
        showToast(errorData.message || 'No se pudo eliminar la materia', 'error');
      }
    } catch (err) {
      console.error('Error en confirmDeleteCategory:', err);
      showToast('Error al eliminar la materia', 'error');
    } finally {
      setLoadingDelete(false);
      setShowDeleteCategoryConfirm(false);
      setCategoryToDelete(null);
    }
  };

  const cancelDeleteCategory = () => {
    setShowDeleteCategoryConfirm(false);
    setCategoryToDelete(null);
  };

  // Función para normalizar texto: elimina tildes y convierte a minúsculas
  const normalizeText = (text: string): string => {
    return text
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };

  const getCategoryIcon = (categoryName: string) => {
    const normalizedName = normalizeText(categoryName);
    
    // Palabras clave con sus correspondientes iconos y colores
    const keywords = [
      { words: ['sociales', 'ciencias sociales'], icon: '👥', bgColor: 'bg-blue-100' },
      { words: ['castellano', 'espanol', 'lenguaje'], icon: '📝', bgColor: 'bg-yellow-100' },
      { words: ['etica', 'ethics'], icon: '⚖️', bgColor: 'bg-purple-100' },
      { words: ['religion'], icon: '✝️', bgColor: 'bg-rose-100' },
      { words: ['naturales', 'ciencias naturales'], icon: '🌿', bgColor: 'bg-green-100' },
      { words: ['biologia', 'celula', 'genetica'], icon: '🔬', bgColor: 'bg-lime-100' },
      { words: ['educacion fisica', 'fisica', 'deportes'], icon: '⚽', bgColor: 'bg-orange-100' },
      { words: ['matematica', 'mat', 'calculo'], icon: '🔢', bgColor: 'bg-blue-100' },
      { words: ['programacion', 'codigo', 'code', 'desarrollo', 'software'], icon: '💻', bgColor: 'bg-purple-100' },
      { words: ['ingles', 'english', 'idioma'], icon: '🌐', bgColor: 'bg-green-100' },
      { words: ['fisica', 'mecanica', 'termodinamica'], icon: '⚛️', bgColor: 'bg-orange-100' },
      { words: ['quimica', 'elementos'], icon: '⚗️', bgColor: 'bg-teal-100' },
      { words: ['historia', 'historico'], icon: '📚', bgColor: 'bg-amber-100' },
      { words: ['geografia', 'mapas'], icon: '🗺️', bgColor: 'bg-cyan-100' },
      { words: ['literatura', 'letras', 'novela'], icon: '📖', bgColor: 'bg-red-100' },
      { words: ['arte', 'dibujo', 'pintura'], icon: '🎨', bgColor: 'bg-violet-100' },
      { words: ['musica', 'audio'], icon: '🎵', bgColor: 'bg-indigo-100' },
      { words: ['filosofia'], icon: '🧠', bgColor: 'bg-rose-100' },
      { words: ['educacion', 'pedagogia'], icon: '🎓', bgColor: 'bg-teal-100' },
      { words: ['economia', 'finanzas'], icon: '💰', bgColor: 'bg-emerald-100' },
      { words: ['derecho', 'ley', 'legal'], icon: '⚖️', bgColor: 'bg-slate-100' },
      { words: ['psicologia'], icon: '🧠', bgColor: 'bg-indigo-100' },
    ];
    
    // Buscar coincidencia: si la palabra clave contiene lo que escribiste O lo que escribiste contiene la palabra
    for (const item of keywords) {
      for (const word of item.words) {
        if (normalizedName.includes(word) || word.includes(normalizedName)) {
          return { icon: item.icon, bgColor: item.bgColor };
        }
      }
    }
    
    // Icono por defecto
    return { icon: '📚', bgColor: 'bg-slate-100' };
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      setAddError('El nombre de la materia es obligatorio');
      return;
    }
    const imageToSave = useDefaultIconForNewCategory ? null : newCategoryImage;
    const res = await addCategory(newCategoryName.trim(), imageToSave);
    if (res && res.message && !res.id) {
      setAddError(res.message === 'Ya existe una materia con ese nombre' ?
        'Ya existe una materia con ese nombre. Elige otro.' : res.message);
    } else {
      setShowAddCategory(false);
      setNewCategoryName('');
      setNewCategoryImage(null);
      setUseDefaultIconForNewCategory(true);
      setAddError('');
    }
  };

  const handleEditCategoryImage = (categoryId: number, categoryName: string, currentImage?: string | null, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCategoryToEdit({ id: categoryId, name: categoryName, image: currentImage });
    setShowEditCategoryImage(true);
  };

  const handleSaveEditCategoryImage = async (imageUrl: string | null) => {
    if (!token || !categoryToEdit) return;

    try {
      console.log('📝 Intentando actualizar categoría:', JSON.stringify({
        categoryId: categoryToEdit.id,
        categoryName: categoryToEdit.name,
        imageUrl,
      }));

      const response = await fetch(`${API_URL}/categories/${categoryToEdit.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ image: imageUrl }),
      });

      console.log('📡 Respuesta del servidor:', JSON.stringify({
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
      }));

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Categoría actualizada:', JSON.stringify(data));
        showToast('Imagen actualizada correctamente', 'success');
        setShowEditCategoryImage(false);
        setCategoryToEdit(null);
        await fetchCategories(token);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error en respuesta:', JSON.stringify({
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        }));
        showToast(errorData.message || 'Error al actualizar la imagen', 'error');
      }
    } catch (error: any) {
      console.error('❌ Error actualizando imagen:', JSON.stringify({
        name: error.name,
        message: error.message,
      }));
      showToast('Error al actualizar la imagen', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-light">
      <header className="bg-white flex items-center justify-between px-8 py-4 shadow-soft">
        <div className="logo-section">
          <h1 className="text-primary text-xl font-bold">SHARE NOTES</h1>
        </div>
        <nav className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-primary bg-primary/10 hover:bg-primary/20 transition text-sm font-semibold border border-primary/20">
            📚 Mis Apuntes
          </button>
          <button onClick={handleUploadClick} className="flex items-center gap-2 px-4 py-2 rounded-lg text-blue-600 hover:bg-blue-50 transition text-sm font-semibold border border-blue-200">
            📤 Subir Material
          </button>
          <button onClick={handleSearchClick} className="flex items-center gap-2 px-4 py-2 rounded-lg text-purple-600 hover:bg-purple-50 transition text-sm font-semibold border border-purple-200">
            🔍 Buscar Apuntes
          </button>
          <button onClick={handleFavoritesClick} className="flex items-center gap-2 px-4 py-2 rounded-lg text-yellow-600 hover:bg-yellow-50 transition text-sm font-semibold border border-yellow-200">
            ⭐ Favoritos
          </button>
        </nav>
        <div onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-3 cursor-pointer">
          <img src={profilePhoto} alt={user?.name || ''} className="w-10 h-10 rounded-full object-cover" />
          <span className="font-medium text-gray-800">{user?.name}</span>
        </div>
      </header>

      <main className="px-8 py-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl text-text-primary font-semibold">Materias</h2>
          <button
            className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition"
            onClick={() => setShowAddCategory(true)}
          >
            + Agregar materia
          </button>
        </div>
        <div className="grid grid-cols-4 gap-5">
          {loading ? (
            <div className="col-span-full text-center text-gray-500 py-10">Cargando materias...</div>
          ) : (categories && categories.length > 0)
            ? categories.map((category) => {
                const { icon, bgColor } = getCategoryIcon(category.name);
                return (
                <div key={category.id} onClick={() => handleCategoryClick(category.id, category.name)} className="bg-white rounded-lg shadow-soft hover:shadow-lg transition cursor-pointer overflow-hidden hover:-translate-y-1">
                  {category.image ? (
                    <div className="relative h-32 overflow-hidden bg-gray-200">
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => handleEditCategoryImage(category.id, category.name, category.image, e)}
                        className="absolute top-2 right-2 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition shadow-lg"
                        title="Editar imagen"
                      >
                        ✏️
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={`${bgColor} p-8 text-center relative`}>
                        <span className="block text-6xl mb-2">{icon}</span>
                        <button
                          onClick={(e) => handleEditCategoryImage(category.id, category.name, null, e)}
                          className="absolute top-2 right-2 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition text-sm"
                          title="Agregar imagen"
                        >
                          📷
                        </button>
                      </div>
                    </>
                  )}
                  <div className="p-5 text-center">
                    <h3 className="text-lg text-text-primary font-semibold mb-1">{category.name}</h3>
                    <p className="text-text-secondary text-sm mb-4">{category.count} apuntes</p>
                    <div className="flex gap-2 justify-center">
                      <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition flex-1 text-sm font-medium">Ver apuntes</button>
                      <button
                        onClick={(e) => handleDeleteCategory(category.id, category.name, e)}
                        className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 transition"
                        title="Eliminar materia"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
                );
              })
            : (
                <div className="col-span-full text-center text-gray-500 py-10">
                  No tienes materias creadas a�n. Usa el bot�n "Agregar materia" para crear una nueva.
                </div>
              )}
        </div>
        {showAddCategory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="mb-8">
                <h3 className="text-3xl font-bold text-gray-800 mb-2">Agregar nueva materia</h3>
                <p className="text-gray-500">Personaliza tu espacio de estudio</p>
              </div>

              {/* Input Nombre */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Nombre de la materia</label>
                <input
                  type="text"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-lg"
                  placeholder="Ej: Matemáticas, Física..."
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                />
              </div>

              {/* Opciones de imagen */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-4">Imagen de la materia</label>
                <div className="space-y-3">
                  <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${
                    useDefaultIconForNewCategory 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300 bg-gray-50'
                  }`}>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      useDefaultIconForNewCategory ? 'border-blue-500 bg-blue-500' : 'border-gray-400'
                    }`}>
                      {useDefaultIconForNewCategory && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span className={`text-sm font-medium ${useDefaultIconForNewCategory ? 'text-blue-700' : 'text-gray-700'}`}>
                      📚 Usar icono automático por nombre
                    </span>
                  </label>

                  <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${
                    !useDefaultIconForNewCategory 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300 bg-gray-50'
                  }`}>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      !useDefaultIconForNewCategory ? 'border-blue-500 bg-blue-500' : 'border-gray-400'
                    }`}>
                      {!useDefaultIconForNewCategory && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span className={`text-sm font-medium ${!useDefaultIconForNewCategory ? 'text-blue-700' : 'text-gray-700'}`}>
                      🖼️ Subir imagen personalizada
                    </span>
                  </label>
                </div>
              </div>

              {/* Upload de imagen personalizada */}
              {!useDefaultIconForNewCategory && (
                <div className="mb-8 animate-fadeIn">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">Selecciona tu imagen</label>
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200">
                    <CategoryImageUpload
                      categoryName={newCategoryName || 'Nueva materia'}
                      onUploadSuccess={(url) => {
                        setNewCategoryImage(url);
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Vista previa del icono */}
              {newCategoryName && useDefaultIconForNewCategory && (
                <div className="mb-8 p-6 text-center rounded-xl animate-fadeIn" style={{ backgroundColor: getCategoryIcon(newCategoryName).bgColor }}>
                  <span className="block text-6xl mb-3">{getCategoryIcon(newCategoryName).icon}</span>
                  <p className="text-sm text-gray-600 font-medium">Así se verá tu materia</p>
                </div>
              )}

              {/* Vista previa imagen personalizada */}
              {newCategoryImage && !useDefaultIconForNewCategory && (
                <div className="mb-8 animate-fadeIn">
                  <p className="text-sm font-semibold text-gray-700 mb-3">Vista previa</p>
                  <img
                    src={newCategoryImage}
                    alt="Preview"
                    className="w-full h-40 object-cover rounded-xl"
                  />
                </div>
              )}

              {/* Error message */}
              {addError && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
                  <p className="text-sm text-red-700 font-medium">{addError}</p>
                </div>
              )}

              {/* Botones */}
              <div className="flex gap-3 justify-end">
                <button 
                  className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition" 
                  onClick={() => { setShowAddCategory(false); setAddError(''); setNewCategoryName(''); setNewCategoryImage(null); setUseDefaultIconForNewCategory(true); }}
                >
                  Cancelar
                </button>
                <button 
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg" 
                  onClick={handleAddCategory}
                >
                  Agregar materia
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      {showProfile && (
        <Profile 
          onClose={() => setShowProfile(false)}
          onLogout={(message) => {
            // Mostrar Toast sin cerrar el modal aún
            showToast(message, 'success');
            // Esperar 4 segundos (3 de Toast + 1 extra) antes de navegar
            setTimeout(() => {
              setShowProfile(false);
              // Esperar un poco más antes de navegar para que se vea el Toast
              setTimeout(() => {
                navigate('/');
              }, 500);
            }, 4000);
          }}
        />
      )}

      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      {showEditCategoryImage && categoryToEdit && (
        <EditCategoryImageModal
          categoryName={categoryToEdit.name}
          currentImage={categoryToEdit.image}
          onSave={handleSaveEditCategoryImage}
          onClose={() => {
            setShowEditCategoryImage(false);
            setCategoryToEdit(null);
          }}
        />
      )}

      <ConfirmDialog
        isOpen={showDeleteCategoryConfirm}
        title="Eliminar Materia"
        message={`¿Estás seguro de que deseas eliminar la materia "${categoryToDelete?.name}"? Se eliminarán todas las notas y comentarios asociados a esta materia. Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        isDangerous={true}
        onConfirm={confirmDeleteCategory}
        onCancel={cancelDeleteCategory}
      />
    </div>
  );
}

export default Dashboard;
