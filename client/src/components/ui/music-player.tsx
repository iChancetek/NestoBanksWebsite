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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const previewDuration = 45; // 45 seconds preview

  useEffect(() => {
    if (track.previewUrl) {
      try {
        // Convert @assets path to actual import path and handle URL encoding
        let audioUrl = track.previewUrl.startsWith('@assets/') 
          ? track.previewUrl.replace('@assets/', '/attached_assets/')
          : track.previewUrl;
        
        // Encode the URL properly for spaces and special characters
        audioUrl = encodeURI(audioUrl);
        
        console.log('Setting up audio with URL:', audioUrl);
        console.log('Track preview URL from props:', track.previewUrl);
        
        // Reset states when changing tracks
        setIsPlaying(false);
        setCurrentTime(0);
        setProgress(0);
        setShowPurchasePrompt(false);
        
        audioRef.current = new Audio(audioUrl);
        
        // Add error handling for audio loading
        audioRef.current.addEventListener('error', (e) => {
          console.error('Audio loading error:', e);
          toast({
            title: "Audio Loading Error",
            description: "Failed to load audio preview. Please refresh the page.",
            variant: "destructive",
          });
        });
        
        audioRef.current.addEventListener('loadeddata', () => {
          console.log('Audio loaded successfully');
        });
        
        audioRef.current.addEventListener('ended', handlePreviewEnd);
      } catch (error) {
        console.error('Audio setup error:', error);
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handlePreviewEnd);
        audioRef.current.removeEventListener('error', () => {});
        audioRef.current.removeEventListener('loadeddata', () => {});
        audioRef.current.pause();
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
        description: "Audio preview is not available. Please refresh the page.",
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
        
        // Wait for audio to be loaded if needed
        if (audioRef.current.readyState < 2) {
          console.log('Audio not ready, loading...');
          await new Promise((resolve, reject) => {
            if (audioRef.current) {
              audioRef.current.addEventListener('canplay', resolve, { once: true });
              audioRef.current.addEventListener('error', reject, { once: true });
              audioRef.current.load();
            } else {
              reject(new Error('Audio element not available'));
            }
          });
        }
        
        await audioRef.current.play();
        setIsPlaying(true);
        intervalRef.current = setInterval(() => {
          if (audioRef.current) {
            const time = audioRef.current.currentTime;
            setCurrentTime(time);
            setProgress((time / previewDuration) * 100);
            
            if (time >= previewDuration) {
              audioRef.current.pause();
              setIsPlaying(false);
              handlePreviewEnd();
            }
          }
        }, 1000);
      }
    } catch (error) {
      console.error('Audio playback error:', error);
      setIsPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      toast({
        title: "Playback Error",
        description: "Unable to play audio. Please try again or refresh the page.",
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
            className="bg-gold hover:bg-gold-dark text-black w-12 h-12 rounded-full mr-4"
            size="icon"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-1" />}
          </Button>
          <div>
            <div className="font-medium text-white">{track.title}</div>
            <div className="text-sm text-gray-400">Preview Available</div>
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
