import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { pinsApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import type { Pin } from '@/types';

export function HomePage() {
  const [pins, setPins] = useState<Pin[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    loadPins();
  }, []);

  const loadPins = async () => {
    try {
      const { data } = await pinsApi.getAll();
      setPins(data);
    } catch (err) {
      console.error('Failed to load pins:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111111]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#111111] border-b border-[#303030]">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-6">
            {/* Left side - Logo */}
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#e60023] rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
                  </svg>
                </div>
                <span className="text-xl font-bold text-[#e60023] hidden sm:block">Vinteresed</span>
              </Link>
              
              {isAuthenticated && (
                <Link 
                  to="/" 
                  className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white font-medium rounded-lg transition-colors hidden md:block"
                >
                  Home
                </Link>
              )}
            </div>

            {/* Center - Search */}
            <div className="flex-1 max-w-xl hidden md:block">
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#808080]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full h-10 pl-10 pr-4 bg-[#303030] border border-transparent rounded-lg text-white text-sm placeholder:text-[#808080] focus:outline-none focus:border-[#505050]"
                />
              </div>
            </div>

            {/* Right side - Actions */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Button 
                    asChild 
                    className="bg-[#e60023] hover:bg-[#ad081b] text-white font-medium rounded-full px-4 h-9 text-sm"
                  >
                    <Link to="/create">Create</Link>
                  </Button>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#e60023] rounded-full flex items-center justify-center text-white font-medium text-sm">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <Button 
                      variant="ghost" 
                      onClick={logout}
                      className="text-[#b3b3b3] hover:text-white hover:bg-[#303030] rounded-lg px-3 h-9 text-sm"
                    >
                      Log out
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Button 
                    asChild
                    className="bg-[#e60023] hover:bg-[#ad081b] text-white font-medium rounded-full px-4 h-9 text-sm"
                  >
                    <Link to="/login">Log in</Link>
                  </Button>
                  <Button 
                    asChild
                    variant="secondary"
                    className="bg-[#303030] hover:bg-[#404040] text-white font-medium rounded-full px-4 h-9 text-sm"
                  >
                    <Link to="/register">Sign up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-3 border-[#e60023] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : pins.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-[#282828] rounded-lg flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-[#e60023]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">No pins yet</h2>
            <p className="text-[#b3b3b3] mb-8 text-center max-w-md text-sm">
              Be the first to share something inspiring! Create a pin to get started.
            </p>
            {isAuthenticated && (
              <Button 
                asChild
                className="bg-[#e60023] hover:bg-[#ad081b] text-white font-medium rounded-full px-6 h-10 text-sm"
              >
                <Link to="/create">Create your first pin</Link>
              </Button>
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

  return (
    <div 
      className="mb-4 break-inside-avoid group cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative rounded-lg overflow-hidden bg-[#282828]">
        <img
          src={pin.imageUrl}
          alt={pin.title}
          className="w-full object-cover"
          loading="lazy"
        />
        
        {/* Hover overlay */}
        <div className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          {/* Save button */}
          <button className="absolute top-3 right-3 px-4 py-2 bg-[#e60023] hover:bg-[#ad081b] text-white font-medium rounded-full text-sm transition-colors">
            Save
          </button>
          
          {/* Title at bottom */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
            <h3 className="text-white font-medium text-sm truncate">{pin.title}</h3>
            {pin.content && (
              <p className="text-white/70 text-xs truncate mt-1">{pin.content}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
