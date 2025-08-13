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

  const previewDuration = 45; // 45 seconds preview

  useEffect(() => {
    const setupAudio = async () => {
      if (track.previewUrl) {
        try {
          // Reset states when changing tracks
          setIsPlaying(false);
          setCurrentTime(0);
          setProgress(0);
          setShowPurchasePrompt(false);
          setAudioReady(false);
          setIsLoading(true);

          // Clean up previous audio instance
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }

          // Convert @assets path to actual import path 
          let audioUrl = track.previewUrl.startsWith('@assets/') 
            ? track.previewUrl.replace('@assets/', '/attached_assets/')
            : track.previewUrl;
          
          // Handle URL encoding for the filename with spaces
          audioUrl = audioUrl.replace('Steppin Out - Nesto Banks_1755067120680.mp3', 
                                     'Steppin%20Out%20-%20Nesto%20Banks_1755067120680.mp3');
          
          console.log('Setting up audio with URL:', audioUrl);
          console.log('Track preview URL from props:', track.previewUrl);
          
          audioRef.current = new Audio();
          
          // Mobile-specific audio settings
          audioRef.current.preload = 'none'; // Don't preload on mobile to save data
          audioRef.current.crossOrigin = 'anonymous';
          
          // Additional mobile compatibility
          audioRef.current.volume = 0.8;
          audioRef.current.controls = false;
          
          // Enhanced error handling for mobile
          const handleError = (e: Event) => {
            console.error('Audio loading error:', e);
            const target = e.target as HTMLAudioElement;
            console.error('Audio error details:', {
              error: target.error,
              networkState: target.networkState,
              readyState: target.readyState,
              src: target.src
            });
            setIsLoading(false);
            setAudioReady(false);
            toast({
              title: "Loading Failed",
              description: "Unable to load audio. Check your connection and try again.",
              variant: "destructive",
            });
          };
          
          const handleLoadedData = () => {
            console.log('Audio loaded successfully');
            setIsLoading(false);
            setAudioReady(true);
          };

          const handleCanPlay = () => {
            console.log('Audio can play');
            setIsLoading(false);
            setAudioReady(true);
          };

          const handleLoadStart = () => {
            console.log('Audio load started');
            setIsLoading(true);
          };

          // Add event listeners
          audioRef.current.addEventListener('error', handleError);
          audioRef.current.addEventListener('loadeddata', handleLoadedData);
          audioRef.current.addEventListener('canplay', handleCanPlay);
          audioRef.current.addEventListener('loadstart', handleLoadStart);
          audioRef.current.addEventListener('ended', handlePreviewEnd);
          
          // Set the source after adding event listeners
          audioRef.current.src = audioUrl;
          
          // Force load for mobile devices
          if (/Mobi|Android/i.test(navigator.userAgent)) {
            console.log('Mobile detected, preparing audio for user interaction');
            // Don't auto-load on mobile, wait for user interaction
          } else {
            // Desktop can preload
            audioRef.current.load();
          }
          
        } catch (error) {
          console.error('Audio setup error:', error);
          setIsLoading(false);
          setAudioReady(false);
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
      toast({
        title: "Audio Not Available",
        description: "Audio preview is not available. Tap to reload.",
        variant: "destructive",
      });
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
        // Limit to 45 seconds
        if (currentTime >= previewDuration) {
          handlePreviewEnd();
          return;
        }
        
        setIsLoading(true);
        
        // Mobile-specific: Force reload if audio isn't ready
        if (audioRef.current.readyState < 2) {
          console.log('Audio not ready, loading...');
          
          try {
            // Wait for audio to be ready for mobile
            await new Promise((resolve, reject) => {
              if (!audioRef.current) {
                reject(new Error('Audio element not available'));
                return;
              }

              const timeout = setTimeout(() => {
                reject(new Error('Audio loading timeout'));
              }, 10000); // 10 second timeout

              const handleCanPlay = () => {
                clearTimeout(timeout);
                resolve(undefined);
              };

              const handleError = (e: Event) => {
                clearTimeout(timeout);
                reject(e);
              };

              audioRef.current.addEventListener('canplay', handleCanPlay, { once: true });
              audioRef.current.addEventListener('error', handleError, { once: true });
              
              // Force load for mobile
              audioRef.current.load();
            });
          } catch (loadError) {
            console.error('Audio loading failed:', loadError);
            setIsLoading(false);
            toast({
              title: "Loading Failed",
              description: "Unable to load audio. Check your connection and try again.",
              variant: "destructive",
            });
            return;
          }
        }
        
        // Reset time if starting from the beginning
        if (currentTime === 0) {
          audioRef.current.currentTime = 0;
        }
        
        // Mobile browsers require play() to be called in response to user interaction
        const playPromise = audioRef.current.play();
        
        if (playPromise !== undefined) {
          await playPromise;
        }
        
        setIsLoading(false);
        setIsPlaying(true);
        
        // Start progress tracking
        intervalRef.current = setInterval(() => {
          if (audioRef.current && !audioRef.current.paused) {
            const time = audioRef.current.currentTime;
            setCurrentTime(time);
            setProgress((time / previewDuration) * 100);
            
            if (time >= previewDuration) {
              audioRef.current.pause();
              setIsPlaying(false);
              if (intervalRef.current) {
                clearInterval(intervalRef.current);
              }
              handlePreviewEnd();
            }
          }
        }, 500); // More frequent updates for smoother progress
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
    <div className="bg-black/50 rounded-xl p-6 mb-6 border border-gold/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Button
            onClick={togglePlayback}
            disabled={isLoading}
            className="bg-gold hover:bg-gold-dark text-black w-12 h-12 rounded-full mr-4 disabled:opacity-50"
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
              {isLoading ? "Loading preview..." : 
               audioReady ? "Preview Available" : 
               "Tap to load preview"}
            </div>
          </div>
        </div>
        <div className="text-gold font-bold text-xl">${track.price}</div>
      </div>
      
      <div className="mb-4">
        <Progress value={progress} className="w-full h-2 bg-gray-700" />
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          <span>{formatTime(currentTime)}</span>
          <span>0:45 (Preview)</span>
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
          className="flex-1 bg-gradient-to-r from-gold to-gold-dark hover:shadow-lg hover:shadow-gold/25 text-black font-semibold"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Purchase Track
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
