import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { pinsApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function CreatePinPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await pinsApi.create({ title, content, imageUrl });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create pin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111111]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#111111] border-b border-[#303030]">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Back</span>
            </Link>
            <h1 className="text-base font-semibold text-white">Create Pin</h1>
            <Button
              onClick={() => document.getElementById('create-form')?.requestSubmit()}
              disabled={loading || !imageUrl || !title}
              className="bg-[#e60023] hover:bg-[#ad081b] text-white font-medium rounded-full px-5 h-9 text-sm disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Publish'}
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-[#282828] rounded-lg border border-[#404040] overflow-hidden">
          <form id="create-form" onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-0">
            {/* Image Preview Section */}
            <div className="bg-[#1e1e1e] min-h-[350px] md:min-h-[450px] flex items-center justify-center p-8 border-b md:border-b-0 md:border-r border-[#404040]">
              {imageUrl ? (
                <div className="relative w-full">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full max-h-[350px] object-contain rounded-lg"
                    onError={(e) => { 
                      e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🖼️</text></svg>';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white text-sm"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-14 h-14 bg-[#303030] rounded-lg flex items-center justify-center mx-auto mb-4">
                    <svg className="w-7 h-7 text-[#808080]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-[#b3b3b3] text-sm">Paste an image URL below</p>
                </div>
              )}
            </div>

            {/* Form Section */}
            <div className="p-6 space-y-5">
              {error && (
                <Alert variant="destructive" className="bg-[#e60023]/10 border-[#e60023]/30 text-[#e60023] p-4 rounded-md">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="imageUrl" className="text-white text-sm font-medium">Image URL</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  required
                  className="h-11 bg-[#3a3a3a] border-[#505050] rounded-md text-white placeholder:text-[#808080] focus:border-[#e60023] focus:ring-1 focus:ring-[#e60023] px-4"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title" className="text-white text-sm font-medium">Title</Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="Add a title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="h-11 bg-[#3a3a3a] border-[#505050] rounded-md text-white placeholder:text-[#808080] focus:border-[#e60023] focus:ring-1 focus:ring-[#e60023] px-4 text-base font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content" className="text-white text-sm font-medium">Description</Label>
                <Textarea
                  id="content"
                  placeholder="Tell everyone what your Pin is about"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  className="bg-[#3a3a3a] border-[#505050] rounded-md text-white placeholder:text-[#808080] focus:border-[#e60023] focus:ring-1 focus:ring-[#e60023] p-4 resize-none"
                />
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
