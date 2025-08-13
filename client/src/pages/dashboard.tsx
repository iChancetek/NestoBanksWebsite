import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Download, Calendar, CheckCircle, Clock, XCircle, Music } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Purchase, Track } from "@shared/schema";

interface PurchaseWithTrack extends Purchase {
  track?: Track;
}

export default function Dashboard() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { toast } = useToast();

  const { data: purchases, isLoading: purchasesLoading } = useQuery<Purchase[]>({
    queryKey: ['/api/purchases'],
    retry: false,
  });

  const { data: tracks } = useQuery<Track[]>({
    queryKey: ['/api/tracks'],
    retry: false,
  });

  // Check for purchase success from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const purchaseSuccess = urlParams.get('purchase');
    
    if (purchaseSuccess === 'success') {
      toast({
        title: "Purchase Successful!",
        description: "Your music has been added to your library.",
        variant: "default",
      });
      // Clean up URL
      window.history.replaceState({}, document.title, '/dashboard');
    }
  }, [toast]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'failed':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const handleDownload = (trackId: string) => {
    const track = tracks?.find(t => t.id === trackId);
    if (track?.fullUrl) {
      // Create a temporary link element to trigger download
      const link = document.createElement('a');
      link.href = track.fullUrl;
      link.download = `${track.title} - ${track.artist}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Download Started",
        description: `Downloading ${track.title}...`,
        variant: "default",
      });
    } else {
      toast({
        title: "Download Unavailable",
        description: "This track is not available for download.",
        variant: "destructive",
      });
    }
  };

  // Combine purchases with track data
  const purchasesWithTracks: PurchaseWithTrack[] = purchases?.map(purchase => ({
    ...purchase,
    track: tracks?.find(track => track.id === purchase.trackId)
  })) || [];

  if (authLoading || purchasesLoading) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <Skeleton className="h-10 w-48 mb-4" />
              <Skeleton className="h-6 w-64" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[1, 2, 3].map(i => (
                <Card key={i} className="bg-dark-gray border-gold/20">
                  <CardContent className="p-6">
                    <Skeleton className="h-12 w-12 rounded-full mb-4" />
                    <Skeleton className="h-6 w-20 mb-2" />
                    <Skeleton className="h-4 w-16" />
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Card className="bg-dark-gray border-gold/20">
              <CardHeader>
                <Skeleton className="h-8 w-48" />
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between p-4 bg-black/50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="w-12 h-12 rounded" />
                      <div className="space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-9 w-20" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const completedPurchases = purchasesWithTracks.filter(p => p.status === 'completed');
  const pendingPurchases = purchasesWithTracks.filter(p => p.status === 'pending');
  const totalSpent = completedPurchases.reduce((sum, purchase) => sum + parseFloat(purchase.amount), 0);

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 lg:px-8 py-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="font-poppins font-bold text-4xl mb-4">
              Welcome back{(user as any)?.firstName && `, ${(user as any).firstName}`}
              <span className="text-gold">!</span>
            </h1>
            <p className="text-gray-400 text-lg">
              Manage your music library and view your purchase history
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Total Tracks</p>
                    <p className="text-2xl font-bold text-gold">{completedPurchases.length}</p>
                  </div>
                  <Music className="w-8 h-8 text-gold/60" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Total Spent</p>
                    <p className="text-2xl font-bold text-gold">${totalSpent.toFixed(2)}</p>
                  </div>
                  <div className="w-8 h-8 bg-gold rounded-full flex items-center justify-center">
                    <span className="text-black font-bold text-sm">$</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Pending</p>
                    <p className="text-2xl font-bold text-gold">{pendingPurchases.length}</p>
                  </div>
                  <Clock className="w-8 h-8 text-gold/60" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Purchase History */}
          <Card className="bg-dark-gray border-gold/20 shadow-2xl">
            <CardHeader className="border-b border-gold/20">
              <CardTitle className="flex items-center justify-between">
                <span>Purchase History</span>
                <Link href="/music">
                  <Button className="bg-gradient-to-r from-gold to-gold-dark text-black hover:shadow-lg hover:shadow-gold/25">
                    Browse Music
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {purchasesWithTracks.length > 0 ? (
                <div className="space-y-4">
                  {purchasesWithTracks.map((purchase) => (
                    <div 
                      key={purchase.id} 
                      className="flex items-center justify-between p-4 bg-black/50 rounded-lg border border-transparent hover:border-gold/20 transition-all"
                    >
                      <div className="flex items-center space-x-4">
                        <img 
                          src={purchase.track?.coverArtUrl || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=48&h=48'} 
                          alt={purchase.track?.title || 'Track'}
                          className="w-12 h-12 rounded object-cover"
                        />
                        <div>
                          <h4 className="font-semibold">{purchase.track?.title || 'Unknown Track'}</h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(purchase.purchasedAt || '').toLocaleDateString()}</span>
                            <span>•</span>
                            <span>${purchase.amount}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <Badge className={`${getStatusColor(purchase.status)} border-0`}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(purchase.status)}
                            <span className="capitalize">{purchase.status}</span>
                          </div>
                        </Badge>
                        
                        {purchase.status === 'completed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-gold/50 text-gold hover:bg-gold hover:text-black"
                            onClick={() => handleDownload(purchase.trackId)}
                          >
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Music className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No purchases yet</h3>
                  <p className="text-gray-400 mb-6">
                    Start building your music library by purchasing tracks
                  </p>
                  <Link href="/music">
                    <Button className="bg-gradient-to-r from-gold to-gold-dark text-black">
                      Explore Music
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
