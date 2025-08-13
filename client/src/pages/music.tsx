import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MusicPlayer } from "@/components/ui/music-player";
import { MobileAudioTest } from "@/components/ui/mobile-audio-test";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { Track } from "@shared/schema";

export default function Music() {
  const { data: tracks, isLoading } = useQuery<Track[]>({
    queryKey: ['/api/tracks'],
    staleTime: 0, // Force fresh data
    refetchOnMount: true,
  });
  
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const handlePurchaseClick = (track: Track) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to purchase music.",
        variant: "default",
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      return;
    }
    
    // Navigate to checkout
    window.location.href = `/checkout?track=${track.id}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="text-center mb-16">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          
          <div className="max-w-4xl mx-auto space-y-8">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-dark-gray border-gold/20">
                <CardContent className="p-8">
                  <div className="md:flex gap-8">
                    <Skeleton className="w-full md:w-96 h-64 rounded-lg" />
                    <div className="flex-1 space-y-4 mt-6 md:mt-0">
                      <Skeleton className="h-8 w-64" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-32 w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
            Music Store
            <span className="text-gold">.</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Discover and purchase premium tracks from Nesto Banks
          </p>
        </div>
        
        {tracks && tracks.length > 0 ? (
          <div className="max-w-4xl mx-auto space-y-8">
            <MobileAudioTest />
            {tracks.map((track) => (
              <Card 
                key={track.id} 
                className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 hover:border-gold/40 transition-all duration-300 overflow-hidden shadow-2xl"
              >
                <CardContent className="p-0">
                  <div className="md:flex">
                    <div className="md:w-1/2 relative">
                      <img 
                        src={track.coverArtUrl || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=800'} 
                        alt={`${track.title} Album Cover`}
                        className="w-full h-64 md:h-96 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                      <div className="absolute bottom-4 left-4">
                        <div className="bg-gold text-black px-3 py-1 rounded-full text-sm font-medium">
                          {track.duration && `${track.duration} • `}Premium Track
                        </div>
                      </div>
                    </div>
                    
                    <div className="md:w-1/2 p-8 flex flex-col justify-center">
                      <h3 className="font-poppins font-bold text-3xl mb-2">{track.title}</h3>
                      <p className="text-gold mb-4">by {track.artist}</p>
                      
                      {track.description && (
                        <p className="text-gray-300 mb-6 leading-relaxed">
                          {track.description}
                        </p>
                      )}
                      
                      <MusicPlayer
                        track={track}
                        onPurchaseClick={() => handlePurchaseClick(track)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-8">
              <h3 className="text-2xl font-semibold mb-4">No tracks available</h3>
              <p>Check back soon for new music releases!</p>
            </div>
            <Link href="/">
              <button className="bg-gradient-to-r from-gold to-gold-dark text-black px-6 py-3 rounded-lg font-semibold hover:shadow-lg hover:shadow-gold/25 transition-all">
                Back to Home
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
