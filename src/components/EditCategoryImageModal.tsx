import { useState } from 'react';
import { cloudinaryService } from '../services/cloudinaryService';
import Toast from './Toast';

interface EditCategoryImageModalProps {
  categoryName: string;
  currentImage: string | null | undefined;
  onSave: (imageUrl: string | null) => void;
  onClose: () => void;
}

function EditCategoryImageModal({
  categoryName,
  currentImage,
  onSave,
  onClose,
}: EditCategoryImageModalProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [cloudinaryUrl, setCloudinaryUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useDefaultIcon, setUseDefaultIcon] = useState(!currentImage);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    setLoading(true);
    setError(null);
    setCloudinaryUrl(null);

    const result = await cloudinaryService.uploadImage(file, 'categories');

    if (result.success && result.url) {
      setUseDefaultIcon(false);
      setCloudinaryUrl(result.url);
      console.log('✅ Imagen subida a Cloudinary:', result.url);
    } else {
      const errorMsg = result.error || 'Error al subir la imagen';
      console.error('❌ Error en upload:', errorMsg);
      setError(errorMsg);
      setPreview(null);
      setCloudinaryUrl(null);
    }

    setLoading(false);
  };

  const handleSave = () => {
    if (useDefaultIcon) {
      onSave(null);
    } else if (cloudinaryUrl) {
      // Usar la URL real de Cloudinary, no la data URL
      onSave(cloudinaryUrl);
    } else if (currentImage) {
      // Si no cambió y sigue siendo la misma imagen
      onSave(currentImage);
    } else {
      onSave(null);
    }
    onClose();
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setCloudinaryUrl(null);
    setUseDefaultIcon(true);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-6">Editar imagen: {categoryName}</h3>

        {/* Preview */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">Vista previa</p>
          {cloudinaryUrl || preview || (currentImage && !useDefaultIcon) ? (
            <div className="relative">
              <img
                src={cloudinaryUrl || preview || currentImage || ''}
                alt={categoryName}
                className="w-full h-48 object-cover rounded-lg"
              />
              {(cloudinaryUrl || preview || currentImage) && (
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                  title="Eliminar imagen"
                >
                  ✕
                </button>
              )}
            </div>
          ) : (
            <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
              <span className="text-3xl">📸</span>
            </div>
          )}
        </div>

        {/* Opciones */}
        <div className="mb-6 space-y-3">
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition">
            <input
              type="radio"
              name="imageOption"
              checked={useDefaultIcon}
              onChange={() => {
                setUseDefaultIcon(true);
                setPreview(null);
              }}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium text-gray-700">
              Usar icono automático por nombre
            </span>
          </label>

          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition">
            <input
              type="radio"
              name="imageOption"
              checked={!useDefaultIcon}
              onChange={() => setUseDefaultIcon(false)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium text-gray-700">
              Subir imagen personalizada
            </span>
          </label>
        </div>

        {/* Upload */}
        {!useDefaultIcon && (
          <div className="mb-6">
            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
                <span className="text-4xl block mb-2">📤</span>
                <p className="text-sm text-gray-600">
                  Haz clic para seleccionar una imagen
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={loading}
                  className="hidden"
                />
              </div>
            </label>
            {loading && (
              <p className="text-sm text-blue-600 font-semibold mt-2 text-center">
                Subiendo imagen...
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-3 justify-end">
          <button
            className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
            onClick={handleSave}
            disabled={loading}
          >
            Guardar
          </button>
        </div>
      </div>

      {error && (
        <Toast message={error} type="error" onClose={() => setError(null)} />
      )}
    </div>
  );
}

export default EditCategoryImageModal;
