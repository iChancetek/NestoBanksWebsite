import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, ShoppingCart, ChevronDown, Eye } from "lucide-react";
import { Link } from "wouter";
import type { Track, Video } from "@shared/schema";

export default function Home() {
  const { data: tracks, isLoading: tracksLoading } = useQuery<Track[]>({
    queryKey: ['/api/tracks'],
  });

  const { data: videos, isLoading: videosLoading } = useQuery<Video[]>({
    queryKey: ['/api/videos'],
  });

  const featuredTrack = tracks?.[0]; // Show first track as featured

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat" 
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=1920&h=1080')`
          }}
        />
        
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-gold rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-3/4 left-1/3 w-1 h-1 bg-gold-dark rounded-full animate-ping opacity-40"></div>
          <div className="absolute top-1/2 right-1/4 w-3 h-3 bg-gold rounded-full animate-pulse opacity-30"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto animate-slide-up">
          <div className="w-48 h-48 md:w-64 md:h-64 mx-auto mb-8 rounded-full overflow-hidden border-4 border-gold shadow-2xl shadow-gold/25 animate-float">
            <img 
              src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=512&h=512" 
              alt="Nesto Banks Artist Photo"
              className="w-full h-full object-cover"
            />
          </div>
          
          <h1 className="font-poppins font-bold text-5xl md:text-7xl lg:text-8xl mb-6 bg-gradient-to-r from-white via-gold to-white bg-clip-text text-transparent">
            NESTO BANKS
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
            Premium Music Artist • Rising Star • Creating Unforgettable Experiences
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/music">
              <Button className="group bg-gradient-to-r from-gold to-gold-dark text-black px-8 py-4 rounded-full font-semibold text-lg hover:shadow-2xl hover:shadow-gold/50 transform hover:-translate-y-1 transition-all duration-300">
                <Play className="w-4 h-4 mr-2 group-hover:mr-3 transition-all" />
                Listen Now
              </Button>
            </Link>
            <Link href="/music">
              <Button variant="outline" className="bg-transparent border-2 border-gold text-gold px-8 py-4 rounded-full font-semibold text-lg hover:bg-gold hover:text-black transition-all duration-300">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Buy Music
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ChevronDown className="text-gold text-2xl" />
        </div>
      </section>

      {/* Featured Music Section */}
      <section className="py-20 bg-gradient-to-b from-black to-dark-gray">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
              Featured Music
              <span className="text-gold">.</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Discover the latest track that's taking the music world by storm
            </p>
          </div>
          
          {tracksLoading ? (
            <div className="max-w-4xl mx-auto">
              <Card className="bg-dark-gray border-gold/20">
                <CardContent className="p-8">
                  <div className="md:flex gap-8">
                    <Skeleton className="w-full md:w-96 h-64 rounded-lg" />
                    <div className="flex-1 space-y-4 mt-6 md:mt-0">
                      <Skeleton className="h-8 w-64" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : featuredTrack ? (
            <div className="max-w-4xl mx-auto">
              <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 hover:border-gold/40 transition-all duration-300 overflow-hidden shadow-2xl">
                <CardContent className="p-0">
                  <div className="md:flex">
                    <div className="md:w-1/2 relative">
                      <img 
                        src={featuredTrack.coverArtUrl || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=800'} 
                        alt={`${featuredTrack.title} Album Cover`}
                        className="w-full h-64 md:h-96 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                      <div className="absolute bottom-4 left-4">
                        <div className="bg-gold text-black px-3 py-1 rounded-full text-sm font-medium">
                          Featured Track
                        </div>
                      </div>
                    </div>
                    
                    <div className="md:w-1/2 p-8 flex flex-col justify-center">
                      <h3 className="font-poppins font-bold text-3xl mb-2">{featuredTrack.title}</h3>
                      <p className="text-gold mb-4">by {featuredTrack.artist}</p>
                      
                      {featuredTrack.description && (
                        <p className="text-gray-300 mb-6 leading-relaxed">
                          {featuredTrack.description}
                        </p>
                      )}
                      
                      <div className="bg-black/50 rounded-xl p-4 mb-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mr-4">
                              <Play className="w-4 h-4 text-black ml-1" />
                            </div>
                            <div>
                              <div className="font-medium">{featuredTrack.title}</div>
                              <div className="text-sm text-gray-400">Preview Available</div>
                            </div>
                          </div>
                          <div className="text-gold font-bold text-xl">${featuredTrack.price}</div>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Link href="/music" className="flex-1">
                          <Button className="w-full bg-gradient-to-r from-gold to-gold-dark text-black hover:shadow-lg hover:shadow-gold/25 transition-all">
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            View & Purchase
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <p>No tracks available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Videos Section */}
      <section className="py-20 bg-darker-gray">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
              Latest Videos
              <span className="text-gold">.</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Watch the latest music videos and behind-the-scenes content
            </p>
          </div>
          
          {videosLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="bg-dark-gray border-gold/20">
                  <CardContent className="p-0">
                    <Skeleton className="w-full h-48" />
                    <div className="p-6 space-y-2">
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : videos && videos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.slice(0, 6).map((video) => (
                <Card 
                  key={video.id} 
                  className="group cursor-pointer bg-dark-gray border-gold/20 hover:border-gold/40 transition-all duration-300 transform hover:-translate-y-2 overflow-hidden shadow-lg hover:shadow-2xl"
                >
                  <CardContent className="p-0">
                    <div className="relative">
                      <img 
                        src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=450'} 
                        alt={video.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all flex items-center justify-center">
                        <div className="w-16 h-16 bg-gold/90 rounded-full flex items-center justify-center group-hover:bg-gold transition-colors">
                          <Play className="w-6 h-6 text-black ml-1" />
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
            <div className="text-center text-gray-400">
              <p>No videos available at the moment.</p>
            </div>
          )}
          
          {videos && videos.length > 6 && (
            <div className="text-center mt-12">
              <Link href="/videos">
                <Button variant="outline" className="border-gold text-gold hover:bg-gold hover:text-black">
                  View All Videos
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-gradient-to-b from-darker-gray to-black">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
                About Nesto Banks
                <span className="text-gold">.</span>
              </h2>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="order-2 lg:order-1">
                <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                  Nesto Banks is a rising star in the music industry, known for his distinctive sound that blends contemporary beats with soulful melodies. His journey began in local venues, where his powerful performances quickly gained attention.
                </p>
                <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                  With "Steppin Out" becoming a breakthrough hit, Nesto continues to push creative boundaries and connect with audiences worldwide through his authentic artistry and compelling storytelling.
                </p>
              </div>
              
              <div className="order-1 lg:order-2">
                <div className="relative">
                  <img 
                    src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=600" 
                    alt="Nesto Banks Portrait"
                    className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gold/20 to-transparent rounded-2xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-gradient-to-r from-gold/10 via-transparent to-gold/10">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-poppins font-bold text-3xl md:text-4xl mb-4">
              Stay Updated
              <span className="text-gold">.</span>
            </h2>
            <p className="text-gray-400 mb-8">
              Be the first to know about new releases, tour dates, and exclusive content.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 bg-dark-gray border border-gold/30 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-gold transition-colors"
              />
              <Button className="bg-gradient-to-r from-gold to-gold-dark text-black hover:shadow-lg hover:shadow-gold/25 transition-all">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
