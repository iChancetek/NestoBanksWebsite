import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Eye } from "lucide-react";
import type { Video } from "@shared/schema";

export default function Videos() {
  const { data: videos, isLoading } = useQuery<Video[]>({
    queryKey: ['/api/videos'],
    staleTime: 0, // Force fresh data
    refetchOnMount: true,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="text-center mb-16">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="bg-dark-gray border-gold/20">
                <CardContent className="p-0">
                  <Skeleton className="w-full h-48" />
                  <div className="p-6 space-y-2">
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show empty state when no videos
  if (!videos || videos.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="text-center py-32">
            <div className="max-w-lg mx-auto">
              <h1 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
                Video Gallery
                <span className="text-gold">.</span>
              </h1>
              <p className="text-gray-400 text-lg mb-8">
                No videos available at the moment
              </p>
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-800 flex items-center justify-center">
                <Play className="w-10 h-10 text-gray-600" />
              </div>
              <p className="text-gray-500 text-sm">
                Check back later for new content
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const openYouTubeVideo = (youtubeId: string) => {
    // Open the specific YouTube video
    window.open(`https://www.youtube.com/watch?v=${youtubeId}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
            Video Gallery
            <span className="text-gold">.</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Official music videos and performances from Nesto Banks
          </p>
        </div>
        
        {videos && videos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {videos.map((video: Video) => (
              <Card 
                key={video.id} 
                className="group cursor-pointer bg-dark-gray border-gold/20 hover:border-gold/40 transition-all duration-300 transform hover:-translate-y-2 overflow-hidden shadow-lg hover:shadow-2xl"
                onClick={() => openYouTubeVideo(video.youtubeId)}
              >
                <CardContent className="p-0">
                  <div className="relative">
                    <img 
                      src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`} 
                      alt={video.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onError={(e) => {
                        console.error('Image loading error for video:', video.youtubeId);
                        // Fallback to mqdefault if hqdefault fails
                        const img = e.target as HTMLImageElement;
                        if (img.src.includes('hqdefault')) {
                          console.log('Trying mqdefault for:', video.youtubeId);
                          img.src = `https://img.youtube.com/vi/${video.youtubeId}/mqdefault.jpg`;
                        } else if (img.src.includes('mqdefault')) {
                          console.log('Trying default for:', video.youtubeId);
                          img.src = `https://img.youtube.com/vi/${video.youtubeId}/default.jpg`;
                        } else {
                          console.log('All thumbnail formats failed for:', video.youtubeId);
                          // Show a fallback placeholder
                          img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjE4MCIgdmlld0JveD0iMCAwIDMyMCAxODAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMjAiIGhlaWdodD0iMTgwIiBmaWxsPSIjMUExQTFBIi8+Cjx0ZXh0IHg9IjE2MCIgeT0iOTAiIGZpbGw9IiNGRkQ3MDAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+VmlkZW8gVGh1bWJuYWlsPC90ZXh0Pgo8L3N2Zz4K';
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all flex items-center justify-center">
                      <div className="w-16 h-16 bg-gold/90 rounded-full flex items-center justify-center group-hover:bg-gold transition-colors">
                        <Play className="w-6 h-6 text-black ml-1" />
                      </div>
                    </div>
                    <div className="absolute top-4 right-4">
                      <div className="bg-red-600 text-white px-2 py-1 rounded text-xs font-medium">
                        <span className="mr-1">▶</span>YOUTUBE
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-gold transition-colors line-clamp-2">
                      {video.title}
                    </h3>
                    {video.description && (
                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {video.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      {video.viewCount && (
                        <span className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {video.viewCount} views
                        </span>
                      )}
                      {video.publishedAt && (
                        <span>
                          {new Date(video.publishedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-8">
              <h3 className="text-2xl font-semibold mb-4">No videos available</h3>
              <p>Check back soon for new video content!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
