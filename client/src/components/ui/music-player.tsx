import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, ShoppingCart, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Track } from "@shared/schema";

interface MusicPlayerProps {
  track: Track;
  onPurchaseClick: () => void;
}

export function MusicPlayer({ track, onPurchaseClick }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showPurchasePrompt, setShowPurchasePrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Determine if this is a free full track or preview based on price
  const isFreeTrack = parseFloat(track.price) === 0;
  const isFullTrack = isFreeTrack || (track.fullUrl && track.fullUrl !== track.previewUrl);
  const previewDuration = isFreeTrack ? Infinity : 45; // Free tracks play fully, others limited to 45 seconds

  useEffect(() => {
    const setupAudio = () => {
      if (track.previewUrl) {
        // Reset states when changing tracks
        setIsPlaying(false);
        setCurrentTime(0);
        setProgress(0);
        setShowPurchasePrompt(false);
        setAudioReady(false);
        setIsLoading(false); // Don't set loading initially

        // Clean up previous audio instance
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.removeEventListener('ended', handlePreviewEnd);
          audioRef.current = null;
        }

        // Convert @assets path to actual import path - use full URL for free tracks or purchased tracks
        const sourceUrl = isFreeTrack ? track.fullUrl : track.previewUrl;
        let audioUrl = sourceUrl?.startsWith('@assets/') 
          ? sourceUrl.replace('@assets/', '/attached_assets/')
          : sourceUrl;
        
        // Proper URL encoding for spaces and special characters
        if (audioUrl) {
          audioUrl = encodeURI(audioUrl);
        }
        
        console.log('Setting up audio with URL:', audioUrl);
        
        // Create audio element with mobile-optimized settings
        audioRef.current = new Audio();
        audioRef.current.preload = 'metadata'; // Load metadata for duration info
        audioRef.current.volume = 0.7;
        
        // iOS-specific attributes - critical for mobile compatibility
        audioRef.current.setAttribute('playsinline', 'true');
        audioRef.current.setAttribute('webkit-playsinline', 'true');
        audioRef.current.setAttribute('controls', 'false');
        
        // Add event listeners before setting src
        audioRef.current.addEventListener('ended', handlePreviewEnd);
        audioRef.current.addEventListener('loadedmetadata', () => {
          console.log('Audio metadata loaded');
          setAudioReady(true);
          setIsLoading(false);
        });
        audioRef.current.addEventListener('canplaythrough', () => {
          console.log('Audio can play through');
          setAudioReady(true);
          setIsLoading(false);
        });
        audioRef.current.addEventListener('error', (e) => {
          const audio = e.target as HTMLAudioElement;
          console.error('Audio loading failed:', audio?.error || e);
          console.error('Failed URL:', audioUrl);
          setIsLoading(false);
          setAudioReady(false);
          toast({
            title: "Audio Error",
            description: `Unable to load audio: ${track.title}`,
            variant: "destructive",
          });
        });
        
        // Set source
        if (audioUrl) {
          audioRef.current.src = audioUrl;
          // Load the audio metadata
          audioRef.current.load();
        }
      }
    };

    setupAudio();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('ended', handlePreviewEnd);
        audioRef.current.removeEventListener('error', () => {});
        audioRef.current.removeEventListener('loadeddata', () => {});
        audioRef.current.removeEventListener('canplay', () => {});
        audioRef.current.removeEventListener('loadstart', () => {});
        audioRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [track.previewUrl]);

  const handlePreviewEnd = () => {
    setIsPlaying(false);
    setShowPurchasePrompt(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    toast({
      title: "Preview Ended",
      description: "Create an account to purchase the full track!",
      variant: "default",
    });
  };

  const togglePlayback = async () => {
    if (!audioRef.current) {
      console.error('Audio reference is null');
      return;
    }

    try {
      if (isPlaying) {
        audioRef.current.pause();
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        setIsPlaying(false);
      } else {
        // Limit to 45 seconds for paid tracks only
        if (!isFreeTrack && currentTime >= previewDuration) {
          handlePreviewEnd();
          return;
        }
        
        setIsLoading(true);
        
        // Mobile-specific loading with better error handling
        if (audioRef.current.readyState === 0 || audioRef.current.readyState === 1) {
          try {
            // Force a fresh load for mobile browsers
            const originalSrc = audioRef.current.src;
            audioRef.current.src = '';
            audioRef.current.load();
            audioRef.current.src = originalSrc;
            
            await new Promise((resolve, reject) => {
              const timeout = setTimeout(() => reject(new Error('Load timeout after 10 seconds')), 10000);
              
              const onLoadedData = () => {
                clearTimeout(timeout);
                cleanup();
                resolve(undefined);
              };
              
              const onCanPlay = () => {
                clearTimeout(timeout);
                cleanup();
                resolve(undefined);
              };
              
              const onError = (e: Event) => {
                clearTimeout(timeout);
                cleanup();
                const target = e.target as HTMLAudioElement;
                console.error('Audio error details:', {
                  error: target.error?.code,
                  message: target.error?.message,
                  src: target.src,
                  networkState: target.networkState
                });
                reject(new Error(`Audio error: ${target.error?.message || 'Unknown error'}`));
              };
              
              const cleanup = () => {
                audioRef.current?.removeEventListener('loadeddata', onLoadedData);
                audioRef.current?.removeEventListener('canplay', onCanPlay);
                audioRef.current?.removeEventListener('error', onError);
              };
              
              audioRef.current?.addEventListener('loadeddata', onLoadedData);
              audioRef.current?.addEventListener('canplay', onCanPlay);
              audioRef.current?.addEventListener('error', onError);
            });
          } catch (error) {
            console.error('Audio loading failed:', error);
            setIsLoading(false);
            toast({
              title: "Audio Load Error",
              description: error instanceof Error ? error.message : "Unable to load preview. Check connection.",
              variant: "destructive",
            });
            return;
          }
        }
        
        // Set time position
        audioRef.current.currentTime = currentTime;
        
        // Play audio - this MUST be in direct response to user interaction for mobile
        try {
          const playPromise = audioRef.current.play();
          if (playPromise) {
            await playPromise;
          }
          
          setIsPlaying(true);
          setIsLoading(false);
        
          // Start progress tracking
          intervalRef.current = setInterval(() => {
            if (audioRef.current && !audioRef.current.paused) {
              const time = audioRef.current.currentTime;
              setCurrentTime(time);
              setProgress((time / previewDuration) * 100);
              
              if (!isFreeTrack && time >= previewDuration) {
                audioRef.current.pause();
                setIsPlaying(false);
                if (intervalRef.current) {
                  clearInterval(intervalRef.current);
                }
                handlePreviewEnd();
              }
            }
          }, 500); // More frequent updates for smoother progress
        } catch (playError) {
          console.error('Play error:', playError);
          setIsPlaying(false);
          setIsLoading(false);
          toast({
            title: "Play Error",
            description: "Unable to start playback. Try again.",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error('Audio playback error:', error);
      setIsPlaying(false);
      setIsLoading(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      // More specific error messages for mobile
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      toast({
        title: "Playback Error",
        description: isMobile 
          ? "Tap the play button again to retry. Make sure sound is enabled."
          : "Unable to play audio. Please try again or refresh the page.",
        variant: "destructive",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-black/50 rounded-xl p-6 mb-6 border border-gold/20 mobile-safe-area">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Button
            onClick={togglePlayback}
            disabled={isLoading}
            className="bg-gold hover:bg-gold-dark text-black w-12 h-12 rounded-full mr-4 disabled:opacity-50 mobile-button touch-friendly"
            size="icon"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-1" />
            )}
          </Button>
          <div>
            <div className="font-medium text-white">{track.title}</div>
            <div className="text-sm text-gray-400">
              {isLoading ? `Loading ${isFreeTrack ? "full track" : "preview"}...` : 
               audioReady ? (isFreeTrack ? "Full Track - Free" : "Preview Available") : 
               `Tap to load ${isFreeTrack ? "full track" : "preview"}`}
            </div>
          </div>
        </div>
        <div className="text-gold font-bold text-xl">
          {isFreeTrack ? "FREE" : `$${track.price}`}
        </div>
      </div>
      
      <div className="mb-4">
        <Progress value={progress} className="w-full h-2 bg-gray-700" />
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          <span>{formatTime(currentTime)}</span>
          <span>{isFullTrack ? track.duration || "Full Track" : "0:45 (Preview)"}</span>
        </div>
      </div>
      
      {showPurchasePrompt && (
        <div className="bg-gold/20 border border-gold/40 rounded-lg p-3 mb-4">
          <p className="text-gold text-sm font-medium">
            Preview ended! Purchase to hear the full track.
          </p>
        </div>
      )}
      
      {!audioReady && !isLoading && (
        <div className="bg-gold/10 border border-gold/30 rounded-lg p-3 mb-4">
          <p className="text-gold text-sm">
            📱 Mobile users: Tap the play button to load the audio preview.
          </p>
        </div>
      )}
      
      <div className="flex gap-3">
        <Button
          onClick={onPurchaseClick}
          className="flex-1 bg-gradient-to-r from-gold to-gold-dark hover:shadow-lg hover:shadow-gold/25 text-black font-semibold mobile-button touch-friendly"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {isFullTrack ? "Purchase & Download" : "Purchase Track"}
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="border-gold/50 hover:border-gold hover:bg-gold/10"
        >
          <Heart className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
