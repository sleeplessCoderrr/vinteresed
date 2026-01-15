import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { pinsApi, imagesApi, savedPinsApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { useCachedData } from '@/context/CacheContext';
import { Navbar } from '@/components/Navbar';
import { OptimizedImage } from '@/components/OptimizedImage';
import { PinGridSkeleton } from '@/components/Skeleton';
import type { Pin } from '@/types';

function getImageUrl(pin: Pin): string {
  if (pin.imageId) {
    return imagesApi.getUrl(pin.imageId);
  }
  return pin.imageUrl || '';
}

export function HomePage() {
  const { isAuthenticated } = useAuth();

  const fetchPins = useCallback(async () => {
    const { data } = await pinsApi.getAll();
    return data;
  }, []);

  const { data: pins, loading } = useCachedData('all-pins', fetchPins);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {loading ? (
          <PinGridSkeleton count={18} />
        ) : !pins || pins.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-card rounded-lg flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No pins yet</h2>
            <p className="text-muted-foreground mb-8 text-center max-w-md text-sm">
              Be the first to share something inspiring! Create a pin to get started.
            </p>
            {isAuthenticated && (
              <Link 
                to="/create"
                className="bg-primary hover:bg-primary/90 text-white font-medium rounded-full px-6 h-10 text-sm flex items-center"
              >
                Create your first pin
              </Link>
            )}
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-4">
            {pins.map((pin) => (
              <PinCard key={pin.id} pin={pin} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function PinCard({ pin }: { pin: Pin }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const { isAuthenticated } = useAuth();
  const imageUrl = getImageUrl(pin);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated || saving) return;
    
    setSaving(true);
    try {
      if (isSaved) {
        await savedPinsApi.unsave(pin.id);
        setIsSaved(false);
      } else {
        await savedPinsApi.save(pin.id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Failed to save/unsave pin:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Link 
      to={`/pin/${pin.id}`}
      className="mb-4 break-inside-avoid group cursor-pointer block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative rounded-lg overflow-hidden bg-card">
        <OptimizedImage
          src={imageUrl}
          alt={pin.title}
          className="w-full object-cover"
        />
        
        <div className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <button 
            className={`absolute top-3 right-3 px-4 py-2 font-medium rounded-full text-sm transition-colors ${
              isSaved 
                ? 'bg-foreground text-background hover:bg-foreground/90' 
                : 'bg-primary hover:bg-primary/90 text-white'
            }`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? '...' : isSaved ? 'Saved' : 'Save'}
          </button>
          
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
            <h3 className="text-white font-medium text-sm truncate">{pin.title}</h3>
            {pin.content && (
              <p className="text-white/70 text-xs truncate mt-1">{pin.content}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
