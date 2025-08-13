import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function MobileAudioTest() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const testMobileAudio = async () => {
    try {
      // Create fresh audio element each time for mobile compatibility
      if (audioElement) {
        audioElement.pause();
        audioElement.remove();
      }

      const audio = new Audio();
      setAudioElement(audio);
      
      // Mobile-critical settings
      audio.preload = 'none';
      audio.crossOrigin = 'anonymous';
      audio.volume = 0.7;
      (audio as any).playsInline = true;
      
      // Direct URL without encoding issues
      const directUrl = '/attached_assets/Steppin%20Out%20-%20Nesto%20Banks_1755067120680.mp3';
      console.log('Testing direct audio URL:', directUrl);
      
      // Set up promise-based loading
      const loadPromise = new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Audio load timeout'));
        }, 15000);

        const onCanPlay = () => {
          clearTimeout(timeout);
          audio.removeEventListener('canplaythrough', onCanPlay);
          audio.removeEventListener('error', onError);
          console.log('Audio ready to play');
          resolve();
        };

        const onError = (e: Event) => {
          clearTimeout(timeout);
          audio.removeEventListener('canplaythrough', onCanPlay);
          audio.removeEventListener('error', onError);
          const target = e.target as HTMLAudioElement;
          console.error('Audio load error:', {
            error: target.error,
            src: target.src,
            readyState: target.readyState,
            networkState: target.networkState
          });
          reject(new Error(`Load failed: ${target.error?.message || 'Unknown'}`));
        };

        audio.addEventListener('canplaythrough', onCanPlay);
        audio.addEventListener('error', onError);
        
        // Set source and load
        audio.src = directUrl;
        audio.load();
      });

      // Wait for audio to be ready
      await loadPromise;
      
      // Try to play - MUST be in direct response to user interaction
      const playPromise = audio.play();
      if (playPromise) {
        await playPromise;
      }
      
      setIsPlaying(true);
      
      toast({
        title: "Success!",
        description: "Mobile audio is working correctly",
        variant: "default",
      });

      // Auto-stop after 10 seconds for testing
      setTimeout(() => {
        audio.pause();
        setIsPlaying(false);
      }, 10000);
      
    } catch (error) {
      console.error('Mobile audio test failed:', error);
      setIsPlaying(false);
      toast({
        title: "Mobile Audio Test Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const stopAudio = () => {
    if (audioElement) {
      audioElement.pause();
      audioElement.currentTime = 0;
    }
    setIsPlaying(false);
  };

  return (
    <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-4">
      <h3 className="text-red-400 font-semibold mb-2">🚨 Mobile Audio Debug Test</h3>
      <p className="text-red-300 text-sm mb-3">
        Test button for mobile audio troubleshooting. This creates a fresh audio element each time.
      </p>
      <div className="flex gap-2">
        <Button
          onClick={testMobileAudio}
          disabled={isPlaying}
          className="bg-red-600 hover:bg-red-700 text-white"
        >
          {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
          {isPlaying ? "Playing..." : "Test Mobile Audio"}
        </Button>
        {isPlaying && (
          <Button onClick={stopAudio} variant="outline" className="border-red-500 text-red-400">
            Stop Test
          </Button>
        )}
      </div>
    </div>
  );
}