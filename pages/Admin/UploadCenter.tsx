
import React, { useState } from 'react';
import { api } from '../../lib/backend';
import { ContentForm } from '../../components/Admin/ContentForm';

export const UploadCenter = ({ onVideoAdded }: { onVideoAdded: () => void }) => {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (formData: any) => {
    setUploading(true);
    setError(null);
    setStatus(null);

    try {
      const embedCode = api.generateEmbedCode(formData.videoUrl);
      
      await api.addContent(formData.category, {
        title: formData.title,
        description: formData.description,
        tags: formData.hashtags.split(',').map((s: string) => s.trim()),
        thumbnail: formData.thumbnailUrl,
        embedCode: embedCode,
        embedLink: formData.videoUrl,
        category: formData.category.charAt(0).toUpperCase() + formData.category.slice(1, -1),
        type: 'embed',
        uploader: 'Admin'
      });

      setStatus(`Successfully published!`);
      onVideoAdded();
    } catch (err: any) {
      setError(err.message || "Failed to publish content.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10">
        <h3 className="text-3xl font-black text-white tracking-tighter">Content Production</h3>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-1">Publish new videos to the global library</p>
      </div>

      <ContentForm 
        onSubmit={handleUpload} 
        loading={uploading} 
        successMessage={status} 
        errorMessage={error} 
      />
    </div>
  );
};
