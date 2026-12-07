import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

export default function ImageUploader({ folder = 'general', onUploaded, label = 'Upload Image' }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    setUploading(true);
    try {
      const res = await api.post('/api/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Image uploaded!');
      if (onUploaded) onUploaded(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed. Check Cloudinary keys.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
      {uploading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
          <span>Uploading...</span>
        </>
      ) : (
        <>
          <Upload className="h-4 w-4 text-brand-600" />
          <span>{label}</span>
        </>
      )}
      <input type="file" accept="image/*" onChange={handleFileChange} disabled={uploading} className="hidden" />
    </label>
  );
}