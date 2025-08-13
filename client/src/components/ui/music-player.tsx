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
      // Convert @assets path to actual import path
      const audioUrl = track.previewUrl.startsWith('@assets/') 
        ? track.previewUrl.replace('@assets/', '/attached_assets/')
        : track.previewUrl;
      audioRef.current = new Audio(audioUrl);
      audioRef.current.addEventListener('ended', handlePreviewEnd);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handlePreviewEnd);
        audioRef.current.pause();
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

  const togglePlayback = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    } else {
      // Limit to 45 seconds
      if (currentTime >= previewDuration) {
        handlePreviewEnd();
        return;
      }
      
      audioRef.current.play();
      intervalRef.current = setInterval(() => {
        if (audioRef.current) {
          const time = audioRef.current.currentTime;
          setCurrentTime(time);
          setProgress((time / previewDuration) * 100);
          
          if (time >= previewDuration) {
            audioRef.current.pause();
            handlePreviewEnd();
          }
        }
      }, 1000);
    }
    
    setIsPlaying(!isPlaying);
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
