import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { pinsApi, imagesApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function CreatePinPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    setError('');
    try {
      const { data } = await imagesApi.upload(file);
      setUploadedImageId(data.id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload image');
      setPreviewUrl(null);
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setUploadedImageId(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!uploadedImageId) {
      setError('Please upload an image');
      return;
    }

    setLoading(true);

    try {
      await pinsApi.create({ 
        title, 
        content, 
        imageId: uploadedImageId,
      });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create pin');
    } finally {
      setLoading(false);
    }
  };

  const displayImageUrl = previewUrl || (uploadedImageId ? imagesApi.getUrl(uploadedImageId) : null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-foreground">Create Pin</h1>
            <Button
              onClick={() => document.getElementById('create-form')?.requestSubmit()}
              disabled={loading || uploading || !uploadedImageId || !title}
              className="bg-primary hover:bg-primary/90 text-white font-medium rounded-full px-6 h-10 text-sm disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Publish'}
            </Button>
          </div>

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <form id="create-form" onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-0">
              {/* Image Preview Section */}
              <div className="bg-muted min-h-[350px] md:min-h-[450px] flex items-center justify-center p-8 border-b md:border-b-0 md:border-r border-border">
                {displayImageUrl ? (
                  <div className="relative w-full">
                    <img
                      src={displayImageUrl}
                      alt="Preview"
                      className="w-full max-h-[350px] object-contain rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={clearImage}
                      className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white text-sm"
                    >
                      ✕
                    </button>
                    {uploading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                        <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center">
                    <div 
                      className="w-32 h-32 bg-background rounded-lg flex flex-col items-center justify-center mx-auto mb-4 cursor-pointer hover:bg-muted transition-colors border-2 border-dashed border-border"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <svg className="w-10 h-10 text-muted-foreground mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="text-muted-foreground text-xs">Upload</span>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <p className="text-muted-foreground text-sm">Click to upload an image</p>
                    <p className="text-muted-foreground text-xs mt-1">JPEG, PNG, GIF, WebP (max 10MB)</p>
                  </div>
                )}
              </div>

              {/* Form Section */}
              <div className="p-6 space-y-5">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label className="text-foreground text-sm font-medium">Upload Image</Label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="w-full h-11"
                  >
                    {uploading ? 'Uploading...' : uploadedImageId ? '✓ Image Uploaded' : 'Choose File'}
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title" className="text-foreground text-sm font-medium">Title</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="Add a title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content" className="text-foreground text-sm font-medium">Description</Label>
                  <Textarea
                    id="content"
                    placeholder="Tell everyone what your Pin is about"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
