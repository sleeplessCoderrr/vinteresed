import { useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { savedPinsApi, imagesApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { useCachedData } from '@/context/CacheContext';
import { Navbar } from '@/components/Navbar';
import { OptimizedImage } from '@/components/OptimizedImage';
import { ProfileSkeleton, PinGridSkeleton } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import type { Pin } from '@/types';

function getImageUrl(pin: Pin): string {
  if (pin.imageId) {
    return imagesApi.getUrl(pin.imageId);
  }
  return pin.imageUrl || '';
}

type TabType = 'created' | 'saved';

export function UserProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const isOwnProfile = user?.id === userId;
  const [activeTab, setActiveTab] = useState<TabType>('created');

  const fetchCreatedPins = useCallback(async () => {
    const { data } = await savedPinsApi.getUserPins(userId!);
    return data;
  }, [userId]);

  const fetchSavedPins = useCallback(async () => {
    const { data } = await savedPinsApi.getSaved(userId!);
    return data.map(sp => sp.pin).filter((p): p is Pin => p !== null && p !== undefined);
  }, [userId]);

  const { data: createdPins, loading: createdLoading } = useCachedData(`created-pins-${userId}`, fetchCreatedPins, { enabled: !!userId });
  const { data: savedPins, loading: savedLoading } = useCachedData(`saved-pins-${userId}`, fetchSavedPins, { enabled: !!userId });

  const displayPins = activeTab === 'created' ? createdPins : savedPins;
  const loading = activeTab === 'created' ? createdLoading : savedLoading;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {createdLoading && savedLoading ? (
          <ProfileSkeleton />
        ) : (
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              {isOwnProfile ? user?.username : 'User Profile'}
            </h1>
            <p className="text-muted-foreground text-sm">
              {isOwnProfile ? user?.email : ''}
            </p>
          </div>
        )}

        <div className="flex justify-center gap-1 mb-8">
          <button
            onClick={() => setActiveTab('created')}
            className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
              activeTab === 'created'
                ? 'bg-foreground text-background'
                : 'bg-transparent text-muted-foreground hover:bg-muted'
            }`}
          >
            Created
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
              activeTab === 'saved'
                ? 'bg-foreground text-background'
                : 'bg-transparent text-muted-foreground hover:bg-muted'
            }`}
          >
            Saved
          </button>
        </div>

        {loading ? (
          <PinGridSkeleton count={12} />
        ) : !displayPins || displayPins.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 bg-card rounded-lg flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              {activeTab === 'created' ? 'No pins created yet' : 'No saved pins yet'}
            </h2>
            <p className="text-muted-foreground text-sm text-center max-w-md">
              {activeTab === 'created' 
                ? 'Start creating pins to share your ideas!' 
                : 'Save pins you love to find them here later.'}
            </p>
            {isOwnProfile && activeTab === 'created' && (
              <Button 
                asChild
                className="mt-6 bg-primary hover:bg-primary/90 text-white font-medium rounded-full px-6 h-10 text-sm"
              >
                <Link to="/create">Create your first pin</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4">
            {displayPins.map((pin) => (
              <Link
                key={pin.id}
                to={`/pin/${pin.id}?source=${activeTab}&userId=${userId}`}
                className="mb-4 break-inside-avoid block group"
              >
                <div className="relative rounded-lg overflow-hidden bg-card">
                  <OptimizedImage
                    src={getImageUrl(pin)}
                    alt={pin.title}
                    className="w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200">
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <h3 className="text-white font-medium text-sm truncate">{pin.title}</h3>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
