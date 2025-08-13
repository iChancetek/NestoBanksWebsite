import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupCustomAuth, isCustomAuthenticated } from "./customAuthSystem";
import { insertPurchaseSchema } from "@shared/schema";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found. Stripe functionality will be disabled.');
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupCustomAuth(app);

  // Serve audio files from attached_assets with proper CORS and caching
  // Enhanced mobile audio serving with better CORS and range support
  app.use('/attached_assets', (req, res, next) => {
    // Comprehensive CORS headers for mobile audio
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Range, Content-Length, Content-Type, Accept-Encoding');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    res.setHeader('Accept-Ranges', 'bytes');
    
    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    
    // Enhanced audio file headers
    if (req.path.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', 'inline');
      // Mobile-friendly cache control
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
    }
    
    next();
  }, express.static('attached_assets', {
    maxAge: '1h',
    etag: true,
    lastModified: true,
    setHeaders: (res, path) => {
      if (path.endsWith('.mp3')) {
        res.setHeader('Content-Type', 'audio/mpeg');
        // Mobile Safari specific headers
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    }
  }));

  // Initialize sample data
  await initializeSampleData();

  // Note: Auth routes are now handled in customAuthSystem.ts

  // Track routes
  app.get('/api/tracks', async (req, res) => {
    try {
      const tracks = await storage.getTracks();
      res.json(tracks);
    } catch (error) {
      console.error("Error fetching tracks:", error);
      res.status(500).json({ message: "Failed to fetch tracks" });
    }
  });

  app.get('/api/tracks/:id', async (req, res) => {
    try {
      const track = await storage.getTrack(req.params.id);
      if (!track) {
        return res.status(404).json({ message: "Track not found" });
      }
      res.json(track);
    } catch (error) {
      console.error("Error fetching track:", error);
      res.status(500).json({ message: "Failed to fetch track" });
    }
  });

  // Video routes
  app.get('/api/videos', async (req, res) => {
    try {
      const videos = await storage.getVideos();
      res.json(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.post('/api/videos', isCustomAuthenticated, async (req, res) => {
    try {
      const { title, youtubeId, thumbnailUrl, description, viewCount, publishedAt } = req.body;
      
      const video = await storage.createVideo({
        title,
        youtubeId,
        thumbnailUrl,
        description,
        viewCount,
        publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
      });
      
      res.json(video);
    } catch (error) {
      console.error("Error creating video:", error);
      res.status(500).json({ message: "Failed to create video" });
    }
  });

  // Purchase routes
  app.get('/api/purchases', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const purchases = await storage.getPurchasesByUser(userId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching purchases:", error);
      res.status(500).json({ message: "Failed to fetch purchases" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", isCustomAuthenticated, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe not configured" });
    }

    try {
      const { trackId } = req.body;
      const track = await storage.getTrack(trackId);
      
      if (!track) {
        return res.status(404).json({ message: "Track not found" });
      }

      const amount = Math.round(parseFloat(track.price) * 100); // Convert to cents
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: "usd",
        metadata: {
          trackId,
          userId: (req.session as any).userId,
        },
      });

      // Create purchase record
      await storage.createPurchase({
        userId: (req.session as any).userId,
        trackId,
        stripePaymentIntentId: paymentIntent.id,
        amount: track.price,
        status: 'pending',
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Webhook for Stripe payment confirmation
  app.post("/api/stripe-webhook", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe not configured" });
    }

    try {
      const event = req.body;

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        
        // Update purchase status
        const purchases = await storage.getPurchasesByUser(paymentIntent.metadata.userId);
        const purchase = purchases.find(p => p.stripePaymentIntentId === paymentIntent.id);
        
        if (purchase) {
          await storage.updatePurchaseStatus(purchase.id, 'completed');
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).json({ message: "Webhook error" });
    }
  });

  // Playlist routes
  app.get('/api/playlists', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const playlists = await storage.getPlaylistsByUser(userId);
      res.json(playlists);
    } catch (error) {
      console.error("Error fetching playlists:", error);
      res.status(500).json({ message: "Failed to fetch playlists" });
    }
  });

  app.post('/api/playlists', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { name, description, isPublic } = req.body;
      
      const playlist = await storage.createPlaylist({
        userId,
        name,
        description,
        isPublic: isPublic || false,
      });
      
      res.json(playlist);
    } catch (error) {
      console.error("Error creating playlist:", error);
      res.status(500).json({ message: "Failed to create playlist" });
    }
  });

  // Favorites routes
  app.get('/api/favorites', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const favorites = await storage.getFavoritesByUser(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post('/api/favorites', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { itemId, itemType } = req.body;
      
      const favorite = await storage.addFavorite(userId, itemId, itemType);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Listening history routes
  app.get('/api/listening-history', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const history = await storage.getListeningHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching listening history:", error);
      res.status(500).json({ message: "Failed to fetch listening history" });
    }
  });

  app.post('/api/listening-history', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { trackId, durationPlayed, completedPlay } = req.body;
      
      const history = await storage.addListeningHistory({
        userId,
        trackId,
        durationPlayed,
        completedPlay: completedPlay || false,
      });
      
      res.json(history);
    } catch (error) {
      console.error("Error adding listening history:", error);
      res.status(500).json({ message: "Failed to add listening history" });
    }
  });

  app.get('/api/listening-stats', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const stats = await storage.getListeningStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching listening stats:", error);
      res.status(500).json({ message: "Failed to fetch listening stats" });
    }
  });

  // YouTube integration route
  app.post('/api/user/youtube', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { youtubeChannelId } = req.body;
      
      const user = await storage.updateUserYouTubeChannel(userId, youtubeChannelId);
      res.json(user);
    } catch (error) {
      console.error("Error updating YouTube channel:", error);
      res.status(500).json({ message: "Failed to update YouTube channel" });
    }
  });

  // AI Assistant routes (mock responses for MVP)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message } = req.body;
      
      // Simple keyword-based responses for MVP
      const responses = [
        "🎵 Nesto Banks' latest track 'Steppin Out' is available for $1.99! It's getting amazing reviews from fans worldwide.",
        "🎤 Nesto is currently working on his debut album, set to release next year. Stay tuned for more updates!",
        "📅 Check out his upcoming live performances on the website. Tickets are selling fast!",
        "🎧 You can preview 45 seconds of 'Steppin Out' right here on the site before purchasing.",
        "✨ Nesto Banks combines contemporary beats with soulful melodies - a truly unique sound in today's music scene."
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      res.json({ response: randomResponse });
    } catch (error) {
      console.error("AI chat error:", error);
      res.status(500).json({ message: "AI service unavailable" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function initializeSampleData() {
  try {
    // Check if tracks already exist
    const existingTracks = await storage.getTracks();
    if (existingTracks.length === 0) {
      // Create sample track "Steppin Out"
      await storage.createTrack({
        title: "Steppin Out",
        artist: "Nesto Banks",
        price: "1.99",
        duration: "3:45",
        previewUrl: "/attached_assets/Steppin Out - Nesto Banks_1755067120680.mp3",
        coverArtUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=400&h=400",
        description: "An electrifying anthem that captures the essence of ambition and determination. This track showcases Nesto's unique style and powerful vocals.",
      });
    }

    // Initialize authentic Nesto Banks videos - ensure we have the latest authentic content
    const existingVideos = await storage.getVideos();
    
    // Define the authentic Nesto Banks video IDs we should have
    const authenticVideoIds = ["T0IY9K65g8A", "Yn2m7-zUHOw", "U3HMUIEca1A", "xqcC7BSOpFQ", "T3RDoOqLOHA"];
    const existingVideoIds = existingVideos.map(v => v.youtubeId);
    const missingVideos = authenticVideoIds.filter(id => !existingVideoIds.includes(id));
    
    // Clean up any non-authentic videos first
    const nonAuthenticVideos = existingVideos.filter(v => !authenticVideoIds.includes(v.youtubeId));
    for (const video of nonAuthenticVideos) {
      await storage.deleteVideo(video.id);
      console.log('Removed non-authentic video:', video.title);
    }
    
    // If we're missing authentic videos or have no videos at all, initialize them
    if (existingVideos.length === 0 || missingVideos.length > 0) {
      console.log('Initializing authentic Nesto Banks video content...');
      await storage.createVideo({
        title: "Nesto Banks - R U Ready",
        youtubeId: "T0IY9K65g8A",
        thumbnailUrl: "https://img.youtube.com/vi/T0IY9K65g8A/hqdefault.jpg",
        description: "Official music video from Nesto Banks",
        viewCount: "2.8K",
        publishedAt: new Date("2023-08-15"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Steppin Out",
        youtubeId: "Yn2m7-zUHOw",
        thumbnailUrl: "https://img.youtube.com/vi/Yn2m7-zUHOw/hqdefault.jpg",
        description: "Latest single from Nesto Banks featuring his signature style",
        viewCount: "1.2K",
        publishedAt: new Date("2023-09-20"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Live Performance",
        youtubeId: "U3HMUIEca1A",
        thumbnailUrl: "https://img.youtube.com/vi/U3HMUIEca1A/hqdefault.jpg",
        description: "High-energy live performance showcasing Nesto's stage presence",
        viewCount: "856",
        publishedAt: new Date("2023-07-10"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Behind the Music",
        youtubeId: "xqcC7BSOpFQ",
        thumbnailUrl: "https://img.youtube.com/vi/xqcC7BSOpFQ/hqdefault.jpg",
        description: "Exclusive behind-the-scenes content and studio sessions",
        viewCount: "1.5K",
        publishedAt: new Date("2023-06-25"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Official Interview",
        youtubeId: "T3RDoOqLOHA",
        thumbnailUrl: "https://img.youtube.com/vi/T3RDoOqLOHA/hqdefault.jpg",
        description: "In-depth interview discussing his musical journey and inspirations",
        viewCount: "3.1K",
        publishedAt: new Date("2023-05-18"),
      });
      
      console.log('Authentic Nesto Banks videos initialized successfully');
    } else {
      console.log('Authentic Nesto Banks videos already present in database');
    }
  } catch (error) {
    console.error("Error initializing sample data:", error);
  }
}
