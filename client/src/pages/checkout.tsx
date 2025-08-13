import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import type { Track } from "@shared/schema";

const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;

if (!stripePublicKey) {
  console.warn('VITE_STRIPE_PUBLIC_KEY not found. Stripe functionality will be disabled.');
}

const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

function CheckoutForm({ track }: { track: Track }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard?purchase=success`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    }
    
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-gradient-to-r from-gold to-gold-dark text-black font-semibold py-3 hover:shadow-lg hover:shadow-gold/25 transition-all"
      >
        <Lock className="w-4 h-4 mr-2" />
        {isProcessing ? "Processing..." : `Complete Purchase - $${track.price}`}
      </Button>
      
      <div className="text-center text-xs text-gray-500">
        <p>Powered by Stripe • Your payment information is secure</p>
      </div>
    </form>
  );
}

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Get track ID from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const trackId = urlParams.get('track');
  
  const { data: tracks, isLoading: tracksLoading } = useQuery<Track[]>({
    queryKey: ['/api/tracks'],
  });
  
  const track = tracks?.find(t => t.id === trackId);

  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to make a purchase.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 2000);
      return;
    }

    if (track && isAuthenticated && stripePromise) {
      // Create PaymentIntent
      apiRequest("POST", "/api/create-payment-intent", { trackId: track.id })
        .then((res) => res.json())
        .then((data) => {
          setClientSecret(data.clientSecret);
        })
        .catch((error) => {
          console.error("Error creating payment intent:", error);
          toast({
            title: "Error",
            description: "Failed to initialize payment. Please try again.",
            variant: "destructive",
          });
        });
    }
  }, [track, isAuthenticated, authLoading, toast]);

  if (authLoading || tracksLoading) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="max-w-2xl mx-auto">
            <Card className="bg-dark-gray border-gold/20">
              <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
              </CardHeader>
              <CardContent className="space-y-6">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!track) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Track Not Found</h1>
            <p className="text-gray-400 mb-8">The track you're looking for doesn't exist.</p>
            <Link href="/music">
              <Button className="bg-gradient-to-r from-gold to-gold-dark text-black">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Music
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Payment System Unavailable</h1>
            <p className="text-gray-400 mb-8">Stripe is not configured. Please contact support.</p>
            <Link href="/music">
              <Button className="bg-gradient-to-r from-gold to-gold-dark text-black">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Music
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-gold border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading payment form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 lg:px-8 py-20">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <Link href="/music">
              <Button variant="ghost" className="text-gold hover:text-gold-dark">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Music
              </Button>
            </Link>
          </div>
          
          <Card className="bg-dark-gray border-gold/20 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center">
                <h1 className="font-poppins font-bold text-2xl mb-2">Secure Checkout</h1>
                <p className="text-gray-400 font-normal">Complete your music purchase</p>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Track Details */}
              <div className="bg-black/50 rounded-xl p-4">
                <div className="flex items-center">
                  <img 
                    src={track.coverArtUrl || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=80&h=80'} 
                    alt={`${track.title} Cover`}
                    className="w-16 h-16 rounded-lg object-cover mr-4"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold">{track.title}</h3>
                    <p className="text-gray-400 text-sm">by {track.artist}</p>
                    {track.duration && (
                      <p className="text-gray-500 text-xs">{track.duration}</p>
                    )}
                  </div>
                  <div className="text-gold font-bold text-xl">${track.price}</div>
                </div>
              </div>
              
              {/* Stripe Payment Form */}
              <Elements 
                stripe={stripePromise} 
                options={{ 
                  clientSecret,
                  appearance: {
                    theme: 'night',
                    variables: {
                      colorPrimary: '#FFD700',
                      colorBackground: '#1A1A1A',
                      colorText: '#ffffff',
                      colorDanger: '#df1b41',
                      fontFamily: 'Inter, system-ui, sans-serif',
                      spacingUnit: '4px',
                      borderRadius: '6px',
                    }
                  }
                }}
              >
                <CheckoutForm track={track} />
              </Elements>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
