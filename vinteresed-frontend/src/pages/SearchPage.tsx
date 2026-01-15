import { useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { pinsApi, usersApi, imagesApi } from '@/api';
import type { UserSearchResult } from '@/api';
import { useCachedData } from '@/context/CacheContext';
import { Navbar } from '@/components/Navbar';
import { OptimizedImage } from '@/components/OptimizedImage';
import { PinGridSkeleton, UserCardSkeleton } from '@/components/Skeleton';
import type { Pin } from '@/types';

function getImageUrl(pin: Pin): string {
  if (pin.imageId) {
    return imagesApi.getUrl(pin.imageId);
  }
  return pin.imageUrl || '';
}

type TabType = 'pins' | 'users';

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeTab, setActiveTab] = useState<TabType>('pins');

  const fetchPins = useCallback(async () => {
    if (!query) return [];
    const { data } = await pinsApi.search(query);
    return data;
  }, [query]);

  const fetchUsers = useCallback(async () => {
    if (!query) return [];
    const { data } = await usersApi.search(query);
    return data;
  }, [query]);

  const { data: pins, loading: pinsLoading } = useCachedData(`search-pins-${query}`, fetchPins, { enabled: !!query });
  const { data: users, loading: usersLoading } = useCachedData(`search-users-${query}`, fetchUsers, { enabled: !!query });

  const loading = activeTab === 'pins' ? pinsLoading : usersLoading;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {query && (
          <>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Search results for "{query}"
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              Found {pins?.length || 0} pins and {users?.length || 0} users
            </p>

            <div className="flex gap-1 mb-8">
              <button
                onClick={() => setActiveTab('pins')}
                className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
                  activeTab === 'pins'
                    ? 'bg-foreground text-background'
                    : 'bg-transparent text-muted-foreground hover:bg-muted'
                }`}
              >
                Pins ({pins?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
                  activeTab === 'users'
                    ? 'bg-foreground text-background'
                    : 'bg-transparent text-muted-foreground hover:bg-muted'
                }`}
              >
                Users ({users?.length || 0})
              </button>
            </div>
          </>
        )}

        {!query ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-card rounded-lg flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Search for something</h2>
            <p className="text-muted-foreground text-sm text-center max-w-md">
              Enter a search term to find pins and users
            </p>
          </div>
        ) : loading ? (
          activeTab === 'pins' ? (
            <PinGridSkeleton count={12} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <UserCardSkeleton key={i} />
              ))}
            </div>
          )
        ) : activeTab === 'pins' ? (
          !pins || pins.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No pins found matching "{query}"</p>
            </div>
          ) : (
            <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4">
              {pins.map((pin: Pin) => (
                <Link
                  key={pin.id}
                  to={`/pin/${pin.id}`}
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
          )
        ) : !users || users.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No users found matching "{query}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {users.map((userItem: UserSearchResult) => (
              <Link
                key={userItem.id}
                to={`/profile/${userItem.id}`}
                className="bg-card rounded-lg p-6 hover:bg-muted transition-colors border border-border"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {userItem.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium">{userItem.username}</h3>
                    <p className="text-muted-foreground text-sm">{userItem.email}</p>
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
