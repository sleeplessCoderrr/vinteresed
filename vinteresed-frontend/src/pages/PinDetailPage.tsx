import { useState, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { pinsApi, commentsApi, imagesApi, savedPinsApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { useCachedData } from '@/context/CacheContext';
import { Navbar } from '@/components/Navbar';
import { OptimizedImage } from '@/components/OptimizedImage';
import { PinDetailSkeleton, PinGridSkeleton } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Pin, Comment } from '@/types';

function getImageUrl(pin: Pin): string {
  if (pin.imageId) {
    return imagesApi.getUrl(pin.imageId);
  }
  return pin.imageUrl || '';
}

type ViewSource = 'saved' | 'created' | 'explore';

export function PinDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const source = (searchParams.get('source') as ViewSource) || 'explore';
  const sourceUserId = searchParams.get('userId') || undefined;
  
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated, user } = useAuth();

  const fetchPin = useCallback(async () => {
    const { data } = await pinsApi.getOne(id!);
    setComments(data.comments || []);
    return data;
  }, [id]);

  const fetchOtherPins = useCallback(async () => {
    const userId = sourceUserId || user?.id;
    let pins: Pin[] = [];
    
    if (source === 'saved' && userId) {
      const { data } = await savedPinsApi.getSaved(userId);
      pins = data.map(sp => sp.pin).filter((p): p is Pin => p !== null && p !== undefined);
    } else if (source === 'created' && userId) {
      const { data } = await savedPinsApi.getUserPins(userId);
      pins = data;
    } else {
      const { data } = await pinsApi.getAll();
      pins = data;
    }
    
    return pins.filter(p => p.id !== id).slice(0, 12);
  }, [id, source, sourceUserId, user?.id]);

  const { data: pin, loading: pinLoading } = useCachedData(`pin-${id}`, fetchPin, { enabled: !!id });
  const { data: otherPins, loading: otherPinsLoading } = useCachedData(`other-pins-${source}-${id}`, fetchOtherPins, { enabled: !!id });

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !isAuthenticated || !user) return;

    setSubmitting(true);
    setError('');
    try {
      const { data } = await commentsApi.create(id!, {
        text: newComment.trim(),
        username: user.username,
      });
      setComments([data, ...comments]);
      setNewComment('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentsApi.delete(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getSectionTitle = () => {
    if (source === 'saved') return 'More from your saves';
    if (source === 'created') return 'More from this creator';
    return 'More to explore';
  };

  const getPinLink = (pinId: string) => {
    const params = new URLSearchParams();
    if (source !== 'explore') params.set('source', source);
    if (sourceUserId) params.set('userId', sourceUserId);
    const queryString = params.toString();
    return `/pin/${pinId}${queryString ? `?${queryString}` : ''}`;
  };

  if (pinLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-[1600px] mx-auto px-6 py-8">
          <PinDetailSkeleton />
        </main>
      </div>
    );
  }

  if (!pin) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <h1 className="text-2xl font-semibold text-foreground mb-4">Pin not found</h1>
          <Button asChild className="bg-primary hover:bg-primary/90 text-white rounded-full">
            <Link to="/">Go back home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="bg-card rounded-xl border border-border overflow-hidden max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-0">
            <div className="bg-muted flex items-center justify-center p-4 md:p-8">
              <OptimizedImage
                src={getImageUrl(pin)}
                alt={pin.title}
                className="max-w-full max-h-[600px] object-contain rounded-lg"
                loading="eager"
              />
            </div>

            <div className="flex flex-col h-full max-h-[700px]">
              <div className="p-6 border-b border-border">
                <h1 className="text-2xl font-bold text-foreground mb-2">{pin.title}</h1>
                {pin.content && (
                  <p className="text-muted-foreground mb-4">{pin.content}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  Posted on {formatDate(pin.createdAt)}
                </p>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Comments ({comments.length})
                </h2>
                
                {comments.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No comments yet. Be the first to comment!</p>
                ) : (
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-muted rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-medium text-sm">
                              {comment.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="text-foreground font-medium text-sm">{comment.username}</span>
                              <span className="text-muted-foreground text-xs ml-2">{formatDate(comment.createdAt)}</span>
                            </div>
                          </div>
                          {user?.id === comment.userId && (
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="text-muted-foreground hover:text-primary text-sm"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                        <p className="text-muted-foreground mt-2 text-sm">{comment.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-border">
                {error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {isAuthenticated ? (
                  <form onSubmit={handleSubmitComment} className="flex gap-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        rows={2}
                        className="resize-none text-sm"
                      />
                      <div className="flex justify-end mt-2">
                        <Button
                          type="submit"
                          disabled={!newComment.trim() || submitting}
                          className="bg-primary hover:bg-primary/90 text-white font-medium rounded-full px-4 h-8 text-sm disabled:opacity-50"
                        >
                          {submitting ? 'Posting...' : 'Post'}
                        </Button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="text-center">
                    <p className="text-muted-foreground text-sm mb-3">Login to leave a comment</p>
                    <Button asChild className="bg-primary hover:bg-primary/90 text-white font-medium rounded-full px-6 h-9 text-sm">
                      <Link to="/login">Log in</Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 max-w-5xl mx-auto">
          <h2 className="text-xl font-bold text-foreground mb-6">{getSectionTitle()}</h2>
          {otherPinsLoading ? (
            <PinGridSkeleton count={8} />
          ) : otherPins && otherPins.length > 0 ? (
            <div className="columns-2 sm:columns-3 md:columns-4 gap-4">
              {otherPins.map((otherPin) => (
                <Link
                  key={otherPin.id}
                  to={getPinLink(otherPin.id)}
                  className="mb-4 break-inside-avoid block group"
                >
                  <div className="relative rounded-lg overflow-hidden bg-card">
                    <OptimizedImage
                      src={getImageUrl(otherPin)}
                      alt={otherPin.title}
                      className="w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200">
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <h3 className="text-white font-medium text-sm truncate">{otherPin.title}</h3>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
