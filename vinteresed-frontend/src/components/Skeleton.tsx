import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-muted',
        className
      )}
    />
  );
}

export function PinCardSkeleton() {
  // Random height for masonry effect
  const heights = ['h-48', 'h-56', 'h-64', 'h-72', 'h-80'];
  const height = heights[Math.floor(Math.random() * heights.length)];
  
  return (
    <div className="mb-4 break-inside-avoid">
      <Skeleton className={cn('w-full', height)} />
    </div>
  );
}

export function PinGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <PinCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function UserCardSkeleton() {
  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center gap-4">
        <Skeleton className="w-14 h-14 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-5 w-32 mb-2" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
    </div>
  );
}

export function PinDetailSkeleton() {
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden max-w-5xl mx-auto">
      <div className="grid md:grid-cols-2 gap-0">
        {/* Image Skeleton */}
        <div className="bg-muted flex items-center justify-center p-8">
          <Skeleton className="w-full h-[400px]" />
        </div>
        
        {/* Details Skeleton */}
        <div className="p-6 space-y-6">
          <div>
            <Skeleton className="h-8 w-3/4 mb-3" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          
          <div className="space-y-4">
            <Skeleton className="h-6 w-32" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="flex flex-col items-center mb-8">
      <Skeleton className="w-24 h-24 rounded-full mb-4" />
      <Skeleton className="h-7 w-40 mb-2" />
      <Skeleton className="h-4 w-48" />
    </div>
  );
}
