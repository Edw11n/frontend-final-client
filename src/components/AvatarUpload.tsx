import { useState } from 'react';
import { cloudinaryService } from '../services/cloudinaryService';
import Toast from './Toast';

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  onUploadSuccess: (url: string) => void;
}

function AvatarUpload({ currentAvatarUrl, onUploadSuccess }: AvatarUploadProps) {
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
    setError(null);
    
    console.log('🚀 Iniciando upload del archivo:', file.name);
    const result = await cloudinaryService.uploadImage(file, 'avatars');

    if (result.success && result.url) {
      console.log('✅ Upload exitoso, URL:', result.url);
      onUploadSuccess(result.url);
      setPreview(null);
      setError(null);
    } else {
      const errorMsg = result.error || 'Error al subir la imagen';
      console.error('❌ Error en upload:', errorMsg);
      setError(errorMsg);
      setPreview(null);
    }

    setLoading(false);
  };

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <img
            src={preview || currentAvatarUrl || '/profile.png'}
            alt="Avatar"
            className="w-32 h-32 rounded-full object-cover border-4 border-blue-200"
          />
          <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-3 rounded-full cursor-pointer hover:bg-blue-700 transition shadow-lg">
            📷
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
          Haz clic en la cámara para cambiar tu foto de perfil
        </p>
      </div>
      
      {error && (
        <Toast message={error} type="error" onClose={() => setError(null)} />
      )}
    </>
  );
}

export default AvatarUpload;
