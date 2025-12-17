import { useState } from 'react';
import { cloudinaryService } from '../services/cloudinaryService';
import Toast from './Toast';

interface CategoryImageUploadProps {
  categoryName: string;
  currentImageUrl?: string | null;
  onUploadSuccess: (url: string) => void;
}

function CategoryImageUpload({ categoryName, currentImageUrl, onUploadSuccess }: CategoryImageUploadProps) {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Mostrar preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Subir a Cloudinary
    setLoading(true);
    const result = await cloudinaryService.uploadImage(file, 'categories');

    if (result.success && result.url) {
      onUploadSuccess(result.url);
      setPreview(null);
      setError(null);
    } else {
      setError(result.error || 'Error uploading image');
      setPreview(null);
    }

    setLoading(false);
  };

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div className="relative group">
          <img
            src={preview || currentImageUrl || '/category-default.png'}
            alt={categoryName}
            className="w-40 h-40 rounded-lg object-cover border-2 border-blue-200"
          />
          <label className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition">
            <div className="text-white text-center">
              <p className="text-2xl mb-1">📷</p>
              <p className="text-xs">Cambiar imagen</p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={loading}
              className="hidden"
            />
          </label>
        </div>
        {loading && <p className="text-sm text-blue-600 font-semibold">Subiendo imagen...</p>}
        <p className="text-xs text-gray-500 text-center">
          Pasa el mouse para cambiar la imagen de la materia
        </p>
      </div>

      {error && (
        <Toast message={error} type="error" onClose={() => setError(null)} />
      )}
    </>
  );
}

export default CategoryImageUpload;
