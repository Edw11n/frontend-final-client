import { CLOUDINARY_CONFIG, ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '../config/cloudinary';

interface UploadResponse {
  success: boolean;
  url?: string;
  publicId?: string;
  error?: string;
}

export const cloudinaryService = {
  async uploadFile(
    file: File,
    folder: string = 'uploads',
    fileType: 'image' | 'document' | 'auto' = 'auto'
  ): Promise<UploadResponse> {
    try {
      const validation = validateFile(file, fileType);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      console.log('📤 Iniciando upload a Cloudinary:', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        cloudName: CLOUDINARY_CONFIG.cloudName,
        uploadPreset: CLOUDINARY_CONFIG.uploadPreset,
        folder,
      });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
      formData.append('folder', folder);

      // Usar /image/upload para PDFs (más seguro y accesible que /raw/upload)
      const endpoint = 'image/upload';

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/${endpoint}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Cloudinary error response:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });
        return { 
          success: false, 
          error: errorData.error?.message || `Error ${response.status}: ${response.statusText}` 
        };
      }

      const data = await response.json();
      console.log('✅ Upload exitoso:', {
        publicId: data.public_id,
        url: data.secure_url || data.url,
      });
      return {
        success: true,
        url: data.secure_url || data.url,
        publicId: data.public_id,
      };
    } catch (error: any) {
      console.error('❌ Cloudinary upload error:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
      return { 
        success: false, 
        error: `Error: ${error.message || 'Error al subir el archivo'}`
      };
    }
  },

  async uploadImage(file: File, folder: string = 'avatars'): Promise<UploadResponse> {
    return this.uploadFile(file, folder, 'image');
  },

  async uploadDocument(file: File, folder: string = 'documents'): Promise<UploadResponse> {
    return this.uploadFile(file, folder, 'document');
  },
};

function validateFile(file: File, fileType: 'image' | 'document' | 'auto'): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'El archivo es demasiado grande. Máximo 10MB' };
  }

  let allowedTypes = [...ALLOWED_FILE_TYPES.images, ...ALLOWED_FILE_TYPES.documents];
  if (fileType === 'image') {
    allowedTypes = ALLOWED_FILE_TYPES.images;
  } else if (fileType === 'document') {
    allowedTypes = ALLOWED_FILE_TYPES.documents;
  }

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: `Tipo de archivo no permitido: ${file.type}` };
  }

  return { valid: true };
}
