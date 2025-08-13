import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPurchaseSchema } from "@shared/schema";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found. Stripe functionality will be disabled.');
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Serve audio files from attached_assets
  app.use('/attached_assets', express.static('attached_assets'));

  // Initialize sample data
  await initializeSampleData();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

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

  app.post('/api/videos', isAuthenticated, async (req, res) => {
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
  app.get('/api/purchases', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const purchases = await storage.getPurchasesByUser(userId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching purchases:", error);
      res.status(500).json({ message: "Failed to fetch purchases" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", isAuthenticated, async (req: any, res) => {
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
          userId: req.user.claims.sub,
        },
      });

      // Create purchase record
      await storage.createPurchase({
        userId: req.user.claims.sub,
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
  app.get('/api/playlists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const playlists = await storage.getPlaylistsByUser(userId);
      res.json(playlists);
    } catch (error) {
      console.error("Error fetching playlists:", error);
      res.status(500).json({ message: "Failed to fetch playlists" });
    }
  });

  app.post('/api/playlists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app.get('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getFavoritesByUser(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { itemId, itemType } = req.body;
      
      const favorite = await storage.addFavorite(userId, itemId, itemType);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Listening history routes
  app.get('/api/listening-history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getListeningHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching listening history:", error);
      res.status(500).json({ message: "Failed to fetch listening history" });
    }
  });

  app.post('/api/listening-history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.get('/api/listening-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getListeningStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching listening stats:", error);
      res.status(500).json({ message: "Failed to fetch listening stats" });
    }
  });

  // YouTube integration route
  app.post('/api/user/youtube', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
        previewUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // Sample preview
        coverArtUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=400&h=400",
        description: "An electrifying anthem that captures the essence of ambition and determination. This track showcases Nesto's unique style and powerful vocals.",
      });
    }

    // Initialize sample videos
    const existingVideos = await storage.getVideos();
    if (existingVideos.length === 0) {
      await storage.createVideo({
        title: "Steppin Out - Official Music Video",
        youtubeId: "dQw4w9WgXcQ", // Sample YouTube ID
        thumbnailUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=225",
        description: "The official music video featuring stunning visuals",
        viewCount: "125K",
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      });

      await storage.createVideo({
        title: "Behind the Scenes - Studio Sessions",
        youtubeId: "dQw4w9WgXcQ",
        thumbnailUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&h=225",
        description: "Exclusive look at the creative process",
        viewCount: "89K",
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      });

      await storage.createVideo({
        title: "Live Performance - Downtown Arena",
        youtubeId: "dQw4w9WgXcQ",
        thumbnailUrl: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400&h=225",
        description: "High-energy live performance highlights",
        viewCount: "234K",
        publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
      });
    }
  } catch (error) {
    console.error("Error initializing sample data:", error);
  }
}
